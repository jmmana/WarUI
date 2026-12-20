export type WarVirtualScrollerBlockStatus =
  'empty' | 'loading' | 'loaded' | 'error' | 'stale';

/** What a range provider is asked for. */
export interface WarVirtualScrollerRangeRequest {
  start: number;
  end: number;
  signal: AbortSignal;
  /** The cursor that ended the block before this one, in cursor mode. */
  cursor?: unknown;
}

/** What a range provider can answer: rows, or rows with the total and a cursor. */
export type WarVirtualScrollerRangeResponse =
  unknown[] | { items: unknown[]; total?: number; cursor?: unknown };

export type WarVirtualScrollerFetchRange = (
  request: WarVirtualScrollerRangeRequest,
) => Promise<WarVirtualScrollerRangeResponse>;

interface Block {
  status: WarVirtualScrollerBlockStatus;
  items: unknown[];
  lastAccessed: number;
  attempts: number;
  abort?: AbortController;
  timer?: ReturnType<typeof setTimeout>;
}

/** The options a block source reads from its owner on every use. */
export interface VirtualScrollerSourceOptions {
  fetchRange: WarVirtualScrollerFetchRange;
  blockSize: number;
  maxCachedBlocks: number;
  policy: 'lru' | 'distance';
  maxConcurrent: number;
  prefetch: number;
  debounce: number;
  debounceMode: 'time' | 'velocity';
  velocityThreshold: number;
  retryAttempts: number;
  retryBase: number;
  retryMax: number;
  paused: boolean;
  cursor: boolean;
}

/** Loads a list in blocks: cache, concurrency, cancellation, retry and eviction. */
export class VirtualScrollerSource {
  total: number | null = null;
  private blocks = new Map<number, Block>();
  private wanted: number[] = [];
  private visible = new Set<number>();
  private centre = 0;
  private cursors = new Map<number, unknown>();
  private timer: ReturnType<typeof setTimeout> | undefined;
  private tick = 0;
  private started = false;
  /** True once any block has answered. */
  done = false;
  inFlight = 0;
  peak = 0;
  requests = 0;

  constructor(
    private readonly options: () => VirtualScrollerSourceOptions,
    private readonly emit: (name: string, detail: unknown) => void,
    private readonly changed: () => void,
  ) {}

  private get size(): number {
    return Math.max(1, Math.floor(this.options().blockSize));
  }

  /** Whether the first block has arrived. */
  get ready(): boolean {
    return [...this.blocks.values()].some((b) => b.items.length > 0);
  }

  row(index: number): unknown {
    const block = this.blocks.get(Math.floor(index / this.size));
    if (block && block.items.length) block.lastAccessed = ++this.tick;
    return block?.items[index % this.size];
  }

  hasRow(index: number): boolean {
    return !!this.blocks.get(Math.floor(index / this.size))?.items.length;
  }

  /** The last row index that was loaded, plus one. */
  get extent(): number {
    let end = 0;
    for (const [n, b] of this.blocks)
      if (b.items.length) end = Math.max(end, n * this.size + b.items.length);
    return end;
  }

  /** Asks for the rows in view and prefetches around them. */
  need(from: number, to: number, speed = 0, first = false): void {
    const size = this.size;
    const last =
      this.total === null ? Infinity : Math.ceil(this.total / size) - 1;
    const a = Math.floor(from / size);
    const b = Math.min(last, Math.floor(Math.max(from, to - 1) / size));
    this.visible = new Set();
    for (let n = a; n <= b; n++) this.visible.add(n);
    this.centre = (a + b) / 2;
    const o = this.options();
    const wanted = [...this.visible];
    for (let i = 1; i <= o.prefetch; i++) {
      if (a - i >= 0) wanted.push(a - i);
      if (b + i <= last) wanted.push(b + i);
    }
    this.wanted = wanted;
    for (const [n, block] of this.blocks)
      if (block.status === 'loading' && !wanted.includes(n))
        this.cancel(n, 'scroll');
    clearTimeout(this.timer);
    const wait = !this.started || first ? 0 : o.debounce;
    this.started = true;
    if (
      o.debounceMode === 'velocity' &&
      speed > o.velocityThreshold &&
      !first
    ) {
      this.timer = setTimeout(() => this.pump(), Math.max(50, wait));
      return;
    }
    if (wait > 0 && o.debounceMode === 'time')
      this.timer = setTimeout(() => this.pump(), wait);
    else this.pump();
  }

  private pump(): void {
    const o = this.options();
    if (o.paused) return;
    const order = [
      ...this.wanted.filter((n) => this.visible.has(n)),
      ...this.wanted.filter((n) => !this.visible.has(n)),
    ];
    for (const n of order) {
      const block = this.blocks.get(n);
      if (block && block.status !== 'empty' && block.status !== 'stale')
        continue;
      if (this.inFlight >= Math.max(1, o.maxConcurrent)) break;
      if (o.cursor && (this.inFlight > 0 || (n > 0 && !this.cursors.has(n))))
        continue;
      this.load(n);
    }
  }

  private load(n: number): void {
    const o = this.options();
    const size = this.size;
    const start = n * size;
    const end =
      this.total === null ? start + size : Math.min(this.total, start + size);
    const block = this.blocks.get(n) ?? {
      status: 'empty' as const,
      items: [],
      lastAccessed: 0,
      attempts: 0,
    };
    const keep = block.status === 'stale';
    block.status = keep ? 'stale' : 'loading';
    block.abort = new AbortController();
    this.blocks.set(n, block);
    this.inFlight++;
    this.peak = Math.max(this.peak, this.inFlight);
    this.requests++;
    const { signal } = block.abort;
    this.emit('requeststart', { start, end });
    void Promise.resolve()
      .then(() =>
        o.fetchRange({ start, end, signal, cursor: this.cursors.get(n) }),
      )
      .then((response) => {
        this.inFlight--;
        if (signal.aborted) return;
        const items = Array.isArray(response) ? response : response.items;
        if (!Array.isArray(response)) {
          if (typeof response.total === 'number') this.total = response.total;
          if (response.cursor !== undefined)
            this.cursors.set(n + 1, response.cursor);
        }
        if (items.length < end - start) {
          if (this.total === null || items.length === 0)
            this.total = start + items.length;
          else
            this.emit('warning', {
              code: 'short-block',
              message: `block ${n} returned ${items.length} of ${end - start} rows`,
            });
        }
        block.items = items;
        this.done = true;
        block.status = 'loaded';
        block.attempts = 0;
        block.lastAccessed = ++this.tick;
        this.emit('requestend', { start, end });
        this.evict();
        this.changed();
        this.pump();
      })
      .catch((error: unknown) => {
        this.inFlight--;
        if (signal.aborted) return;
        block.status = 'error';
        block.attempts++;
        this.emit('rangefailed', {
          start,
          end,
          error,
          attempt: block.attempts,
        });
        if (block.attempts <= o.retryAttempts) {
          const delay = Math.min(
            o.retryMax,
            o.retryBase * 2 ** (block.attempts - 1) +
              Math.random() * o.retryBase * 0.25,
          );
          block.timer = setTimeout(() => this.load(n), delay);
        }
        this.changed();
        this.pump();
      });
    this.changed();
  }

  /** Aborts one request; its rows are discarded even if they arrive. */
  cancel(n: number, reason: 'scroll' | 'reset' | 'manual' | 'unmount'): void {
    const block = this.blocks.get(n);
    if (!block?.abort || block.abort.signal.aborted) return;
    block.abort.abort();
    clearTimeout(block.timer);
    if (block.status === 'loading') block.status = 'empty';
    this.inFlight = Math.max(0, this.inFlight - 1);
    this.emit('requestcancelled', {
      start: n * this.size,
      end: (n + 1) * this.size,
      reason,
    });
    this.changed();
  }

  cancelAll(reason: 'reset' | 'manual' | 'unmount' = 'manual'): void {
    clearTimeout(this.timer);
    for (const [n, b] of this.blocks)
      if (b.status === 'loading' || b.timer) this.cancel(n, reason);
  }

  private evict(): void {
    const o = this.options();
    if (o.maxCachedBlocks <= 0) return;
    for (;;) {
      const loaded = [...this.blocks].filter(
        ([n, b]) => b.items.length && !this.visible.has(n),
      );
      if (loaded.length <= o.maxCachedBlocks) return;
      const pick = loaded.reduce((best, now) =>
        o.policy === 'lru'
          ? now[1].lastAccessed < best[1].lastAccessed
            ? now
            : best
          : Math.abs(now[0] - this.centre) > Math.abs(best[0] - this.centre)
            ? now
            : best,
      );
      this.blocks.delete(pick[0]);
      this.emit('blockevicted', { block: pick[0] });
    }
  }

  /** Marks blocks stale; their rows stay until fresh ones arrive. */
  invalidate(blocks: number[]): void {
    const size = this.size;
    for (const n of blocks) {
      const b = this.blocks.get(n);
      if (b?.items.length) b.status = 'stale';
    }
    this.emit('cacheinvalidated', {
      ranges: blocks.map((n) => [n * size, (n + 1) * size]),
    });
    this.changed();
    this.pump();
  }

  /** Marks every block stale and reloads the ones in view. */
  refresh(): void {
    this.invalidate([...this.blocks.keys()]);
  }

  /** Forgets everything and cancels what is in flight. */
  purge(reason: 'reset' | 'manual' = 'reset'): void {
    this.cancelAll(reason);
    const size = this.size;
    this.emit('cacheinvalidated', {
      ranges: [...this.blocks.keys()].map((n) => [n * size, (n + 1) * size]),
    });
    this.blocks.clear();
    this.cursors.clear();
    this.total = null;
    this.done = false;
    this.inFlight = 0;
    this.changed();
  }

  /** Requests every block that is in the error state again. */
  retryFailed(): void {
    for (const [n, b] of this.blocks)
      if (b.status === 'error') {
        b.attempts = 0;
        b.status = 'empty';
        this.wanted.push(n);
        this.visible.add(n);
      }
    this.pump();
  }

  /** Continues after a pause; only blocks that are missing are requested. */
  resume(): void {
    this.pump();
  }

  /** Each block with its status and when it was last used. */
  getCacheState(): {
    block: number;
    start: number;
    end: number;
    status: WarVirtualScrollerBlockStatus;
    lastAccessed: number;
  }[] {
    const size = this.size;
    return [...this.blocks]
      .sort((a, b) => a[0] - b[0])
      .map(([n, b]) => ({
        block: n,
        start: n * size,
        end: (n + 1) * size,
        status: b.status,
        lastAccessed: b.lastAccessed,
      }));
  }

  statusOf(index: number): WarVirtualScrollerBlockStatus {
    return this.blocks.get(Math.floor(index / this.size))?.status ?? 'empty';
  }
}
