# Campus Crew OS — Technical Architecture

**Tagline:** One Campus. Every Opportunity. One Connected Ecosystem.  
**Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Prisma + PostgreSQL, HMAC-SHA256 Signed Sessions, `scrypt` Password Hashing

---

## 1. High-Level System Architecture

```mermaid
flowchart TD
    Browser["Web Client (Next.js App Router + React 18 + Light/Dark UI)"]
    API["Next.js Route Handlers & Server Actions\n(Zod Validation + Rate Limiter + Strict RBAC)"]
    Auth["Auth & Crypto Layer\n(scrypt + timingSafeEqual + HMAC-SHA256 httpOnly Cookie)"]
    Repo["Data Access Layer\n(Prisma PostgreSQL Schema + Persistent Store)"]
    AI["Optional AI Campus Assistant\n(Server-side LLM Adapter + Context Guard + Offline Advisor)"]

    Browser <--> API
    API --> Auth
    API --> Repo
    API --> AI
    Auth --> Repo
```

---

## 2. Multi-Institution & 7-Role RBAC Model

Every user belongs to an `Institution` (and optional `Department`) and is assigned one of seven normalized institutional roles (`src/lib/permissions/rbac.ts`):

| Role | Scope & Permissions |
| :--- | :--- |
| `student` (`crew_member`) | Personal dashboard, academic records, 30-category activity logging, club memberships, event registration, hackathon teams, project workspace, portfolio, career applications. |
| `faculty` (`technical_lead`) | Institution student cohort view, activity evidence verification (`approved`/`rejected`/`changes_requested`), project reviews, hackathon judging, opportunity publishing. |
| `club_admin` | Manage club memberships, post club announcements, moderate club discussions, organize club events. |
| `event_organizer` | Create events, manage registrations & waitlists, perform QR check-in attendance, issue certificates, judge hackathons. |
| `placement_cell` (`program_manager`) | Publish placement drives, manage company profiles, view eligible institution student applicants (privacy-scoped to own institution). |
| `college_admin` (`analyst`) | Institution-wide analytics, club approvals, event approvals, proof & report review, certificate revocation, audit trail. |
| `super_admin` (`admin`) | Onboard new institutions & departments, assign roles across 7 tiers, platform-wide oversight & audit governance. |

---

## 3. Core End-to-End Workflows

1. **Authentication & Session Security:**
   - Passwords hashed with `crypto.scryptSync` + 16-byte random salt (`src/lib/auth/crypto.ts`).
   - Sessions stored in `httpOnly`, `sameSite=lax` cookies signed via HMAC-SHA256 (`cc_session`).
   - `requireAuth()` / `requireRole()` enforce strict 401/403 checks on API routes and `requirePageAuth()` redirects unauthorized SSR requests.
2. **Student Activity Verification Workflow:**
   - Student submits activity (across 30 categories) with links/evidence -> `verification_status: pending` -> Faculty/Admin verifies -> `approved` -> triggers notification -> badge appears on public `/portfolio/[handle]`.
3. **Event Registration & QR Check-In Workflow:**
   - Event capacity checked on registration -> confirmed or waitlisted -> unique `qr_token` & QR code issued -> Organizer scans/enters `qr_token` -> attendance recorded -> eligible for certificate issuance.
4. **Certificate Public Verification:**
   - Certificate issued with duplicate guard and unique code (`CC-YYYY-...`) -> QR encodes `/certificates/verify/[code]` -> public lookup logs verification timestamp & supports revocation.
5. **Hackathon Team & Judging Workflow:**
   - Create team with invite code -> teammates join -> submit GitHub + demo -> authorized judges score 4 rubric criteria -> live leaderboard ranks automatically.
