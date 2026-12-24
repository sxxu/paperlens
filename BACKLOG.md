# Backlog — PaperLens

Initial triage 2026-12-23. Proposed priorities for owner review, not auto-authorized implementation. Reconcile current PRs/issue state before starting; avoid duplicate tickets. P0 = protect data/unblock release, P1 = next important work, P2 = follow-up.

| ID | Priority | Outcome | Acceptance evidence |
|---|---|---|---|
| PAP-01 | P0 | Review pending Clerk auth/build migration PR #1 separately from docs. | Verify verified-email linking, session/account ownership, callbacks, builds and no lost papers/chats. |
| PAP-02 | P0 | Validate source/target migration parity and private PDF access before any cutover. | Synthetic authenticated upload/download; counts and ownership, Blob paths, restore plan, isolated preview; never expose user data. |
| PAP-03 | P1 | Confirm cron/feed refresh, environment scoping and API cost controls. | Authorized synthetic smoke with bounded spend and no duplicate feed items. |
| PAP-04 | P2 | Add repeatable regression tests for auth, storage, record mapping and paper-analysis output. | No live calls in routine test suite; retain output provenance. |

For new items record owner goal, priority, acceptance checks and dependencies; mark done only with a linked change and verification. Keep the active list short; use GitHub issues/PRs for detailed history.
