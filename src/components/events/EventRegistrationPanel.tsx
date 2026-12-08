'use client';

import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { QrCode } from 'lucide-react';

interface Props {
  eventId: string;
  eventTitle: string;
  isOrganizer: boolean;
}

interface RegistrationState {
  totalRegistrations: number;
  confirmedCount: number;
  waitlistedCount: number;
  attendedCount: number;
  myRegistration?: {
    status: string;
    qr_token: string;
  } | null;
  myQrDataUrl?: string | null;
}

export function EventRegistrationPanel({ eventId, eventTitle, isOrganizer }: Props) {
  const [data, setData] = useState<RegistrationState | null>(null);
  const [teamName, setTeamName] = useState('');
  const [qrInput, setQrInput] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  const load = async () => {
    const r = await fetch(`/api/events/${encodeURIComponent(eventId)}/register`);
    const j = await r.json();
    if (j.success) setData(j.data);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]);

  const handleRegister = async () => {
    const r = await fetch(`/api/events/${encodeURIComponent(eventId)}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ teamName: teamName || undefined }),
    });
    const j = await r.json();
    if (j.success) {
      setMsg(j.data.waitlisted ? 'Added to waitlist.' : `Registered. QR Token: ${j.data.registration.qr_token}`);
      load();
    } else {
      setMsg(j.error || 'Please sign in to register.');
    }
  };

  const handleCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await fetch(`/api/events/${encodeURIComponent(eventId)}/register`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ qrToken: qrInput }),
    });
    const j = await r.json();
    if (j.success) {
      setMsg(`Checked in ${j.data.participant_name}.`);
      setQrInput('');
      load();
    } else {
      setMsg(j.error || 'Invalid QR token');
    }
  };

  return (
    <Card className="p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-[var(--text-main)] flex items-center gap-2">
            <QrCode className="w-4 h-4 text-[var(--text-secondary)]" />
            Registration &amp; QR attendance — {eventTitle}
          </h3>
          {data && (
            <p className="text-xs text-[var(--text-secondary)] mt-0.5 flex items-center gap-3">
              <span>Confirmed: {data.confirmedCount}</span>
              <span>Waitlisted: {data.waitlistedCount}</span>
              <span>Checked in: {data.attendedCount}</span>
            </p>
          )}
        </div>

        {!data?.myRegistration && (
          <div className="flex items-center gap-2">
            <input
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="Optional team name"
              className="ui-input sm:w-44 text-xs"
            />
            <Button size="sm" variant="primary" onClick={handleRegister}>
              Register
            </Button>
          </div>
        )}
      </div>

      {msg && (
        <div className="p-2.5 rounded-md bg-[var(--success-bg)] border border-[var(--success-border)] text-[var(--success)] text-xs">
          {msg}
        </div>
      )}

      {data?.myRegistration && (
        <div className="p-4 rounded-md bg-[var(--bg-page)] border border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-xs">
            <Badge variant="success" size="sm">{data.myRegistration.status}</Badge>
            <p className="font-mono text-[var(--text-main)]">
              Pass token: <strong>{data.myRegistration.qr_token}</strong>
            </p>
            <p className="text-[var(--text-secondary)]">Present this QR pass at check-in.</p>
          </div>
          {data.myQrDataUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={data.myQrDataUrl} alt="Event Check-in QR" className="w-20 h-20 rounded border border-[var(--border)] bg-white p-1" />
          )}
        </div>
      )}

      {isOrganizer && (
        <form onSubmit={handleCheckIn} className="pt-3 border-t border-[var(--border)] flex flex-col sm:flex-row gap-2">
          <input
            required
            value={qrInput}
            onChange={(e) => setQrInput(e.target.value)}
            placeholder="Enter participant QR token to mark attendance..."
            className="ui-input font-mono text-xs flex-1"
          />
          <Button type="submit" size="sm" variant="outline">
            Mark QR attendance
          </Button>
        </form>
      )}
    </Card>
  );
}
