import React from 'react';
import Link from 'next/link';
import { requirePageAuth } from '@/lib/auth/session';
import { db } from '@/lib/db/store';
import { campusRepo } from '@/lib/db/campus-repo';
import { normalizeRole } from '@/lib/permissions/rbac';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import {
  Activity,
  Award,
  Briefcase,
  CalendarDays,
  Code2,
  FolderGit2,
  GraduationCap,
  Sparkles,
  Users2,
  ArrowRight,
  Bell,
} from 'lucide-react';

export default async function UniversalOverviewDashboard({
  searchParams,
}: {
  searchParams?: { error?: string };
}) {
  const user = await requirePageAuth();
  const role = normalizeRole(user.role);

  const activities = campusRepo.getActivities({ userId: user.id });
  const verifiedActivities = activities.filter((a) => a.verification_status === 'approved').length;
  const events = db.getEvents();
  const upcomingEvents = events.filter((e) => ['scheduled', 'approved', 'live'].includes(e.status)).slice(0, 3);
  const clubs = campusRepo.getClubs({ status: 'approved' });
  const myClubMemberships = campusRepo.getClubMemberships(undefined, user.id);
  const opportunities = campusRepo.getOpportunities().slice(0, 3);
  const myApplications = campusRepo.getUserApplications(user.id);
  const assignments = campusRepo.getAssignments(user.id);
  const pendingAssignments = assignments.filter((a) => a.status === 'pending' || a.status === 'in_progress');
  const projects = campusRepo.getProjects({ ownerId: user.id });
  const certificates = db.getEventCertificates().filter((c) => c.user_id === user.id || c.recipient_email === user.email);
  const notifications = db.getNotifications(user.id).slice(0, 4);
  const studentProfile = campusRepo.getStudentProfile(user.id);

  return (
    <AppShell>
      <div className="space-y-6">
        {searchParams?.error === 'forbidden' && (
          <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-800 text-rose-200 text-xs">
            Access restricted: your current role ({role.replace('_', ' ')}) does not have permission for that workspace.
          </div>
        )}

        {/* Welcome Header */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="font-mono text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                {role.replace('_', ' ')}
              </span>
              <span className="text-xs text-slate-500">{user.institution_name || user.college_name}</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              Welcome back, {user.full_name}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              One Campus. Every Opportunity. One Connected Ecosystem.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link href="/activities">
              <Button size="sm" variant="primary">Log Activity</Button>
            </Link>
            <Link href={`/portfolio/${user.handle || user.crew_code}`}>
              <Button size="sm" variant="outline">My Portfolio</Button>
            </Link>
            <Link href="/assistant">
              <Button size="sm" variant="outline">
                <Sparkles className="w-3.5 h-3.5 mr-1 text-emerald-500" /> AI Assistant
              </Button>
            </Link>
          </div>
        </div>

        {/* Core Ecosystem KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          <Link href="/activities" className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500">
            <Activity className="w-4 h-4 text-emerald-500 mb-2" />
            <div className="text-xl font-black font-mono">{activities.length}</div>
            <div className="text-[11px] text-slate-500">Activities ({verifiedActivities} verified)</div>
          </Link>
          <Link href="/communities" className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500">
            <Users2 className="w-4 h-4 text-purple-400 mb-2" />
            <div className="text-xl font-black font-mono">{myClubMemberships.length}</div>
            <div className="text-[11px] text-slate-500">My Clubs ({clubs.length} total)</div>
          </Link>
          <Link href="/opportunities" className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500">
            <Briefcase className="w-4 h-4 text-amber-400 mb-2" />
            <div className="text-xl font-black font-mono">{myApplications.length}</div>
            <div className="text-[11px] text-slate-500">Tracked Applications</div>
          </Link>
          <Link href="/academics" className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500">
            <GraduationCap className="w-4 h-4 text-cyan-500 mb-2" />
            <div className="text-xl font-black font-mono">{pendingAssignments.length}</div>
            <div className="text-[11px] text-slate-500">Pending Assignments</div>
          </Link>
          <Link href="/projects" className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500">
            <FolderGit2 className="w-4 h-4 text-indigo-400 mb-2" />
            <div className="text-xl font-black font-mono">{projects.length}</div>
            <div className="text-[11px] text-slate-500">Active Projects</div>
          </Link>
          <Link href="/certificates" className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500">
            <Award className="w-4 h-4 text-rose-400 mb-2" />
            <div className="text-xl font-black font-mono">{certificates.length}</div>
            <div className="text-[11px] text-slate-500">Certificates</div>
          </Link>
        </div>

        {/* Lower 3-Column Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upcoming Events */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold flex items-center gap-1.5"><CalendarDays className="w-4 h-4 text-emerald-500" /> Upcoming Events</h2>
              <Link href="/events" className="text-xs text-emerald-500 hover:underline flex items-center gap-1">All <ArrowRight className="w-3 h-3" /></Link>
            </div>
            <div className="space-y-2.5 text-xs">
              {upcomingEvents.map((e) => (
                <Link key={e.id} href={`/events/${e.event_code}`} className="block p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-emerald-500">
                  <div className="font-bold">{e.title}</div>
                  <div className="text-slate-400 mt-0.5">{e.start_date.split('T')[0]} • {e.mode}</div>
                </Link>
              ))}
            </div>
          </div>

          {/* Skills & Opportunities */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold flex items-center gap-1.5"><Code2 className="w-4 h-4 text-cyan-500" /> Skills &amp; Recommended</h2>
              <Link href="/opportunities" className="text-xs text-emerald-500 hover:underline flex items-center gap-1">Explore <ArrowRight className="w-3 h-3" /></Link>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(studentProfile?.skills || ['TypeScript', 'React', 'PostgreSQL']).map((sk) => (
                <span key={sk} className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[10px] font-mono">
                  {sk}
                </span>
              ))}
            </div>
            <div className="space-y-2 text-xs pt-2">
              {opportunities.map((o) => (
                <div key={o.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="font-semibold">{o.title}</div>
                  <div className="text-slate-400">{o.organization} • Due {o.deadline}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Notifications */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold flex items-center gap-1.5"><Bell className="w-4 h-4 text-amber-400" /> Recent Notifications</h2>
              <Link href="/notifications" className="text-xs text-emerald-500 hover:underline flex items-center gap-1">Center <ArrowRight className="w-3 h-3" /></Link>
            </div>
            <div className="space-y-2 text-xs">
              {notifications.length === 0 ? (
                <p className="text-slate-400">No unread notifications.</p>
              ) : (
                notifications.map((n) => (
                  <div key={n.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <div className="font-semibold">{n.title}</div>
                    <div className="text-slate-400 mt-0.5 line-clamp-2">{n.message}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
