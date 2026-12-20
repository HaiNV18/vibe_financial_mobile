import { CacheMeta } from '../types/market';

interface CacheEntry<T> {
  value: T;
  cachedAt: number;
  expiresAt: number;
  staleUntil: number;
}

export interface CacheResult<T> {
  data: T;
  cache: CacheMeta;
  warning?: string;
}

export interface CacheOptions {
  freshTtlMs: number;
  staleTtlMs: number;
  forceRefresh?: boolean;
}

/**
 * In-memory TTL + Stale-While-Error cache with single-flight request deduplication.
 * Prevents thundering herd against upstream public APIs and gracefully serves stale data
 * if an upstream provider temporarily times out or rate-limits.
 */
export class SwrCache {
  private readonly store = new Map<string, CacheEntry<unknown>>();
  private readonly inFlight = new Map<string, Promise<unknown>>();

  async getOrFetch<T>(
    key: string,
    fetcher: () => Promise<T>,
    options: CacheOptions
  ): Promise<CacheResult<T>> {
    const now = Date.now();
    const existing = this.store.get(key) as CacheEntry<T> | undefined;

    // 1. Fresh cache hit
    if (existing && !options.forceRefresh && now < existing.expiresAt) {
      return {
        data: existing.value,
        cache: this.buildMeta('HIT', existing, now),
      };
    }

    // 2. Single-flight deduplication
    let promise = this.inFlight.get(key) as Promise<T> | undefined;
    if (!promise) {
      promise = fetcher().finally(() => {
        this.inFlight.delete(key);
      });
      this.inFlight.set(key, promise);
    }

    try {
      const freshValue = await promise;
      const fetchedAt = Date.now();
      const entry: CacheEntry<T> = {
        value: freshValue,
        cachedAt: fetchedAt,
        expiresAt: fetchedAt + options.freshTtlMs,
        staleUntil: fetchedAt + Math.max(options.staleTtlMs, options.freshTtlMs),
      };
      this.store.set(key, entry);

      return {
        data: freshValue,
        cache: this.buildMeta('MISS', entry, fetchedAt),
      };
    } catch (error) {
      // 3. Graceful degradation: serve stale cache if still within stale window
      if (existing && now < existing.staleUntil) {
        const message =
          error instanceof Error ? error.message : 'Upstream API temporarily unavailable';
        return {
          data: existing.value,
          cache: this.buildMeta('STALE', existing, now),
          warning: `Đang hiển thị dữ liệu từ bộ nhớ đệm do lỗi nguồn dữ liệu: ${message}`,
        };
      }
      throw error;
    }
  }

  clear(key?: string): void {
    if (key) {
      this.store.delete(key);
      return;
    }
    this.store.clear();
  }

  stats(): Array<{ key: string; ageSeconds: number; isFresh: boolean }> {
    const now = Date.now();
    return Array.from(this.store.entries()).map(([key, entry]) => ({
      key,
      ageSeconds: Math.max(0, Math.round((now - entry.cachedAt) / 1000)),
      isFresh: now < entry.expiresAt,
    }));
  }

  private buildMeta(
    status: CacheMeta['status'],
    entry: CacheEntry<unknown>,
    now: number
  ): CacheMeta {
    return {
      status,
      cachedAt: new Date(entry.cachedAt).toISOString(),
      expiresAt: new Date(entry.expiresAt).toISOString(),
      ageSeconds: Math.max(0, Math.round((now - entry.cachedAt) / 1000)),
    };
  }
}

export const marketCache = new SwrCache();
