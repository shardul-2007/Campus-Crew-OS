import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db/store';
import { campusRepo } from '@/lib/db/campus-repo';
import { getCurrentUser } from '@/lib/auth/session';
import { AppShell } from '@/components/layout/AppShell';
import { PortfolioClientActions } from '@/components/campus/PortfolioClientActions';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, Lock } from 'lucide-react';
import { synthesizeAchievementSummary } from '@/lib/intelligence/engine';

export default async function PublicPortfolioPage({ params }: { params: { handle: string } }) {
  const currentUser = await getCurrentUser();
  const profile = db.getProfileByHandle(params.handle) || db.getProfileById(params.handle);
  if (!profile) notFound();

  const studentProfile = campusRepo.getStudentProfile(profile.id);
  const isOwner = currentUser?.id === profile.id;
  const isPublic = studentProfile ? studentProfile.is_public : true;

  if (!isPublic && !isOwner) {
    return (
      <AppShell>
        <Card className="p-12 text-center space-y-2">
          <Lock className="w-7 h-7 text-[var(--text-secondary)] mx-auto" />
          <h1 className="text-base font-semibold">Private student profile</h1>
          <p className="text-xs text-[var(--text-secondary)]">This student has restricted public portfolio visibility.</p>
        </Card>
      </AppShell>
    );
  }

  const allActivities = campusRepo.getActivities({ userId: profile.id });
  const visibleActivities = isOwner ? allActivities : allActivities.filter((a) => a.visibility === 'public');
  const verifiedBadges = allActivities.filter((a) => a.verification_status === 'approved');
  const projects = campusRepo.getProjects({ ownerId: profile.id, isPublic: isOwner ? undefined : true });
  const memberships = campusRepo.getClubMemberships(undefined, profile.id).filter((m) => m.status === 'approved');
  const clubs = campusRepo.getClubs();
  const certificates = db
    .getEventCertificates()
    .filter((c) => c.status !== 'revoked' && (c.user_id === profile.id || c.recipient_email === profile.email));

  const achievementSummary = synthesizeAchievementSummary({
    profile,
    studentProfile,
    activities: allActivities,
    certificates,
    projects,
    memberships,
    clubs,
  });

  const exportPayload = {
    name: profile.full_name,
    handle: profile.handle || profile.crew_code,
    institution: profile.institution_name || profile.college_name,
    course: profile.course,
    graduation_year: profile.graduation_year,
    readiness_score: achievementSummary.readinessScore,
    highlights: achievementSummary.highlights,
    skills: achievementSummary.topSkills,
    verified_achievements: verifiedBadges.map((a) => ({ title: a.title, category: a.category, organizer: a.organizer, verified_by: a.verified_by_name })),
    projects: projects.map((p) => ({ title: p.title, summary: p.summary, tech_stack: p.tech_stack, github: p.github_url })),
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <Card className="p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <Badge variant="outline" size="sm">@{profile.handle || profile.crew_code}</Badge>
                <span className="text-xs text-[var(--text-secondary)]">
                  {profile.institution_name || profile.college_name}
                </span>
                {verifiedBadges.length > 0 && (
                  <Badge variant="success" size="sm">{verifiedBadges.length} verified achievements</Badge>
                )}
                <Badge variant="info" size="sm">Readiness {achievementSummary.readinessScore}/100</Badge>
              </div>
              <h1 className="text-2xl font-semibold text-[var(--text-main)]">{profile.full_name}</h1>
              <p className="text-sm text-[var(--accent)] mt-0.5">
                {studentProfile?.headline || `${profile.course || 'Student'} · Class of ${profile.graduation_year || 2027}`}
              </p>
              <p className="text-xs text-[var(--text-secondary)] mt-2 max-w-2xl">
                {studentProfile?.bio || profile.bio}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 text-xs">
              {(studentProfile?.github_url || profile.github_url) && (
                <a href={studentProfile?.github_url || profile.github_url} target="_blank" rel="noreferrer" className="text-[var(--accent)] hover:underline inline-flex items-center gap-1">
                  GitHub <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {(studentProfile?.linkedin_url || profile.linkedin_url) && (
                <a href={studentProfile?.linkedin_url || profile.linkedin_url} target="_blank" rel="noreferrer" className="text-[var(--accent)] hover:underline inline-flex items-center gap-1">
                  LinkedIn <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(studentProfile?.skills || []).map((skill) => (
              <Badge key={skill} variant="default" size="sm">{skill}</Badge>
            ))}
          </div>

          {achievementSummary.highlights.length > 0 && (
            <div className="p-3.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)] space-y-1 text-xs">
              <p className="font-medium text-[var(--text-main)]">Verified Achievement Summary</p>
              <ul className="list-disc pl-4 space-y-0.5 text-[var(--text-secondary)]">
                {achievementSummary.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
          )}

          <PortfolioClientActions
            isOwner={isOwner}
            portfolioUrl={`/portfolio/${profile.handle || profile.crew_code}`}
            exportPayload={exportPayload}
            initialProfile={{
              headline: studentProfile?.headline,
              bio: studentProfile?.bio || profile.bio,
              skills: studentProfile?.skills || [],
              interests: studentProfile?.interests || [],
              github_url: studentProfile?.github_url || profile.github_url,
              linkedin_url: studentProfile?.linkedin_url || profile.linkedin_url,
              is_public: isPublic,
            }}
          />
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle>Activities &amp; verified badges ({visibleActivities.length})</CardTitle></CardHeader>
            <CardContent className="p-0 divide-y divide-[var(--border)]">
              {visibleActivities.map((a) => (
                <div key={a.id} className="p-4 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-[var(--text-secondary)]">{a.category}</span>
                    {a.verification_status === 'approved' && <Badge variant="success" size="sm">Verified</Badge>}
                  </div>
                  <p className="font-semibold text-sm text-[var(--text-main)] mt-1">{a.title}</p>
                  <p className="text-[var(--text-secondary)] mt-0.5">{a.organizer} · {a.start_date}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader><CardTitle>Projects ({projects.length})</CardTitle></CardHeader>
              <CardContent className="p-0 divide-y divide-[var(--border)]">
                {projects.map((p) => (
                  <div key={p.id} className="p-4 text-xs space-y-1.5">
                    <p className="font-semibold text-sm text-[var(--text-main)]">{p.title}</p>
                    <p className="text-[var(--text-secondary)]">{p.summary}</p>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {p.tech_stack.map((t) => <Badge key={t} variant="default" size="sm">{t}</Badge>)}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Communities &amp; certificates</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-xs">
                {memberships.map((m) => {
                  const club = clubs.find((c) => c.id === m.club_id);
                  return (
                    <div key={m.id} className="flex justify-between p-2.5 rounded-md bg-[var(--bg-page)] border border-[var(--border)]">
                      <span className="font-medium text-[var(--text-main)]">{club?.name || m.club_id}</span>
                      <Badge variant="outline" size="sm">{m.role}</Badge>
                    </div>
                  );
                })}
                {certificates.map((c) => (
                  <Link key={c.id} href={`/certificates/verify/${encodeURIComponent(c.certificate_code || c.id)}`} className="flex justify-between p-2.5 rounded-md bg-[var(--bg-page)] border border-[var(--border)] hover:border-[var(--border-strong)]">
                    <span className="font-medium text-[var(--text-main)]">{c.title || c.event_title}</span>
                    <span className="font-mono text-[var(--accent)]">Verify →</span>
                  </Link>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
