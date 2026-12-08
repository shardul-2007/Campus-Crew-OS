import React from 'react';
import { getCurrentUser } from '@/lib/auth/session';
import { campusRepo } from '@/lib/db/campus-repo';
import { AppShell } from '@/components/layout/AppShell';
import { HackathonsWorkspace } from '@/components/campus/HackathonsWorkspace';
import { isEventOrganizer, isFaculty } from '@/lib/permissions/rbac';

export default async function HackathonsPage() {
  const user = await getCurrentUser();
  const hackathons = campusRepo.getHackathons();
  const firstId = hackathons[0]?.id || '';
  const teams = firstId ? campusRepo.getHackathonTeams(firstId) : [];
  const submissions = firstId ? campusRepo.getHackathonSubmissions(firstId) : [];

  return (
    <AppShell>
      <HackathonsWorkspace
        initialHackathons={hackathons}
        initialTeams={teams}
        initialSubmissions={submissions}
        canJudge={isFaculty(user) || isEventOrganizer(user)}
        canCreate={isEventOrganizer(user)}
      />
    </AppShell>
  );
}
