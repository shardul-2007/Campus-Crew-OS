import React from 'react';
import Link from 'next/link';
import { requirePageAuth } from '@/lib/auth/session';
import { db } from '@/lib/db/store';
import { campusRepo } from '@/lib/db/campus-repo';
import { normalizeRole } from '@/lib/permissions/rbac';
import { prioritizeStudentTasks, rankOpportunitiesForStudent } from '@/lib/intelligence/engine';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CalendarDays, CheckSquare, Award, Bell, ArrowRight, Plus } from 'lucide-react';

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
  const upcomingEvents = events.filter((e) => ['scheduled', 'approved', 'live'].includes(e.status)).slice(0, 4);
  const myClubMemberships = campusRepo.getClubMemberships(undefined, user.id);
  const myApplications = campusRepo.getUserApplications(user.id);
  const assignments = campusRepo.getAssignments(user.id);
  const pendingAssignments = assignments.filter((a) => a.status === 'pending' || a.status === 'in_progress');
  const certificates = db.getEventCertificates().filter((c) => c.user_id === user.id || c.recipient_email === user.email);
  const announcements = db.getAnnouncements().slice(0, 3);
  const notifications = db.getNotifications(user.id).slice(0, 4);
  const subjects = campusRepo.getSubjects(user.id);
  const studentProfile = campusRepo.getStudentProfile(user.id);
  const myProjects = campusRepo.getProjects({ ownerId: user.id });
  const opportunities = campusRepo.getOpportunities();

  const prioritizedTasks = prioritizeStudentTasks({
    subjects,
    assignments,
    opportunities,
    applications: myApplications,
    projects: myProjects,
  });

  const oppRecommendations = rankOpportunitiesForStudent(opportunities, studentProfile, activities, myApplications);
  const topOpportunities = [...opportunities]
    .sort((a, b) => (oppRecommendations[b.id]?.matchScore || 0) - (oppRecommendations[a.id]?.matchScore || 0))
    .slice(0, 3);

  const stats = [
    { label: 'Activities Logged', value: activities.length, sub: `${verifiedActivities} verified`, href: '/activities' },
    { label: 'Pending Tasks', value: pendingAssignments.length, sub: 'assignments due', href: '/academics' },
    { label: 'Club Memberships', value: myClubMemberships.length, sub: 'active chapters', href: '/communities' },
    { label: 'Applications', value: myApplications.length, sub: 'tracked opportunities', href: '/opportunities' },
    { label: 'Certificates', value: certificates.length, sub: 'verified records', href: '/certificates' },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        {searchParams?.error === 'forbidden' && (
          <div className="p-3 rounded-md bg-[var(--danger-bg)] border border-[var(--danger-border)] text-[var(--danger)] text-xs">
            Access restricted: your current role ({role.replace('_', ' ')}) does not have permission for that workspace.
          </div>
        )}

        <PageHeader
          breadcrumb={`${user.institution_name || user.college_name || 'Campus Crew OS'} · ${role.replace('_', ' ')}`}
          title={`Welcome back, ${user.full_name}`}
          description="Summary of your upcoming events, academic tasks, verified activities, and campus notices."
          actions={
            <>
              <Link href="/activities">
                <Button size="sm" variant="primary">
                  <Plus className="w-3.5 h-3.5" /> Log activity
                </Button>
              </Link>
              <Link href={`/portfolio/${user.handle || user.crew_code}`}>
                <Button size="sm" variant="outline">View portfolio</Button>
              </Link>
            </>
          }
        />

        {/* Compact Stat Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {stats.map((s) => (
            <Link
              key={s.label}
              href={s.href}
              className="p-4 bg-[var(--bg-surface)] border border-[var(--border)] rounded-lg hover:border-[var(--border-strong)] transition-colors"
            >
              <p className="text-xs text-[var(--text-secondary)]">{s.label}</p>
              <p className="text-2xl font-semibold text-[var(--text-main)] mt-1 tabular-nums">{s.value}</p>
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{s.sub}</p>
            </Link>
          ))}
        </div>

        {/* Prioritized Focus & Recommended Opportunities */}
        {(prioritizedTasks.length > 0 || topOpportunities.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Priority Focus ({prioritizedTasks.length})</CardTitle>
                <Link href="/academics" className="text-xs text-[var(--accent)] hover:underline inline-flex items-center gap-1">
                  Academics <ArrowRight className="w-3 h-3" />
                </Link>
              </CardHeader>
              <CardContent className="p-0 divide-y divide-[var(--border)]">
                {prioritizedTasks.length === 0 ? (
                  <p className="p-5 text-xs text-[var(--text-secondary)]">No urgent deadlines or attendance warnings.</p>
                ) : (
                  prioritizedTasks.slice(0, 4).map((t) => (
                    <Link key={t.id} href={t.href} className="flex items-center justify-between px-5 py-3 hover:bg-[var(--bg-page)] transition-colors">
                      <div className="min-w-0 pr-3">
                        <p className="text-sm font-medium text-[var(--text-main)] truncate">{t.title}</p>
                        <p className="text-xs text-[var(--text-secondary)] truncate">{t.subtitle}</p>
                      </div>
                      <Badge
                        variant={t.priority === 'critical' ? 'danger' : t.priority === 'high' ? 'warning' : 'default'}
                        size="sm"
                      >
                        {t.priority}
                      </Badge>
                    </Link>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recommended for You</CardTitle>
                <Link href="/opportunities" className="text-xs text-[var(--accent)] hover:underline inline-flex items-center gap-1">
                  Explore <ArrowRight className="w-3 h-3" />
                </Link>
              </CardHeader>
              <CardContent className="p-0 divide-y divide-[var(--border)]">
                {topOpportunities.map((opp) => {
                  const rec = oppRecommendations[opp.id];
                  return (
                    <Link key={opp.id} href="/opportunities" className="flex items-center justify-between px-5 py-3 hover:bg-[var(--bg-page)] transition-colors">
                      <div className="min-w-0 pr-3">
                        <p className="text-sm font-medium text-[var(--text-main)] truncate">{opp.title}</p>
                        <p className="text-xs text-[var(--text-secondary)] truncate">
                          {opp.organization} · {rec?.reasons[0] || opp.category}
                        </p>
                      </div>
                      <Badge variant={rec && rec.matchScore >= 70 ? 'success' : 'info'} size="sm">
                        {rec?.matchScore || 0}% match
                      </Badge>
                    </Link>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Practical Two-Column Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upcoming Events */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-[var(--text-secondary)]" />
                Upcoming events
              </CardTitle>
              <Link href="/events" className="text-xs text-[var(--accent)] hover:underline inline-flex items-center gap-1">
                View all <ArrowRight className="w-3 h-3" />
              </Link>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-[var(--border)]">
              {upcomingEvents.length === 0 ? (
                <p className="p-5 text-xs text-[var(--text-secondary)]">No upcoming events scheduled.</p>
              ) : (
                upcomingEvents.map((e) => (
                  <Link
                    key={e.id}
                    href={`/events/${e.event_code}`}
                    className="flex items-center justify-between px-5 py-3 hover:bg-[var(--bg-page)] transition-colors"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="text-sm font-medium text-[var(--text-main)] truncate">{e.title}</p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {e.start_date.split('T')[0]} · {e.mode}
                      </p>
                    </div>
                    <Badge variant="outline" size="sm">{e.status}</Badge>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>

          {/* Pending Tasks / Assignments */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-[var(--text-secondary)]" />
                Pending assignments
              </CardTitle>
              <Link href="/academics" className="text-xs text-[var(--accent)] hover:underline inline-flex items-center gap-1">
                Academics <ArrowRight className="w-3 h-3" />
              </Link>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-[var(--border)]">
              {pendingAssignments.length === 0 ? (
                <p className="p-5 text-xs text-[var(--text-secondary)]">All assignments are up to date.</p>
              ) : (
                pendingAssignments.slice(0, 4).map((a) => (
                  <div key={a.id} className="flex items-center justify-between px-5 py-3">
                    <div className="min-w-0 pr-3">
                      <p className="text-sm font-medium text-[var(--text-main)] truncate">{a.title}</p>
                      <p className="text-xs text-[var(--text-secondary)] font-mono">
                        {a.subject_code} · Due {a.due_date}
                      </p>
                    </div>
                    <Badge variant={a.status === 'in_progress' ? 'info' : 'warning'} size="sm">
                      {a.status.replace('_', ' ')}
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Recent Achievements & Activities */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-4 h-4 text-[var(--text-secondary)]" />
                Recent activities
              </CardTitle>
              <Link href="/activities" className="text-xs text-[var(--accent)] hover:underline inline-flex items-center gap-1">
                Timeline <ArrowRight className="w-3 h-3" />
              </Link>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-[var(--border)]">
              {activities.length === 0 ? (
                <p className="p-5 text-xs text-[var(--text-secondary)]">No activities logged yet.</p>
              ) : (
                activities.slice(0, 4).map((a) => (
                  <div key={a.id} className="flex items-center justify-between px-5 py-3">
                    <div className="min-w-0 pr-3">
                      <p className="text-sm font-medium text-[var(--text-main)] truncate">{a.title}</p>
                      <p className="text-xs text-[var(--text-secondary)]">{a.category} · {a.organizer}</p>
                    </div>
                    <Badge
                      variant={
                        a.verification_status === 'approved'
                          ? 'success'
                          : a.verification_status === 'rejected'
                          ? 'danger'
                          : 'warning'
                      }
                      size="sm"
                    >
                      {a.verification_status}
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Announcements & Notifications */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[var(--text-secondary)]" />
                Announcements &amp; updates
              </CardTitle>
              <Link href="/notifications" className="text-xs text-[var(--accent)] hover:underline inline-flex items-center gap-1">
                Inbox <ArrowRight className="w-3 h-3" />
              </Link>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-[var(--border)]">
              {notifications.slice(0, 2).map((n) => (
                <div key={n.id} className="px-5 py-3">
                  <p className="text-sm font-medium text-[var(--text-main)]">{n.title}</p>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5 line-clamp-1">{n.message}</p>
                </div>
              ))}
              {announcements.slice(0, 2).map((ann) => (
                <div key={ann.id} className="px-5 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-[var(--text-main)] truncate">{ann.title}</p>
                    <Badge variant="default" size="sm">Notice</Badge>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5 line-clamp-1">{ann.content}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
