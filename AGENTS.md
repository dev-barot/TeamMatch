# AGENTS.md — TeamMatch

Instructions for AI coding agents working in this repository.

## Project Overview
TeamMatch is an AI-assisted team formation platform with a Node/Express + MongoDB backend (`server/`) and a React + Vite frontend (`client/`).

## Domain Vocabulary
- The authoritative vocabulary lives in [UBIQUITOUS_LANGUAGE.md](UBIQUITOUS_LANGUAGE.md).
- Always use the canonical terms (`Account`, `Account Type`, `Student`, `Admin`, `Specialty`, `Position`, `Project`, `Creator`, `Application`, `Origin`, `Applicant`, `Member`, `Match`, `Match Score`, `Match Reason`, `Scoring Rule`, `Scoring Weights`, `Report`, `Campus Verified`).
- Avoid banned aliases listed in `UBIQUITOUS_LANGUAGE.md` (such as `role`, `user`, `candidate`).

## Architecture & Boundaries
- **Server (`server/src/`):** Hexagonal / Clean Architecture:
  - `domain/` and `application/` may depend only on `ports/` — never import `infrastructure/` or `http/` directly (enforced by ESLint `no-restricted-imports` in `server/eslint.config.js`).
  - Matching scoring constants and thresholds live exclusively in `server/src/domain/matching/weights.js` (no magic numbers > 1 inside `server/src/domain/matching/rules/`).
  - Core business rules (R1–R5) and design decisions (D1–D3) are documented in [DESIGN.md](DESIGN.md).
- **Client (`client/src/`):** State-driven React SPA in `App.jsx` with API wrappers in `client/src/api/` and feature modules in `client/src/features/`.

## Project Constraints & Docs
- IT643 evaluation requires four root files kept in sync with the code:
  1. [README.md](README.md)
  2. [UBIQUITOUS_LANGUAGE.md](UBIQUITOUS_LANGUAGE.md)
  3. [DESIGN.md](DESIGN.md)
  4. [TESTING.md](TESTING.md)
- Record significant architectural decisions and rejected AI suggestions in [docs/AI-LOG.md](docs/AI-LOG.md).
- Never leave stale `file:line` citations in `DESIGN.md` or `TESTING.md`.

## Verification Before Finishing
Run these checks after code or doc edits:
```bash
npm test                     # server unit + usecase tests and client Vitest
npm run test:http -w server  # server HTTP integration suites
npm run lint                 # server ESLint + client oxlint
npm run build                # production Vite client build
npm run check:docs           # verifies every file:line citation in DESIGN.md & TESTING.md
```
