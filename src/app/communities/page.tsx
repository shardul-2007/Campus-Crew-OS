import React from 'react';
import { getCurrentUser } from '@/lib/auth/session';
import { campusRepo } from '@/lib/db/campus-repo';
import { AppShell } from '@/components/layout/AppShell';
import { CommunitiesWorkspace } from '@/components/campus/CommunitiesWorkspace';
import { isClubAdmin, isCollegeAdmin } from '@/lib/permissions/rbac';

export default async function CommunitiesPage() {
  const user = await getCurrentUser();
  const clubs = campusRepo.getClubs();
  const myMemberships = user ? campusRepo.getClubMemberships(undefined, user.id) : [];

  return (
    <AppShell>
      <CommunitiesWorkspace
        initialClubs={clubs}
        myMemberships={myMemberships}
        canApproveClubs={isCollegeAdmin(user)}
        canManageClubs={isClubAdmin(user)}
        institutionId={user?.institution_id || user?.college_id || 'col-2'}
      />
    </AppShell>
  );
}
