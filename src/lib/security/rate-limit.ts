interface BucketEntry {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, BucketEntry>();
const MAX_BUCKETS = 10_000;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

function pruneExpiredBuckets(now: number) {
  if (buckets.size < MAX_BUCKETS) return;
  buckets.forEach((entry, k) => {
    if (entry.resetAt <= now) {
      buckets.delete(k);
    }
  });
}

/**
 * Sliding-window in-memory rate limiter for auth, AI, and upload endpoints.
 * Bounds map size by pruning expired windows when threshold is reached.
 */
export function checkRateLimit(key: string, maxRequests: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  pruneExpiredBuckets(now);

  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    const resetAt = now + windowMs;
    buckets.set(key, { count: 1, resetAt });
    return { allowed: true, remaining: maxRequests - 1, resetAt };
  }

  if (existing.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetAt: existing.resetAt };
  }

  existing.count += 1;
  buckets.set(key, existing);
  return { allowed: true, remaining: Math.max(0, maxRequests - existing.count), resetAt: existing.resetAt };
}

export function resetRateLimitsForTest() {
  buckets.clear();
}
