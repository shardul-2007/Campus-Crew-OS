import React from 'react';
import Link from 'next/link';
import {
  Activity,
  Award,
  Briefcase,
  Building2,
  CalendarDays,
  Code2,
  Compass,
  FolderGit2,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Users2,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function LandingPage() {
  const pillars = [
    { icon: Activity, title: '30-Category Activity Hub', desc: 'Log hackathons, research, open-source, internships, volunteering, and sports with faculty verification.' },
    { icon: CalendarDays, title: 'Events & QR Check-In', desc: 'Full event lifecycle, capacity & waitlist automation, QR attendance, and participant certificates.' },
    { icon: Code2, title: 'Hackathon & Team Hub', desc: 'Discover competitions, form teams with invite codes, submit GitHub/demo links, and run judge rubrics.' },
    { icon: Users2, title: 'Clubs & Communities', desc: 'Approve student chapters, manage memberships, announcements, discussions, and volunteer rosters.' },
    { icon: Briefcase, title: 'Opportunities & Career', desc: 'Internships, fellowships, placement drives, eligibility filters, and privacy-first placement tracking.' },
    { icon: GraduationCap, title: 'Academic Workspace', desc: 'Semester dashboard, subjects, timetable, assignments, attendance tracker, and study resources.' },
    { icon: FolderGit2, title: 'Projects & Public Portfolio', desc: 'Track project milestones, request faculty reviews, and share your verified portfolio URL.' },
    { icon: ShieldCheck, title: 'QR Certificate Verifier', desc: 'Issue tamper-evident IDs, scan QR codes on a public verification page, and support revocations.' },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center font-black text-black text-sm">
              CC
            </div>
            <div>
              <span className="font-extrabold text-base text-white tracking-tight">Campus Crew OS</span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950 border border-emerald-800 px-1.5 py-0.5 rounded">
                Multi-Campus Ecosystem
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/discover" className="hidden sm:inline-block text-xs text-slate-300 hover:text-white">
              Discover
            </Link>
            <Link href="/certificates/verify/CC-2026-DEMO" className="hidden md:inline-block text-xs text-slate-300 hover:text-white">
              Verify Certificate
            </Link>
            <Link href="/login">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="primary" size="sm">
                <span>Launch OS</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="pt-20 pb-16 px-4 md:px-8 max-w-5xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/70 border border-emerald-800 text-emerald-300 text-xs font-mono mb-6">
          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          <span>One Campus. Every Opportunity. One Connected Ecosystem.</span>
        </div>

        <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight leading-tight">
          The Universal <span className="text-emerald-400">Student &amp; Campus</span> Operating System
        </h1>
        <p className="mt-5 text-base md:text-lg text-slate-300 max-w-3xl mx-auto">
          Unite academics, 30+ student activity categories, clubs, hackathons, projects, opportunities,
          placement drives, verified portfolios, and multi-institution administration in a single platform.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/signup">
            <Button variant="primary" size="lg">
              Create Student / Faculty Account
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          </Link>
          <Link href="/login">
            <Button variant="outline" size="lg">
              Explore 7 Role Workspaces
            </Button>
          </Link>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400">
          <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> 7 Institutional Roles</span>
          <span className="flex items-center gap-1.5"><Building2 className="w-4 h-4 text-emerald-400" /> Multi-College Tenant Support</span>
          <span className="flex items-center gap-1.5"><Award className="w-4 h-4 text-emerald-400" /> Faculty-Verified Portfolios</span>
          <span className="flex items-center gap-1.5"><Compass className="w-4 h-4 text-emerald-400" /> Public Discovery &amp; QR Verification</span>
        </div>
      </section>

      <section className="pb-24 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-emerald-700/70 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-3">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="text-sm font-bold text-white mb-1">{p.title}</h2>
                <p className="text-xs text-slate-400 leading-relaxed">{p.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
