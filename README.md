# Campus Crew OS

**One Campus. Every Opportunity. One Connected Ecosystem.**

Campus Crew OS is a multi-institution Student & Campus Operating System built with Next.js 14, TypeScript, Tailwind CSS, and PostgreSQL/Prisma. It brings together academics, 30+ student activity categories, clubs, events, hackathons, projects, opportunities, placements, verified credentials, and institutional administration into one connected platform.

---

## 1. Product Overview
Campus Crew OS serves as a unified digital workspace for students, faculty mentors, student clubs, event organizers, placement cells, college administrators, and platform super admins across multiple colleges and universities.

## 2. Problem Statement
Student life and campus administration are fragmented across disconnected spreadsheets, messaging groups, PDF notices, and single-purpose portals:
- Students lack a single verified record of their academic, extracurricular, hackathon, research, and leadership journey.
- Clubs, event organizers, and placement cells struggle with manual registrations, attendance sheets, and certificate verification.
- Colleges lack cross-departmental visibility into student participation and engagement.

## 3. Chosen Vertical
**Campus** — Higher Education, Student Communities, Academic Tracking, and Campus Career Operations.

## 4. Target Audience
- **Students** across colleges and universities
- **Faculty & Mentors** reviewing activities, research, and capstone projects
- **Club & Community Admins** managing student organizations
- **Event Organizers** running workshops, fests, and competitions
- **Placement Cells** coordinating recruitment drives and eligibility
- **College Administrators** overseeing institution-wide engagement
- **Platform Super Admins** managing multiple institutions and governance

## 5. Problems Solved
1. **Fragmented Student Records:** Consolidated 30-category Student Activity Hub with faculty verification and public portfolio export.
2. **Manual Event & Attendance Tracking:** Registration capacity/waitlist logic, QR check-in attendance, and 10-stage event lifecycle management.
3. **Unverified Achievements:** Tamper-evident certificate codes with QR verification pages, verification lookup logs, and revocation support.
4. **Disconnected Career & Academic Planning:** Integrated subject attendance, assignments, timetable, opportunity discovery, and placement eligibility checks.
5. **Security & Privacy Gaps:** Strict server-side RBAC across 7 roles, `scrypt` password hashing, HMAC-signed sessions, rate limiting, and placement privacy isolation.

## 6. Features
- **7 Role-Based Workspaces:** `student`, `faculty`, `club_admin`, `event_organizer`, `placement_cell`, `college_admin`, `super_admin`.
- **30-Category Student Activity Hub (`/activities`):** Log, filter, search, sort, attach evidence, manage visibility, and route through faculty verification.
- **Events & QR Check-In (`/events`, `/events/[eventCode]`):** Full event lifecycle, registration, waitlists, QR pass generation, organizer QR check-in, and CSV export.
- **Hackathon & Competition Hub (`/hackathons`):** Team creation with invite codes, member joining, GitHub/demo project submissions, 4-criterion judge evaluation, and live leaderboard.
- **Clubs & Communities (`/communities`):** Multi-college club directory, admin approval, membership applications, announcements, and discussions.
- **Opportunity Discovery Engine (`/opportunities`):** 15 opportunity categories, skill/work-mode filters, bookmarking, and application status tracking (sample entries clearly labeled `Sample Data`).
- **Project & Portfolio Workspace (`/projects`, `/portfolio/[handle]`):** Milestone tracking, faculty reviews, public showcase, verified badges (only on approved records), privacy controls, and JSON/printable resume export.
- **Certificate & QR Verification (`/certificates`, `/certificates/verify/[code]`):** Duplicate-protected issuance, QR codes, public lookup history, and revocation support.
- **Academic Management (`/academics`):** Subjects, live attendance tracker, assignments, weekly timetable, and study notes/resources.
- **Placement & Career Development (`/career`):** Recruitment drives, CGPA eligibility filtering, interview readiness checklist, and privacy-protected applicant rosters.
- **AI Campus Assistant (`/assistant`):** Optional configurable LLM endpoint (`AI_PROVIDER` = `gemini` | `openai` | `disabled`) with strict RBAC context, rate limiting, and built-in offline campus advisor fallback.
- **Multi-Institution Governance (`/super-admin`, `/colleges`) & Light/Dark Themes.**

## 7. Technical Architecture
See [`ARCHITECTURE.md`](ARCHITECTURE.md) for system diagrams, RBAC rules, and end-to-end workflows.

## 8. Technology Stack
- **Frontend:** Next.js 14.2.15 (App Router), React 18, TypeScript 5, Tailwind CSS 3, Lucide Icons, Recharts.
- **Backend:** Next.js Route Handlers & Server Actions, Zod validation, sliding-window rate limiting.
- **Security:** Node `crypto` (`scryptSync` + `timingSafeEqual` + HMAC-SHA256 `httpOnly` session cookies).
- **Database:** PostgreSQL relational schema (`prisma/schema.prisma` + `supabase/migrations/`) with persistent local store adapter (`src/lib/db/store.ts` & `src/lib/db/campus-repo.ts`) for zero-config local execution.
- **Documents & QR:** `pdf-lib`, `qrcode`, `xlsx`.

## 9. Database Schema
- Full normalized Prisma schema: [`prisma/schema.prisma`](prisma/schema.prisma)
- PostgreSQL SQL migrations: [`supabase/migrations/20261005000000_campus_crew_os_init.sql`](supabase/migrations/20261005000000_campus_crew_os_init.sql) and [`supabase/migrations/20261208000000_campus_os_full_schema.sql`](supabase/migrations/20261208000000_campus_os_full_schema.sql)

## 10. Installation Instructions
```bash
git clone https://github.com/shardul-2007/Campus-Crew-OS.git
cd Campus-Crew-OS
npm install
cp .env.example .env.local
```

## 11. Environment Variables
Configured in [`.env.example`](.env.example):
- `DATABASE_URL` — PostgreSQL connection string
- `AUTH_SECRET` — Long random secret for HMAC-SHA256 session & reset token signing
- `NEXT_PUBLIC_APP_URL` — Public base URL (e.g. `https://your-app.vercel.app`)
- `AI_PROVIDER` — `disabled` (default), `gemini`, or `openai`
- `AI_API_KEY`, `AI_MODEL` — Optional server-side LLM configuration
- `RESEND_API_KEY`, `EMAIL_FROM` — Optional transactional email delivery

## 12. Local Development
```bash
npm run dev        # Start Next.js development server on http://localhost:3000
npm run typecheck  # TypeScript strict check
npm run lint       # ESLint check
npm test           # Run legacy + full Campus Crew OS E2E test suites
npm run build      # Production Next.js build
```

### Sample Evaluation Accounts (`/login`)
All sample personas use password `DemoPass123!` (or one-click persona buttons on `/login`):
- Student: `crew@example.com`
- Faculty Mentor: `faculty@example.com`
- Club Admin: `club@example.com`
- Event Organizer: `organizer@example.com`
- Placement Cell: `placement@example.com`
- College Admin: `analyst@example.com`
- Super Admin: `admin@example.com`

## 13. Deployment
Configured for **Vercel** via [`vercel.json`](vercel.json) (or containerized deployment on Google Cloud Run):
1. Set `AUTH_SECRET`, `DATABASE_URL`, and `NEXT_PUBLIC_APP_URL` in your hosting environment.
2. Run database migrations against PostgreSQL (`prisma migrate deploy` or apply `supabase/migrations/*.sql`).
3. Build command: `npm run build` | Start command: `npm start`.

## 14. Security
- Password hashing via `scrypt` with random per-user salt and `timingSafeEqual`.
- Signed `httpOnly`, `sameSite=lax` session cookies (no plaintext role cookies, no silent RBAC bypasses).
- Strict server-side RBAC enforcement returning HTTP `401`/`403` on unauthorized API requests.
- Rate limiting on login, password reset, and AI endpoints.
- CSV formula neutralization on `/api/export` and strict URL/MIME validation on uploads.

## 15. Assumptions
- Local development and CI tests use the persistent JSON-backed store (`.campus_crew_os_data.json`) when `DATABASE_URL` is not running locally; production deployments connect to PostgreSQL via the provided schema and migrations.
- Seeded opportunities, hackathons, and placement drives are explicitly labeled as **Sample Data** (`is_sample_data: true`) and represent no external official partnerships.

## 16. Future Scope
- Live PostgreSQL Prisma repository swap when hosted DB credentials are attached.
- Real-time WebSocket notifications and calendar `.ics` sync.
- Institutional SSO (SAML / Google Workspace for Education).
- Automated PDF transcript & verified resume generator.

## 17. Screenshots
Key views implemented and ready to capture once running locally (`npm run dev`):
- Landing Page (`/`)
- Universal Overview Dashboard (`/dashboard`)
- 30-Category Student Activity Hub (`/activities`)
- Events & QR Check-In (`/events`, `/events/[eventCode]`)
- Hackathon & Team Hub (`/hackathons`)
- Clubs & Communities (`/communities`)
- Opportunity Discovery Engine (`/opportunities`)
- Academic Workspace (`/academics`)
- Placement & Career Portal (`/career`)
- Public Student Portfolio (`/portfolio/shardul-parihar`)
- Public QR Certificate Verifier (`/certificates/verify/[code]`)
- Faculty (`/faculty`) & Super Admin (`/super-admin`) Consoles

## 18. Live Application Link
- Repository: https://github.com/shardul-2007/Campus-Crew-OS
- Local Preview: `http://localhost:3000` (after running `npm run dev` or `npm start`)
