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

export function parsePagination(searchParams: URLSearchParams, defaultLimit = 50, maxLimit = 100) {
  const page = Math.max(1, Number(searchParams.get('page') || 1) || 1);
  const limit = Math.min(maxLimit, Math.max(1, Number(searchParams.get('limit') || defaultLimit) || defaultLimit));
  return { page, limit };
}

export function paginate<T>(items: T[], page: number, limit: number) {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const data = items.slice((safePage - 1) * limit, safePage * limit);
  return {
    data,
    pagination: { page: safePage, limit, total, totalPages },
  };
}
