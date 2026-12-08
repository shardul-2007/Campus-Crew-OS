import React from 'react';
import { requirePageAuth } from '@/lib/auth/session';
import { AppShell } from '@/components/layout/AppShell';
import { AIAssistantWorkspace } from '@/components/campus/AIAssistantWorkspace';

export default async function AssistantPage() {
  await requirePageAuth();
  return (
    <AppShell>
      <AIAssistantWorkspace />
    </AppShell>
  );
}
