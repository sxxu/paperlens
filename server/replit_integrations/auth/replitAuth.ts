import * as client from "openid-client";
import { Strategy, type VerifyFunction } from "openid-client/passport";

import passport from "passport";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import { auth as auth0Middleware } from "express-openid-connect";
import memoize from "memoizee";
import connectPg from "connect-pg-simple";
import { authStorage } from "./storage";
import { clerkMiddleware, getAuth, clerkClient } from "@clerk/express";
import { verifiedIdentity } from "./clerk-link";

const useClerk = () => process.env.AUTH_PROVIDER === "clerk" || process.env.VERCEL === "1";

const getOidcConfig = memoize(
  async () => {
    return await client.discovery(
      new URL(process.env.ISSUER_URL ?? "https://replit.com/oidc"),
      process.env.REPL_ID!
    );
  },
  { maxAge: 3600 * 1000 }
);

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions",
  });
  return session({
    secret: process.env.SESSION_SECRET!,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: true,
      maxAge: sessionTtl,
    },
  });
}

function updateUserSession(
  user: any,
  tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers
) {
  user.claims = tokens.claims();
  user.access_token = tokens.access_token;
  user.refresh_token = tokens.refresh_token;
  user.expires_at = user.claims?.exp;
}

async function upsertUser(claims: any) {
  await authStorage.upsertUser({
    id: claims["sub"],
    email: claims["email"],
    firstName: claims["first_name"],
    lastName: claims["last_name"],
    profileImageUrl: claims["profile_image_url"],
  });
}

export async function setupAuth(app: Express) {
  if (useClerk()) {
    const required = ["CLERK_PUBLISHABLE_KEY", "CLERK_SECRET_KEY"];
    const missing = required.filter(name => !process.env[name]);
    if (missing.length) throw new Error("Missing Clerk configuration: " + missing.join(", "));
    const origins = new Set(["https://paperlens-insights.vercel.app"]);
    for (const host of [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL]) {
      if (host) origins.add("https://" + host);
    }
    for (const origin of (process.env.CLERK_ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean)) {
      origins.add(new URL(origin).origin);
    }
    // Keep the Blob completion webhook and public cron outside Clerk middleware.
    const middleware = clerkMiddleware({ authorizedParties: Array.from(origins) });
    app.use((req, res, next) => {
      if (req.path === "/api/cron/refresh-feed" ||
          (req.path === "/api/uploads/request-url" && req.body?.type === "blob.upload-completed")) {
        return next();
      }
      return middleware(req, res, next);
    });
    return;
  }
  if (process.env.AUTH_PROVIDER === "auth0") {
    const required = [
      "AUTH0_ISSUER_BASE_URL",
      "AUTH0_BASE_URL",
      "AUTH0_CLIENT_ID",
      "AUTH0_CLIENT_SECRET",
      "AUTH0_SECRET",
    ];
    const missing = required.filter((name) => !process.env[name]);
    if (missing.length > 0) {
      throw new Error(`Missing required Auth0 configuration: ${missing.join(", ")}`);
    }

    app.set("trust proxy", 1);
    app.use(
      auth0Middleware({
        issuerBaseURL: process.env.AUTH0_ISSUER_BASE_URL,
        baseURL: process.env.AUTH0_BASE_URL,
        clientID: process.env.AUTH0_CLIENT_ID,
        clientSecret: process.env.AUTH0_CLIENT_SECRET,
        secret: process.env.AUTH0_SECRET,
        authRequired: false,
        authorizationParams: {
          response_type: "code",
          scope: "openid profile email",
        },
        routes: {
          login: "/api/login",
          logout: "/api/logout",
          callback: "/api/callback",
          postLogoutRedirect: "/",
        },
      }),
    );
    return;
  }

  app.set("trust proxy", 1);
  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());

  const config = await getOidcConfig();

  const verify: VerifyFunction = async (
    tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers,
    verified: passport.AuthenticateCallback
  ) => {
    const user = {};
    updateUserSession(user, tokens);
    await upsertUser(tokens.claims());
    verified(null, user);
  };

  // Keep track of registered strategies
  const registeredStrategies = new Set<string>();

  // Helper function to ensure strategy exists for a domain
  const ensureStrategy = (domain: string) => {
    const strategyName = `replitauth:${domain}`;
    if (!registeredStrategies.has(strategyName)) {
      const strategy = new Strategy(
        {
          name: strategyName,
          config,
          scope: "openid email profile offline_access",
          callbackURL: `https://${domain}/api/callback`,
        },
        verify
      );
      passport.use(strategy);
      registeredStrategies.add(strategyName);
    }
  };

  passport.serializeUser((user: Express.User, cb) => cb(null, user));
  passport.deserializeUser((user: Express.User, cb) => cb(null, user));

  app.get("/api/login", (req, res, next) => {
    ensureStrategy(req.hostname);
    passport.authenticate(`replitauth:${req.hostname}`, {
      prompt: "login consent",
      scope: ["openid", "email", "profile", "offline_access"],
    })(req, res, next);
  });

  app.get("/api/callback", (req, res, next) => {
    ensureStrategy(req.hostname);
    passport.authenticate(`replitauth:${req.hostname}`, {
      successReturnToOrRedirect: "/",
      failureRedirect: "/api/login",
    })(req, res, next);
  });

  app.get("/api/logout", (req, res) => {
    req.logout(() => {
      res.redirect(
        client.buildEndSessionUrl(config, {
          client_id: process.env.REPL_ID!,
          post_logout_redirect_uri: `${req.protocol}://${req.hostname}`,
        }).href
      );
    });
  });
}

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  if (useClerk()) {
    const session = getAuth(req);
    if (!session.userId || !session.sessionId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    try {
      const profile = await clerkClient.users.getUser(session.userId);
      const { email } = verifiedIdentity(profile);
      const user = await authStorage.resolveClerkUser(profile);
      // The app's immutable database ID, not the Clerk subject, owns all data.
      (req as any).user = { claims: { sub: user.id, email } };
      return next();
    } catch {
      // Never log identity claims, tokens, or private profile information.
      return res.status(403).json({ message: "Unable to link account. Verify your primary email or contact support." });
    }
  }
  if (process.env.AUTH_PROVIDER === "auth0") {
    const oidc = (req as any).oidc;
    if (!oidc?.isAuthenticated?.() || !oidc.user?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    try {
      const user = await authStorage.resolveAuth0User(oidc.user);
      (req as any).user = {
        claims: { sub: user.id, email: user.email },
        auth0Sub: oidc.user.sub,
      };
      return next();
    } catch (error) {
      console.error("Auth0 account linking failed:", error);
      return res.status(403).json({
        message: "Sign in with a verified email address to access your account.",
      });
    }
  }

  const user = req.user as any;

  if (!req.isAuthenticated() || !user.expires_at) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const now = Math.floor(Date.now() / 1000);
  if (now <= user.expires_at) {
    return next();
  }

  const refreshToken = user.refresh_token;
  if (!refreshToken) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  try {
    const config = await getOidcConfig();
    const tokenResponse = await client.refreshTokenGrant(config, refreshToken);
    updateUserSession(user, tokenResponse);
    return next();
  } catch (error) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
};
