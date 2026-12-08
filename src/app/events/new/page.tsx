import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { CreateEventWizard } from '@/components/events/CreateEventWizard';

export default function NewEventPage() {
  return (
    <AppShell>
      <CreateEventWizard />
    </AppShell>
  );
}
