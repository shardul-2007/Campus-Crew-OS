import React from 'react';
import Link from 'next/link';
import { requirePageAuth } from '@/lib/auth/session';
import { campusRepo } from '@/lib/db/campus-repo';
import { db } from '@/lib/db/store';
import { AppShell } from '@/components/layout/AppShell';
import { ShieldCheck, Users2, FolderGit2, GraduationCap, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default async function FacultyDashboardPage() {
  const faculty = await requirePageAuth(['faculty', 'college_admin', 'super_admin']);
  const pendingActivities = campusRepo.getActivities({ verificationStatus: 'pending' });
  const projects = campusRepo.getProjects({ isPublic: true });
  const students = db
    .getProfiles()
    .filter((p) => (p.role === 'student' || p.role === 'crew_member') && (!faculty.institution_id || (p.institution_id || p.college_id) === faculty.institution_id));

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-mono font-bold uppercase text-cyan-500">Faculty &amp; Mentor Workspace</span>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">Welcome, {faculty.full_name}</h1>
            <p className="text-xs text-slate-500">{faculty.institution_name || faculty.college_name}</p>
          </div>
          <Link href="/activities">
            <Button variant="primary" size="sm">
              Open Activity Verification Queue ({pendingActivities.length})
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] font-bold uppercase text-slate-400">Assigned Institution Students</span>
            <div className="text-2xl font-black font-mono mt-1 flex items-center gap-2"><Users2 className="w-5 h-5 text-emerald-500" /> {students.length}</div>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] font-bold uppercase text-amber-500">Pending Activity Reviews</span>
            <div className="text-2xl font-black font-mono text-amber-500 mt-1 flex items-center gap-2"><ShieldCheck className="w-5 h-5" /> {pendingActivities.length}</div>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] font-bold uppercase text-cyan-500">Projects for Review</span>
            <div className="text-2xl font-black font-mono text-cyan-500 mt-1 flex items-center gap-2"><FolderGit2 className="w-5 h-5" /> {projects.length}</div>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] font-bold uppercase text-purple-400">Departments</span>
            <div className="text-2xl font-black font-mono text-purple-400 mt-1 flex items-center gap-2">
              <GraduationCap className="w-5 h-5" /> {campusRepo.getDepartments(faculty.institution_id).length}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <h2 className="text-sm font-bold">Recent Student Submissions Awaiting Verification</h2>
            {pendingActivities.length === 0 ? (
              <p className="text-xs text-slate-400">All submitted activities have been reviewed.</p>
            ) : (
              pendingActivities.slice(0, 5).map((a) => (
                <div key={a.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs flex items-center justify-between">
                  <div>
                    <span className="font-bold">{a.title}</span>
                    <p className="text-slate-400">{a.user_name} • {a.category}</p>
                  </div>
                  <Link href="/activities"><Button size="sm" variant="outline">Review</Button></Link>
                </div>
              ))
            )}
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <h2 className="text-sm font-bold">Student Cohort Directory</h2>
            <div className="space-y-2">
              {students.slice(0, 6).map((s) => (
                <Link key={s.id} href={`/portfolio/${s.handle || s.crew_code}`} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 text-xs">
                  <div>
                    <span className="font-semibold">{s.full_name}</span>
                    <span className="ml-2 text-slate-400 font-mono">{s.course || 'B.Tech'}</span>
                  </div>
                  <span className="text-emerald-500 font-mono">View Portfolio →</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
