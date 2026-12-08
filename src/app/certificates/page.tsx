import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db/store';
import { getCurrentUser } from '@/lib/auth/session';
import { isEventOrganizer } from '@/lib/permissions/rbac';
import { AppShell } from '@/components/layout/AppShell';
import { ShieldCheck, ExternalLink, Info } from 'lucide-react';
import { CertificateIssuePanel } from '@/components/campus/CertificateIssuePanel';

export default async function CertificatesPage() {
  const user = await getCurrentUser();
  const certificates = db.getEventCertificates();

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">Certificate &amp; Credential Center</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Issue, verify with QR codes, and manage tamper-evident achievement &amp; event credentials.
            </p>
          </div>
          <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-emerald-500" />
            <span>Every issued certificate has a unique code &amp; public QR verification page.</span>
          </div>
        </div>

        <CertificateIssuePanel canIssue={isEventOrganizer(user)} />

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Issued Certificates ({certificates.length})
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-3">Code</th>
                  <th className="p-3">Recipient</th>
                  <th className="p-3">Credential / Event</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Issued</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Public Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {certificates.map((c) => {
                  const code = c.certificate_code || c.id;
                  return (
                    <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-3 font-mono text-[11px] text-emerald-500 font-bold">{code}</td>
                      <td className="p-3 font-semibold text-slate-900 dark:text-white">{c.recipient_name}</td>
                      <td className="p-3 text-slate-600 dark:text-slate-300">{c.title || c.event_title || 'Campus Achievement'}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                          {c.certificate_type}
                        </span>
                      </td>
                      <td className="p-3 font-mono text-slate-400">{new Date(c.generated_at).toLocaleDateString()}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${c.status === 'revoked' ? 'bg-rose-950 text-rose-300' : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}>
                          {c.status}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <Link
                          href={`/certificates/verify/${encodeURIComponent(code)}`}
                          className="inline-flex items-center gap-1 font-mono text-xs text-emerald-500 hover:underline"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Verify QR</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
