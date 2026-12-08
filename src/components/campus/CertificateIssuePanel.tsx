'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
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
      setMsg(`Issued certificate ${j.data.certificate_code}.`);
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
      <Card className="p-4">
        <form onSubmit={handleLookup} className="space-y-2.5 text-xs">
          <h2 className="font-semibold text-[var(--text-main)] flex items-center gap-1.5">
            <Search className="w-3.5 h-3.5 text-[var(--text-secondary)]" /> Verify certificate by code
          </h2>
          <div className="flex gap-2">
            <input
              required
              value={lookupCode}
              onChange={(e) => setLookupCode(e.target.value)}
              placeholder="Enter certificate code (e.g. CC-CERT-1)"
              className="ui-input font-mono text-xs flex-1"
            />
            <Button type="submit" size="sm" variant="primary">Verify</Button>
          </div>
        </form>
      </Card>

      {canIssue && (
        <Card className="p-4">
          <form onSubmit={handleIssue} className="space-y-2.5 text-xs">
            <h2 className="font-semibold text-[var(--text-main)] flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-[var(--text-secondary)]" /> Issue credential
            </h2>
            {msg && <p className="text-[var(--success)] font-medium">{msg}</p>}
            <div className="grid grid-cols-2 gap-2">
              <input required value={recipientName} onChange={(e) => setRecipientName(e.target.value)} placeholder="Recipient name" className="ui-input text-xs" />
              <input value={recipientEmail} onChange={(e) => setRecipientEmail(e.target.value)} placeholder="Recipient email" className="ui-input text-xs" />
              <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Certificate title" className="ui-input text-xs" />
              <div className="flex gap-2">
                <select value={certType} onChange={(e) => setCertType(e.target.value)} className="ui-input text-xs flex-1">
                  <option value="achievement">Achievement</option>
                  <option value="winner">Winner</option>
                  <option value="participation">Participation</option>
                  <option value="completion">Completion</option>
                </select>
                <Button type="submit" size="sm" variant="primary">Issue</Button>
              </div>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
