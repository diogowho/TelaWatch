import { z } from "zod";

import { readCache, writeCache } from "./cache";
import { fetchJson } from "./http";

export { ApiError } from "./http";

/**
 * fetchJson + cache: returns the cached response while it is fresh, otherwise
 * fetches, validates against the schema and stores the result
 * forceRefresh skips the cache read
 */
export async function fetchCached<T>(
  key: string,
  url: string,
  schema: z.ZodType<T>,
  ttlMs: number,
  init?: RequestInit,
  options?: { forceRefresh?: boolean },
): Promise<T> {
  if (!options?.forceRefresh) {
    const cached = await readCache<T>(key);
    if (cached !== null) return cached;
  }
  const data = await fetchJson(url, schema, init);
  await writeCache(key, data, ttlMs);
  return data;
}
