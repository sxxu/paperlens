# Architecture — PaperLens

- `client/src/`: React/Vite/TypeScript UI; dashboard, feed, paper detail, upload and auth.
- `server/routes.ts`, `storage.ts`, `db.ts`, `create-app.ts`: Express API, Drizzle/Postgres persistence and provider wiring.
- `server/replit_integrations/`: auth, object storage (including Vercel Blob), chat and batch processing; `shared/models/`: shared data contracts.
- `server/curated-papers.ts`, `scheduler.ts`, `seed-news.ts`, `semantic-scholar.ts`: feed and enrichment. `vercel.json` defines the refresh cron; actual runtime enablement is unverified.
- [MIGRATION.md](MIGRATION.md) is the main-branch Replit→Vercel/Neon/Auth0/private Blob transfer guide; [replit.md](replit.md) is historical context. Open PR #1 proposes Clerk/auth/build changes; do not confuse that branch with main.

## Invariants

Never commit uploaded PDFs, migration-bundle, user emails, chat contents, API keys or auth tokens. Keep private Blob reads owner-scoped, verify accounts before linking, no unauthenticated PDF access, no destructive production tests, and bound OpenAI/feed API costs.

For current delivery status see [STATUS.md](STATUS.md). Update this page when responsibilities, data flows or dependencies materially change. Avoid treating open proposals as implemented architecture.
