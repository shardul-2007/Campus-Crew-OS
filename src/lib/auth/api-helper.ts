import { NextResponse } from 'next/server';
import { AuthError } from './session';
import { DuplicateActivityError } from '@/lib/db/campus-repo';

export function handleApiError(err: unknown) {
  if (err instanceof AuthError) {
    return NextResponse.json({ success: false, error: err.message }, { status: err.status });
  }
  if (err instanceof DuplicateActivityError) {
    return NextResponse.json(
      {
        success: false,
        error: err.message,
        duplicate: {
          similarity: err.similarity,
          matchedActivityId: err.matchedActivityId,
        },
      },
      { status: 409 }
    );
  }
  console.error('[API Error]', err);
  const message = err instanceof Error ? err.message : 'Internal server error';
  return NextResponse.json({ success: false, error: message }, { status: 500 });
}
