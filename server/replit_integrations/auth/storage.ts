import { users, type User, type UpsertUser } from "@shared/models/auth";
import { db } from "../../db";
import { and, eq, isNull, sql } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { verifiedIdentity, chooseLegacyAccount, type ClerkProfile } from "./clerk-link";

// Interface for auth storage operations
// (IMPORTANT) These user operations are mandatory for Replit Auth.
export interface IAuthStorage {
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  resolveClerkUser(profile: ClerkProfile): Promise<User>;
  resolveAuth0User(profile: Record<string, unknown>): Promise<User>;
}

class AuthStorage implements IAuthStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async resolveClerkUser(profile: ClerkProfile): Promise<User> {
    const { subject, email } = verifiedIdentity(profile);
    return db.transaction(async (tx) => {
      // Serialize first sign-ins for the same identity/email across function instances.
      await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${"clerk-sub:" + subject}, 0))`);
      await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${"clerk-email:" + email}, 0))`);
      const [linked] = await tx.select().from(users).where(eq(users.clerkUserId, subject));
      if (linked) return linked;

      const candidates = await tx.select().from(users)
        .where(sql`lower(trim(${users.email})) = ${email}`).limit(2);
      const legacy = chooseLegacyAccount(candidates, subject);
      if (legacy) {
        const [updated] = await tx.update(users).set({
          clerkUserId: subject,
          firstName: profile.firstName ?? legacy.firstName,
          lastName: profile.lastName ?? legacy.lastName,
          profileImageUrl: profile.imageUrl || legacy.profileImageUrl,
          updatedAt: new Date(),
        }).where(and(eq(users.id, legacy.id), isNull(users.clerkUserId))).returning();
        if (!updated) throw new Error("Account already linked; retry.");
        return updated;
      }
      const [created] = await tx.insert(users).values({
        id: randomUUID(), clerkUserId: subject, email,
        firstName: profile.firstName, lastName: profile.lastName,
        profileImageUrl: profile.imageUrl,
      }).returning();
      return created;
    });
  }

  async resolveAuth0User(profile: Record<string, unknown>): Promise<User> {
    const subject = typeof profile.sub === "string" ? profile.sub : "";
    const email = typeof profile.email === "string" ? profile.email.trim() : "";
    const emailVerified = profile.email_verified === true;

    if (!subject || !email || !emailVerified) {
      throw new Error("Sign in with an Auth0 account that has a verified email address.");
    }

    const [linkedUser] = await db
      .select()
      .from(users)
      .where(eq(users.auth0Sub, subject));
    if (linkedUser) return linkedUser;

    const [existingUser] = await db
      .select()
      .from(users)
      .where(sql`lower(${users.email}) = ${email.toLowerCase()}`)
      .limit(1);

    const firstName = typeof profile.given_name === "string" ? profile.given_name : null;
    const lastName = typeof profile.family_name === "string" ? profile.family_name : null;
    const profileImageUrl = typeof profile.picture === "string" ? profile.picture : null;

    if (existingUser) {
      if (existingUser.auth0Sub) {
        throw new Error("This account is already linked to a different sign-in identity.");
      }

      const [linked] = await db
        .update(users)
        .set({
          auth0Sub: subject,
          firstName: firstName ?? existingUser.firstName,
          lastName: lastName ?? existingUser.lastName,
          profileImageUrl: profileImageUrl ?? existingUser.profileImageUrl,
          updatedAt: new Date(),
        })
        .where(and(eq(users.id, existingUser.id), isNull(users.auth0Sub)))
        .returning();

      if (!linked) {
        throw new Error("Could not link this sign-in identity. Please retry or contact support.");
      }
      return linked;
    }

    const [created] = await db
      .insert(users)
      .values({
        id: randomUUID(),
        auth0Sub: subject,
        email,
        firstName,
        lastName,
        profileImageUrl,
      })
      .returning();
    return created;
  }
}

export const authStorage = new AuthStorage();
