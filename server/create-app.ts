import express, { type Express, type NextFunction, type Request, type Response } from "express";
import { createServer, type Server } from "http";
import { registerRoutes } from "./routes";
import { serveStatic } from "./static";

declare module "http" {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

export function createHttpServer(app: Express): Server {
  return createServer(app);
}

export async function configureApp(
  app: Express,
  httpServer: Server,
  options: { serverless?: boolean } = {},
): Promise<void> {
  app.set("trust proxy", 1);
  app.use(
    express.json({
      verify: (req, _res, buf) => {
        req.rawBody = buf;
      },
    }),
  );
  app.use(express.urlencoded({ extended: false }));

  app.use((req, res, next) => {
    const start = Date.now();
    const path = req.path;
    let capturedJsonResponse: Record<string, any> | undefined;

    const originalResJson = res.json;
    res.json = function (bodyJson, ...args) {
      capturedJsonResponse = bodyJson;
      return originalResJson.apply(res, [bodyJson, ...args]);
    };

    res.on("finish", () => {
      if (path.startsWith("/api")) {
        const duration = Date.now() - start;
        const suffix = capturedJsonResponse ? ` :: ${JSON.stringify(capturedJsonResponse)}` : "";
        console.log(`${new Date().toISOString()} [express] ${req.method} ${path} ${res.statusCode} in ${duration}ms${suffix}`);
      }
    });
    next();
  });

  await registerRoutes(httpServer, app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    console.error("Unhandled request error:", err);
    res.status(status).json({ message: status >= 500 ? "Internal Server Error" : err.message });
  });

  if (process.env.NODE_ENV === "production" || options.serverless) {
    serveStatic(app);
  } else {
    const { setupVite } = await import("./vite");
    await setupVite(httpServer, app);
  }
}
