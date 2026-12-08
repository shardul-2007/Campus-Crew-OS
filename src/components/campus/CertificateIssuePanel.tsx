'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Search, Award } from 'lucide-react';

export function CertificateIssuePanel({ canIssue }: { canIssue: boolean }) {
  const router = useRouter();
  const [lookupCode, setLookupCode] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [title, setTitle] = useState('');
  const [certType, setCertType] = useState('achievement');
  const [msg, setMsg] = useState<string | null>(null);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (lookupCode.trim()) {
      router.push(`/certificates/verify/${encodeURIComponent(lookupCode.trim())}`);
    }
  };

  const handleIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await fetch('/api/campus/certificates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        recipient_name: recipientName,
        recipient_email: recipientEmail || undefined,
        title,
        certificate_type: certType,
      }),
    });
    const j = await r.json();
    if (j.success) {
      setMsg(`Issued certificate ${j.data.certificate_code}!`);
      setRecipientName('');
      setRecipientEmail('');
      setTitle('');
      router.refresh();
    } else {
      setMsg(j.error || 'Failed to issue certificate');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <form onSubmit={handleLookup} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
        <h2 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
          <Search className="w-4 h-4 text-emerald-500" /> Public Certificate Lookup
        </h2>
        <div className="flex gap-2">
          <input
            required
            value={lookupCode}
            onChange={(e) => setLookupCode(e.target.value)}
            placeholder="Enter Certificate Code (e.g. CC-CERT-1)"
            className="flex-1 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono"
          />
          <Button type="submit" size="sm" variant="primary">Verify</Button>
        </div>
      </form>

      {canIssue && (
        <form onSubmit={handleIssue} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
          <h2 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Award className="w-4 h-4 text-cyan-500" /> Issue New Credential
          </h2>
          {msg && <p className="text-emerald-500 font-semibold">{msg}</p>}
          <div className="grid grid-cols-2 gap-2">
            <input required value={recipientName} onChange={(e) => setRecipientName(e.target.value)} placeholder="Recipient Name" className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800" />
            <input value={recipientEmail} onChange={(e) => setRecipientEmail(e.target.value)} placeholder="Recipient Email" className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800" />
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Certificate Title" className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800" />
            <div className="flex gap-2">
              <select value={certType} onChange={(e) => setCertType(e.target.value)} className="flex-1 px-2 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <option value="achievement">Achievement</option>
                <option value="winner">Winner</option>
                <option value="participation">Participation</option>
                <option value="completion">Completion</option>
              </select>
              <Button type="submit" size="sm" variant="primary">Issue</Button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
