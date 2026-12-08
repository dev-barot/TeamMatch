# TeamMatch — AI-Assisted Team Formation Platform

> **Live Deployment:** https://teammatch-production-00324d25.up.railway.app

TeamMatch connects **Students** looking to form project teams across campuses. **Creators** post **Projects** with specific **Positions** and **Required Skills**; verified **Students** apply or receive invitations; and a deterministic, explainable **Match** engine ranks **Projects** and **Students** with transparent, point-by-point **Match Reasons**.

---

## Key Features

- **Account & Campus Trust:** Email PIN verification (Rule R5), **Campus Verified** badges for institutional domains, and structured **Student Profiles** (Skills, Specialty, Weekly Availability, Working Style).
- **Projects & Strict Team Capacity:** Create, browse, filter, and close **Projects** with atomic **Position** headcount enforcement (Rule R3). Projects automatically transition `open ↔ filled` as seats fill or members withdraw, and closing a project rejects pending **Applications** with `project_closed`.
- **Explainable Matching Engine:** Pluggable **Scoring Rules** with centralized **Scoring Weights** (`0–100` **Match Score**) and up to 5 human-readable **Match Reasons** (Rule R4) for both student-to-project discovery and creator-to-student recommendations.
- **Realtime Messaging & Notifications:** One-to-one **Conversations**, **Messages**, and instant **Notifications** powered by Socket.IO.
- **Moderation & Admin Governance:** Student-submitted **Reports** on Students or Conversations, plus an **Admin** dashboard for account verification/deactivation, project closure, report review, and pagination (Rule R2).

---

## Architecture

TeamMatch follows **Hexagonal (Clean) Architecture** on the backend:

```text
server/src/
├── domain/          # Pure entities, aggregates, business rules (R1–R5), and Scoring Rules
├── application/     # Use cases orchestrating domain logic via ports
├── ports/           # Interfaces (Repositories, Mailer, PasswordHasher, TokenSigner, RealtimePublisher)
├── infrastructure/  # MongoDB/Mongoose & In-Memory adapters, JWT, Bcrypt, Brevo/SMTP, Socket.IO
└── http/            # Express routes, DTOs (Zod), auth/admin/verified middleware, composition root

client/src/
├── api/             # REST & Socket.IO client wrappers
├── components/      # Shared UI components (Navbar, PaginationBar, VerificationBadge, SkillSelector)
└── features/        # Auth, Dashboard views, Projects, Applications, Matching, Messaging, Moderation, Admin
```

Core business logic (`domain/` and `application/`) has zero direct imports from `infrastructure/` or `http/`, enforced automatically by ESLint (`no-restricted-imports`).

---

## Quick Start (≤ 5 commands)

```bash
git clone https://github.com/dev-barot/TeamMatch.git && cd TeamMatch
cp server/.env.example server/.env      # configure MONGODB_URI, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET
npm install
npm run seed -w server                   # optional: seed demo Students, Projects, and Matches
npm run dev                              # starts server (:4000) and client (:5173)
```

> **Note:** If `MONGODB_URI` is omitted or unavailable in local development, the server falls back to in-memory repositories automatically.

---

## Verification & Scripts

| Command | Description |
|---|---|
| `npm test` | Run server unit + use-case tests (Jest) and client component tests (Vitest) |
| `npm run test:http -w server` | Run server HTTP integration suites (Supertest) |
| `npm run test:coverage -w server` | Generate server test coverage report |
| `npm run lint` | Run server ESLint (architecture boundaries) and client `oxlint` |
| `npm run build` | Build production client bundle (`client/dist`) |
| `npm run check:docs` | Verify every `file:line` citation in `DESIGN.md` and `TESTING.md` |

---

## Documentation

| Document | Purpose |
|---|---|
| [UBIQUITOUS_LANGUAGE.md](UBIQUITOUS_LANGUAGE.md) | Canonical domain vocabulary and ambiguity rulings |
| [DESIGN.md](DESIGN.md) | Core business rules (R1–R5), design decisions (D1–D3), ports boundary, and AI usage |
| [TESTING.md](TESTING.md) | Rule-to-test traceability matrix, weakest-test critique, and honest gaps |
| [AGENTS.md](AGENTS.md) | Repository instructions and verification checklist for AI coding agents |
| [docs/AI-LOG.md](docs/AI-LOG.md) | Architectural decision log and rejected AI suggestions |
