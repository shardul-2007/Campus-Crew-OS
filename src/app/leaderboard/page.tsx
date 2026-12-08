import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db/store';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy } from 'lucide-react';

export default async function LeaderboardPage() {
  const crewRanking = db.getCrewPerformance();

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          breadcrumb="Campus Network / Leaderboard"
          title="Campus Crew Leaderboard"
          description="Chapter impact standings based on verified event execution, attendance, and documentation quality."
          actions={
            <div className="p-2.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)] text-[11px] text-[var(--text-secondary)] max-w-xs">
              Scores reflect internal chapter execution metrics.
            </div>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {crewRanking.slice(0, 3).map((cm, idx) => {
            const rankLabel = idx === 0 ? '1st Place' : idx === 1 ? '2nd Place' : '3rd Place';
            return (
              <Card key={cm.id} className="p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant={idx === 0 ? 'warning' : 'default'}>{rankLabel}</Badge>
                    <Trophy
                      className={`w-4 h-4 ${
                        idx === 0 ? 'text-[var(--warning)]' : 'text-[var(--text-muted)]'
                      }`}
                    />
                  </div>
                  <Link href={`/crew/${cm.crew_code}`} className="text-base font-semibold text-[var(--text-main)] hover:text-[var(--accent)]">
                    {cm.name}
                  </Link>
                  <p className="text-xs text-[var(--text-secondary)] truncate mt-0.5">{cm.college_name}</p>
                </div>

                <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[11px] text-[var(--text-muted)] block">Verified Events</span>
                    <span className="font-mono font-semibold text-[var(--success)]">{cm.verified_count}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-[var(--text-muted)] block">Impact Score</span>
                    <span className="font-mono font-semibold text-[var(--text-main)] text-sm">
                      {cm.impact_score} pts
                    </span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-b border-[var(--border)]">
                <tr>
                  <th className="p-3 font-medium">Rank</th>
                  <th className="p-3 font-medium">Lead / Member</th>
                  <th className="p-3 font-medium">College</th>
                  <th className="p-3 font-medium">Verified Events</th>
                  <th className="p-3 font-medium">Participants</th>
                  <th className="p-3 font-medium">Completion Rate</th>
                  <th className="p-3 font-medium">Impact Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {crewRanking.map((cm, idx) => (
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
                    <td className="p-3 text-[var(--text-secondary)] truncate max-w-[200px]">{cm.college_name}</td>
                    <td className="p-3 font-mono font-medium text-[var(--success)]">{cm.verified_count}</td>
                    <td className="p-3 font-mono text-[var(--accent)]">{cm.participants_count}</td>
                    <td className="p-3 font-mono text-[var(--text-main)]">{cm.completion_rate}%</td>
                    <td className="p-3">
                      <Badge variant="default">{cm.impact_score} pts</Badge>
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
