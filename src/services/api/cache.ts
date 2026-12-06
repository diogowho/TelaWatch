import AsyncStorage from "@react-native-async-storage/async-storage";

type CacheEntry<T> = { data: T; expiresAt: number };

// Two-level cache: a Map for instant reads within the session, AsyncStorage so
// cached API responses survive app restarts
const memory = new Map<string, CacheEntry<unknown>>();

const storageKey = (key: string) => `api-cache:${key}`;

export async function readCache<T>(key: string): Promise<T | null> {
  const mem = memory.get(key) as CacheEntry<T> | undefined;
  if (mem && mem.expiresAt > Date.now()) return mem.data;

  try {
    const raw = await AsyncStorage.getItem(storageKey(key));
    if (!raw) return null;
    const entry = JSON.parse(raw) as CacheEntry<T>;
    if (entry.expiresAt <= Date.now()) {
      await AsyncStorage.removeItem(storageKey(key));
      return null;
    }
    memory.set(key, entry);
    return entry.data;
  } catch {
    // Unreadable/corrupted entry is treated as a cache miss
    return null;
  }
}

export async function writeCache<T>(
  key: string,
  data: T,
  ttlMs: number,
): Promise<void> {
  const entry: CacheEntry<T> = { data, expiresAt: Date.now() + ttlMs };
  memory.set(key, entry);
  try {
    await AsyncStorage.setItem(storageKey(key), JSON.stringify(entry));
  } catch {
    // Storage full or unavailable, in-memory cache should still work
  }
}
