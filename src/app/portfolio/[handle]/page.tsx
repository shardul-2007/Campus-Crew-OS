import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db/store';
import { campusRepo } from '@/lib/db/campus-repo';
import { getCurrentUser } from '@/lib/auth/session';
import { AppShell } from '@/components/layout/AppShell';
import { PortfolioClientActions } from '@/components/campus/PortfolioClientActions';
import { ShieldCheck, ExternalLink, Award, FolderGit2, Users2, Lock } from 'lucide-react';

export default async function PublicPortfolioPage({ params }: { params: { handle: string } }) {
  const currentUser = await getCurrentUser();
  const profile =
    db.getProfileByHandle(params.handle) ||
    db.getProfileById(params.handle);

  if (!profile) notFound();

  const studentProfile = campusRepo.getStudentProfile(profile.id);
  const isOwner = currentUser?.id === profile.id;
  const isPublic = studentProfile ? studentProfile.is_public : true;

  if (!isPublic && !isOwner) {
    return (
      <AppShell>
        <div className="p-12 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <Lock className="w-8 h-8 text-slate-400 mx-auto" />
          <h1 className="text-lg font-bold">Private Student Profile</h1>
          <p className="text-xs text-slate-500">This student has restricted public portfolio visibility.</p>
        </div>
      </AppShell>
    );
  }

  // Only show verified badges & public approved activities on public view!
  const allActivities = campusRepo.getActivities({ userId: profile.id });
  const visibleActivities = isOwner
    ? allActivities
    : allActivities.filter((a) => a.visibility === 'public');
  const verifiedBadges = allActivities.filter((a) => a.verification_status === 'approved');
  const projects = campusRepo.getProjects({ ownerId: profile.id, isPublic: isOwner ? undefined : true });
  const memberships = campusRepo.getClubMemberships(undefined, profile.id).filter((m) => m.status === 'approved');
  const clubs = campusRepo.getClubs();
  const certificates = db
    .getEventCertificates()
    .filter((c) => c.status !== 'revoked' && (c.user_id === profile.id || c.recipient_email === profile.email));

  const exportPayload = {
    name: profile.full_name,
    handle: profile.handle || profile.crew_code,
    institution: profile.institution_name || profile.college_name,
    course: profile.course,
    graduation_year: profile.graduation_year,
    skills: studentProfile?.skills || [],
    verified_achievements: verifiedBadges.map((a) => ({ title: a.title, category: a.category, organizer: a.organizer, verified_by: a.verified_by_name })),
    projects: projects.map((p) => ({ title: p.title, summary: p.summary, tech_stack: p.tech_stack, github: p.github_url })),
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header Card */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="font-mono text-xs font-bold text-emerald-500 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded">
                  @{profile.handle || profile.crew_code}
                </span>
                <span className="text-xs text-slate-500">
                  {profile.institution_name || profile.college_name}
                </span>
                {verifiedBadges.length > 0 && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-500 bg-emerald-950/60 border border-emerald-700 px-2 py-0.5 rounded-full">
                    <ShieldCheck className="w-3.5 h-3.5" /> {verifiedBadges.length} Faculty-Verified Achievements
                  </span>
                )}
              </div>
              <h1 className="text-2xl font-black text-slate-900 dark:text-white">{profile.full_name}</h1>
              <p className="text-sm text-emerald-500 font-medium mt-0.5">
                {studentProfile?.headline || `${profile.course || 'Student'} • Class of ${profile.graduation_year || 2027}`}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 max-w-2xl">
                {studentProfile?.bio || profile.bio}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 text-xs">
              {(studentProfile?.github_url || profile.github_url) && (
                <a href={studentProfile?.github_url || profile.github_url} target="_blank" rel="noreferrer" className="text-emerald-500 hover:underline inline-flex items-center gap-1">
                  GitHub <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {(studentProfile?.linkedin_url || profile.linkedin_url) && (
                <a href={studentProfile?.linkedin_url || profile.linkedin_url} target="_blank" rel="noreferrer" className="text-cyan-500 hover:underline inline-flex items-center gap-1">
                  LinkedIn <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(studentProfile?.skills || []).map((skill) => (
              <span key={skill} className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono">
                {skill}
              </span>
            ))}
          </div>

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
        </div>

        {/* Verified Achievements Timeline */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-emerald-500" /> Activities &amp; Verified Badges ({visibleActivities.length})
            </h2>
            <div className="space-y-3">
              {visibleActivities.map((a) => (
                <div key={a.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] text-emerald-500 font-bold">{a.category}</span>
                    {a.verification_status === 'approved' && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-500">
                        <ShieldCheck className="w-3 h-3" /> Verified Badge
                      </span>
                    )}
                  </div>
                  <div className="font-bold text-slate-900 dark:text-white mt-0.5">{a.title}</div>
                  <p className="text-slate-500 mt-0.5">{a.organizer} • {a.start_date}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <FolderGit2 className="w-4 h-4 text-cyan-500" /> Projects ({projects.length})
              </h2>
              {projects.map((p) => (
                <div key={p.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
                  <div className="font-bold text-slate-900 dark:text-white">{p.title}</div>
                  <p className="text-slate-500 mt-0.5">{p.summary}</p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {p.tech_stack.map((t) => <span key={t} className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[10px] font-mono">{t}</span>)}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Users2 className="w-4 h-4 text-purple-400" /> Communities &amp; Certificates
              </h2>
              <div className="space-y-2 text-xs">
                {memberships.map((m) => {
                  const club = clubs.find((c) => c.id === m.club_id);
                  return (
                    <div key={m.id} className="flex justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                      <span className="font-semibold">{club?.name || m.club_id}</span>
                      <span className="font-mono uppercase text-[10px] text-emerald-500">{m.role}</span>
                    </div>
                  );
                })}
                {certificates.map((c) => (
                  <Link key={c.id} href={`/certificates/verify/${encodeURIComponent(c.certificate_code || c.id)}`} className="flex justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-emerald-500">
                    <span className="font-semibold">{c.title || c.event_title}</span>
                    <span className="font-mono text-[10px] text-emerald-500">Verify QR →</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
