import React from 'react';
import Link from 'next/link';
import { requirePageAuth } from '@/lib/auth/session';
import { db } from '@/lib/db/store';
import { AppShell } from '@/components/layout/AppShell';
import { MonthlyActivityChart } from '@/components/analytics/MonthlyActivityChart';
import { EventMixChart } from '@/components/analytics/EventMixChart';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { Badge } from '@/components/ui/badge';
import { detectLowParticipationEvents } from '@/lib/intelligence/engine';
import { ShieldAlert, Download, Info } from 'lucide-react';

export default async function AnalystDashboardPage() {
  await requirePageAuth(['analyst', 'admin', 'program_manager']);

  const stats = db.getAnalyticsOverview();
  const monthlyData = db.getMonthlyPerformance();
  const eventMix = db.getEventMix();
  const topCrew = db.getCrewPerformance().slice(0, 5);
  const topColleges = db.getCollegePerformance().slice(0, 5);
  const allEvents = db.getEvents();
  const highRiskEvents = allEvents.filter((e) => e.risk_level === 'HIGH').slice(0, 5);
  const lowParticipationInsights = detectLowParticipationEvents(allEvents).slice(0, 4);

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          breadcrumb="Admin / Analytics"
          title="Campus Crew Analytics"
          description="Program-wide telemetry, format distribution, and operational health."
          actions={
            <div className="flex items-center gap-2">
              <a href="/api/export" download>
                <Button size="sm" variant="outline">
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </Button>
              </a>
              <Link href="/admin/approvals">
                <Button size="sm" variant="primary">
                  Review Queue ({stats.pendingReviews})
                </Button>
              </Link>
            </div>
          }
        />

        {/* 6 Top KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="p-4 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)]">
            <span className="text-xs font-medium text-[var(--text-secondary)] block mb-1">
              Active Crew
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-semibold font-mono text-[var(--text-main)]">{stats.activeCrew}</span>
              <span className="text-xs text-[var(--text-muted)]">/ {stats.totalCrew}</span>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)]">
            <span className="text-xs font-medium text-[var(--text-secondary)] block mb-1">
              Total Events
            </span>
            <span className="text-2xl font-semibold font-mono text-[var(--text-main)]">{stats.totalEvents}</span>
          </div>

          <div className="p-4 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)]">
            <span className="text-xs font-medium text-[var(--text-secondary)] block mb-1">
              Verified
            </span>
            <span className="text-2xl font-semibold font-mono text-[var(--success)]">{stats.verifiedEvents}</span>
          </div>

          <div className="p-4 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)]">
            <span className="text-xs font-medium text-[var(--text-secondary)] block mb-1">
              Participants
            </span>
            <span className="text-2xl font-semibold font-mono text-[var(--accent)]">{stats.totalParticipants}</span>
          </div>

          <div className="p-4 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)]">
            <span className="text-xs font-medium text-[var(--text-secondary)] block mb-1">
              Colleges
            </span>
            <span className="text-2xl font-semibold font-mono text-[var(--text-main)]">{stats.totalColleges}</span>
          </div>

          <div className="p-4 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)]">
            <span className="text-xs font-medium text-[var(--text-secondary)] block mb-1">
              Cities Reached
            </span>
            <span className="text-2xl font-semibold font-mono text-[var(--text-main)]">{stats.citiesReached}</span>
          </div>
        </div>

        {/* Charts Row: Monthly Activity vs Event Mix */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 p-5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)]">
            <div className="mb-3">
              <h3 className="text-sm font-semibold text-[var(--text-main)]">Monthly Activity</h3>
              <p className="text-xs text-[var(--text-secondary)]">Target vs Completed vs Verified Events</p>
            </div>
            <MonthlyActivityChart data={monthlyData} />
          </div>

          <div className="p-5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)] flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-main)]">Event Mix</h3>
              <p className="text-xs text-[var(--text-secondary)]">Distribution across event formats</p>
            </div>
            <EventMixChart data={eventMix} />
          </div>
        </div>

        {/* Community Impact Row */}
        <div className="p-5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-[var(--text-main)]">
                Community Impact & Academic Reach
              </h3>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Meaningful participation and retention across chapters
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
              <Info className="w-3.5 h-3.5" />
              <span>Verified telemetry metrics</span>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
            <div className="p-3.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)]">
              <span className="text-[11px] font-medium text-[var(--text-secondary)] block mb-1">Registrations</span>
              <p className="text-lg font-semibold font-mono text-[var(--text-main)]">{stats.totalRegistrations}</p>
            </div>
            <div className="p-3.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)]">
              <span className="text-[11px] font-medium text-[var(--text-secondary)] block mb-1">Unique Students</span>
              <p className="text-lg font-semibold font-mono text-[var(--accent)]">{stats.uniqueStudents}</p>
            </div>
            <div className="p-3.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)]">
              <span className="text-[11px] font-medium text-[var(--text-secondary)] block mb-1">Repeat Attendees</span>
              <p className="text-lg font-semibold font-mono text-[var(--success)]">{stats.repeatParticipants}</p>
            </div>
            <div className="p-3.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)]">
              <span className="text-[11px] font-medium text-[var(--text-secondary)] block mb-1">Avg Completion</span>
              <p className="text-lg font-semibold font-mono text-[var(--warning)]">{stats.avgCompletionRate}%</p>
            </div>
            <div className="p-3.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)]">
              <span className="text-[11px] font-medium text-[var(--text-secondary)] block mb-1">Collaborations</span>
              <p className="text-lg font-semibold font-mono text-[var(--text-main)]">{stats.clubCollaborations}</p>
            </div>
            <div className="p-3.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)]">
              <span className="text-[11px] font-medium text-[var(--text-secondary)] block mb-1">Social Reach</span>
              <p className="text-lg font-semibold font-mono text-[var(--text-main)]">{stats.socialReach.toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* Top Crew & Top Colleges Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)] space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-main)]">Top Crew Ambassadors</h3>
                <p className="text-xs text-[var(--text-secondary)]">Ranked by weighted impact score</p>
              </div>
              <Link href="/admin/analytics/crew" className="text-xs text-[var(--accent)] hover:underline">
                View all →
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-b border-[var(--border)]">
                  <tr>
                    <th className="p-2.5 font-medium">Rank</th>
                    <th className="p-2.5 font-medium">Crew Lead</th>
                    <th className="p-2.5 font-medium">College</th>
                    <th className="p-2.5 font-medium">Events</th>
                    <th className="p-2.5 font-medium">Impact</th>
                    <th className="p-2.5 font-medium">Verified</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {topCrew.map((c, idx) => (
                    <tr key={c.id} className="hover:bg-[var(--bg-subtle)] transition-colors">
                      <td className="p-2.5 font-medium font-mono text-[var(--text-main)]">#{idx + 1}</td>
                      <td className="p-2.5 font-medium text-[var(--text-main)]">{c.name}</td>
                      <td className="p-2.5 text-[var(--text-secondary)] truncate max-w-[120px]">{c.college_name}</td>
                      <td className="p-2.5 font-mono text-[var(--text-main)]">{c.events_count}</td>
                      <td className="p-2.5 font-mono font-medium text-[var(--success)]">{c.impact_score}</td>
                      <td className="p-2.5 font-mono text-[var(--accent)]">{c.verified_count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)] space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-main)]">Top Colleges</h3>
                <p className="text-xs text-[var(--text-secondary)]">Campuses driving highest engagement</p>
              </div>
              <Link href="/admin/analytics/colleges" className="text-xs text-[var(--accent)] hover:underline">
                View colleges →
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-b border-[var(--border)]">
                  <tr>
                    <th className="p-2.5 font-medium">College</th>
                    <th className="p-2.5 font-medium">Events</th>
                    <th className="p-2.5 font-medium">Participants</th>
                    <th className="p-2.5 font-medium">Completion</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {topColleges.map((col) => (
                    <tr key={col.id} className="hover:bg-[var(--bg-subtle)] transition-colors">
                      <td className="p-2.5 font-medium text-[var(--text-main)] truncate max-w-[180px]">{col.name}</td>
                      <td className="p-2.5 font-mono text-[var(--text-main)]">{col.events_count}</td>
                      <td className="p-2.5 font-mono text-[var(--accent)]">{col.participants_count}</td>
                      <td className="p-2.5 font-mono text-[var(--success)]">{col.completion_rate}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Pending Actions & Risk Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)] space-y-3">
            <h3 className="text-sm font-semibold text-[var(--text-main)]">Pending Actions Queue</h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <Link href="/admin/approvals" className="p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)] hover:border-[var(--border-strong)] block">
                <span className="text-xl font-semibold font-mono text-[var(--accent)]">{stats.pendingReviews}</span>
                <p className="text-[var(--text-main)] font-medium mt-1">Events Awaiting Review</p>
              </Link>
              <Link href="/admin/proof" className="p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)] hover:border-[var(--border-strong)] block">
                <span className="text-xl font-semibold font-mono text-[var(--success)]">{stats.pendingProofCount}</span>
                <p className="text-[var(--text-main)] font-medium mt-1">Proof Submissions</p>
              </Link>
              <Link href="/reports" className="p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)] hover:border-[var(--border-strong)] block">
                <span className="text-xl font-semibold font-mono text-[var(--warning)]">{stats.pendingReportCount}</span>
                <p className="text-[var(--text-main)] font-medium mt-1">Reports Awaiting Audit</p>
              </Link>
              <Link href="/rewards" className="p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)] hover:border-[var(--border-strong)] block">
                <span className="text-xl font-semibold font-mono text-[var(--text-main)]">{stats.pendingWinnerCount}</span>
                <p className="text-[var(--text-main)] font-medium mt-1">Winner Verifications</p>
              </Link>
            </div>
          </div>

          <div className="p-5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)] space-y-3">
            <div className="flex items-center gap-2 text-[var(--danger)]">
              <ShieldAlert className="w-4 h-4" />
              <h3 className="text-sm font-semibold">Operational Risk Warning</h3>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              {stats.highRiskEventsCount} upcoming events are scheduled within 48 hours with incomplete checklist items.
            </p>

            <div className="space-y-2">
              {highRiskEvents.map((e) => (
                <div key={e.id} className="p-2.5 rounded-md bg-[var(--bg-subtle)] border border-[var(--border)] flex items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="font-medium text-[var(--text-main)]">
                      {e.title} ({e.event_code})
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      {e.college_name} • {new Date(e.start_date).toLocaleDateString()}
                    </p>
                  </div>
                  <Link href={`/events/${e.event_code}`}>
                    <Button size="sm" variant="danger">
                      Inspect
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Low-Participation & Drop-Off Telemetry */}
        <div className="p-5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-main)]">
                Low-Participation &amp; Drop-Off Alerts ({lowParticipationInsights.length})
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Computed from registration capacity ratios and actual attendance telemetry
              </p>
            </div>
          </div>
          {lowParticipationInsights.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">No low-participation events detected.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {lowParticipationInsights.map((ins) => (
                <div key={ins.eventId} className="p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)] space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <Link href={`/events/${ins.eventCode}`} className="font-medium text-[var(--text-main)] hover:text-[var(--accent)] truncate">
                      {ins.title} ({ins.eventCode})
                    </Link>
                    <Badge variant={ins.severity === 'high' ? 'danger' : 'warning'} size="sm">
                      {ins.severity}
                    </Badge>
                  </div>
                  <p className="text-[var(--text-secondary)]">{ins.reason}</p>
                  <p className="text-[11px] text-[var(--text-muted)]">Action: {ins.recommendation}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
