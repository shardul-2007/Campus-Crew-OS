import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db/store';
import { getCurrentUser } from '@/lib/auth/session';
import { isEventOrganizer } from '@/lib/permissions/rbac';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ExternalLink } from 'lucide-react';
import { CertificateIssuePanel } from '@/components/campus/CertificateIssuePanel';

export default async function CertificatesPage() {
  const user = await getCurrentUser();
  const certificates = db.getEventCertificates();

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          title="Achievements & Certificates"
          description="Issue credentials, verify records by certificate code, and inspect public QR verification pages."
        />

        <CertificateIssuePanel canIssue={isEventOrganizer(user)} />

        <Card>
          <CardHeader>
            <CardTitle>Issued certificates ({certificates.length})</CardTitle>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--bg-page)] text-[var(--text-secondary)] border-b border-[var(--border)]">
                <tr>
                  <th className="py-2.5 px-4 font-medium">Code</th>
                  <th className="py-2.5 px-4 font-medium">Recipient</th>
                  <th className="py-2.5 px-4 font-medium">Credential / Event</th>
                  <th className="py-2.5 px-4 font-medium">Type</th>
                  <th className="py-2.5 px-4 font-medium">Issued</th>
                  <th className="py-2.5 px-4 font-medium">Status</th>
                  <th className="py-2.5 px-4 font-medium text-right">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {certificates.map((c) => {
                  const code = c.certificate_code || c.id;
                  return (
                    <tr key={c.id} className="hover:bg-[var(--bg-page)]">
                      <td className="py-2.5 px-4 font-mono text-[var(--accent)] font-medium">{code}</td>
                      <td className="py-2.5 px-4 font-medium text-[var(--text-main)]">{c.recipient_name}</td>
                      <td className="py-2.5 px-4 text-[var(--text-secondary)]">{c.title || c.event_title || 'Campus Achievement'}</td>
                      <td className="py-2.5 px-4">
                        <Badge variant="outline" size="sm">{c.certificate_type}</Badge>
                      </td>
                      <td className="py-2.5 px-4 font-mono text-[var(--text-secondary)]">
                        {new Date(c.generated_at).toLocaleDateString()}
                      </td>
                      <td className="py-2.5 px-4">
                        <Badge variant={c.status === 'revoked' ? 'danger' : 'success'} size="sm">{c.status}</Badge>
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <Link
                          href={`/certificates/verify/${encodeURIComponent(code)}`}
                          className="inline-flex items-center gap-1 font-mono text-xs text-[var(--accent)] hover:underline"
                        >
                          Verify <ExternalLink className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
