import * as Sentry from "@sentry/nextjs";
import { glitchtipOptions } from "@/lib/glitchtip";

// Reports errors thrown in Server Components, route handlers, Server Actions and middleware.
export const onRequestError = Sentry.captureRequestError;

export async function register() {
  // GlitchTip error tracking (see src/lib/glitchtip.ts).
  if (process.env.NEXT_RUNTIME === "nodejs" || process.env.NEXT_RUNTIME === "edge") {
    Sentry.init(glitchtipOptions);
  }

  if (process.env.NEXT_RUNTIME === "nodejs") {
    const start = Date.now();
    console.log("[PERF] Server starting up...");

    // Test DB connectivity
    if (process.env.DATABASE_URL) {
      const t = Date.now();
      try {
        const { default: postgres } = await import("postgres");
        const sql = postgres(process.env.DATABASE_URL, { max: 1 });
        await sql`SELECT 1`;
        await sql.end();
        console.log(`[PERF] DB ping OK: ${Date.now() - t}ms`);
      } catch (e) {
        console.error(`[PERF] DB FAILED (${Date.now() - t}ms):`, (e as Error).message);
      }
    } else {
      console.warn("[PERF] DATABASE_URL not set — DB features disabled");
    }

    // Test Redis connectivity
    if (process.env.REDIS_URL) {
      const t = Date.now();
      try {
        const { getRedis } = await import("./lib/redis");
        const redis = getRedis()!;
        await redis.connect();
        await redis.ping();
        console.log(`[PERF] Redis ping OK: ${Date.now() - t}ms`);
      } catch (e) {
        console.error(`[PERF] Redis FAILED (${Date.now() - t}ms):`, (e as Error).message);
      }
    } else {
      console.warn("[PERF] REDIS_URL not set — rate limiting disabled");
    }

    console.log(`[PERF] Server startup complete: ${Date.now() - start}ms`);
  }
}
