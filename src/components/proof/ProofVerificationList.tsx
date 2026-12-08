'use client';

import React, { useState } from 'react';
import { EventProof } from '@/types/database';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { verifyProofAction } from '@/lib/actions/proof';
import { Check, X, Image as ImageIcon } from 'lucide-react';

interface Props {
  initialProofs: EventProof[];
}

export function ProofVerificationList({ initialProofs }: Props) {
  const [proofs, setProofs] = useState(initialProofs);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [previewProof, setPreviewProof] = useState<EventProof | null>(null);

  const filtered = proofs.filter((p) => {
    if (filter === 'all') return true;
    return p.verification_status === filter;
  });

  const handleAction = async (proofId: string, status: 'approved' | 'rejected' | 'replacement_requested') => {
    const res = await verifyProofAction(proofId, status);
    if (res.success && res.proof) {
      setProofs((prev) => prev.map((p) => (p.id === proofId ? res.proof! : p)));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {(['all', 'pending', 'approved', 'rejected'] as const).map((st) => (
          <button
            key={st}
            onClick={() => setFilter(st)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors border ${
              filter === st
                ? 'bg-[var(--primary)] text-[var(--primary-fg)] border-[var(--primary)]'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border)] hover:text-[var(--text-main)]'
            }`}
          >
            {st} ({st === 'all' ? proofs.length : proofs.filter((p) => p.verification_status === st).length})
          </button>
        ))}
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-b border-[var(--border)]">
              <tr>
                <th className="p-3 font-medium">File Name</th>
                <th className="p-3 font-medium">Proof Type</th>
                <th className="p-3 font-medium">Uploaded By</th>
                <th className="p-3 font-medium">Date</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 font-medium">Reviewer</th>
                <th className="p-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-[var(--bg-subtle)] transition-colors">
                  <td className="p-3">
                    <button
                      onClick={() => setPreviewProof(p)}
                      className="font-medium text-[var(--text-main)] hover:text-[var(--accent)] flex items-center gap-1.5 text-left"
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                      <span className="truncate max-w-[200px]">{p.file_name}</span>
                    </button>
                    {p.description && (
                      <span className="text-[11px] text-[var(--text-secondary)] block truncate max-w-[220px]">
                        {p.description}
                      </span>
                    )}
                  </td>
                  <td className="p-3 capitalize font-mono text-[var(--text-secondary)]">
                    {p.proof_type.replace('_', ' ')}
                  </td>
                  <td className="p-3 text-[var(--text-main)] font-medium">{p.uploaded_by_name || 'Member'}</td>
                  <td className="p-3 font-mono text-[var(--text-secondary)]">
                    {new Date(p.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-3">
                    <Badge
                      variant={
                        p.verification_status === 'approved'
                          ? 'success'
                          : p.verification_status === 'rejected'
                          ? 'danger'
                          : 'warning'
                      }
                    >
                      {p.verification_status}
                    </Badge>
                  </td>
                  <td className="p-3 text-[var(--text-secondary)]">{p.reviewed_by_name || '—'}</td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        size="sm"
                        variant="success"
                        disabled={p.verification_status === 'approved'}
                        onClick={() => handleAction(p.id, 'approved')}
                      >
                        <Check className="w-3 h-3" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleAction(p.id, 'replacement_requested')}
                      >
                        Replace
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        disabled={p.verification_status === 'rejected'}
                        onClick={() => handleAction(p.id, 'rejected')}
                      >
                        <X className="w-3 h-3" />
                        Reject
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {previewProof && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <Card className="max-w-lg w-full p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h3 className="font-semibold text-[var(--text-main)] text-sm">{previewProof.file_name}</h3>
              <button
                onClick={() => setPreviewProof(null)}
                className="text-[var(--text-secondary)] hover:text-[var(--text-main)] p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)] text-center space-y-2.5">
              <div className="w-10 h-10 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)] flex items-center justify-center mx-auto text-[var(--accent)]">
                <ImageIcon className="w-5 h-5" />
              </div>
              <p className="text-xs text-[var(--text-main)]">{previewProof.description}</p>
              <span className="text-[11px] font-mono text-[var(--text-muted)] block">
                MIME: {previewProof.mime_type} • Path: {previewProof.file_path}
              </span>
            </div>
            <div className="flex justify-end">
              <Button size="sm" variant="outline" onClick={() => setPreviewProof(null)}>
                Close
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
