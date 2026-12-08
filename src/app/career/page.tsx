import React from 'react';
import { requirePageAuth } from '@/lib/auth/session';
import { campusRepo } from '@/lib/db/campus-repo';
import { AppShell } from '@/components/layout/AppShell';
import { CareerWorkspace } from '@/components/campus/CareerWorkspace';
import { isPlacementCell } from '@/lib/permissions/rbac';

export default async function CareerPage() {
  const user = await requirePageAuth();
  const isOfficer = isPlacementCell(user);
  const drives = campusRepo.getPlacementDrives();
  const sp = campusRepo.getStudentProfile(user.id);

  const sanitizedDrives = drives.map((d) => ({
    ...d,
    applicant_count: d.applicants.length,
    my_application: d.applicants.find((a) => a.user_id === user.id) || null,
    applicants: isOfficer ? d.applicants : [],
  }));

  return (
    <AppShell>
      <CareerWorkspace
        initialDrives={sanitizedDrives}
        studentCgpa={sp?.cgpa}
        isPlacementOfficer={isOfficer}
      />
    </AppShell>
  );
}
