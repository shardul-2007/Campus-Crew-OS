import React from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import { campusRepo } from '@/lib/db/campus-repo';
import { ShieldCheck, ShieldAlert, ArrowLeft, CheckCircle2, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default async function CertificateVerificationPage({ params }: { params: { code: string } }) {
  const result = campusRepo.verifyCertificatePublic(params.code);
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const verifyUrl = `${baseUrl}/certificates/verify/${params.code}`;
  const qrDataUrl = result ? await QRCode.toDataURL(verifyUrl, { width: 180, margin: 1 }) : null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <Link href="/certificates" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Certificate Center
        </Link>

        {!result ? (
          <div className="p-8 rounded-2xl bg-slate-900 border border-rose-800/60 text-center space-y-3">
            <ShieldAlert className="w-10 h-10 text-rose-400 mx-auto" />
            <h1 className="text-xl font-black text-white">Certificate Not Found</h1>
            <p className="text-xs text-slate-400">
              No certificate matches code <span className="font-mono text-rose-300">{params.code}</span>.
            </p>
            <Link href="/certificates">
              <Button variant="outline" size="sm">Return to Certificates</Button>
            </Link>
          </div>
        ) : (
          <div className="p-6 md:p-8 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  {result.certificate.status === 'revoked' ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-950 text-rose-300 border border-rose-800">
                      <ShieldAlert className="w-3.5 h-3.5" /> REVOKED
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                      <ShieldCheck className="w-3.5 h-3.5" /> VERIFIED RECORD
                    </span>
                  )}
                  <span className="font-mono text-xs text-slate-400">
                    {result.certificate.certificate_code || result.certificate.id}
                  </span>
                </div>
                <h1 className="text-2xl font-black text-white">
                  {result.certificate.title || result.certificate.event_title}
                </h1>
              </div>

              {qrDataUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={qrDataUrl} alt="Certificate Verification QR Code" className="w-24 h-24 rounded-lg bg-white p-1 shrink-0" />
              )}
            </div>

            {result.certificate.status === 'revoked' && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-xs text-rose-200">
                <strong>Revocation Reason:</strong> {result.certificate.revoked_reason || 'Revoked by issuing authority.'}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-slate-400 block mb-1">Issued To</span>
                <span className="text-sm font-bold text-white">{result.certificate.recipient_name}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-slate-400 block mb-1">Issuing Authority</span>
                <span className="text-sm font-bold text-white">
                  {result.certificate.issuer_name || 'Campus Crew OS Verified Issuer'}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-slate-400 block mb-1">Category</span>
                <span className="font-mono uppercase text-emerald-400">{result.certificate.certificate_type}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-slate-400 block mb-1">Issue Date</span>
                <span className="font-mono text-slate-200">
                  {new Date(result.certificate.generated_at).toLocaleDateString()}
                </span>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-800">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-emerald-400" /> Verification Lookup History ({result.history.length})
              </h2>
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {result.history.map((h) => (
                  <div key={h.id} className="text-[11px] font-mono text-slate-400 flex items-center justify-between bg-slate-950 px-3 py-1.5 rounded-lg">
                    <span className="flex items-center gap-1.5"><CheckCircle2 className="w-3 h-3 text-emerald-400" /> {h.verifier_note}</span>
                    <span>{new Date(h.verified_at).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-[11px] text-slate-500">
              Verification confirms this certificate record exists in the Campus Crew OS institutional registry.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
