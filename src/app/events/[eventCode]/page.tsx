import React from 'react';
import { notFound } from 'next/navigation';
import { requirePageAuth } from '@/lib/auth/session';
import { db } from '@/lib/db/store';
import { AppShell } from '@/components/layout/AppShell';
import { EventCommandCenter } from '@/components/events/EventCommandCenter';
import { EventRegistrationPanel } from '@/components/events/EventRegistrationPanel';
import { isEventOrganizer } from '@/lib/permissions/rbac';

interface Props {
  params: {
    eventCode: string;
  };
}

export default async function EventCommandCenterPage({ params }: Props) {
  const currentUser = await requirePageAuth();

  const event = db.getEventByCode(params.eventCode) || db.getEventById(params.eventCode);
  if (!event) {
    notFound();
  }

  const stages = db.getEventStages(event.id);
  const team = db.getEventTeam(event.id);
  const checklists = db.getEventChecklists(event.id);
  const proofs = db.getEventProofs(event.id);
  const winners = db.getEventWinners(event.id);
  const participants = db.getEventParticipants(event.id);
  const report = db.getEventReport(event.id);
  const feedback = db.getEventFeedback(event.id);
  const improvement = db.getEventImprovement(event.id);
  const certificates = db.getEventCertificates(event.id);

  return (
    <AppShell>
      <div className="space-y-6">
        <EventRegistrationPanel
          eventId={event.id}
          eventTitle={event.title}
          isOrganizer={isEventOrganizer(currentUser) || event.created_by === currentUser.id}
        />
        <EventCommandCenter
          event={event}
          stages={stages}
          team={team}
          checklists={checklists}
          proofs={proofs}
          winners={winners}
          participants={participants}
          report={report}
          feedback={feedback}
          improvement={improvement}
          currentUser={currentUser}
          certificates={certificates}
        />
      </div>
    </AppShell>
  );
}
