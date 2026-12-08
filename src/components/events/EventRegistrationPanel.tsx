'use client';

import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { QrCode, CheckCircle2, Users } from 'lucide-react';

interface Props {
  eventId: string;
  eventTitle: string;
  isOrganizer: boolean;
}

export function EventRegistrationPanel({ eventId, eventTitle, isOrganizer }: Props) {
  const [data, setData] = useState<any>(null);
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
      setMsg(j.data.waitlisted ? 'Added to waitlist!' : `Registered! QR Token: ${j.data.registration.qr_token}`);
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
      setMsg(`Checked in ${j.data.participant_name} successfully!`);
      setQrInput('');
      load();
    } else {
      setMsg(j.error || 'Invalid QR token');
    }
  };

  return (
    <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <QrCode className="w-4 h-4 text-emerald-500" />
            Event Registration &amp; QR Check-In — {eventTitle}
          </h3>
          {data && (
            <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-3">
              <span><Users className="w-3 h-3 inline mr-1" />Confirmed: {data.confirmedCount}</span>
              <span>Waitlisted: {data.waitlistedCount}</span>
              <span>Checked In: {data.attendedCount}</span>
            </p>
          )}
        </div>

        {!data?.myRegistration && (
          <div className="flex items-center gap-2">
            <input
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="Optional team name"
              className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-xs"
            />
            <Button size="sm" variant="primary" onClick={handleRegister}>
              Register Now
            </Button>
          </div>
        )}
      </div>

      {msg && (
        <div className="p-2.5 rounded-lg bg-emerald-950/60 border border-emerald-700 text-emerald-200 text-xs">
          {msg}
        </div>
      )}

      {data?.myRegistration && (
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-xs">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-500 font-bold uppercase text-[10px]">
              <CheckCircle2 className="w-3 h-3" /> {data.myRegistration.status}
            </span>
            <p className="font-mono text-slate-700 dark:text-slate-200">
              Pass Token: <strong>{data.myRegistration.qr_token}</strong>
            </p>
            <p className="text-slate-500">Present this QR code at the venue check-in desk.</p>
          </div>
          {data.myQrDataUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={data.myQrDataUrl} alt="Event Check-in QR" className="w-24 h-24 rounded-lg bg-white p-1" />
          )}
        </div>
      )}

      {isOrganizer && (
        <form onSubmit={handleCheckIn} className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-2">
          <input
            required
            value={qrInput}
            onChange={(e) => setQrInput(e.target.value)}
            placeholder="Organizer QR Check-In: Enter participant QR token (e.g. QR-ACT-...)..."
            className="flex-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-xs font-mono"
          />
          <Button type="submit" size="sm" variant="outline">
            Mark QR Attendance
          </Button>
        </form>
      )}
    </div>
  );
}
