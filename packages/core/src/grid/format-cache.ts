export interface GridFormatCacheProgress {
  readonly done: number;
  readonly total: number;
  readonly batch: number;
  readonly complete: boolean;
}

/** Formatter cache warmed in frame-budgeted batches; keyed by locale and cell revision. */
export class GridFormatCache<V> {
  private readonly cache = new Map<string, string>();
  private locale: string;
  formats = 0;
  constructor(
    locale: string,
    private readonly format: (v: V, locale: string) => string,
    readonly formatCacheBudgetMs = 4,
    private readonly onFormatCacheProgress: (
      p: GridFormatCacheProgress,
    ) => void = () => undefined,
  ) {
    this.locale = locale;
  }
  private key(id: string): string {
    return `${this.locale}:${id}`;
  }
  get(id: string, value: V): string {
    const k = this.key(id);
    let s = this.cache.get(k);
    if (s === undefined) {
      this.formats++;
      s = this.format(value, this.locale);
      this.cache.set(k, s);
    }
    return s;
  }
  /** Warm one batch within the time budget; returns true when finished. */
  warmFormatCache(
    entries: readonly (readonly [string, V])[],
    cursor: { i: number },
    now: () => number = () => Date.now(),
  ): boolean {
    const start = now();
    let batch = 0;
    while (
      cursor.i < entries.length &&
      now() - start < this.formatCacheBudgetMs
    ) {
      const [id, v] = entries[cursor.i++]!;
      this.get(id, v);
      batch++;
    }
    const complete = cursor.i >= entries.length;
    this.onFormatCacheProgress({
      done: cursor.i,
      total: entries.length,
      batch,
      complete,
    });
    return complete;
  }
  setLocale(locale: string): void {
    this.locale = locale;
    this.cache.clear();
  }
  invalidate(id: string): void {
    this.cache.delete(this.key(id));
  }
}
