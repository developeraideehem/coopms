import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { db } from "@/lib/db";
import { checkRateLimit, resetRateLimit } from "@/lib/rateLimit";

const KEY = "test:rate-limit";

describe("database-backed rate limiter", () => {
  beforeEach(async () => {
    await db.rateLimit.deleteMany({ where: { key: { startsWith: "test:" } } });
  });
  afterAll(async () => {
    await db.rateLimit.deleteMany({ where: { key: { startsWith: "test:" } } });
  });

  it("allows up to the limit then blocks with a retry time", async () => {
    for (let i = 0; i < 3; i++) expect((await checkRateLimit(KEY, 3, 60_000)).allowed).toBe(true);
    const blocked = await checkRateLimit(KEY, 3, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
    expect(blocked.retryAfterSeconds).toBeLessThanOrEqual(60);
  });

  it("is atomic under concurrent attempts", async () => {
    const results = await Promise.all(Array.from({ length: 20 }, () => checkRateLimit(KEY, 5, 60_000)));
    expect(results.filter((r) => r.allowed)).toHaveLength(5);
  });

  it("keeps separate counters per key", async () => {
    for (let i = 0; i < 4; i++) await checkRateLimit("test:a", 3, 60_000);
    expect((await checkRateLimit("test:a", 3, 60_000)).allowed).toBe(false);
    expect((await checkRateLimit("test:b", 3, 60_000)).allowed).toBe(true);
  });

  it("starts a fresh window once the old one has expired", async () => {
    for (let i = 0; i < 4; i++) await checkRateLimit(KEY, 3, 60_000);
    await db.rateLimit.update({ where: { key: KEY }, data: { resetAt: new Date(Date.now() - 1000) } });
    expect((await checkRateLimit(KEY, 3, 60_000)).allowed).toBe(true);
  });

  it("resetRateLimit clears the counter", async () => {
    for (let i = 0; i < 4; i++) await checkRateLimit(KEY, 3, 60_000);
    await resetRateLimit(KEY);
    expect((await checkRateLimit(KEY, 3, 60_000)).allowed).toBe(true);
  });
});
