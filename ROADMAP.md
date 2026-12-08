# Campus Crew OS — Repository Audit & Transformation Roadmap

**Tagline:** One Campus. Every Opportunity. One Connected Ecosystem.  
**Audit Date:** December 8, 2026  

---

## 1. Existing Repository Audit

### 1.1 Tech Stack & Configuration Found
- **Framework:** Next.js `14.2.15` (App Router), React `18.3.1`, TypeScript `5.5.4`, Tailwind CSS `3.4.10`.
- **UI & Visualization Libraries:** `lucide-react`, `recharts`, `framer-motion`, `@tanstack/react-table`, `clsx`, `tailwind-merge`.
- **Forms & Validation:** `react-hook-form`, `@hookform/resolvers`, `zod`.
- **Documents & Utilities:** `pdf-lib`, `qrcode`, `xlsx`, `date-fns`, `resend`.
- **Database Tooling:** `@prisma/client`, `prisma`, `pg`, `@supabase/ssr`, `@supabase/supabase-js`, plus SQL schema in `supabase/migrations/20261005000000_campus_crew_os_init.sql` and local JSON persistence in `src/lib/db/store.ts`.
- **Deployment:** `vercel.json` configured for Next.js.

### 1.2 Working Features Preserved
1. **10-Stage Event Lifecycle Engine (`src/lib/db/store.ts`, `src/components/events/EventCommandCenter.tsx`)**: Draft -> Submitted -> Under Review -> Approved -> Scheduled -> Live -> Completed -> Verification Pending -> Verified, with checklists, proofs, reports, feedback, and improvements.
2. **Multi-College Data & Pages (`colleges` table, `/colleges`, `/colleges/[id]`)**: 15 seeded institutions with college performance aggregation.
3. **Certificate Issuance & QR Infrastructure (`src/lib/certificates/`, `pdf-lib`, `qrcode`)**: Certificate generation, duplicate prevention, and verification metadata.
4. **Operational Analytics & CSV Export (`/admin/analytics/*`, `/api/export`)**: Monthly activity charts, event mix breakdown, crew and college leaderboards.
5. **Audit Logs & Notifications (`auditLogs`, `notifications`, `CommandPalette.tsx`)**: Action tracking and `Ctrl+K` global command palette.

### 1.3 Technical Debt, Incomplete Features & Security Vulnerabilities Identified
1. **CRITICAL — RBAC Bypass in `src/lib/auth/session.ts`**:
   - `requireRole()` silently falls back to returning an `analyst` or `admin` demo profile even if the current user is only a `crew_member` or unauthenticated.
   - `getCurrentUser()` reads an unsigned plaintext cookie (`campus_crew_user_email`) and falls back to `crew@example.com`, allowing trivial privilege escalation via cookie tampering.
2. **Incomplete Authentication Flows (`src/lib/actions/auth.ts`, `/signup`, `/forgot-password`)**:
   - `loginUser()` ignores passwords (`_password`).
   - `/signup` only sets local React state (`setSubmitted(true)`) without creating a user or institution record.
   - `/forgot-password` renders a non-functional `type="button"`.
3. **Unauthenticated API Endpoints**:
   - `/api/analytics/*` and `/api/export` do not enforce authentication or role authorization.
4. **Broken `package.json` & Stray Prototype Artifacts**:
   - `package.json` scripts (`dev`, `build`) were previously switched to `vite static` for an unrelated Atlassian Forge Codegeist prototype (`manifest.yml`, `static/`, `src/resolvers/`, `src/types/forge.ts`), leaving `npx tsc --noEmit` failing on `@forge/api` type mismatches and preventing `next build` via `npm run build`.
   - Unrelated personal portfolio files (`src/data/portfolio.ts`, `src/components/sections/*`, `Shardul-Portfolio.zip`) exist in the repo.
5. **Narrow Product Scope**:
   - Currently limited to HackerRank-focused campus ambassador events (`crew_member`, `analyst`, `admin`), lacking universal Student & Campus OS capabilities: 7 institutional roles, 30-category Student Activity Hub, Clubs & Communities, Hackathon Teams & Judging, Opportunity Discovery, Public Portfolio & Resume Export, Academic Management (timetable, subjects, assignments, attendance), Project Workspace, Placement & Career Portal, and AI Campus Assistant.
6. **Missing Relational Prisma Schema**:
   - `@prisma/client` is installed, but `prisma/schema.prisma` was never created.

---

## 2. Transformation & Cleanup Plan

### Cleanup Decisions (Documented)
- **Restore `package.json`** scripts to Next.js (`next dev`, `next build`, `next start`, `next lint`, `tsx tests/run-all.ts`).
- **Remove stray Atlassian Forge prototype files** (`manifest.yml`, `static/`, `src/resolvers/`, `src/types/forge.ts`, `tests/forge-integration.test.ts`, `CODEGEIST_IMPLEMENTATION_PLAN.md`, `DEMO_SCRIPT.md`, `SCREENSHOTS.md`, `ARCHITECTURE.md`, `TESTING.md`, `SECURITY.md`) from the active build path so `tsc --noEmit` and `next build` operate cleanly on the Campus Crew OS Next.js application (note: we will author fresh, accurate documentation for Campus Crew OS in `README.md`, `ROADMAP.md`, and `ARCHITECTURE.md`).
- **Keep existing `/events`, `/colleges`, `/crew`, `/certificates`, `/admin/*`, and `/api/events/*` working** while evolving them into the universal Campus Crew OS ecosystem so `tests/e2e-workflow.test.ts` and legacy workflows remain intact.

---

## 3. Six-Phase Implementation Roadmap

- **Phase 1 — Core Foundation**: Real `scrypt` password hashing + HMAC-SHA256 signed `httpOnly` session cookies, strict server-side RBAC (401/403 enforcement, zero bypasses), rate limiting, Zod validation, Multi-Institution & Department models, 7 user roles (`student`, `faculty`, `club_admin`, `event_organizer`, `placement_cell`, `college_admin`, `super_admin`), Light & Dark theme toggle, and redesigned `AppShell` with all 14 navigation sections.
- **Phase 2 — Student Ecosystem**: 30-category Student Activity Hub with evidence & faculty verification; enhanced Events with registration, waitlists, capacity, QR check-in, schedules; Clubs & Communities with memberships, leadership, announcements, discussions, volunteers; Certificate Hub with QR + public `/certificates/verify/[code]` + revocation.
- **Phase 3 — Career & Build Ecosystem**: Opportunity Discovery Engine (sample data clearly labeled + real creation/bookmarking/application tracking); Hackathon Hub (teams, invites/join requests, GitHub/demo submissions, judge evaluation, leaderboards); Project Workspace & Showcase; Student Professional Profile + Public `/portfolio/[handle]` + Resume/Portfolio export; Placement & Career Cell with strict student privacy controls.
- **Phase 4 — Academic Ecosystem**: Semesters, subjects, timetable, assignments, exam schedule, internal assessments, attendance tracker, study planner, notes/resources, faculty verification.
- **Phase 5 — Intelligence, Role Dashboards & AI Assistant**: Role-tailored dashboards (Student, Faculty, Club Admin, Organizer, Placement Cell, College Admin, Super Admin), Centralized Notification Center with preferences, Optional server-side AI Campus Assistant (`GEMINI_API_KEY` / `OPENAI_API_KEY` with fallback + RBAC + rate limiting).
- **Phase 6 — Database, Testing & Production Readiness**: Complete `prisma/schema.prisma`, PostgreSQL migration `supabase/migrations/20261208000000_campus_os_full_schema.sql`, `.env.example`, comprehensive automated tests, `tsc --noEmit`, `next lint`, `next build`, live HTTP smoke tests, and complete `README.md`.
