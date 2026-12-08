import React from 'react';
import { getCurrentUser } from '@/lib/auth/session';
import { campusRepo } from '@/lib/db/campus-repo';
import { AppShell } from '@/components/layout/AppShell';
import { OpportunitiesWorkspace } from '@/components/campus/OpportunitiesWorkspace';
import { isFaculty, isPlacementCell, isCollegeAdmin } from '@/lib/permissions/rbac';
import { rankOpportunitiesForStudent } from '@/lib/intelligence/engine';

export default async function OpportunitiesPage() {
  const user = await getCurrentUser();
  const opportunities = campusRepo.getOpportunities();
  const applications = user ? campusRepo.getUserApplications(user.id) : [];
  const recommendations = user
    ? rankOpportunitiesForStudent(
        opportunities,
        campusRepo.getStudentProfile(user.id),
        campusRepo.getActivities({ userId: user.id }),
        applications
      )
    : {};
  const canPublish = isFaculty(user) || isPlacementCell(user) || isCollegeAdmin(user);

  return (
    <AppShell>
      <OpportunitiesWorkspace
        initialOpportunities={opportunities}
        initialApplications={applications}
        recommendations={recommendations}
        canPublish={canPublish}
      />
    </AppShell>
  );
}
