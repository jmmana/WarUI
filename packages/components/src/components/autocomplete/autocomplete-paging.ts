/** Opt-in helpers for very large lists: web-worker filtering, lazy virtual paging and bidirectional paging. */

/** One page of results. */
export interface AutoCompletePage<T> {
  items: readonly T[];
  total?: number;
}

/** Filters `items` for `query` in a dedicated Web Worker, or on the main thread when workers are unavailable. */
export interface AutoCompleteWorkerFilter {
  readonly usesWorker: boolean;
  filter(query: string): Promise<string[]>;
  terminate(): void;
}

const WORKER_SOURCE = `
let items = [];
onmessage = (e) => {
  const m = e.data;
  if (m.type === 'items') { items = m.items; return; }
  const q = m.query.toLowerCase();
  const out = [];
  for (const item of items) if (item.toLowerCase().includes(q)) out.push(item);
  postMessage({ id: m.id, result: out });
};`;

/** Starts the filter worker with the items, or returns undefined when unsupported. */
function createFilterWorker(items: readonly string[]): Worker | undefined {
  let worker: Worker | undefined;
  try {
    if (
      typeof Worker !== 'undefined' &&
      typeof Blob !== 'undefined' &&
      typeof URL.createObjectURL === 'function'
    ) {
      const url = URL.createObjectURL(
        new Blob([WORKER_SOURCE], { type: 'text/javascript' }),
      );
      worker = new Worker(url);
      URL.revokeObjectURL(url);
      worker.postMessage({ type: 'items', items });
    }
  } catch {
    worker = undefined;
  }
  return worker;
}

/** Builds a worker-backed filter. Falls back to a synchronous filter when `Worker` or `Blob` URLs are unavailable. */
export function getAutoCompleteWorkerFilter(
  items: readonly string[],
): AutoCompleteWorkerFilter {
  const sync = (query: string): string[] => {
    const q = query.toLowerCase();
    return items.filter((item) => item.toLowerCase().includes(q));
  };
  const worker = createFilterWorker(items);
  if (!worker) {
    return {
      usesWorker: false,
      filter: (query) => Promise.resolve(sync(query)),
      terminate: () => undefined,
    };
  }
  const live = worker;
  let seq = 0;
  const pending = new Map<number, (value: string[]) => void>();
  live.onmessage = (event: MessageEvent<{ id: number; result: string[] }>) => {
    pending.get(event.data.id)?.(event.data.result);
    pending.delete(event.data.id);
  };
  live.onerror = () => {
    for (const resolve of pending.values()) resolve(sync(''));
    pending.clear();
  };
  return {
    usesWorker: true,
    filter: (query) =>
      new Promise((resolve) => {
        const id = ++seq;
        pending.set(id, resolve);
        live.postMessage({ type: 'query', id, query });
      }),
    terminate: () => live.terminate(),
  };
}

/** Pages loaded on demand as a virtual viewport nears them; unloaded rows are placeholders. */
export class AutoCompleteVirtualPages<T> {
  private readonly pages = new Map<number, readonly T[]>();
  private readonly inflight = new Map<number, Promise<void>>();
  private knownTotal: number;

  constructor(
    private readonly fetchPage: (
      offset: number,
      size: number,
    ) => Promise<AutoCompletePage<T>>,
    readonly pageSize = 50,
    estimatedTotal = 0,
  ) {
    this.knownTotal = estimatedTotal;
  }

  get total(): number {
    return this.knownTotal;
  }

  /** Indexes of the pages that cover rows `start` to `end` (exclusive). */
  pagesFor(start: number, end: number): number[] {
    const out: number[] = [];
    const last = Math.min(end, this.knownTotal || end) - 1;
    for (
      let p = Math.floor(start / this.pageSize);
      p <= Math.floor(last / this.pageSize);
      p++
    )
      out.push(p);
    return out;
  }

  /** Fetches the pages the range needs and are not loaded yet; concurrent calls share one request per page. */
  async ensureRange(start: number, end: number): Promise<number> {
    let fetched = 0;
    const jobs: Promise<void>[] = [];
    for (const page of this.pagesFor(start, end)) {
      if (this.pages.has(page)) continue;
      const running = this.inflight.get(page);
      if (running) {
        jobs.push(running);
        continue;
      }
      fetched++;
      const job = this.fetchPage(page * this.pageSize, this.pageSize)
        .then((result) => {
          this.pages.set(page, result.items);
          if (result.total !== undefined) this.knownTotal = result.total;
        })
        .finally(() => this.inflight.delete(page));
      this.inflight.set(page, job);
      jobs.push(job);
    }
    await Promise.all(jobs);
    return fetched;
  }

  /** The row at `index`, or `undefined` while its page is a placeholder. */
  get(index: number): T | undefined {
    return this.pages.get(Math.floor(index / this.pageSize))?.[
      index % this.pageSize
    ];
  }

  isLoaded(index: number): boolean {
    return this.pages.has(Math.floor(index / this.pageSize));
  }

  get loadedPages(): number {
    return this.pages.size;
  }
}

/** A window of a long list that can grow in both directions from a starting position. */
export class AutoCompleteBidirectionalPager<T> {
  private before: T[] = [];
  private after: T[] = [];
  private firstOffset = 0;
  private nextOffset = 0;
  private opened = false;

  constructor(
    private readonly fetchPage: (
      offset: number,
      size: number,
    ) => Promise<AutoCompletePage<T>>,
    readonly pageSize = 20,
  ) {}

  /** Opens the window at `startOffset` (for example the position of the current value). */
  async open(startOffset = 0): Promise<void> {
    this.firstOffset = this.nextOffset = Math.max(0, startOffset);
    this.before = [];
    this.after = [];
    this.opened = true;
    await this.loadNext();
  }

  get hasPrevious(): boolean {
    return this.opened && this.firstOffset > 0;
  }

  get items(): readonly T[] {
    return [...this.before, ...this.after];
  }

  /** Loads the page above the window and returns how many rows were prepended (use it to anchor the scroll). */
  async loadPrevious(): Promise<number> {
    if (!this.hasPrevious) return 0;
    const offset = Math.max(0, this.firstOffset - this.pageSize);
    const size = this.firstOffset - offset;
    const page = await this.fetchPage(offset, size);
    this.before = [...page.items, ...this.before];
    this.firstOffset = offset;
    return page.items.length;
  }

  async loadNext(): Promise<number> {
    const page = await this.fetchPage(this.nextOffset, this.pageSize);
    this.after = [...this.after, ...page.items];
    this.nextOffset += page.items.length;
    return page.items.length;
  }
}

// Names published in 2.0.0.
export { getAutoCompleteWorkerFilter as autoCompleteWorkerFilter };
