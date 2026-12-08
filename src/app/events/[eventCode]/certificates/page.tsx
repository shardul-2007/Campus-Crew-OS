import React from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth/session';
import { db } from '@/lib/db/store';
import { AppShell } from '@/components/layout/AppShell';
import { CertificateManager } from '@/components/certificates/CertificateGeneratorModal';
import { CertificateProvider } from '@/lib/certificates/certificate-provider';
import { ArrowLeft, ExternalLink, Calendar, MapPin, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Props {
  params: {
    eventCode: string;
  };
}

export default async function EventCertificatesPage({ params }: Props) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    notFound();
  }

  const event = db.getEventByCode(params.eventCode) || db.getEventById(params.eventCode);
  if (!event) {
    notFound();
  }

  const participants = db.getEventParticipants(event.id);
  const winners = db.getEventWinners(event.id);
  const certificates = db.getEventCertificates(event.id);

  const provider = new CertificateProvider();
  const stats = provider.getEligibilityStats(event.id);

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          breadcrumb={`Events / ${event.event_code} / Certificates`}
          title="Certificate Management"
          description="Generate, preview, distribute, and verify event certificates."
          actions={
            <div className="flex items-center gap-2">
              <Link href={`/events/${event.event_code}`}>
                <Button variant="outline" size="sm">
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Event Overview
                </Button>
              </Link>
              <a href="https://certify-hackerrank.vercel.app" target="_blank" rel="noreferrer">
                <Button variant="secondary" size="sm">
                  <span>Certify Engine</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Button>
              </a>
            </div>
          }
        />

        <Card className="p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant="info">{event.event_code}</Badge>
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                {event.event_type_name || 'Campus Event'}
              </span>
            </div>
            <h2 className="text-base font-semibold text-[var(--text-main)]">{event.title}</h2>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              <span>{new Date(event.start_date).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              <span>
                {event.mode === 'offline'
                  ? event.venue || 'On Campus'
                  : event.mode === 'hybrid'
                  ? 'Hybrid'
                  : 'Online'}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              <span>{event.actual_participants || participants.length} participants</span>
            </div>
          </div>
        </Card>

        <CertificateManager
          event={event}
          stats={stats}
          certificates={certificates}
          participants={participants}
          winners={winners}
        />
      </div>
    </AppShell>
  );
}
