import React from 'react';
import Link from 'next/link';
import { requirePageAuth } from '@/lib/auth/session';
import { db } from '@/lib/db/store';
import { AppShell } from '@/components/layout/AppShell';
import { EventStatusBadge } from '@/components/events/EventStatusBadge';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { CheckSquare } from 'lucide-react';

interface Props {
  searchParams: {
    tab?: string;
  };
}

export default async function ApprovalsPage({ searchParams }: Props) {
  await requirePageAuth(['analyst', 'admin', 'program_manager']);

  const activeTab = searchParams.tab || 'pending';
  const allEvents = db.getEvents();

  let filtered = allEvents;
  if (activeTab === 'pending') {
    filtered = allEvents.filter((e) => ['submitted', 'under_review'].includes(e.status));
  } else if (activeTab === 'changes_requested') {
    filtered = allEvents.filter((e) => e.status === 'changes_requested');
  } else if (activeTab === 'approved') {
    filtered = allEvents.filter((e) => ['approved', 'scheduled', 'live'].includes(e.status));
  } else if (activeTab === 'rejected') {
    filtered = allEvents.filter((e) => e.status === 'rejected');
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          breadcrumb="Admin / Approvals"
          title="Event Approval Queue"
          description="Audit proposed campus event formats, platform configuration, and timelines before approval."
        />

        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border)] pb-3">
          {[
            { id: 'pending', label: 'Pending Review' },
            { id: 'changes_requested', label: 'Changes Requested' },
            { id: 'approved', label: 'Approved' },
            { id: 'rejected', label: 'Rejected' },
          ].map((tab) => (
            <Link
              key={tab.id}
              href={`/admin/approvals?tab=${tab.id}`}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors border ${
                activeTab === tab.id
                  ? 'bg-[var(--primary)] text-[var(--primary-fg)] border-[var(--primary)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border)] hover:text-[var(--text-main)]'
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </div>

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-b border-[var(--border)]">
                <tr>
                  <th className="p-3 font-medium">Event</th>
                  <th className="p-3 font-medium">Lead</th>
                  <th className="p-3 font-medium">College</th>
                  <th className="p-3 font-medium">Format</th>
                  <th className="p-3 font-medium">Platform</th>
                  <th className="p-3 font-medium">Date</th>
                  <th className="p-3 font-medium">Expected</th>
                  <th className="p-3 font-medium">Status</th>
                  <th className="p-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filtered.map((e) => (
                  <tr key={e.id} className="hover:bg-[var(--bg-subtle)] transition-colors">
                    <td className="p-3">
                      <Link
                        href={`/events/${e.event_code}`}
                        className="font-medium text-[var(--text-main)] hover:text-[var(--accent)]"
                      >
                        {e.title}
                      </Link>
                      <span className="block font-mono text-[11px] text-[var(--text-muted)]">{e.event_code}</span>
                    </td>
                    <td className="p-3 text-[var(--text-main)]">{e.created_by_name}</td>
                    <td className="p-3 text-[var(--text-secondary)] truncate max-w-[140px]">{e.college_name}</td>
                    <td className="p-3 text-[var(--text-secondary)]">{e.event_type_name}</td>
                    <td className="p-3 font-mono text-[var(--accent)]">{e.platform}</td>
                    <td className="p-3 font-mono text-[var(--text-secondary)]">
                      {new Date(e.start_date).toLocaleDateString()}
                    </td>
                    <td className="p-3 font-mono text-[var(--text-main)]">{e.expected_participants}</td>
                    <td className="p-3">
                      <EventStatusBadge status={e.status} size="sm" />
                    </td>
                    <td className="p-3 text-right">
                      <Link href={`/events/${e.event_code}`}>
                        <Button size="sm" variant="outline">
                          Review
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filtered.length === 0 && (
            <div className="p-6">
              <EmptyState
                icon={CheckSquare}
                title="Queue is clear"
                description="No event submissions currently under this status filter."
              />
            </div>
          )}
        </Card>
      </div>
    </AppShell>
  );
}
