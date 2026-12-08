import React from 'react';
import { Loader2 } from 'lucide-react';

export default function Loading() {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center p-8 text-center gap-3">
      <Loader2 className="w-6 h-6 text-[var(--accent)] animate-spin" />
      <p className="text-sm font-medium text-[var(--text-secondary)]">
        Loading workspace...
      </p>
    </div>
  );
}
