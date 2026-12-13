import type { WarDataListItem, WarDataListResponse } from './types.js';

export interface WarDataListRangeOptions {
  pageSize: number;
  /** Maximum pages kept in memory. */
  pageCacheSize: number;
  fetchPage: (
    page: number,
    signal: AbortSignal,
  ) => WarDataListResponse | Promise<WarDataListResponse>;
  onChange?: () => void;
  onError?: (error: unknown, page: number) => void;
}

/** Loads fixed-size pages for a visible window plus a buffer, with an LRU page cache. */
export class WarDataListRangeLoader {
  readonly pageSize: number;
  pageCacheSize: number;
  private fetchPage: WarDataListRangeOptions['fetchPage'];
  private onChange?: () => void;
  private onError?: WarDataListRangeOptions['onError'];
  private pages = new Map<number, WarDataListItem[]>();
  private inflight = new Map<number, AbortController>();
  /** Every page index ever requested over the network, for diagnostics. */
  readonly requested: number[] = [];
  aborted = 0;

  constructor(options: WarDataListRangeOptions) {
    this.pageSize = Math.max(1, options.pageSize);
    this.pageCacheSize = Math.max(1, options.pageCacheSize);
    this.fetchPage = options.fetchPage;
    this.onChange = options.onChange;
    this.onError = options.onError;
  }

  get cachedPages(): number[] {
    return [...this.pages.keys()];
  }

  get pending(): number[] {
    return [...this.inflight.keys()];
  }

  /** Page indices that cover `count` rows from `start` plus `buffer` rows each side. */
  pagesFor(
    start: number,
    count: number,
    buffer: number,
    total: number,
  ): number[] {
    if (total <= 0) return [];
    const first = Math.max(0, start - buffer);
    const last = Math.min(total, start + count + buffer) - 1;
    if (last < first) return [];
    const out: number[] = [];
    for (
      let page = Math.floor(first / this.pageSize);
      page <= Math.floor(last / this.pageSize);
      page++
    )
      out.push(page);
    return out;
  }

  itemAt(index: number): WarDataListItem | undefined {
    return this.pages.get(Math.floor(index / this.pageSize))?.[
      index % this.pageSize
    ];
  }

  isLoaded(index: number): boolean {
    return this.pages.has(Math.floor(index / this.pageSize));
  }

  /** Aborts out-of-range requests and fetches missing pages. Returns the needed pages. */
  request(
    start: number,
    count: number,
    buffer: number,
    total: number,
  ): number[] {
    const needed = this.pagesFor(start, count, buffer, total);
    const wanted = new Set(needed);
    for (const [page, controller] of this.inflight) {
      if (!wanted.has(page)) {
        controller.abort();
        this.inflight.delete(page);
        this.aborted++;
      }
    }
    for (const page of needed) {
      const cached = this.pages.get(page);
      if (cached) {
        this.pages.delete(page);
        this.pages.set(page, cached);
      } else if (!this.inflight.has(page)) this.load(page, wanted);
    }
    return needed;
  }

  private load(page: number, wanted: Set<number>): void {
    const controller = new AbortController();
    this.inflight.set(page, controller);
    this.requested.push(page);
    void Promise.resolve()
      .then(() => this.fetchPage(page, controller.signal))
      .then(
        (response) => {
          if (controller.signal.aborted) return;
          this.inflight.delete(page);
          this.pages.set(page, response.items);
          this.evict(wanted);
          this.onChange?.();
        },
        (error: unknown) => {
          if (controller.signal.aborted) return;
          this.inflight.delete(page);
          this.onError?.(error, page);
        },
      );
  }

  private evict(wanted: Set<number>): void {
    while (this.pages.size > this.pageCacheSize) {
      const victim =
        [...this.pages.keys()].find((page) => !wanted.has(page)) ??
        (this.pages.keys().next().value as number);
      this.pages.delete(victim);
    }
  }

  clear(): void {
    for (const controller of this.inflight.values()) controller.abort();
    this.inflight.clear();
    this.pages.clear();
  }
}
