import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db/store';
import { campusRepo } from '@/lib/db/campus-repo';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowRight } from 'lucide-react';

export default async function DiscoverPage() {
  const events = db.getEvents();
  const clubs = campusRepo.getClubs({ status: 'approved' });
  const opportunities = campusRepo.getOpportunities();
  const hackathons = campusRepo.getHackathons();
  const projects = campusRepo.getProjects({ isPublic: true });
  const institutions = campusRepo.getInstitutions();

  const directories = [
    { label: 'Events', count: events.length, href: '/events' },
    { label: 'Hackathons', count: hackathons.length, href: '/hackathons' },
    { label: 'Communities', count: clubs.length, href: '/communities' },
    { label: 'Opportunities', count: opportunities.length, href: '/opportunities' },
    { label: 'Institutions', count: institutions.length, href: '/colleges' },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          title="Discover"
          description={`Browse opportunities, competitions, student clubs, showcased projects, and ${institutions.length} partner institutions.`}
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {directories.map((d) => (
            <Link
              key={d.label}
              href={d.href}
              className="p-4 bg-[var(--bg-surface)] border border-[var(--border)] rounded-lg hover:border-[var(--border-strong)] transition-colors"
            >
              <p className="text-xs text-[var(--text-secondary)]">{d.label}</p>
              <p className="text-xl font-semibold text-[var(--text-main)] mt-1 tabular-nums">{d.count}</p>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Opportunities</CardTitle>
              <Link href="/opportunities" className="text-xs text-[var(--accent)] hover:underline inline-flex items-center gap-1">
                View all <ArrowRight className="w-3 h-3" />
              </Link>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-[var(--border)]">
              {opportunities.slice(0, 4).map((o) => (
                <div key={o.id} className="px-5 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[var(--text-main)] truncate">{o.title}</p>
                    <p className="text-xs text-[var(--text-secondary)]">{o.organization} · {o.work_mode} · Due {o.deadline}</p>
                  </div>
                  {o.is_sample_data && <Badge variant="warning" size="sm">Sample</Badge>}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Student project showcase</CardTitle>
              <Link href="/projects" className="text-xs text-[var(--accent)] hover:underline inline-flex items-center gap-1">
                Explore <ArrowRight className="w-3 h-3" />
              </Link>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-[var(--border)]">
              {projects.slice(0, 4).map((p) => (
                <div key={p.id} className="px-5 py-3">
                  <p className="text-sm font-medium text-[var(--text-main)]">{p.title}</p>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5 line-clamp-1">{p.summary}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
