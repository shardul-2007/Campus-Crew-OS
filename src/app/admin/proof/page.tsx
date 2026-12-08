import React from 'react';
import { requirePageAuth } from '@/lib/auth/session';
import { db } from '@/lib/db/store';
import { AppShell } from '@/components/layout/AppShell';
import { ProofVerificationList } from '@/components/proof/ProofVerificationList';
import { PageHeader } from '@/components/ui/page-header';

export default async function ProofVerificationPage() {
  await requirePageAuth(['analyst', 'admin', 'program_manager']);

  const proofs = db.getEventProofs();

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          breadcrumb="Admin / Proof Queue"
          title="Proof Verification Queue"
          description="Audit submitted event photographs, attendance records, and contest screenshots."
        />

        <ProofVerificationList initialProofs={proofs} />
      </div>
    </AppShell>
  );
}
