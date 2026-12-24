# Runbook — PaperLens

## Local development and verification

Node >=22: `npm ci`, `npm run check`, `npm run build`, `npm run dev` using isolated local/test services. No test script is declared on reviewed main; add targeted regression coverage when changing behavior. Follow [MIGRATION.md](MIGRATION.md) only after confirming active auth provider/branch, target isolation, backup, write permissions and owner approval. Export is read-only on source; import, schema push and feed sync mutate target. Transfer bundles privately; never commit them. Test with synthetic accounts/PDFs and bounded model calls; verify production only after owner-approved release. Do not retire Replit until migration parity and recovery are confirmed.

## Release and incident handling

1. Confirm intended branch, diff, permissions and environment; favor local evidence and preview before production. Use existing repository release rules.
2. Record expected outcome and exact checks. Authentication, security, migrations and data changes require an isolated rehearsal, recovery/rollback plan, and proper approval.
3. Stop at a failed mandatory check, unexpected spend or any uncertainty about production data. Keep evidence redacted; after two unsuccessful repair attempts report blocker/owner action.
4. After approval and actual release, report deployed revision, smoke result and any outstanding checks. Do not mark a deployment verified based on a passing local build.
