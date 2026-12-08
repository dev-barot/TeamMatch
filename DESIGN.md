# DESIGN.md
Uses only terms from [UBIQUITOUS_LANGUAGE.md](UBIQUITOUS_LANGUAGE.md). Every `file:line` below is verified by `npm run check:docs`.

## Five rules the product enforces
1. **R1 — One live Application.** A Student has at most one Pending or Accepted Application per Project. They may apply again only after a Rejection or Withdrawal, and that creates a new Application.
2. **R2 — Only the owner acts.** A Student edits only their own Profile; only a Project's Creator can edit it, close it, invite Applicants, or decide on Applications (`applied`); only an invited Student can respond to an Invitation (`invited`); only an Admin can reach admin routes.
3. **R3 — Positions never overfill.** Accepted Members in a Position never exceed its headcount. A Project becomes Filled when every Position is full and reopens to Open when a Member withdraws. Closing a Project (by Creator or Admin) rejects all Pending Applications with reason `project_closed`.
4. **R4 — Every Match is explained.** Each point in a Match Score has a Match Reason; at most five Reasons are shown, highest points first; equal scores are ordered deterministically. Skill Gaps and Working Style fit are judged only against Members, never Applicants.
5. **R5 — Verify before acting.** A Student without Email Verification can browse Projects, but cannot create a Project, submit an Application, start a Conversation, or file a Report.

## Three design decisions

### D1 — Separate Application aggregate instead of embedding inside Project (SRP)
- **Principle:** Single Responsibility Principle (SRP) & Aggregate Boundary.
- **Where:** `server/src/domain/applications/Application.js:8` and `server/src/infrastructure/mongo/schemas/ApplicationModel.js:24`.
- **Before:** Storing an `applicants[]` array directly inside each `Project` document.
- **Why changed:** MongoDB cannot enforce a partial unique constraint inside an embedded array under concurrent requests, risking duplicate live Applications. Moving `Application` into its own aggregate (`6379588`, `e509064`) lets the database enforce Rule R1 atomically via a partial unique index on `(projectId, studentId)` and keeps Project documents small and clean.

### D2 — Pluggable Scoring Rules with centralized Scoring Weights (OCP)
- **Principle:** Open/Closed Principle (OCP).
- **Where:** `server/src/domain/matching/MatchingEngine.js:27`, `server/src/domain/matching/weights.js:10`, and `server/src/domain/matching/rules/index.js:20`.
- **Before:** One scoring function with nested `if` chains and hardcoded point values scattered inside branches (and early unbounded `+15` per skill gap math).
- **Why changed:** Adding, removing, or tuning a rule (for example, removing timezone matching or scaling skill-gap and availability weights in `08e9e4c` / `e4a5b9b`) used to require editing the engine itself. Isolating each rule into its own file and keeping all numbers in `weights.js` lets us plug in or remove rules without changing `MatchingEngine` — guarded by `server/test/unit/rules.test.js:17` and `server/test/unit/matching.test.js:170`.

### D3 — Domain and Use Cases depend only on Ports / Seams (DIP)
- **Principle:** Dependency Inversion Principle (DIP) & Testability Object Seams.
- **Where:** `server/src/ports/PasswordHasher.js:5`, `server/src/application/identity/LogIn.js:4`, `server/src/ports/RealtimePublisher.js:5`, and `server/src/infrastructure/socket/SocketGateway.js:11`.
- **Before:** Business logic imported `bcrypt`, `jsonwebtoken`, `nodemailer`, or `socket.io` directly, and `app.js` / `AdminDashboard.jsx` wired dependencies inline.
- **Why changed:** Direct infrastructure imports forced tests to hit real databases, networks, or clocks. Defining ports (`StudentRepository`, `Mailer`, `PasswordHasher`, `RealtimePublisher`, `Clock`), extracting composition wiring (`f7aaab6`, `6b04988`), and passing fakes/stubs via constructors lets core rules run fast and deterministically with zero external servers.

## Boundary
Core business logic (`server/src/domain/` and `server/src/application/`) stops at `server/src/ports/`. Everything outside — Express routes (`server/src/http/`), MongoDB/Mongoose, Socket.IO, SMTP/Brevo email, `bcrypt`, and JWT — lives in `infrastructure/` or `http/`.
- **What this protects us from:** Swapping the database, transport library, or email provider requires zero changes to core domain rules.
- **Automated guard:** Enforced by ESLint `no-restricted-imports` at `server/eslint.config.js:22`.

## AI use
- **Tools & Usage:** Used Antigravity AI to scaffold the clean-architecture skeleton, implement rule tests and boundary checks, build the React dashboard views and standardized `SkillSelector`, audit code smells and test gaps (Phase 0), and check documentation line citations.
- **Rejected AI suggestions (tracked in [docs/AI-LOG.md](docs/AI-LOG.md) and [docs/REJECTED-DECISIONS-AND-EVOLUTION.md](docs/REJECTED-DECISIONS-AND-EVOLUTION.md)):**
  - Rejected embedding `applicants[]` inside Project (kept separate `Application` aggregate for R1 safety).
  - Rejected refactoring large UI files (`App.jsx`, `AdminDashboard.jsx`) before building a Phase 0 test safety net.
  - Rejected module-level test monkeypatching (`vi.mock` / patching global `fetch`) and TCP socket tests inside `npm run test:unit`; chose explicit Object Seams and socket-free unit/usecase runs instead.
