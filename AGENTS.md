# AGENTS.md — TeamMatch Engineering & Workflow Guide

Context, architecture boundaries, implementation workflow, and pre-/post-change checklists for any AI agent or developer working on **TeamMatch (Smart Team Formation Platform)**.

---

## 1. Project Snapshot & Domain Language
- **Stack:** Node.js / Express + MongoDB + Socket.IO (`server/`) and React + Vite SPA (`client/`).
- **Module Map (`docs/00-EXECUTION-PLAN.md`):** Organized as vertical slices (`M0` Foundation, `M1` Identity/Profile, `M2` Projects/Positions, `M3` Applications/Teams, `M4` Matching Engine, `M5` Messaging/Notifications, `M6` Admin/Moderation, `M7` Dashboard Polish, `M8` Seed/Benchmarks, `M9–M10` Evidence/Docs).
- **Ubiquitous Language:** Always use canonical terms from [UBIQUITOUS_LANGUAGE.md](UBIQUITOUS_LANGUAGE.md) across code, tests, UI copy, and docs (`Account`, `Account Type`, `Student`, `Admin`, `Specialty`, `Position`, `Project`, `Creator`, `Application`, `Origin`, `Applicant`, `Member`, `Match`, `Match Score`, `Match Reason`, `Scoring Rule`, `Scoring Weights`, `Report`, `Campus Verified`). Avoid banned aliases (`role`, `user`, `candidate` in domain logic).
- **Rules & Decisions:** Business rules (`R1–R5`) and architectural decisions (`D1–D3`) live in [DESIGN.md](DESIGN.md). Always identify which rule owns a behavior before changing code.

---

## 2. Architecture & Single Sources of Truth
- **Server (`server/src/` — Hexagonal / Clean Architecture):**
  - `domain/` and `application/` depend **only** on `ports/`. Never import Mongoose, Express, `jsonwebtoken`, `bcryptjs`, `nodemailer`, or `socket.io` directly into core business logic (enforced by ESLint `no-restricted-imports` in `server/eslint.config.js`).
  - `infrastructure/` implements repository, mail, auth, and socket adapters; `http/` wires Express composition (`createContainer.js`, `registerModules.js`), middleware, and routes.
  - Matching constants and scoring budgets belong exclusively in `server/src/domain/matching/weights.js` (zero magic numeric literals `> 1` inside `rules/`, enforced by `server/test/unit/rules.test.js`).
- **Client (`client/src/` — Feature-Sliced React SPA):**
  - `App.jsx` coordinates session state, modals, and cross-view refreshes; domain UI lives under `features/` (`landing/`, `dashboard/`, `projects/`, `applications/`, `messaging/`, `moderation/`, `profile/`, `admin/`).
  - HTTP/Socket clients live in `api/` (`client.js` and domain API wrappers).
  - Shared single sources of truth live in `constants/` (`skills.js`, `projectOptions.js`) and `components/ui/` (`SkillSelector.jsx`, `PaginationBar.jsx`, `VerificationBadge.jsx`, `Icons.jsx`). Reuse these instead of duplicating option lists or UI widgets.

---

## 3. Creation, Refactoring & Testing Discipline
Follow an incremental **Phase 0 -> Targeted Change -> Verify** workflow rather than large one-shot rewrites:

1. **Phase 0 First (Safety Net Before Refactoring):**
   - Never refactor a large module or multi-step workflow until fast, deterministic characterization tests pin its observable behavior.
2. **Observable Behavior, Single-Act Tests & Boundary Tables:**
   - Assert what callers and users observe, not internal formatting or implementation details (high resistance to refactoring).
   - Keep each test to **1 Arrange, 1 Act, explicit Asserts**, zero conditionals (`if`) inside tests, and rule-focused test names (`Rn: ...`).
   - Pin limits and partitions with `it.each(...)` on-point / off-point boundary tables (e.g., string lengths, capacity limits, proportional scoring thresholds).
3. **Explicit Object Seams Over Monkeypatching:**
   - Inject dependencies through constructor or component parameters (`api` / `*Service` props, `fetchFn`, `pinGenerator`, `idGenerator`, `confirmFn`, deferred promises).
   - Never rely on module-level `vi.mock()`, mutating `globalThis` / `process.env`, or `setTimeout` timers in unit tests.
4. **Fast Socket-Free Default Suites vs. TCP Integration Suites:**
   - Keep `npm test` fast and socket-free (`server` `test:unit` + `test:usecases`, and `client` Vitest).
   - Keep Express Supertest suites isolated under `npm run test:http -w server` (binds local ports; may report `EACCES` inside restricted sandboxes).
   - Use coverage (`npm run test:coverage -w server`, excluding `test/`) diagnostically to find untested branches, not as a vanity target.

---

## 4. Scoping Changes Cleanly & Avoiding Dead Code
Prevent long unintended ripple chains and codebase bloat on every task:

1. **Impact-Trace Before Editing:**
   - Locate the owning module (`domain`, `application`, `http`, or `features/`) and grep for callers/usages before modifying shared props, return shapes, or domain errors.
   - Change **only what the task needs**; keep unrelated files, comments, and behavior untouched.
2. **One Source of Truth — Never Clone Logic:**
   - Check `constants/`, `components/ui/`, domain aggregates, and `ports/` before adding helpers. Extract a shared helper or parameterize differences rather than copying logic across tabs or endpoints.
3. **Zero Dead Code & Orphaned UI:**
   - Whenever replacing or splitting an old component, tab, route, or helper, delete the unused code and update imports in the same change.
   - Never leave placeholder tabs, unlinked buttons, unpersisted mock handlers, or unused props behind.

---

## 5. General Product, Safety & UX Principles
Keep these cross-cutting invariants intact when adding or updating features:

- **Authorization & Trust Boundaries:** Enforce `R2` and `R5` inside domain/use-case logic as well as HTTP middleware. Rely strictly on canonical role/account-type fields—never email-string shortcuts—and never leak private credentials, raw IDs, or internal rule codes in user-facing UI errors.
- **State, Lifecycle & Real-Time Sync:** Handle enum/status comparisons consistently across server and client, respect distinct origin/ownership transitions, and synchronize dependent UI state cleanly after mutations (via returned server payloads, refresh triggers, or live socket events—not requiring manual page reloads).
- **Bounded Data & Explainability:** Keep queries paginated/bounded (`PaginationBar` / server limit clamping), reset pagination when search or filters change, and ensure computed scores/metrics remain bounded (`0–100`), deterministic, and transparently explained (`R4`).
- **Honest UI Contracts:** Every visible prompt, label, badge, and action must reflect real system behavior and permissions—no misleading copy, fake defaults, or non-functional controls.

---

## 6. Pre-Change Context Checklist
Before writing code for any request:
1. Identify the owning module (`M0–M10`), business rules (`R1–R5`), and affected callers across server and client.
2. Check existing seams, single-source catalogs, and domain invariants so edits stay minimal and localized.
3. Confirm existing tests cover the target behavior; add Phase 0 / boundary tests first if refactoring or fixing a tricky edge case.

---

## 7. Post-Change Verification & Documentation Gate
After every code or doc edit:
1. Run verification commands from `AI-Platform/`:
   ```bash
   npm test                     # server test:unit + test:usecases & client Vitest
   npm run lint                 # server ESLint + client oxlint (0 errors)
   npm run build                # production Vite client build
   npm run check:docs           # verifies every file:line citation in DESIGN.md & TESTING.md
   npm run test:http -w server  # Express Supertest suite (requires local socket binding)
   ```
2. Keep required project docs in sync when behavior, decisions, or line citations change:
   - [README.md](README.md), [UBIQUITOUS_LANGUAGE.md](UBIQUITOUS_LANGUAGE.md), [DESIGN.md](DESIGN.md), [TESTING.md](TESTING.md).
   - Log significant accepted or rejected architectural choices in [docs/AI-LOG.md](docs/AI-LOG.md).
