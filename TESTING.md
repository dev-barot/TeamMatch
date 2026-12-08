# TESTING.md

## Five Core Rules — Test Coverage Map

| Rule | Test file:line | If untested — what stops you |
|---|---|---|
| **R1 — One live Application** | `server/test/integration/applications.test.js:137`<br>`server/test/integration/applications.test.js:154` | A Student could spam duplicate Pending Applications for the same Project or be blocked from re-applying after a Rejection. |
| **R2 — Only the owner acts** | `server/test/unit/identity.test.js:162`<br>`server/test/unit/projects.test.js:220`<br>`server/test/integration/applications.test.js:186`<br>`server/test/unit/usecases.test.js:139`<br>`server/test/unit/moderation.test.js:111`<br>`server/test/integration/moderation.test.js:124` | Any logged-in Student could edit another Student's Profile, close someone else's Project, accept/reject Applicants they don't own, or open `/admin/*` moderation routes. |
| **R3 — Positions never overfill** | `server/test/unit/projects.test.js:39`<br>`server/test/integration/applications.test.js:202`<br>`server/test/integration/applications.test.js:237`<br>`server/test/integration/applications.test.js:294`<br>`server/test/integration/projects.test.js:247`<br>`server/test/integration/moderation.test.js:260` | Parallel acceptances could exceed Position headcount, Projects would fail to transition `Open -> Filled` or reopen on Member withdrawal, and closed Projects could leave stale Pending Applications. |
| **R4 — Every Match is explained** | `server/test/unit/matching.test.js:11`<br>`server/test/unit/matching.test.js:48`<br>`server/test/unit/matching.test.js:68`<br>`server/test/unit/rules.test.js:17`<br>`client/src/test/MatchScoreBadge.test.jsx:18` | Match Scores could show unexplainable numbers, rank non-deterministically, leak Applicants into Skill Gap scoring, or break the UI match badge without Reasons. |
| **R5 — Verify before acting** | `server/test/unit/identity.test.js:169`<br>`server/test/integration/projects.test.js:80`<br>`server/test/integration/applications.test.js:120`<br>`client/src/test/ApplyModal.test.jsx:61` | Unverified emails could bypass signup verification to post spam Projects or apply to Teams from either the API or the Apply modal. |

## Summary
- **How many of the 5 rules are tested:** **5 of 5 rules** have automated unit, use-case, and UI tests.
- **One test I would call weak (and why):** `server/test/unit/module8-seed.test.js:21` (*"M8: matching benchmark fixture contains 20 handcrafted cases"*) only checks that `matching-cases.json` has 20 objects with `student`, `project`, and `expectedRank` keys — it never runs `MatchingEngine` against those cases, so all 20 benchmark rankings could break and this test would still pass. *(The earlier weak multi-Act test in `server/test/integration/identity.test.js:33` was split into single-Act tests during Phase 1.)*
- **Test suites separation (socket-free vs HTTP):**
  - `npm test` runs server unit + in-memory use-case suites and client Vitest UI suites **with zero network sockets, clocks, or live databases**.
  - `npm run test:http -w server` runs the Express Supertest suites separately (used in CI and local full checks).
  - `npm run test:coverage -w server` reports server line and branch coverage (`test/` excluded) to highlight untested gaps rather than acting as a pass/fail gate.

## Run Tests
```bash
# Socket-free workspace tests (server unit + use cases, client Vitest)
npm test

# Individual suites
npm run test:unit -w server
npm run test:usecases -w server
npm run test:http -w server
npm run test:coverage -w server
npm test -w client
```
