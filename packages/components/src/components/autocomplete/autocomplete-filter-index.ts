/** Memoised and chunked filtering for large option sets. */
/** Pure performance helpers: memoised filtering, search index, chunked scans, metrics. */

/** Bounded cache of filter results by query, with incremental narrowing. */
export class AutoCompleteFilterMemo<T> {
  private readonly cache = new Map<string, readonly T[]>();
  hits = 0;
  misses = 0;
  incremental = 0;

  constructor(private readonly maxEntries = 50) {}

  get size(): number {
    return this.cache.size;
  }

  clear(): void {
    this.cache.clear();
  }

  /**
   * Result of `filter(query)`. A longer query that extends a cached shorter one is filtered from
   * that smaller set when `narrow` is given; otherwise the full `filter` runs.
   */
  get(
    query: string,
    filter: (query: string) => readonly T[],
    narrow?: (items: readonly T[], query: string) => readonly T[],
  ): readonly T[] {
    const hit = this.cache.get(query);
    if (hit) {
      this.hits++;
      this.cache.delete(query);
      this.cache.set(query, hit);
      return hit;
    }
    this.misses++;
    let result: readonly T[] | undefined;
    if (narrow) {
      let best = '';
      for (const key of this.cache.keys())
        if (key.length > best.length && query.startsWith(key)) best = key;
      const base = best ? this.cache.get(best) : undefined;
      if (base) {
        this.incremental++;
        result = narrow(base, query);
      }
    }
    result ??= filter(query);
    this.cache.set(query, result);
    if (this.cache.size > this.maxEntries) {
      const oldest = this.cache.keys().next().value;
      if (oldest !== undefined) this.cache.delete(oldest);
    }
    return result;
  }
}

/** One lowercase, diacritics-folded key per item, built once. */
export function createSearchKeys<T>(
  items: readonly T[],
  fields: (item: T) => readonly string[],
): string[] {
  return items.map((item) =>
    fields(item)
      .join('\u0001')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, ''),
  );
}

/** Indices of the keys that contain the (folded) query. */
export function computeKeyMatches(
  keys: readonly string[],
  query: string,
): number[] {
  const needle = query
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim();
  const out: number[] = [];
  for (let i = 0; i < keys.length; i++)
    if (needle === '' || keys[i]!.includes(needle)) out.push(i);
  return out;
}

/**
 * Filters in slices of `chunkSize`, yielding to the event loop between slices. Resolves with
 * `undefined` when `isStale()` turns true (a newer query replaced this one).
 */
export async function applyChunkedFilter<T>(
  items: readonly T[],
  predicate: (item: T) => boolean,
  options: {
    chunkSize?: number;
    isStale?: () => boolean;
    yieldFn?: () => Promise<void>;
  } = {},
): Promise<T[] | undefined> {
  const size = options.chunkSize ?? 5000;
  const yieldFn =
    options.yieldFn ?? (() => new Promise<void>((r) => setTimeout(r, 0)));
  const out: T[] = [];
  for (let i = 0; i < items.length; i += size) {
    if (options.isStale?.()) return undefined;
    for (const item of items.slice(i, i + size))
      if (predicate(item)) out.push(item);
    if (i + size < items.length) await yieldFn();
  }
  return options.isStale?.() ? undefined : out;
}
