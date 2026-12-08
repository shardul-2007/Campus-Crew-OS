import React from 'react';
import { requirePageAuth } from '@/lib/auth/session';
import { campusRepo } from '@/lib/db/campus-repo';
import { db } from '@/lib/db/store';
import { AppShell } from '@/components/layout/AppShell';
import { SuperAdminWorkspace } from '@/components/campus/SuperAdminWorkspace';

export default async function SuperAdminPage() {
  await requirePageAuth(['super_admin', 'admin']);
  const users = db.getProfiles().map(({ password_hash: _ph, ...u }) => u);

  return (
    <AppShell>
      <SuperAdminWorkspace
        initialInstitutions={campusRepo.getInstitutions()}
        initialDepartments={campusRepo.getDepartments()}
        initialUsers={users}
        auditCount={db.getAuditLogs().length}
      />
    </AppShell>
  );
}
