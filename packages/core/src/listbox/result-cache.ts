/** Storage contract for cached async results. Inject one to share a cache across instances. */
export interface ResultStore<V> {
  get(key: string): V | undefined;
  set(key: string, value: V): void;
  delete(key: string): void;
  clear(): void;
}

export interface LruCacheOptions {
  /** Entries kept before the least recently used one is evicted. Defaults to 100. */
  maxEntries?: number;
  /** Entry lifetime in milliseconds. `0` or unset means entries never expire. */
  ttlMs?: number;
  /** Clock, for tests. Defaults to `Date.now`. */
  now?: () => number;
}

/** A least-recently-used cache with optional expiry. */
export class LruCache<V> implements ResultStore<V> {
  private readonly entries = new Map<string, { value: V; expires: number }>();
  private readonly maxEntries: number;
  private readonly ttlMs: number;
  private readonly now: () => number;

  constructor(options: LruCacheOptions = {}) {
    this.maxEntries = Math.max(1, options.maxEntries ?? 100);
    this.ttlMs = options.ttlMs ?? 0;
    this.now = options.now ?? Date.now;
  }

  get size(): number {
    return this.entries.size;
  }

  get(key: string): V | undefined {
    const entry = this.entries.get(key);
    if (!entry) return undefined;
    if (entry.expires !== 0 && entry.expires <= this.now()) {
      this.entries.delete(key);
      return undefined;
    }
    // Refresh recency: re-insert at the end.
    this.entries.delete(key);
    this.entries.set(key, entry);
    return entry.value;
  }

  set(key: string, value: V): void {
    this.entries.delete(key);
    this.entries.set(key, {
      value,
      expires: this.ttlMs > 0 ? this.now() + this.ttlMs : 0,
    });
    while (this.entries.size > this.maxEntries) {
      const oldest = this.entries.keys().next();
      if (oldest.done) break;
      this.entries.delete(oldest.value);
    }
  }

  delete(key: string): void {
    this.entries.delete(key);
  }

  clear(): void {
    this.entries.clear();
  }
}
