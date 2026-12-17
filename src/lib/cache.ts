import { dbGet, dbRun } from "./db";

export type CachedResult<T> = {
  data: T;
  updatedAt: number;
  stale: boolean;
};

type CacheRow = {
  value: string;
  expires_at: number;
  updated_at: number;
};

const inflight = new Map<string, Promise<CachedResult<unknown>>>();

async function readCacheRow(key: string): Promise<{
  value: unknown;
  expiresAt: number;
  updatedAt: number;
} | null> {
  const row = await dbGet<CacheRow>(
    "SELECT value, expires_at, updated_at FROM cache_entries WHERE key = ?",
    [key],
  );
  if (!row) return null;
  try {
    return {
      value: JSON.parse(row.value),
      expiresAt: Number(row.expires_at),
      updatedAt: Number(row.updated_at),
    };
  } catch {
    return null;
  }
}

async function writeCacheRow(
  key: string,
  value: unknown,
  expiresAt: number,
  updatedAt: number,
): Promise<void> {
  await dbRun(
    `INSERT INTO cache_entries (key, value, expires_at, updated_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET
       value = excluded.value,
       expires_at = excluded.expires_at,
       updated_at = excluded.updated_at`,
    [key, JSON.stringify(value), expiresAt, updatedAt],
  );
}

/**
 * Cache-aside dengan DB + dedupe in-flight + fallback ke data stale saat fetch gagal.
 * Jika DB tidak tersedia, fetch tetap dijalankan (tanpa cache) agar halaman tidak mati.
 */
export async function cached<T>(
  key: string,
  ttlMs: number,
  fetcher: () => Promise<T>,
  opts: { force?: boolean } = {},
): Promise<CachedResult<T>> {
  let existing: { value: T; expiresAt: number; updatedAt: number } | null = null;
  try {
    const row = await readCacheRow(key);
    if (row) {
      existing = {
        value: row.value as T,
        expiresAt: row.expiresAt,
        updatedAt: row.updatedAt,
      };
    }
  } catch (err) {
    console.error(`[cache] read failed (${key}):`, err instanceof Error ? err.message : err);
  }

  const now = Date.now();
  if (existing && !opts.force && existing.expiresAt > now) {
    return { data: existing.value, updatedAt: existing.updatedAt, stale: false };
  }

  const running = inflight.get(key);
  if (running) {
    return running as Promise<CachedResult<T>>;
  }

  const task = (async (): Promise<CachedResult<T>> => {
    try {
      const data = await fetcher();
      const fetchedAt = Date.now();
      try {
        await writeCacheRow(key, data, fetchedAt + ttlMs, fetchedAt);
      } catch (err) {
        console.error(`[cache] write failed (${key}):`, err instanceof Error ? err.message : err);
      }
      return { data, updatedAt: fetchedAt, stale: false };
    } catch (err) {
      console.error(`[cache] refresh failed (${key}):`, err instanceof Error ? err.message : err);
      if (existing) {
        return { data: existing.value, updatedAt: existing.updatedAt, stale: true };
      }
      throw err;
    } finally {
      inflight.delete(key);
    }
  })();

  inflight.set(key, task as Promise<CachedResult<unknown>>);
  return task;
}

export async function getCacheMeta(
  key: string,
): Promise<{ updatedAt: number; expiresAt: number } | null> {
  const row = await dbGet<{ expires_at: number; updated_at: number }>(
    "SELECT expires_at, updated_at FROM cache_entries WHERE key = ?",
    [key],
  );
  if (!row) return null;
  return {
    updatedAt: Number(row.updated_at),
    expiresAt: Number(row.expires_at),
  };
}
