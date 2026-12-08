import React from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import { campusRepo } from '@/lib/db/campus-repo';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, CheckCircle2, ShieldAlert } from 'lucide-react';

export default async function CertificateVerificationPage({ params }: { params: { code: string } }) {
  const result = campusRepo.verifyCertificatePublic(params.code);
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const verifyUrl = `${baseUrl}/certificates/verify/${params.code}`;
  const qrDataUrl = result ? await QRCode.toDataURL(verifyUrl, { width: 160, margin: 1 }) : null;

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-main)] py-12 px-4">
      <div className="max-w-2xl mx-auto space-y-5">
        <Link href="/certificates" className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-main)]">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to certificates
        </Link>

        {!result ? (
          <Card className="p-8 text-center space-y-3">
            <ShieldAlert className="w-8 h-8 text-[var(--danger)] mx-auto" />
            <h1 className="text-lg font-semibold">Certificate not found</h1>
            <p className="text-xs text-[var(--text-secondary)]">
              No certificate matches code <span className="font-mono">{params.code}</span>.
            </p>
            <Link href="/certificates">
              <Button variant="outline" size="sm">Return to certificates</Button>
            </Link>
          </Card>
        ) : (
          <Card className="p-6 md:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border)] pb-5">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <Badge variant={result.certificate.status === 'revoked' ? 'danger' : 'success'} size="sm">
                    {result.certificate.status === 'revoked' ? 'Revoked' : 'Verified record'}
                  </Badge>
                  <span className="font-mono text-xs text-[var(--text-secondary)]">
                    {result.certificate.certificate_code || result.certificate.id}
                  </span>
                </div>
                <h1 className="text-xl font-semibold text-[var(--text-main)]">
                  {result.certificate.title || result.certificate.event_title}
                </h1>
              </div>

              {qrDataUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={qrDataUrl} alt="Verification QR Code" className="w-20 h-20 rounded border border-[var(--border)] bg-white p-1 shrink-0" />
              )}
            </div>

            {result.certificate.status === 'revoked' && (
              <div className="p-3 rounded-md bg-[var(--danger-bg)] border border-[var(--danger-border)] text-xs text-[var(--danger)]">
                <strong>Revocation reason:</strong> {result.certificate.revoked_reason || 'Revoked by issuing authority.'}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-md bg-[var(--bg-page)] border border-[var(--border)]">
                <span className="text-[var(--text-secondary)] block mb-1">Issued to</span>
                <span className="text-sm font-semibold text-[var(--text-main)]">{result.certificate.recipient_name}</span>
              </div>
              <div className="p-3.5 rounded-md bg-[var(--bg-page)] border border-[var(--border)]">
                <span className="text-[var(--text-secondary)] block mb-1">Issuing authority</span>
                <span className="text-sm font-semibold text-[var(--text-main)]">
                  {result.certificate.issuer_name || 'Campus Crew OS Verified Issuer'}
                </span>
              </div>
              <div className="p-3.5 rounded-md bg-[var(--bg-page)] border border-[var(--border)]">
                <span className="text-[var(--text-secondary)] block mb-1">Category</span>
                <span className="font-mono uppercase">{result.certificate.certificate_type}</span>
              </div>
              <div className="p-3.5 rounded-md bg-[var(--bg-page)] border border-[var(--border)]">
                <span className="text-[var(--text-secondary)] block mb-1">Issue date</span>
                <span className="font-mono">{new Date(result.certificate.generated_at).toLocaleDateString()}</span>
              </div>
            </div>

            <div className="space-y-2 pt-3 border-t border-[var(--border)]">
              <h2 className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
                Verification history ({result.history.length})
              </h2>
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {result.history.map((h) => (
                  <div key={h.id} className="text-[11px] font-mono text-[var(--text-secondary)] flex items-center justify-between bg-[var(--bg-page)] border border-[var(--border)] px-3 py-1.5 rounded">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-3 h-3 text-[var(--success)]" /> {h.verifier_note}
                    </span>
                    <span>{new Date(h.verified_at).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
