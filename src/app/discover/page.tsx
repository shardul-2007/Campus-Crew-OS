import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db/store';
import { campusRepo } from '@/lib/db/campus-repo';
import { AppShell } from '@/components/layout/AppShell';
import { CalendarDays, Code2, Users2, Briefcase, FolderGit2, Building2, ArrowRight } from 'lucide-react';

export default async function DiscoverPage() {
  const events = db.getEvents().slice(0, 4);
  const clubs = campusRepo.getClubs({ status: 'approved' }).slice(0, 4);
  const opportunities = campusRepo.getOpportunities().slice(0, 4);
  const hackathons = campusRepo.getHackathons().slice(0, 3);
  const projects = campusRepo.getProjects({ isPublic: true }).slice(0, 3);
  const institutions = campusRepo.getInstitutions();

  return (
    <AppShell>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">Discover Across Campus Crew OS</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Explore opportunities, hackathons, student communities, showcased projects, and {institutions.length} connected institutions.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          <Link href="/events" className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500">
            <CalendarDays className="w-5 h-5 text-emerald-500 mb-2" />
            <div className="font-bold">Events</div>
            <div className="text-slate-400">{db.getEvents().length} listed</div>
          </Link>
          <Link href="/hackathons" className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500">
            <Code2 className="w-5 h-5 text-cyan-500 mb-2" />
            <div className="font-bold">Hackathons</div>
            <div className="text-slate-400">{hackathons.length} active</div>
          </Link>
          <Link href="/communities" className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500">
            <Users2 className="w-5 h-5 text-purple-400 mb-2" />
            <div className="font-bold">Communities</div>
            <div className="text-slate-400">{clubs.length} clubs</div>
          </Link>
          <Link href="/opportunities" className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500">
            <Briefcase className="w-5 h-5 text-amber-400 mb-2" />
            <div className="font-bold">Opportunities</div>
            <div className="text-slate-400">{opportunities.length} feeds</div>
          </Link>
          <Link href="/colleges" className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500">
            <Building2 className="w-5 h-5 text-rose-400 mb-2" />
            <div className="font-bold">Institutions</div>
            <div className="text-slate-400">{institutions.length} campuses</div>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold flex items-center gap-2"><Briefcase className="w-4 h-4 text-amber-400" /> Featured Opportunities</h2>
              <Link href="/opportunities" className="text-xs text-emerald-500 hover:underline flex items-center gap-1">View all <ArrowRight className="w-3 h-3" /></Link>
            </div>
            {opportunities.map((o) => (
              <div key={o.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
                <div className="flex justify-between">
                  <span className="font-bold">{o.title}</span>
                  {o.is_sample_data && <span className="text-[10px] font-mono text-amber-400">Sample</span>}
                </div>
                <div className="text-slate-400 mt-0.5">{o.organization} • {o.work_mode} • Due {o.deadline}</div>
              </div>
            ))}
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold flex items-center gap-2"><FolderGit2 className="w-4 h-4 text-cyan-500" /> Student Project Showcase</h2>
              <Link href="/projects" className="text-xs text-emerald-500 hover:underline flex items-center gap-1">Explore <ArrowRight className="w-3 h-3" /></Link>
            </div>
            {projects.map((p) => (
              <div key={p.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
                <div className="font-bold">{p.title}</div>
                <div className="text-slate-400 mt-0.5">{p.summary}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
