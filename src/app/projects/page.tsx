import React from 'react';
import { getCurrentUser } from '@/lib/auth/session';
import { campusRepo } from '@/lib/db/campus-repo';
import { AppShell } from '@/components/layout/AppShell';
import { ProjectsWorkspace } from '@/components/campus/ProjectsWorkspace';
import { isFaculty } from '@/lib/permissions/rbac';

export default async function ProjectsPage() {
  const user = await getCurrentUser();
  const projects = campusRepo.getProjects({ isPublic: true });

  return (
    <AppShell>
      <ProjectsWorkspace
        initialProjects={projects}
        currentUserId={user?.id}
        canReview={isFaculty(user)}
      />
    </AppShell>
  );
}
