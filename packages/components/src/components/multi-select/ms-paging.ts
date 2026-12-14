/** Small paging core for remote WarMultiSelect data: pages, cursors, retry, timeout, cache. */
export interface MsPage<T> {
  items: readonly T[];
  total?: number;
  next?: string | number | undefined;
}

export type MsPageLoader<T> = (request: {
  query: string;
  offset: number;
  limit: number;
  cursor?: string | number | undefined;
  signal: AbortSignal;
}) => Promise<MsPage<T>>;

export interface MsPagerOptions<T> {
  limit?: number;
  key?: (item: T) => unknown;
  retries?: number;
  backoffMs?: number;
  timeoutMs?: number;
  cacheTtlMs?: number;
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
}

/** Merges pages, dropping items whose key was already loaded. */
export function msMergePages<T>(
  existing: readonly T[],
  incoming: readonly T[],
  key: (item: T) => unknown = (x) => x,
): T[] {
  const seen = new Set(existing.map(key));
  const out = [...existing];
  for (const item of incoming) {
    const k = key(item);
    if (!seen.has(k)) {
      seen.add(k);
      out.push(item);
    }
  }
  return out;
}

/** Exponential backoff delay for attempt 0,1,2... */
export const msBackoff = (attempt: number, base = 200): number =>
  base * 2 ** attempt;

interface CacheEntry<T> {
  at: number;
  page: MsPage<T>;
}

/** Loads page after page for one query with retry, timeout, caching and revalidation. */
export class MsPager<T> {
  items: readonly T[] = [];
  total: number | undefined;
  error: Error | undefined;
  attempts = 0;
  done = false;
  private cursor: string | number | undefined;
  private readonly cache = new Map<string, CacheEntry<T>>();
  private readonly o: Required<Omit<MsPagerOptions<T>, 'key'>> & {
    key: (i: T) => unknown;
  };

  constructor(
    private readonly load: MsPageLoader<T>,
    options: MsPagerOptions<T> = {},
  ) {
    this.o = {
      limit: options.limit ?? 20,
      key: options.key ?? ((x) => x),
      retries: options.retries ?? 0,
      backoffMs: options.backoffMs ?? 200,
      timeoutMs: options.timeoutMs ?? 0,
      cacheTtlMs: options.cacheTtlMs ?? 0,
      now: options.now ?? Date.now,
      sleep: options.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms))),
    };
  }

  private cacheKey(query: string, offset: number, cursor: unknown): string {
    return `${query}|${offset}|${typeof cursor === 'string' || typeof cursor === 'number' ? String(cursor) : ''}`;
  }

  /** Clears cache and loaded pages so the next call starts again. */
  invalidate(): void {
    this.cache.clear();
    this.reset();
  }

  reset(): void {
    this.items = [];
    this.total = undefined;
    this.cursor = undefined;
    this.done = false;
    this.error = undefined;
  }

  private async attempt(query: string, offset: number): Promise<MsPage<T>> {
    const ctl = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const run = this.load({
      query,
      offset,
      limit: this.o.limit,
      cursor: this.cursor,
      signal: ctl.signal,
    });
    if (!this.o.timeoutMs) return run;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        ctl.abort();
        reject(new Error('timeout'));
      }, this.o.timeoutMs);
    });
    try {
      return await Promise.race([run, timeout]);
    } finally {
      clearTimeout(timer);
    }
  }

  /** Loads the next page. Returns false when there is nothing more or it failed. */
  async loadMore(query = ''): Promise<boolean> {
    if (this.done) return false;
    const offset = this.items.length;
    const ck = this.cacheKey(query, offset, this.cursor);
    const hit = this.cache.get(ck);
    if (hit && this.o.now() - hit.at <= this.o.cacheTtlMs)
      return this.accept(hit.page);
    this.error = undefined;
    for (let n = 0; n <= this.o.retries; n++) {
      this.attempts = n + 1;
      try {
        const page = await this.attempt(query, offset);
        if (this.o.cacheTtlMs) this.cache.set(ck, { at: this.o.now(), page });
        return this.accept(page);
      } catch (e) {
        this.error = e instanceof Error ? e : new Error(String(e));
        if (n < this.o.retries)
          await this.o.sleep(msBackoff(n, this.o.backoffMs));
      }
    }
    return false;
  }

  /** Returns cached data at once and refreshes it in the background. */
  staleWhileRevalidate(query = ''): {
    stale: readonly T[];
    fresh: Promise<readonly T[]>;
  } {
    const stale = this.items;
    const fresh = (async () => {
      this.cache.clear();
      this.reset();
      await this.loadMore(query);
      return this.items;
    })();
    return { stale, fresh };
  }

  /** Manual retry after a failure. */
  retry(query = ''): Promise<boolean> {
    return this.loadMore(query);
  }

  private accept(page: MsPage<T>): boolean {
    this.items = msMergePages(this.items, page.items, this.o.key);
    this.total = page.total ?? this.total;
    this.cursor = page.next;
    this.done =
      page.items.length === 0 ||
      (page.total !== undefined && this.items.length >= page.total) ||
      (page.next === undefined &&
        page.total === undefined &&
        page.items.length < this.o.limit);
    return true;
  }
}
