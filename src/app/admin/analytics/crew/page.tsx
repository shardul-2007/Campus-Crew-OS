import React from 'react';
import Link from 'next/link';
import { requirePageAuth } from '@/lib/auth/session';
import { db } from '@/lib/db/store';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Info } from 'lucide-react';

export default async function CrewPerformancePage() {
  await requirePageAuth(['analyst', 'admin', 'program_manager']);

  const crewList = db.getCrewPerformance();

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          breadcrumb="Admin / Analytics / Crew"
          title="Crew Ambassador Performance"
          description="Ranked by weighted impact score emphasizing verified quality, documentation, and completion."
          actions={
            <div className="p-2.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)] text-[11px] text-[var(--text-secondary)] flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
              <span>Weights: Verified (35%), Completion (25%), Doc Quality (20%), Collab (20%)</span>
            </div>
          }
        />

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-b border-[var(--border)]">
                <tr>
                  <th className="p-3 font-medium">Rank</th>
                  <th className="p-3 font-medium">Crew Lead</th>
                  <th className="p-3 font-medium">College</th>
                  <th className="p-3 font-medium">Events</th>
                  <th className="p-3 font-medium">Verified</th>
                  <th className="p-3 font-medium">Participants</th>
                  <th className="p-3 font-medium">Completion</th>
                  <th className="p-3 font-medium">Collabs</th>
                  <th className="p-3 font-medium">Doc Score</th>
                  <th className="p-3 font-medium">Impact</th>
                  <th className="p-3 font-medium">Last Active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {crewList.map((cm, idx) => (
                  <tr key={cm.id} className="hover:bg-[var(--bg-subtle)] transition-colors">
                    <td className="p-3 font-mono font-medium text-[var(--text-main)]">#{idx + 1}</td>
                    <td className="p-3 font-medium text-[var(--text-main)]">
                      <Link href={`/crew/${cm.crew_code}`} className="hover:text-[var(--accent)]">
                        {cm.name}
                      </Link>
                      <span className="block text-[11px] text-[var(--text-muted)] font-mono font-normal">
                        {cm.crew_code}
                      </span>
                    </td>
                    <td className="p-3 text-[var(--text-secondary)] truncate max-w-[150px]">{cm.college_name}</td>
                    <td className="p-3 font-mono text-[var(--text-main)]">{cm.events_count}</td>
                    <td className="p-3 font-mono font-medium text-[var(--success)]">{cm.verified_count}</td>
                    <td className="p-3 font-mono text-[var(--accent)]">{cm.participants_count}</td>
                    <td className="p-3 font-mono text-[var(--text-main)]">{cm.completion_rate}%</td>
                    <td className="p-3 font-mono text-[var(--text-secondary)]">{cm.collaborations_count}</td>
                    <td className="p-3 font-mono text-[var(--text-secondary)]">{cm.documentation_score}%</td>
                    <td className="p-3">
                      <Badge variant="success">{cm.impact_score}</Badge>
                    </td>
                    <td className="p-3 font-mono text-[var(--text-secondary)]">
                      {new Date(cm.last_activity).toLocaleDateString()}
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
