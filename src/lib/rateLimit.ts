import { db } from "@/lib/db";

/**
 * Database-backed rate limiter. Counters live in the "RateLimit" table so limits are shared by
 * every server instance (a serverless deployment has no shared memory). Keyed by whatever the
 * caller chooses (typically the email/membership number being attempted), not IP, since the
 * threat this guards against is brute-forcing or enumerating a specific account.
 *
 * The check is one atomic INSERT … ON CONFLICT upsert, so concurrent attempts cannot race past
 * the limit. Timestamps are computed by the database (UTC) to avoid app/DB clock skew.
 */
export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds?: number;
}

export async function checkRateLimit(key: string, maxAttempts: number, windowMs: number): Promise<RateLimitResult> {
  const rows = await db.$queryRaw<{ count: number; secondsLeft: number }[]>`
    INSERT INTO "RateLimit" ("key", "count", "resetAt")
    VALUES (${key}, 1, (now() AT TIME ZONE 'utc') + make_interval(secs => ${windowMs / 1000}))
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."resetAt" <= (now() AT TIME ZONE 'utc') THEN 1 ELSE "RateLimit"."count" + 1 END,
      "resetAt" = CASE WHEN "RateLimit"."resetAt" <= (now() AT TIME ZONE 'utc')
                       THEN (now() AT TIME ZONE 'utc') + make_interval(secs => ${windowMs / 1000})
                       ELSE "RateLimit"."resetAt" END
    RETURNING "count", CEIL(EXTRACT(EPOCH FROM ("resetAt" - (now() AT TIME ZONE 'utc'))))::int AS "secondsLeft"`;
  const { count, secondsLeft } = rows[0];

  // Opportunistic cleanup of expired rows (≈1% of calls) keeps the table small.
  if (Math.random() < 0.01) {
    void db.$executeRaw`DELETE FROM "RateLimit" WHERE "resetAt" < (now() AT TIME ZONE 'utc') - interval '1 day'`.catch(() => {});
  }

  if (count > maxAttempts) return { allowed: false, retryAfterSeconds: Math.max(1, secondsLeft) };
  return { allowed: true };
}

/** Called on a successful attempt so a prior run of failures doesn't linger and penalize a legitimate user. */
export async function resetRateLimit(key: string): Promise<void> {
  await db.rateLimit.deleteMany({ where: { key } });
}
