import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db/store';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileSpreadsheet, Download } from 'lucide-react';

export default async function ReportsPage() {
  const allEvents = db.getEvents();
  const reportsWithEvents = allEvents
    .map((e) => ({
      event: e,
      report: db.getEventReport(e.id),
    }))
    .filter((x) => x.report !== undefined);

  const reportTypes = [
    { title: 'Monthly Campus Crew Report', desc: 'Consolidated summary of chapter activations, registrations, and verified events.', type: 'monthly' },
    { title: 'Crew Performance Report', desc: 'Individual ambassador metrics, documentation completeness, and impact ranking.', type: 'crew' },
    { title: 'College Impact Report', desc: 'University-level participation, repeat attendee retention, and department diversity.', type: 'college' },
    { title: 'Event Activity Report', desc: 'Granular logs of all format events hosted across assessment platforms.', type: 'activity' },
    { title: 'Verification Audit Report', desc: 'Audit trail of proof evaluations, approved attachments, and reviewer comments.', type: 'verification' },
    { title: 'Reward Status Report', desc: 'Status of verified winners and activated digital certificates.', type: 'reward' },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          breadcrumb="Operations / Reports"
          title="Operational Reports Center"
          description="Export verified chapter metrics and event documentation in CSV format."
          actions={
            <a href="/api/export" download>
              <Button size="sm" variant="primary">
                <Download className="w-3.5 h-3.5" />
                Export All CSV
              </Button>
            </a>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {reportTypes.map((rep) => (
            <Card key={rep.type} className="p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="w-8 h-8 rounded-md bg-[var(--bg-subtle)] border border-[var(--border)] flex items-center justify-center text-[var(--accent)] mb-3">
                  <FileSpreadsheet className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-semibold text-[var(--text-main)] mb-1">{rep.title}</h3>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{rep.desc}</p>
              </div>

              <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between">
                <a
                  href={`/api/export?report=${rep.type}`}
                  download
                  className="text-xs font-medium text-[var(--accent)] hover:underline inline-flex items-center gap-1"
                >
                  Download CSV <Download className="w-3 h-3" />
                </a>
              </div>
            </Card>
          ))}
        </div>

        <Card className="overflow-hidden">
          <div className="p-4 border-b border-[var(--border)]">
            <h3 className="text-sm font-semibold text-[var(--text-main)]">
              Filed Event Reports ({reportsWithEvents.length})
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-b border-[var(--border)]">
                <tr>
                  <th className="p-3 font-medium">Event</th>
                  <th className="p-3 font-medium">College</th>
                  <th className="p-3 font-medium">Submitted By</th>
                  <th className="p-3 font-medium">Participants</th>
                  <th className="p-3 font-medium">Completion</th>
                  <th className="p-3 font-medium">Review Status</th>
                  <th className="p-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {reportsWithEvents.map(({ event: e, report: r }) => (
                  <tr key={e.id} className="hover:bg-[var(--bg-subtle)] transition-colors">
                    <td className="p-3">
                      <Link href={`/events/${e.event_code}`} className="font-medium text-[var(--text-main)] hover:text-[var(--accent)]">
                        {e.title}
                      </Link>
                      <span className="block font-mono text-[11px] text-[var(--text-muted)]">{e.event_code}</span>
                    </td>
                    <td className="p-3 text-[var(--text-secondary)] truncate max-w-[160px]">{e.college_name}</td>
                    <td className="p-3 text-[var(--text-main)]">{r?.submitted_by_name || e.created_by_name}</td>
                    <td className="p-3 font-mono text-[var(--accent)]">{r?.participants || e.actual_participants}</td>
                    <td className="p-3 font-mono text-[var(--success)]">{r?.completion_rate || e.completion_rate}%</td>
                    <td className="p-3">
                      <Badge variant={r?.review_status === 'approved' ? 'success' : 'warning'}>
                        {r?.review_status || 'pending'}
                      </Badge>
                    </td>
                    <td className="p-3 font-mono text-[var(--text-secondary)]">
                      {r?.event_date || e.start_date.split('T')[0]}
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
