'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <Card className="max-w-md w-full p-6 text-center space-y-4">
        <div
          className="w-10 h-10 rounded-lg border flex items-center justify-center mx-auto"
          style={{
            borderColor: 'color-mix(in srgb, var(--danger) 30%, transparent)',
            backgroundColor: 'color-mix(in srgb, var(--danger) 10%, transparent)',
            color: 'var(--danger)',
          }}
        >
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-lg font-semibold text-[var(--text-main)]">Something went wrong</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {error.message || 'An unexpected error occurred while loading this page.'}
          </p>
        </div>
        <Button onClick={() => reset()} variant="secondary" size="sm">
          <RefreshCw className="w-3.5 h-3.5" />
          Try again
        </Button>
      </Card>
    </div>
  );
}
