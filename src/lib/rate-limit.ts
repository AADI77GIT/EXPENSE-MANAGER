type Bucket = number[];

const buckets = new Map<string, Bucket>();

function prune(entries: Bucket, windowMs: number, now: number) {
  return entries.filter((t) => now - t < windowMs);
}

/**
 * Sliding-window limiter (per server instance). Suitable for soft abuse protection on serverless;
 * for strict limits use Redis/Upstash in production.
 */
export function rateLimit(key: string, max: number, windowMs: number): { ok: true } | { ok: false; retryAfterMs: number } {
  const now = Date.now();
  const prev = buckets.get(key) ?? [];
  const fresh = prune(prev, windowMs, now);
  if (fresh.length >= max) {
    const oldest = Math.min(...fresh);
    return { ok: false, retryAfterMs: Math.max(0, windowMs - (now - oldest)) };
  }
  fresh.push(now);
  buckets.set(key, fresh);
  return { ok: true };
}
