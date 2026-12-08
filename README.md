# Campus Crew OS

**One Campus. Every Opportunity. One Connected Ecosystem.**

Campus Crew OS is a multi-institution Campus Operations & Student Growth Operating System built with Next.js 14 (App Router), TypeScript, Tailwind CSS, and PostgreSQL/Prisma. It connects students, faculty mentors, student clubs, event organizers, placement cells, college administrators, and platform super admins in one cohesive platform.

---

## 1. Project Title and Overview

**Campus Crew OS** unifies fragmented campus workflows—student activities, academic attendance and assignments, events and QR check-ins, club communities, hackathons, opportunities, placement drives, cryptographically verifiable certificates, and institutional analytics—under a single role-based system.

## 2. Selected Vertical

**CAMPUS** — Higher Education Student Ecosystems, Academic Tracking, Co-Curricular Verification, and Campus Career Operations.

## 3. Real-World Problem

Student engagement and campus operations are scattered across disconnected Google Forms, spreadsheets, messaging groups, PDF notices, and single-purpose portals:
- **Students** lack a single verified record linking academic performance, extracurricular activities, hackathons, projects, and club leadership to matching internships and career opportunities.
- **Organizers and Clubs** rely on manual registration sheets, untracked attendance, and static unverified PDF certificates.
- **Faculty and Institutions** lack centralized visibility into student participation, cross-departmental engagement, and underperforming/low-turnout campus events.

## 4. Target Users

1. **Students (`student` / `crew_member`)** — Track academics, log activities across 30 categories, discover ranked opportunities, join clubs/hackathons, and build a public verified portfolio.
2. **Faculty / Mentors (`faculty`)** — Review and verify student activity evidence, inspect student capstone projects, judge hackathon submissions, and publish academic opportunities.
3. **Club / Community Admins (`club_admin`)** — Manage club memberships, approve applicants, publish club announcements, and host campus events.
4. **Event Organizers (`event_organizer`)** — Run the 10-stage event lifecycle, manage registrations/waitlists, perform QR check-ins, issue certificates, and upload proof documentation.
5. **Placement Cell (`placement_cell`)** — Publish campus placement drives with CGPA/branch eligibility and inspect institution-scoped applicant rosters.
6. **College Administrators (`college_admin` / `analyst`)** — Approve clubs/events, audit proofs, inspect institutional analytics, and monitor low-participation alerts.
7. **Platform Super Admins (`super_admin` / `admin`)** — Manage multiple institutions, departments, role assignments, and global audit logs.

## 5. Proposed Solution

A unified campus operating system where data flows end to end across modules:
- **QR Attendance Check-In -> Portfolio Sync**: Checking a registered student into an event via QR pass updates institutional attendance metrics and automatically creates a verified activity entry on the student's profile.
- **Verified Activities & Skills -> Opportunity Ranking**: Faculty-verified `skills_gained` feed directly into the deterministic opportunity scoring engine (`rankOpportunitiesForStudent`) to surface eligibility-checked internships, scholarships, and hackathons.
- **Real Telemetry -> Admin Analytics**: Institutional metrics, monthly performance charts, and low-participation alerts are computed directly from actual event, registration, activity, club, and certificate records.

## 6. Core Features

- **Student Management & Public Portfolios (`/dashboard`, `/portfolio/[handle]`)**: Academic/skill profiles, privacy toggles (`is_public`, `show_email`, `show_cgpa`), verified badge display, deterministic achievement summary (`readinessScore`), JSON export, and print-ready resume view.
- **30-Category Student Activity Hub (`/activities`)**: Submit extracurricular, workshop, hackathon, volunteering, leadership, and research entries with evidence metadata, duplicate detection (`409 Conflict` prompt), and faculty verification workflow.
- **Events, 10-Stage Lifecycle & QR Check-In (`/events`, `/events/[eventCode]`)**: Capacity-aware registration with automatic waitlist fallback, unique `QR-...` check-in tokens, organizer QR scanner/check-in, proof verification, and CSV export.
- **Hackathons & Judging (`/hackathons`)**: Team formation via invite codes (`max_team_size` enforced), team-member-authorized project submissions, 4-criterion judge rubric, automated ranking, and participant notifications.
- **Clubs & Communities (`/communities`)**: Multi-college club directory, college-admin club approval, membership applications, club-scoped announcements/discussions.
- **Opportunity & Placement Career Hub (`/opportunities`, `/career`)**: 15 opportunity categories, skill/CGPA/deadline ranking, bookmarking and application tracking, plus placement drives with privacy-isolated applicant lists (clearly labeled `Sample Data` for seeded items).
- **Academic Management (`/academics`)**: Subjects, class-by-class attendance tracker with 75% threshold recovery alerts, assignment status management, timetable slots, and study resources.
- **Verified Certificates (`/certificates`, `/certificates/verify/[code]`)**: Duplicate-protected certificate issuance, QR verification URLs, public verification audit history, downloadable PDFs (`pdf-lib`), and admin revocation.
- **Institutional Analytics (`/admin/analytics`, `/admin/analytics/colleges`, `/admin/analytics/crew`)**: Dynamic monthly execution trends, format mix, crew impact leaderboard, operational risk queue, and low-participation/drop-off detection.

## 7. System Architecture

```text
Browser / Client UI (Next.js App Router, React 18, Tailwind CSS)
   ├── Server Components (SSR + Direct Repo Reads + Page Auth Guards)
   ├── Client Workspaces (React State, Form Validation, Recharts, Theme Toggle)
   ▼
API Layer (`src/app/api/**`) & Server Actions (`src/lib/actions/**`)
   ├── Zod Input Schemas + Safe URL / Upload MIME Validation
   ├── HMAC-SHA256 Signed `httpOnly` Cookie Auth (`src/lib/auth/session.ts`)
   ├── Strict RBAC + Object-Level Ownership (`src/lib/permissions/rbac.ts`)
   └── Sliding-Window Rate Limiter (`src/lib/security/rate-limit.ts`)
   ▼
Domain & Intelligence Layer
   ├── Deterministic Intelligence Engine (`src/lib/intelligence/engine.ts`)
   ├── Certificate Engine & PDF/QR (`src/lib/certificates/*`)
   └── Data Store & Campus Repository (`src/lib/db/store.ts`, `src/lib/db/campus-repo.ts`)
         ├── Local JSON Persistence Adapter (`.campus_crew_os_data.json` for zero-config execution)
         └── PostgreSQL Relational Schema (`prisma/schema.prisma`, `supabase/migrations/*.sql`)
```

## 8. Technology Stack

- **Framework & UI**: Next.js `14.2.15` (App Router), React `18.3`, TypeScript `5.5`, Tailwind CSS `3.4`, Lucide Icons, Recharts.
- **Backend & Validation**: Next.js Route Handlers, Server Actions, Zod `4.x`.
- **Security & Cryptography**: Node `crypto` (`scryptSync`, `timingSafeEqual`, HMAC-SHA256).
- **Documents & Utilities**: `pdf-lib`, `qrcode`, `xlsx`, `tsx`.
- **Database Schema**: Prisma schema (`prisma/schema.prisma`) & PostgreSQL migrations (`supabase/migrations/`).

## 9. Database Design

Defined relationally in [`prisma/schema.prisma`](prisma/schema.prisma) and SQL migrations under [`supabase/migrations/`](supabase/migrations/):
- **Core Entities**: `Institution`, `Department`, `Profile`, `StudentAcademicProfile`, `StudentActivity`, `CampusClub`, `ClubMembership`, `ClubAnnouncement`, `ClubDiscussion`.
- **Events & Credentials**: `EventTypeItem`, `EventRecord`, `EventStage`, `EventTeamMember`, `EventChecklist`, `CampusEventRegistration`, `EventProof`, `EventWinner`, `Certificate`, `CertificateVerificationLog`.
- **Opportunities & Academics**: `Opportunity`, `OpportunityApplication`, `Hackathon`, `HackathonTeam`, `HackathonSubmission`, `CampusProject`, `AcademicSubject`, `AcademicAssignment`, `TimetableSlot`, `AcademicResource`, `PlacementDrive`.
- **Governance**: `AuditLog`, `NotificationItem`, `NotificationPreference`, `Announcement`.

## 10. Important Algorithms and Business Logic (`src/lib/intelligence/engine.ts`)

1. **Opportunity Ranking & Eligibility Engine (`rankOpportunitiesForStudent`)**:
   - Weighted deterministic score (`0–100`): Skills Overlap (`45%` matching declared skills + faculty-verified `skills_gained`), Interest & Past Category Fit (`20%`), Eligibility Parsing (`20%` parsing numeric CGPA cutoffs and graduation batches against profile values), and Deadline Urgency (`15%` boosting `< 14 days`, penalizing expired deadlines).
2. **Duplicate Activity Submission Detector (`detectDuplicateActivity`)**:
   - Stopword-stripped token Jaccard similarity paired with category/organizer matching within a `14-day` proximity window; returns HTTP `409 Conflict` on probable duplicates unless explicitly confirmed.
3. **Academic & Task Prioritizer (`prioritizeStudentTasks`)**:
   - Flags subjects below `75%` attendance and computes exact consecutive classes required via $\lceil (0.75 \cdot T - A) / 0.25 \rceil$, combined with due-date urgency for pending assignments, closing bookmarked opportunities, and project milestones.
4. **Verified Achievement Synthesizer (`synthesizeAchievementSummary`)**:
   - Aggregates strictly verified activities, non-revoked certificates, approved club leadership, and projects into structured highlights and a transparent `0–100` readiness score.
5. **Low-Participation & Drop-Off Detector (`detectLowParticipationEvents`)**:
   - Flags upcoming/live events below `45%` expected capacity within 10 days of start and completed events with attendance below `50%` of registrations.

## 11. AI Usage

`/api/ai/assistant` provides an optional, strictly authenticated, per-user rate-limited (`15 req/min`) assistant endpoint:
- **Strict Context Isolation**: Only queries records authorized for the signed-in user; never exposes private data or other students' placement records.
- **Deterministic Grounding**: Pre-computes ranked opportunity matches, prioritized tasks, and achievement highlights locally before optional external LLM synthesis (`AI_PROVIDER=gemini|openai`).
- **Offline Fallback**: Defaults to `AI_PROVIDER=disabled` and serves deterministic guidance computed directly from the intelligence engine.

## 12. Security Implementation

- **Authentication & Sessions**: `scrypt` password hashing (16-byte random salt, 64-byte key, `timingSafeEqual` verification) and HMAC-SHA256 signed `httpOnly`, `sameSite=lax` cookies (`cc_session`). No silent fallback to admin or demo accounts.
- **Strict RBAC & Object-Level Ownership (BOLA Prevention)**:
  - Server-side `requireAuth()` and `requireRole()` enforce role permissions across all mutating APIs.
  - Club announcements & membership reviews validate leadership of the specific target club.
  - Hackathon submissions verify membership in the submitting team.
  - Event proofs, participants, winners, and certificate generation verify event ownership/team/staff rights.
  - Notifications (`mark_read`) and activity deletion verify user ownership.
- **Input & Upload Safety**: Zod schema validation on payloads, `http:`/`https:` URL allowlist (`validateSafeUrl`) blocking `javascript:` XSS, allowed MIME/size checks (`5 MB` cap), and CSV formula neutralization (`=`, `+`, `-`, `@` prefix escaping on `/api/export`).

## 13. Testing Methodology

Four automated TypeScript test suites executed via `npm test`:
- `tests/e2e-workflow.test.ts` — 15-step event operational lifecycle (draft -> submission -> approval -> live execution -> winners -> proofs -> report -> verification -> impact score).
- `tests/campus-os-e2e.test.ts` — Password hashing, HMAC tamper rejection, rate limiting, upload/URL sanitization, all 7 RBAC role rules, cross-institution placement privacy, student registration -> club -> event capacity waitlist -> QR check-in -> certificate duplicate/revocation flow, activities, hackathons, opportunities, and academics.
- `tests/unit-intelligence.test.ts` — Unit and cross-module tests for opportunity ranking/CGPA eligibility, exact & fuzzy duplicate activity detection (`DuplicateActivityError`), 75% attendance deficit math, verified-only achievement synthesis, low-participation event detection, and QR check-in -> verified portfolio activity auto-sync.
- `tests/api-and-security.test.ts` — Direct Route Handler tests (`401` unauthenticated rejection across 13 protected endpoints, pagination bounds, `404` handling), token purpose/expiration isolation, XSS/path-traversal upload guards, cross-institution RBAC, notification IDOR guard, and O(1) index/analytics accuracy.

## 14. Setup Instructions

```bash
git clone https://github.com/shardul-2007/Campus-Crew-OS.git
cd Campus-Crew-OS
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. Use `/login` (all demo accounts share `DemoPass123!`, or use persona buttons on `/login`).

## 15. Environment Variables

Defined in [`.env.example`](.env.example):
- `AUTH_SECRET` — Secret key (`>= 16 chars`) for HMAC-SHA256 session & password-reset token signing (required in production).
- `DATABASE_URL` — PostgreSQL connection string for relational persistence.
- `NEXT_PUBLIC_APP_URL` — Canonical deployment URL for certificate verification links.
- `AI_PROVIDER` — `disabled` (default), `gemini`, or `openai`.
- `AI_API_KEY`, `AI_MODEL` — Optional server-side LLM API key and model name.
- `RESEND_API_KEY`, `EMAIL_FROM` — Optional transactional email credentials.

## 16. Deployment Instructions

1. Push code to a public repository on the single `main` branch.
2. Deploy to **Vercel** (preconfigured via [`vercel.json`](vercel.json)) or a Node.js container:
   - Build Command: `npm run build`
   - Start Command: `npm start`
3. Configure `AUTH_SECRET`, `NEXT_PUBLIC_APP_URL`, and `DATABASE_URL` in platform environment settings.

## 17. Assumptions and Limitations

- **Runtime Store Adapter**: For zero-config local execution and automated CI runs without an external PostgreSQL daemon, `src/lib/db/store.ts` persists state to compact JSON (`.campus_crew_os_data.json` in CWD locally, or `os.tmpdir()` when `VERCEL` is set) with in-memory `Map` O(1) lookup indexes; a normalized PostgreSQL/Prisma schema and SQL migrations are provided alongside it.
- **Vercel Ephemeral Filesystem Note**: In serverless deployments without an external Postgres connection wired into `store.ts`, mutations written to `os.tmpdir()` (`/tmp`) are ephemeral per serverless instance and reset across cold starts; wiring a Postgres runtime repository is required for durable multi-instance production persistence.
- **In-Memory Rate Limiter**: `checkRateLimit` uses an in-process bounded `Map` (`MAX_BUCKETS = 10_000`); multi-region production deployments should back it with Redis.
- **Sample Seed Data**: Pre-seeded opportunities, placement drives, and hackathons are marked `is_sample_data: true` and do not represent live corporate recruiting feeds.

## 18. Future Improvements

- Wire Prisma runtime repository (`src/lib/db/prisma-repo.ts`) behind a `USE_POSTGRES` feature flag to unify local JSON and live Postgres adapters cleanly.
- Back rate limiting and session revocation blacklists with Redis (Upstash) for horizontal scaling.
- Add automated Playwright browser tests and HTTP integration specs against a dedicated test server instance.
- Add `.ics` calendar feeds and webhook/email notifications via Resend for upcoming deadlines and verification updates.
