import { NextResponse } from 'next/server';
import { AuthError } from './session';

export function handleApiError(err: unknown) {
  if (err instanceof AuthError) {
    return NextResponse.json({ success: false, error: err.message }, { status: err.status });
  }
  console.error('[API Error]', err);
  const message = err instanceof Error ? err.message : 'Internal server error';
  return NextResponse.json({ success: false, error: message }, { status: 500 });
}
