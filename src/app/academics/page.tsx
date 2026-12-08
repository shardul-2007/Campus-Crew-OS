import React from 'react';
import { requirePageAuth } from '@/lib/auth/session';
import { campusRepo } from '@/lib/db/campus-repo';
import { AppShell } from '@/components/layout/AppShell';
import { AcademicsWorkspace } from '@/components/campus/AcademicsWorkspace';

export default async function AcademicsPage() {
  const user = await requirePageAuth();
  return (
    <AppShell>
      <AcademicsWorkspace
        initialSubjects={campusRepo.getSubjects(user.id)}
        initialAssignments={campusRepo.getAssignments(user.id)}
        initialTimetable={campusRepo.getTimetable(user.id)}
        initialResources={campusRepo.getAcademicResources(user.id)}
      />
    </AppShell>
  );
}
