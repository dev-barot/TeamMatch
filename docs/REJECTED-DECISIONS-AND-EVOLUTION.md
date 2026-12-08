# How TeamMatch Evolved From Day 1 to Today (Module-Wise)

This document compares our original roadmap in `docs/00-EXECUTION-PLAN.md` and early module plans against the full development history and the current working application—not just the AI conversation notes (`docs/AI-LOG.md`). From Day 1 through team commits, UI overhauls, cloud deployment fixes, and live user-flow testing, almost every module was challenged, partially rejected, redesigned, and refined block by block.

---

## Module 0: Foundation, Deployment, and Platform Naming

Our original plan targeted local testing with a simple Resend-or-console email stub, a clean server skeleton, and an earlier platform label ("AI-Assisted"). Real deployment on Railway and team code growth forced multiple architectural and infrastructure pivots.

* **Rejected / Changed:** Resend-only email stub and keeping all server startup wiring inside one growing application file. **Instead:** Adopted Nodemailer SMTP plus a Brevo HTTPS API mailer with timeouts (for reliable cloud delivery), added Cloud MongoDB Atlas support with automatic in-memory fallback, and split server wiring cleanly into modular setup helpers.
* **Rejected:** Letting business rules import database or web libraries directly. **Instead:** Kept core rules completely independent so changes stay isolated and testable offline.
* **Rejected / Changed:** Early Railway build errors (missing Vite build dependency, wrong Node version, and root API message blocking the web app) and legacy "AI-Assisted" naming. **Instead:** Pinned Node 22, served the built React app properly in production, cleaned workspace scripts, and rebranded the platform to **Smart Team Formation Platform**.
* **Rejected / Changed:** Splitting large UI files blindly before tests existed. **Instead:** Kept strict backend rule boundaries from Day 1, built automated safety-net tests first, and then broke monolithic screens into focused components.

---

## Module 1: Identity, Verification, and Student Profiles

Initial identity flows used generic link-style verification assumptions, blocked public email providers, asked for student timezones, relied on free-text skills, and went through multiple full visual and usability redesigns before stabilizing.

* **Rejected / Changed:** Multi-step manual/link verification and blocking public emails like Gmail. **Instead:** Switched to an in-app **4-digit email PIN** verification flow with automatic approval upon verification, kept open registration, and introduced an optional **Campus Verified** badge for recognized university domains (without leaking private emails).
* **Rejected / Changed:** Asking for student timezones, trusting admin email strings as a shortcut, and using free-text skill inputs. **Instead:** Removed timezone fields (campus users share one time zone), restricted admin privileges strictly to account role, and built a standardized searchable skill dropdown.
* **Rejected / Changed:** Old profile page clutter ("How your profile helps matching" helper cards, emojis, and misleading "complete your bio to improve matches" text while hiding bios from everyone else). **Instead:** Simplified the profile layout, replaced emojis with clean vector icons, fixed auto-close behavior on save, displayed bios where team leads review applicants and recommendations, and updated the bio prompt copy honestly.

---

## Module 2: Projects, Positions, and Discovery (Explore vs. Projects)

In early builds, Explore and Projects lived under overlapping gallery screens (including an old shared gallery component) with static placeholder tags, generic workload text, cropped card heights, and live bugs around seat counting and empty AI matches.

* **Rejected / Changed:** The original top-navbar `ProjectsGallery` layout and two near-identical project-browsing tabs. **Instead:** Deleted `ProjectsGallery`, split discovery cleanly into **Explore** (for finding teams) and **My Projects & Teams** (for projects you lead and teams you joined), and excluded a creator's own projects from their Explore feed.
* **Rejected / Changed:** Static card badges (`Semester`, `Campus / Remote`), generic `LOW / MEDIUM / HIGH` labels, truncated 3-option role lists, cropped card heights, and a phantom extra seat in capacity totals. **Instead:** Switched to real weekly hour labels (`<10 hrs`, `10–20 hrs`, `20+ hrs`), synced all six specialties (`Frontend`, `Backend`, `ML`, `DevOps`, `UI/UX`, `Other`), aligned cards dynamically without cutting text, and fixed seat math (`Positions (filled/total)`).
* **Rejected / Changed:** An infinite loading loop whenever a student's AI matches list returned empty, plus unpaginated long project lists. **Instead:** Stopped repeated empty-match requests and added unified `5 / 10 / 15` pagination across Explore and My Projects.

---

## Module 3: Applications, Invitations, and Team Formation

The original requirements embedded applicants inside Project records, omitted a "Withdrawn" state, left pending applicants untouched when projects closed (`DECISIONS.md` initially avoided auto-rejects), and hard-blocked cross-specialty invites. Live multi-account testing uncovered several additional workflow dead ends.

* **Rejected / Changed:** Embedding an `applicants[]` array inside Project documents and blocking students from withdrawing or leaving teams. **Instead:** Separated Applications into independent records for safe concurrency, added **Withdrawn** status, and added **Withdraw** / **Leave Team** actions across Applications, Joined Teams, and Project Details (automatically reopening seats).
* **Rejected / Changed:** Leaving pending applicants hanging when a creator closes a project, or blocking creators from inviting candidates whose profile specialty differed from an open seat. **Instead:** Updated project closure (by creator or admin) to reject pending applications with alerts, added a `"Position Full"` guard + intentional `"Reject Remaining Pending"` bulk action, and converted cross-specialty invite blocks into an advisory warning note.
* **Rejected / Changed:** Internal rule codes (`R1–R5`) inside user error banners, dead `...` card buttons, unclickable invite cards, case-sensitive `accepted` filters hiding joined teams, no team roster preview, and treating creator invitations like student applications during bulk reject or Project Details checks. **Instead:** Removed internal rule labels and dead buttons, normalized statuses case-insensitively, added **Team Members** views, made invites clickable with Accept/Decline controls in Project Details, kept invitations excluded from creator decisions, and synced local/parent state after withdrawals.

---

## Module 4: Explainable AI Matching Engine

Early matching logic included timezone proximity, fixed `+15` rewards per skill gap, binary `+10` availability bonuses, weak 10-point noise in AI recommendations, Platform Admin accounts appearing as team candidates, and frontend/backend field mismatches (`score` vs `totalScore`).

* **Rejected / Changed:** Hardcoded scattered weights, the `timezoneClose` scoring rule, unbounded `+15` per-skill bonuses (which caused impossible scores like `142%`), and binary availability awards. **Instead:** Centralized all weights in one file, dropped timezone scoring, capped skill-gap points within a 15-point budget (`0–100` max), and made availability scoring proportional to weekly hours.
* **Rejected / Changed:** Recommending Platform Admin accounts, filling **AI Matches** / **Best Match** with weak 10-point results, showing partial points on **All Projects** cards, and linking Home's `See all` to All Projects. **Instead:** Filtered admins out of candidate matching, set a `25`-point minimum threshold for AI recommendations, capped Home Best Matches at 2 cards, wired `See all` directly to **AI matches**, and reserved point breakdowns for AI Matches so visible numbers sum cleanly.

---

## Module 5: Real-Time Messaging and Notifications

The first implementation opened a separate floating chat popup (`ChatModal`), fetched notifications only when the page first mounted, lacked message previews and recipient fields, left read items in the bell dropdown, and kept part of the Messages screen on temporary local state.

* **Rejected / Changed:** Static mount-only notification fetching, unclickable bell alerts without previews, lingering read alerts after `Mark all read`, and separate popup chat windows. **Instead:** Wired live Socket.IO notification updates with message previews, cleared read notifications cleanly (with an optional history toggle), made alerts route directly to the target screen, and unified messaging inside the **Messages** tab.

---

## Module 6: Admin Portal, Moderation, and Safety

Admin governance started as a basic portal button and modal, expanded into a huge 2,200+ line command dashboard containing mock Broadcasts, temporary browser audit logs, static health percentages, internal `R1–R7` labels, and loose email-based admin checks—before being hardened into a real moderation tool.

* **Rejected / Changed:** Checking admin access via hardcoded emails, allowing admins to deactivate themselves or fellow admins, missing conflict checks on duplicate closures/reviews, and letting unverified accounts submit conversation reports. **Instead:** Enforced strict role-only permissions at both route and business levels, blocked self/admin deactivation, returned clear `409` conflicts, and enforced email verification on all reporting endpoints.
* **Rejected / Changed:** Placeholder **Broadcasts** tabs, browser-only audit logs, fake static system-health metrics, and unpaginated moderation queues. **Instead:** Deleted Broadcasts, persisted real **Audit Logs** to the database with CSV export, added dynamic health calculations, wired **Report** buttons into projects/applicants/chats, split the monolithic dashboard into focused tabs, and added `5 / 10 / 15` pagination.

---

## Module 7: Interface Theme, Shell Architecture, and Dashboard Polish

The original M7 spec focused on a standard responsive top Navbar, `ProjectsGallery`, and light CSS helpers. Mid-way through building, the entire frontend shell, visual language, and layout behavior were overhauled.

* **Rejected / Changed:** Generic top Navbar + Clean SaaS gallery shell, a monolithic 2,200-line root `App.jsx`, stretched empty Home Activity columns, non-working `View all` buttons, and static pagination after filtering. **Instead:** Rebuilt the interface into a **Geometric Architectural** design system with a collapsible sidebar dashboard (`DashboardShell`), a 3-slide Landing showcase, compacted Home Activity with an **All Activity** modal, extracted modular components (`App.jsx` + `landing/`), purged seeded test clutter before manual QA, and reset pagination to Page 1 whenever search or filters change.

---

## Modules 8–10: Seed Data, Testing Discipline, and Documentation Verification

Early seed scripts broke domain uniqueness rules, early tests chained five lifecycle steps together, mocked global browser APIs (`fetch`, timers), and mixed network-socket tests with fast unit tests.

* **Rejected / Changed:** Generating duplicate active applications in Module 8 seed data, multi-step chained lifecycle tests, global monkeypatching / `setTimeout` delays in UI tests, and mixing socket-binding HTTP tests into `npm test`. **Instead:** Enforced production domain rules inside seed data (tagging seeded records cleanly), split tests into single-Act specification checks with boundary tables and injected test seams, separated fast socket-free `npm test` (unit + usecases + 65 client Vitest specs) from `test:http`, and expanded `check:docs` to verify every code citation and banned-word check across docs.
