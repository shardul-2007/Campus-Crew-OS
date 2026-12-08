import React from 'react';
import Link from 'next/link';
import { requirePageAuth } from '@/lib/auth/session';
import { campusRepo } from '@/lib/db/campus-repo';
import { db } from '@/lib/db/store';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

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
        <PageHeader
          breadcrumb={`Faculty Workspace · ${faculty.institution_name || faculty.college_name || ''}`}
          title={`Welcome, ${faculty.full_name}`}
          description="Verify student activity claims, review capstone projects, and monitor department cohorts."
          actions={
            <Link href="/activities">
              <Button variant="primary" size="sm">
                Verification queue ({pendingActivities.length})
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          }
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Card className="p-4">
            <p className="text-xs text-[var(--text-secondary)]">Institution students</p>
            <p className="text-xl font-semibold mt-1 tabular-nums">{students.length}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-[var(--text-secondary)]">Pending activity reviews</p>
            <p className="text-xl font-semibold text-[var(--warning)] mt-1 tabular-nums">{pendingActivities.length}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-[var(--text-secondary)]">Projects for review</p>
            <p className="text-xl font-semibold mt-1 tabular-nums">{projects.length}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-[var(--text-secondary)]">Departments</p>
            <p className="text-xl font-semibold mt-1 tabular-nums">
              {campusRepo.getDepartments(faculty.institution_id).length}
            </p>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle>Submissions awaiting verification</CardTitle></CardHeader>
            <CardContent className="p-0 divide-y divide-[var(--border)]">
              {pendingActivities.length === 0 ? (
                <p className="p-5 text-xs text-[var(--text-secondary)]">All submitted activities have been reviewed.</p>
              ) : (
                pendingActivities.slice(0, 5).map((a) => (
                  <div key={a.id} className="px-5 py-3 text-xs flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm text-[var(--text-main)]">{a.title}</p>
                      <p className="text-[var(--text-secondary)]">{a.user_name} · {a.category}</p>
                    </div>
                    <Link href="/activities"><Button size="sm" variant="outline">Review</Button></Link>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Student cohort directory</CardTitle></CardHeader>
            <CardContent className="p-0 divide-y divide-[var(--border)]">
              {students.slice(0, 6).map((s) => (
                <Link key={s.id} href={`/portfolio/${s.handle || s.crew_code}`} className="flex items-center justify-between px-5 py-3 hover:bg-[var(--bg-page)] text-xs">
                  <div>
                    <span className="font-medium text-[var(--text-main)]">{s.full_name}</span>
                    <span className="ml-2 text-[var(--text-secondary)]">{s.course || 'Undergraduate'}</span>
                  </div>
                  <span className="text-[var(--accent)]">Portfolio →</span>
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
