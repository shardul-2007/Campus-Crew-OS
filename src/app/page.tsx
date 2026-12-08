import React from 'react';
import Link from 'next/link';
import {
  Activity,
  Award,
  Briefcase,
  CalendarDays,
  Code2,
  FolderGit2,
  GraduationCap,
  ShieldCheck,
  Users2,
  ArrowRight,
  Check,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function LandingPage() {
  const modules = [
    { icon: Activity, title: 'Student Activity Hub', desc: 'Record achievements across 30 categories with supporting evidence and faculty verification.' },
    { icon: CalendarDays, title: 'Events & QR Attendance', desc: 'Manage registrations, waitlists, schedules, QR check-in passes, and event reporting.' },
    { icon: Code2, title: 'Hackathons & Competitions', desc: 'Form teams with invite codes, submit GitHub and demo links, and run judge scorecards.' },
    { icon: Users2, title: 'Clubs & Communities', desc: 'Institutional club directory, membership applications, announcements, and discussions.' },
    { icon: Briefcase, title: 'Opportunities & Placements', desc: 'Track internships, fellowships, campus recruitment drives, and eligibility status.' },
    { icon: GraduationCap, title: 'Academic Workspace', desc: 'Manage subjects, class attendance, assignments, weekly timetables, and study notes.' },
    { icon: FolderGit2, title: 'Projects & Portfolios', desc: 'Track project milestones, request faculty reviews, and publish a shareable portfolio.' },
    { icon: ShieldCheck, title: 'Certificate Verification', desc: 'Issue unique credential codes with public QR verification and revocation history.' },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-main)]">
      {/* Top Navbar */}
      <header className="border-b border-[var(--border)] bg-[var(--bg-surface)] sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 md:px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-[var(--primary)] flex items-center justify-center font-semibold text-[var(--primary-fg)] text-xs">
              CC
            </div>
            <span className="font-semibold text-sm text-[var(--text-main)]">Campus Crew OS</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <Link href="/discover" className="hidden sm:inline-block text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)] px-2">
              Discover
            </Link>
            <Link href="/certificates" className="hidden md:inline-block text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)] px-2">
              Verify Certificate
            </Link>
            <Link href="/login">
              <Button variant="outline" size="sm">Sign in</Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="primary" size="sm">
                Open Workspace
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-16 md:py-24 px-4 md:px-6 max-w-4xl mx-auto text-center">
        <p className="text-xs font-medium uppercase tracking-wider text-[var(--accent)] mb-3">
          Multi-Institution Campus Operations Platform
        </p>
        <h1 className="text-3xl md:text-5xl font-semibold tracking-tight text-[var(--text-main)] leading-tight">
          One campus workspace for academics, activities, clubs, and careers.
        </h1>
        <p className="mt-4 text-base text-[var(--text-secondary)] max-w-2xl mx-auto">
          Campus Crew OS connects students, faculty mentors, student clubs, event organizers, placement cells, and university administrators in one structured system.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/signup">
            <Button variant="primary" size="lg">
              Create account
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link href="/login">
            <Button variant="outline" size="lg">
              Sign in with sample role
            </Button>
          </Link>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-[var(--success)]" /> 7 role-based workspaces</span>
          <span className="inline-flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-[var(--success)]" /> Multi-college architecture</span>
          <span className="inline-flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-[var(--success)]" /> Faculty-verified credentials</span>
        </div>
      </section>

      {/* Core Modules Grid */}
      <section className="pb-20 px-4 md:px-6 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {modules.map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.title}
                className="p-5 bg-[var(--bg-surface)] border border-[var(--border)] rounded-lg flex flex-col gap-2.5"
              >
                <div className="w-8 h-8 rounded-md bg-[var(--bg-subtle)] border border-[var(--border)] flex items-center justify-center text-[var(--text-main)]">
                  <Icon className="w-4 h-4" />
                </div>
                <h2 className="text-sm font-semibold text-[var(--text-main)]">{m.title}</h2>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{m.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] bg-[var(--bg-surface)] py-6 px-4 md:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--text-secondary)]">
          <span>Campus Crew OS — One Campus. Every Opportunity. One Connected Ecosystem.</span>
          <div className="flex items-center gap-4">
            <Link href="/discover" className="hover:text-[var(--text-main)]">Discover</Link>
            <Link href="/colleges" className="hover:text-[var(--text-main)]">Institutions</Link>
            <Link href="/login" className="hover:text-[var(--text-main)]">Sign in</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
