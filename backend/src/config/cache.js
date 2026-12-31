import NodeCache from 'node-cache';

export const LIST_TTL_SECONDS = 15 * 60; // 15 minutes
export const DETAIL_TTL_SECONDS = 30 * 60; // 30 minutes
export const HEALTH_TTL_SECONDS = 60; // 1 minute

const cache = new NodeCache({
  stdTTL: LIST_TTL_SECONDS,
  checkperiod: 120,
  useClones: false,
});

export async function withCache(key, ttlSeconds, fetcher) {
  const hit = cache.get(key);
  if (hit !== undefined) {
    return { ...hit, cached: true };
  }
  const fresh = await fetcher();
  cache.set(key, fresh, ttlSeconds);
  return { ...fresh, cached: false };
}

export function invalidateCache(prefix = '') {
  if (!prefix) {
    cache.flushAll();
    return;
  }
  const keys = cache.keys().filter((k) => k.startsWith(prefix));
  if (keys.length > 0) {
    cache.del(keys);
  }
}

export function getCacheStats() {
  const stats = cache.getStats();
  return {
    keys: cache.keys().length,
    hits: stats.hits,
    misses: stats.misses,
    ksize: stats.ksize,
    vsize: stats.vsize,
  };
}
