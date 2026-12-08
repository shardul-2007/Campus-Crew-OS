'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Certificate, EventRecord, EventParticipant, EventWinner } from '@/types/database';
import { CertificateEligibilityStats, CertificateType } from '@/lib/certificates/types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Award,
  CheckCircle2,
  Download,
  ArrowRight,
  ArrowLeft,
  X,
  ExternalLink,
  ShieldCheck,
  Check,
} from 'lucide-react';

interface GenerationResultItem {
  recipientName: string;
  certificateId: string;
  certificateUrl: string;
}

interface Props {
  event: EventRecord;
  stats: CertificateEligibilityStats;
  certificates: Certificate[];
  participants: EventParticipant[];
  winners: EventWinner[];
  onCertificatesUpdated?: () => void;
}

export function CertificateManager({
  event,
  stats: initialStats,
  certificates: initialCerts,
  participants,
  winners,
  onCertificatesUpdated,
}: Props) {
  const router = useRouter();
  const [stats, setStats] = useState(initialStats);
  const [certs, setCerts] = useState(initialCerts);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [workflowStep, setWorkflowStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [certType, setCertType] = useState<CertificateType>('participation');
  const [selectedRecipientIds, setSelectedRecipientIds] = useState<string[]>([]);
  const [previewRecipient, setPreviewRecipient] = useState({
    name: 'Sample Recipient',
    email: 'recipient@college.ac.in',
    rank: 1,
  });
  const [loading, setLoading] = useState(false);
  const [generationResults, setGenerationResults] = useState<GenerationResultItem[]>([]);

  const openWorkflow = (type: CertificateType) => {
    setCertType(type);
    setWorkflowStep(1);

    if (type === 'winner') {
      const wIds = winners.map((w) => w.id);
      setSelectedRecipientIds(wIds.length > 0 ? wIds : ['sample-win-1']);
      setPreviewRecipient({
        name: winners[0]?.name || 'Top Ranker',
        email: winners[0]?.hacker_rank_email || 'winner@college.ac.in',
        rank: 1,
      });
    } else {
      const pIds = participants.map((p) => p.id);
      setSelectedRecipientIds(pIds.length > 0 ? pIds : ['sample-part-1']);
      setPreviewRecipient({
        name: participants[0]?.name || 'Attending Student',
        email: participants[0]?.hacker_rank_email || 'student@college.ac.in',
        rank: 0,
      });
    }
    setIsModalOpen(true);
  };

  const handleToggleRecipient = (id: string) => {
    setSelectedRecipientIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (allIds: string[]) => {
    if (selectedRecipientIds.length === allIds.length) {
      setSelectedRecipientIds([]);
    } else {
      setSelectedRecipientIds(allIds);
    }
  };

  const handleGenerate = async () => {
    setLoading(true);
    try {
      let itemsToGenerate: Array<{ name: string; email?: string; participantId?: string; rank?: number }> = [];

      if (certType === 'winner') {
        const selectedWinners = winners.filter((w) => selectedRecipientIds.includes(w.id));
        if (selectedWinners.length > 0) {
          itemsToGenerate = selectedWinners.map((w) => ({
            name: w.name || 'Rank Winner',
            email: w.hacker_rank_email,
            participantId: w.participant_id,
            rank: w.rank,
          }));
        } else {
          itemsToGenerate = [{ name: previewRecipient.name, email: previewRecipient.email, rank: 1 }];
        }
      } else {
        const selectedParts = participants.filter((p) => selectedRecipientIds.includes(p.id));
        if (selectedParts.length > 0) {
          itemsToGenerate = selectedParts.map((p) => ({
            name: p.name,
            email: p.hacker_rank_email,
            participantId: p.id,
          }));
        } else {
          itemsToGenerate = [{ name: previewRecipient.name, email: previewRecipient.email }];
        }
      }

      const res = await fetch(`/api/events/${event.id}/certificates/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: certType,
          items: itemsToGenerate,
          forceRegenerate: true,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setGenerationResults(data.results || []);
        if (data.certificates) setCerts(data.certificates);
        if (data.stats) setStats(data.stats);
        setWorkflowStep(5);
        router.refresh();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCsv = () => {
    const rows = [
      ['Certificate ID', 'Recipient Name', 'Recipient Email', 'Event Name', 'Type', 'Certificate URL', 'Status', 'Generated At'],
      ...certs.map((c) => [
        c.id,
        c.recipient_name,
        c.recipient_email || '',
        event.title,
        c.certificate_type,
        `https://certify-hackerrank.vercel.app/verify/${c.id}`,
        c.status,
        c.generated_at,
      ]),
    ];

    const csvContent = rows.map((e) => e.map((x) => `"${x}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${event.event_code}-certificates.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <Card className="p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <span className="font-mono font-medium text-[var(--accent)]">Certify Integration</span>
              <span>•</span>
              <span className="font-mono">certify-hackerrank.vercel.app</span>
            </div>
            <h2 className="text-lg font-semibold text-[var(--text-main)] mt-0.5">Certificates</h2>
          </div>

          <Button size="sm" variant="outline" onClick={handleDownloadCsv}>
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)] flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-[var(--text-main)] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[var(--success)]" />
                  Participation Certificates
                </span>
                <Badge variant="success">{stats.participationGenerated} issued</Badge>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center py-2.5 bg-[var(--bg-surface)] rounded-md border border-[var(--border)] text-xs">
                <div>
                  <span className="text-[11px] text-[var(--text-secondary)] block">Eligible</span>
                  <span className="font-mono font-semibold text-[var(--text-main)] text-sm">{stats.participationEligible}</span>
                </div>
                <div>
                  <span className="text-[11px] text-[var(--text-secondary)] block">Generated</span>
                  <span className="font-mono font-semibold text-[var(--success)] text-sm">{stats.participationGenerated}</span>
                </div>
                <div>
                  <span className="text-[11px] text-[var(--text-secondary)] block">Distributed</span>
                  <span className="font-mono font-semibold text-[var(--accent)] text-sm">{stats.participationDistributed}</span>
                </div>
              </div>
            </div>

            <Button size="sm" variant="primary" className="w-full" onClick={() => openWorkflow('participation')}>
              Generate Participation Certificates
            </Button>
          </div>

          <div className="p-4 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)] flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-[var(--text-main)] flex items-center gap-2">
                  <Award className="w-4 h-4 text-[var(--warning)]" />
                  Winner Certificates
                </span>
                <Badge variant="warning">{stats.winnersGenerated} issued</Badge>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center py-2.5 bg-[var(--bg-surface)] rounded-md border border-[var(--border)] text-xs">
                <div>
                  <span className="text-[11px] text-[var(--text-secondary)] block">Eligible</span>
                  <span className="font-mono font-semibold text-[var(--text-main)] text-sm">{stats.winnersEligible}</span>
                </div>
                <div>
                  <span className="text-[11px] text-[var(--text-secondary)] block">Generated</span>
                  <span className="font-mono font-semibold text-[var(--warning)] text-sm">{stats.winnersGenerated}</span>
                </div>
                <div>
                  <span className="text-[11px] text-[var(--text-secondary)] block">Distributed</span>
                  <span className="font-mono font-semibold text-[var(--accent)] text-sm">{stats.winnersDistributed}</span>
                </div>
              </div>
            </div>

            <Button size="sm" variant="secondary" className="w-full" onClick={() => openWorkflow('winner')}>
              Generate Winner Certificates
            </Button>
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="p-4 border-b border-[var(--border)] flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[var(--text-main)]">
            Issued Certificate Records ({certs.length})
          </h3>
          <span className="text-xs text-[var(--text-secondary)]">Verified registry</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-b border-[var(--border)]">
              <tr>
                <th className="p-3 font-medium">Certificate ID</th>
                <th className="p-3 font-medium">Recipient</th>
                <th className="p-3 font-medium">Type</th>
                <th className="p-3 font-medium">Issued Date</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {certs.map((c) => (
                <tr key={c.id} className="hover:bg-[var(--bg-subtle)] transition-colors">
                  <td className="p-3 font-mono font-medium text-[var(--accent)]">{c.id}</td>
                  <td className="p-3 font-medium text-[var(--text-main)]">
                    {c.recipient_name}
                    {c.recipient_email && (
                      <span className="text-[11px] text-[var(--text-secondary)] block font-mono font-normal">
                        {c.recipient_email}
                      </span>
                    )}
                  </td>
                  <td className="p-3">
                    <Badge variant={c.certificate_type === 'winner' ? 'warning' : 'success'}>
                      {c.certificate_type}
                    </Badge>
                  </td>
                  <td className="p-3 font-mono text-[var(--text-secondary)]">
                    {new Date(c.generated_at).toLocaleDateString()}
                  </td>
                  <td className="p-3">
                    <Badge variant="default">{c.status}</Badge>
                  </td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <a href={`/api/certificates/${c.id}/download`} download>
                        <Button size="sm" variant="outline">
                          <Download className="w-3 h-3" />
                          PDF
                        </Button>
                      </a>
                      <a
                        href={`https://certify-hackerrank.vercel.app/verify/${c.id}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Button size="sm" variant="ghost">
                          <ExternalLink className="w-3 h-3" />
                        </Button>
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <Card className="max-w-2xl w-full p-5 space-y-5">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <div>
                <span className="text-xs font-medium text-[var(--accent)]">Certificate Workflow</span>
                <h3 className="text-base font-semibold text-[var(--text-main)] mt-0.5">
                  Generate {certType === 'winner' ? 'Winner' : 'Participation'} Certificates
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-[var(--text-secondary)] hover:text-[var(--text-main)] p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between text-xs border-b border-[var(--border)] pb-3">
              {[
                { step: 1, label: 'Type' },
                { step: 2, label: 'Select' },
                { step: 3, label: 'Preview' },
                { step: 4, label: 'Generate' },
                { step: 5, label: 'Distribute' },
              ].map((s) => (
                <div key={s.step} className="flex items-center gap-1.5">
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center font-medium text-[11px] border ${
                      workflowStep === s.step
                        ? 'bg-[var(--primary)] text-[var(--primary-fg)] border-[var(--primary)]'
                        : workflowStep > s.step
                        ? 'bg-[var(--bg-subtle)] text-[var(--success)] border-[var(--border)]'
                        : 'bg-[var(--bg-page)] text-[var(--text-muted)] border-[var(--border)]'
                    }`}
                  >
                    {workflowStep > s.step ? <Check className="w-3 h-3" /> : s.step}
                  </span>
                  <span
                    className={`font-medium ${
                      workflowStep === s.step ? 'text-[var(--text-main)]' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
              ))}
            </div>

            {workflowStep === 1 && (
              <div className="space-y-4">
                <p className="text-xs text-[var(--text-secondary)]">
                  Select the credential tier to issue.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setCertType('participation')}
                    className={`p-4 rounded-lg border text-left transition-colors ${
                      certType === 'participation'
                        ? 'bg-[var(--bg-subtle)] border-[var(--accent)] ring-1 ring-[var(--accent)]'
                        : 'bg-[var(--bg-surface)] border-[var(--border)]'
                    }`}
                  >
                    <ShieldCheck className="w-5 h-5 text-[var(--success)] mb-2" />
                    <h4 className="font-medium text-[var(--text-main)] text-sm">Participation</h4>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Awarded to students who attended and made a verified submission.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCertType('winner')}
                    className={`p-4 rounded-lg border text-left transition-colors ${
                      certType === 'winner'
                        ? 'bg-[var(--bg-subtle)] border-[var(--accent)] ring-1 ring-[var(--accent)]'
                        : 'bg-[var(--bg-surface)] border-[var(--border)]'
                    }`}
                  >
                    <Award className="w-5 h-5 text-[var(--warning)] mb-2" />
                    <h4 className="font-medium text-[var(--text-main)] text-sm">Top Winner</h4>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Awarded to top-ranked competitors with rank and score details.
                    </p>
                  </button>
                </div>
              </div>
            )}

            {workflowStep === 2 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-[var(--text-secondary)]">Select recipients for generation:</p>
                  <button
                    type="button"
                    onClick={() =>
                      handleSelectAll(
                        certType === 'winner'
                          ? winners.map((w) => w.id)
                          : participants.map((p) => p.id)
                      )
                    }
                    className="text-xs font-medium text-[var(--accent)] hover:underline"
                  >
                    Toggle All
                  </button>
                </div>

                <div className="max-h-60 overflow-y-auto space-y-1 p-2 bg-[var(--bg-subtle)] rounded-lg border border-[var(--border)]">
                  {certType === 'winner'
                    ? winners.map((w) => (
                        <label
                          key={w.id}
                          className="flex items-center justify-between p-2 rounded-md hover:bg-[var(--bg-surface)] cursor-pointer text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={selectedRecipientIds.includes(w.id)}
                              onChange={() => handleToggleRecipient(w.id)}
                              className="w-4 h-4 accent-[var(--primary)]"
                            />
                            <Badge variant="warning">Rank #{w.rank}</Badge>
                            <span className="text-[var(--text-main)] font-medium">{w.name}</span>
                          </div>
                          <span className="font-mono text-[var(--text-secondary)] text-[11px]">
                            {w.hacker_rank_email}
                          </span>
                        </label>
                      ))
                    : participants.map((p) => (
                        <label
                          key={p.id}
                          className="flex items-center justify-between p-2 rounded-md hover:bg-[var(--bg-surface)] cursor-pointer text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={selectedRecipientIds.includes(p.id)}
                              onChange={() => handleToggleRecipient(p.id)}
                              className="w-4 h-4 accent-[var(--primary)]"
                            />
                            <span className="text-[var(--text-main)] font-medium">{p.name}</span>
                          </div>
                          <span className="font-mono text-[var(--text-secondary)] text-[11px]">
                            {p.hacker_rank_email}
                          </span>
                        </label>
                      ))}

                  {((certType === 'winner' && winners.length === 0) ||
                    (certType === 'participation' && participants.length === 0)) && (
                    <div className="p-4 text-center text-xs text-[var(--text-secondary)]">
                      No saved {certType} records yet. A sample recipient will be used.
                    </div>
                  )}
                </div>
              </div>
            )}

            {workflowStep === 3 && (
              <div className="p-6 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)] text-center space-y-2.5">
                <div className="flex justify-center">
                  <Badge variant="success">Verified Preview</Badge>
                </div>
                <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)]">
                  Campus Crew OS Credential
                </p>
                <h4 className="text-base font-semibold text-[var(--text-main)]">
                  {certType === 'winner' ? 'Certificate of Excellence' : 'Certificate of Participation'}
                </h4>
                <p className="text-xs text-[var(--text-secondary)]">Presented to</p>
                <p className="text-lg font-semibold text-[var(--primary)] dark:text-[var(--accent)]">
                  {previewRecipient.name}
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  for completing assessments in <strong className="text-[var(--text-main)]">{event.title}</strong>
                </p>
                <div className="pt-2 flex items-center justify-center gap-3 text-[11px] font-mono text-[var(--text-muted)]">
                  <span>{new Date(event.start_date).toLocaleDateString()}</span>
                  <span>•</span>
                  <span>ID: HRC-{event.event_code}-PREVIEW</span>
                </div>
              </div>
            )}

            {workflowStep === 4 && (
              <div className="text-center py-6 space-y-3">
                <div className="w-10 h-10 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)] flex items-center justify-center mx-auto text-[var(--success)]">
                  <Award className="w-5 h-5" />
                </div>
                <h4 className="text-base font-semibold text-[var(--text-main)]">Ready to Generate</h4>
                <p className="text-xs text-[var(--text-secondary)] max-w-sm mx-auto">
                  Generating {selectedRecipientIds.length || 1} certificate(s) and updating the verified registry.
                </p>
              </div>
            )}

            {workflowStep === 5 && (
              <div className="space-y-4">
                <div
                  className="p-3 rounded-lg border text-xs flex items-center gap-2"
                  style={{
                    borderColor: 'color-mix(in srgb, var(--success) 30%, transparent)',
                    backgroundColor: 'color-mix(in srgb, var(--success) 10%, transparent)',
                    color: 'var(--success)',
                  }}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    Successfully generated {generationResults.length || 1} certificate(s).
                  </span>
                </div>

                <div className="max-h-48 overflow-y-auto space-y-1.5 p-2 bg-[var(--bg-subtle)] rounded-lg border border-[var(--border)] text-xs">
                  {generationResults.map((res, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-2 rounded-md bg-[var(--bg-surface)] border border-[var(--border)]"
                    >
                      <div>
                        <span className="font-medium text-[var(--text-main)] block">{res.recipientName}</span>
                        <span className="font-mono text-[11px] text-[var(--text-secondary)]">{res.certificateId}</span>
                      </div>
                      <a href={res.certificateUrl} download>
                        <Button size="sm" variant="primary">
                          <Download className="w-3 h-3" />
                          Download
                        </Button>
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-[var(--border)]">
              {workflowStep > 1 && workflowStep < 5 && (
                <Button size="sm" variant="outline" onClick={() => setWorkflowStep((prev) => (prev - 1) as 1 | 2 | 3 | 4 | 5)}>
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </Button>
              )}

              {workflowStep < 4 && (
                <Button
                  size="sm"
                  variant="primary"
                  className="ml-auto"
                  onClick={() => setWorkflowStep((prev) => (prev + 1) as 1 | 2 | 3 | 4 | 5)}
                >
                  Continue
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              )}

              {workflowStep === 4 && (
                <Button size="md" variant="primary" className="ml-auto" isLoading={loading} onClick={handleGenerate}>
                  Generate Certificates
                </Button>
              )}

              {workflowStep === 5 && (
                <Button
                  size="sm"
                  variant="primary"
                  className="ml-auto"
                  onClick={() => {
                    setIsModalOpen(false);
                    onCertificatesUpdated?.();
                  }}
                >
                  Done
                </Button>
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
