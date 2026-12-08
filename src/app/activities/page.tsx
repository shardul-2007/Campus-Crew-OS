import React from 'react';
import { requirePageAuth } from '@/lib/auth/session';
import { campusRepo } from '@/lib/db/campus-repo';
import { AppShell } from '@/components/layout/AppShell';
import { ActivitiesWorkspace } from '@/components/campus/ActivitiesWorkspace';
import { canVerifyActivity } from '@/lib/permissions/rbac';

export default async function ActivitiesPage() {
  const user = await requirePageAuth();
  const canVerify = canVerifyActivity(user);
  const myActivities = campusRepo.getActivities({ userId: user.id });
  const reviewQueue = canVerify ? campusRepo.getActivities({ verificationStatus: 'pending' }) : [];

  return (
    <AppShell>
      <ActivitiesWorkspace
        initialActivities={myActivities}
        reviewQueue={reviewQueue}
        canVerify={canVerify}
      />
    </AppShell>
  );
}
