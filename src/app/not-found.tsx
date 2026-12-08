import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { HelpCircle, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[var(--bg-page)] flex items-center justify-center p-6">
      <Card className="max-w-md w-full p-6 text-center space-y-4">
        <div className="w-10 h-10 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] mx-auto">
          <HelpCircle className="w-5 h-5" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-xl font-semibold text-[var(--text-main)]">404 — Page not found</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            The requested campus record or page could not be located.
          </p>
        </div>
        <div>
          <Link href="/dashboard">
            <Button variant="primary" size="sm">
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
