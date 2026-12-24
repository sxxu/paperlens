# Decisions — PaperLens

Baseline recorded 2026-12-23 from the reviewed repository. The following are observed design constraints/current choices or explicit operating recommendations; no new architecture, runtime policy or deployment has been approved by creating this file.

## 001 — Use Vercel/Neon and private Blob on the migration path; preserve original IDs and ownership across import.

Status: documented baseline; revisit if requirements or evidence change.

## 002 — Auth0 is documented on reviewed main; Clerk is proposed by an open PR, not declared deployed here.

Status: documented baseline; revisit if requirements or evidence change.

## 003 — Keep original deployment and private transfer artifacts until approved verification; avoid duplicate feed rows and secrets in Git.

Status: documented baseline; revisit if requirements or evidence change.

## New decision format

Date / title; status (proposed, accepted, superseded); context; options and tradeoffs; selected decision and owner/reviewer; verification and migration/rollback; revisit trigger. Link canonical docs and do not duplicate old decisions.
