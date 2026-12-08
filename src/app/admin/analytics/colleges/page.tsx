import React from 'react';
import { requirePageAuth } from '@/lib/auth/session';
import { db } from '@/lib/db/store';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default async function CollegeAnalyticsPage() {
  await requirePageAuth(['analyst', 'admin', 'program_manager']);

  const collegeStats = db.getCollegePerformance();
  const activeCount = collegeStats.filter((c) => c.status === 'active').length;
  const newCount = collegeStats.filter((c) => c.status === 'new').length;
  const returningCount = collegeStats.filter((c) => c.status === 'returning').length;

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          breadcrumb="Admin / Analytics / Colleges"
          title="College Chapter Analytics"
          description="Compare campus engagement, active chapters, and student retention across institutions."
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="p-4">
            <span className="text-xs text-[var(--text-secondary)]">Active Campuses (3+ Events)</span>
            <p className="text-2xl font-semibold font-mono text-[var(--success)] mt-1">{activeCount}</p>
          </Card>
          <Card className="p-4">
            <span className="text-xs text-[var(--text-secondary)]">Returning Campuses (2 Events)</span>
            <p className="text-2xl font-semibold font-mono text-[var(--accent)] mt-1">{returningCount}</p>
          </Card>
          <Card className="p-4">
            <span className="text-xs text-[var(--text-secondary)]">New Onboarding Campuses</span>
            <p className="text-2xl font-semibold font-mono text-[var(--warning)] mt-1">{newCount}</p>
          </Card>
        </div>

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-b border-[var(--border)]">
                <tr>
                  <th className="p-3 font-medium">College Name</th>
                  <th className="p-3 font-medium">Location</th>
                  <th className="p-3 font-medium">Events</th>
                  <th className="p-3 font-medium">Participants</th>
                  <th className="p-3 font-medium">Completion</th>
                  <th className="p-3 font-medium">Repeat</th>
                  <th className="p-3 font-medium">Status</th>
                  <th className="p-3 font-medium">Last Event</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {collegeStats.map((col) => (
                  <tr key={col.id} className="hover:bg-[var(--bg-subtle)] transition-colors">
                    <td className="p-3 font-medium text-[var(--text-main)]">{col.name}</td>
                    <td className="p-3 text-[var(--text-secondary)]">
                      {col.city}, {col.state}
                    </td>
                    <td className="p-3 font-mono font-medium text-[var(--text-main)]">{col.events_count}</td>
                    <td className="p-3 font-mono text-[var(--accent)]">{col.participants_count}</td>
                    <td className="p-3 font-mono text-[var(--success)]">{col.completion_rate}%</td>
                    <td className="p-3 font-mono text-[var(--text-secondary)]">{col.repeat_participants}</td>
                    <td className="p-3">
                      <Badge
                        variant={
                          col.status === 'active'
                            ? 'success'
                            : col.status === 'new'
                            ? 'warning'
                            : 'info'
                        }
                      >
                        {col.status}
                      </Badge>
                    </td>
                    <td className="p-3 font-mono text-[var(--text-secondary)]">
                      {new Date(col.last_event_date).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
