import { Redis } from '@upstash/redis';
import { Ratelimit } from '@upstash/ratelimit';

const globalForRateLimit = globalThis;
function getLimiters() {
  if (globalForRateLimit.mwiLimiters) return globalForRateLimit.mwiLimiters;
  const configured = Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
  if (!configured) return null;
  const redis = Redis.fromEnv();
  globalForRateLimit.mwiLimiters = {
    login: new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(5, '1 m'), prefix: 'mwi:login' }),
    order: new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(8, '10 m'), prefix: 'mwi:order' })
  };
  return globalForRateLimit.mwiLimiters;
}
export async function checkRateLimit(req, kind) {
  const limiters = getLimiters();
  if (!limiters) return { allowed: process.env.NODE_ENV !== 'production', configured: false };
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'unknown';
  try {
    const result = await limiters[kind].limit(ip);
    return { allowed: result.success, configured: true };
  } catch {
    return { allowed: false, configured: true };
  }
}
