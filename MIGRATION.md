# Migrating PaperLens from Replit to Vercel & Neon

This repository contains the complete PaperLens web application, the curated paper catalog (including 2026 conference papers from RecSys, KDD, CIKM, SIGIR, The Web Conference, ICML, and NeurIPS), and scripts to transfer your existing database records and uploaded PDFs safely without putting any private data or secrets into GitHub.

> **Keep your Replit project running until you finish verifying the Vercel deployment.** The migration scripts only read from Replit and never delete or modify source data.

---

## 1. Set Up Services on Vercel

### A. Database (Neon PostgreSQL)
1. In your Vercel project, go to **Storage** and confirm your **Neon** PostgreSQL database is connected.
2. Verify that `DATABASE_URL` is present in **Settings -> Environment Variables**.

### B. Private PDF Storage (Vercel Blob)
1. In your Vercel project, go to **Storage -> Create Database -> Blob**.
2. Choose **Private** access (required because PaperLens stores user-uploaded PDFs behind authenticated per-user routes).
3. Attach it to your project so Vercel injects `BLOB_STORE_ID`. Enable **Add a read-write token env var** in the store connection for the existing browser upload handler and external migration script.

### C. Sign-In (Clerk)
Use the existing PaperLens application `app_3Nsv82r4KPRRmAesucJ0B3EJ1yR` in the Clerk Dashboard. No new Auth0 or Clerk application is needed. Enable verified email sign-in. Keep development keys for Preview and configure Clerk's production instance with an owned domain when publicly launching (Clerk production does not support `*.vercel.app`; use this URL only for development/testing); do not mix instances or share keys with another app. Use `https://paperlens-insights.vercel.app` for the Vercel deployment. Temporary Preview origins are restricted to Vercel's deployment/branch URLs.

Replit sessions and OAuth credentials cannot be reused. Import the legacy records **before** allowing sign-in to that database. The app links exactly one case-insensitive matching account only after Clerk confirms the primary email is verified via its Backend API. Existing internal IDs and foreign keys are retained. Duplicate email matches and links to another Clerk identity are rejected. Review the source accounts and their email ownership before enabling migration; records with missing or untrusted emails require manual verification. Existing Auth0 identity columns remain for rollback, but Vercel no longer uses Auth0.

### D. Environment Variables on Vercel
Add the following variables in **Vercel -> Project Settings -> Environment Variables** (see `.env.example` for reference):

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | Your Neon PostgreSQL connection string |
| `AUTH_PROVIDER` | `clerk` |
| `VITE_AUTH_PROVIDER` | `clerk` |
| `CLERK_PUBLISHABLE_KEY` | From selected Clerk instance |
| `VITE_CLERK_PUBLISHABLE_KEY` | Same public key |
| `CLERK_SECRET_KEY` | Clerk secret, sensitive/server-side only |
| `STORAGE_PROVIDER` | `vercel_blob` |
| `VITE_STORAGE_PROVIDER` | `vercel_blob` |
| `BLOB_READ_WRITE_TOKEN` | Auto-set when you attach a private Vercel Blob store |
| `ANTHROPIC_API_KEY` | Your Anthropic Claude Sonnet 5.6 API key |
| `ADMIN_EMAILS` | Comma-separated admin emails (for `/api/admin/*` routes) |
| `CRON_SECRET` | Random 32+ char string (protects `/api/cron/refresh-feed`) |

The Vercel build uses an explicit `api/index.ts` Express function and Vite `public` static output. It runs auth unit tests and TypeScript checking before bundling. Redeploy the Vercel project after saving environment variables so the Vite client picks up `VITE_STORAGE_PROVIDER=vercel_blob`.

---

## 2. Push the Database Schema to Neon

From your local machine (or any shell with Node 22+ and the Neon `DATABASE_URL`): verify Preview and Production target separate Neon branches and back up the target first. Apply the additive schema to Preview first; do not accept destructive schema changes. Use the original Replit checkout for export (its schema does not need the new Clerk column).

```bash
npm install
DATABASE_URL="<your-neon-database-url>" npm run db:push
```

---

## 3. Migrate Your Existing Accounts, Papers, Chats & Uploaded PDFs

### Step 1: Export from Replit (run inside your Replit Shell)
In the Replit Shell (where Replit's `DATABASE_URL` and Object Storage sidecar are already available):

```bash
npm run migrate:export
```

This writes a local `migration-bundle/` folder (gitignored) containing:
- `migration-bundle/data.json` — `users`, `papers`, `summaries`, `tags`, `news_items`, `feed_metadata`, `conversations`, and `messages`
- `migration-bundle/files/` — every uploaded PDF downloaded from Replit Object Storage

> **Security note:** `migration-bundle/` contains private user data. It is in `.gitignore` — never commit it to GitHub. Transfer it privately (for example, download it from Replit to your computer, then delete it after verification).

### Step 2: Import into Neon & Vercel Blob
From the machine holding `migration-bundle/`, inspect the counts and ensure no PDFs are missing. Target an empty database initialized with the new schema, before any Clerk sign-ins or feed seeding. Do not import into a populated database: numeric ID collisions can silently misassociate records. Back up the target first, and run:

```bash
DATABASE_URL="<your-neon-database-url>" \
BLOB_READ_WRITE_TOKEN="<your-vercel-blob-rw-token>" \
npm run migrate:import
```

What `migrate:import` does:
1. Uploads each exported PDF into your private Vercel Blob store under `paperlens/<sha256(userId)>/...`.
2. Inserts all users with their original `users.id` so every paper, summary, tag, and conversation stays attached to the right account.
3. Rewrites imported `papers.file_path` and `papers.file_url` to the new private Vercel Blob paths.
4. Imports all curated feed items (including existing AI analyses and citation counts) and resets PostgreSQL ID sequences.

### Step 3: Sync Any Newly Added Curated Papers
Run the feed sync script against Neon to add any new curated papers from `server/curated-papers.ts` without duplicating imported rows:

```bash
DATABASE_URL="<your-neon-database-url>" npm run feed:sync
```

*(If you are starting fresh without importing existing Replit data, you can skip Steps 1–2 and just run `db:push` followed by `feed:sync`.)*

---

## 4. Verify Before Cutover

1. Run `npm run test:auth`, `npm run check`, and `npm run build`. Deploy the feature branch to Preview with separate database and Blob credentials. Test logged-out private routes (401), same-email migration, duplicate/unverified-email rejection, sign-out/account switching, and cross-user paper/PDF/chat access (404/403). Do not merge until these pass.
2. Open your Vercel deployment URL and confirm the landing page renders.
2. Sign in via Clerk using the same verified email address as your Replit account:
   - Confirm `/api/auth/user` returns your profile.
   - Confirm your previously uploaded papers and their AI summaries appear in your library.
   - Open an imported PDF and confirm it loads through `/objects/...`.
3. Upload a new test PDF and verify that Vercel Blob upload + Anthropic Claude Sonnet 5.6 analysis + feed promotion complete cleanly.
4. Check the News Feed (`/news`) and confirm the 2026 conference papers are visible.
5. Test the protected cron route:
   ```bash
   curl -H "Authorization: Bearer <your-CRON_SECRET>" https://<your-vercel-domain>/api/cron/refresh-feed
   ```
6. Only after everything checks out on Vercel should you delete the temporary `migration-bundle/` directory and retire the Replit deployment.

## 5. AI entitlements and privacy
All Vercel analyses and chat use `claude-sonnet-5-6`. Verified Clerk owner stevenxu1994@gmail.com bypasses application quotas. Free users get 4 assessment attempts (uploads, retries or new curated assessments combined) and 20 chat requests per UTC calendar month. Cached completed assessments are returned without charging again; private uploads on Vercel are not automatically published to the public feed. The global free-user budget is $10/month; each request reserves $0.30 atomically before inference, settles documented token usage on success, and retains the reserve if billing is uncertain. Failed attempts consume quota conservatively. Existing data remains readable. Set Anthropic workspace spending limits separately. Apply the additive ai_usage table on an isolated Preview branch before testing. Never auto-run schema changes against an unverified database.
