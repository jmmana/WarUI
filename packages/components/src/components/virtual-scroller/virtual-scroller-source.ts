import {
  computeLoadedExtent,
  createEmptyBlock,
  computeRetryDelay,
  computeWantedBlocks,
  getBlockRanges,
  getCacheState,
  getWantedBlockOrder,
  getEvictedBlock,
  type VirtualScrollerCacheEntry,
} from './virtual-scroller-source-blocks.js';
import type {
  VirtualScrollerBlock,
  VirtualScrollerSourceOptions,
  WarVirtualScrollerBlockStatus,
  WarVirtualScrollerRangeResponse,
} from './virtual-scroller-source-types.js';
export type {
  VirtualScrollerSourceOptions,
  WarVirtualScrollerBlockStatus,
  WarVirtualScrollerFetchRange,
  WarVirtualScrollerRangeRequest,
  WarVirtualScrollerRangeResponse,
} from './virtual-scroller-source-types.js';
/** Loads a list in blocks: cache, concurrency, cancellation, retry and eviction. */
export class VirtualScrollerSource {
  total: number | null = null;
  private blocks = new Map<number, VirtualScrollerBlock>();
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
    return computeLoadedExtent(this.blocks, this.size);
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
    const wanted = computeWantedBlocks(this.visible, o.prefetch, a, b, last);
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
      this.timer = setTimeout(
        () => this.loadQueuedBlocks(),
        Math.max(50, wait),
      );
      return;
    }
    if (wait > 0 && o.debounceMode === 'time')
      this.timer = setTimeout(() => this.loadQueuedBlocks(), wait);
    else this.loadQueuedBlocks();
  }

  private loadQueuedBlocks(): void {
    const o = this.options();
    if (o.paused) return;
    for (const n of getWantedBlockOrder(this.wanted, this.visible)) {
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
    const block = this.blocks.get(n) ?? createEmptyBlock();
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
        if (!signal.aborted)
          this.handleBlockLoaded(n, block, response, start, end);
      })
      .catch((error: unknown) => {
        this.inFlight--;
        if (!signal.aborted) this.handleBlockFailed(n, block, error);
      });
    this.changed();
  }

  /** Stores the rows of a block that answered, then evicts and pumps. */
  private handleBlockLoaded(
    n: number,
    block: VirtualScrollerBlock,
    response: WarVirtualScrollerRangeResponse,
    start: number,
    end: number,
  ): void {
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
    this.applyEviction();
    this.changed();
    this.loadQueuedBlocks();
  }

  /** Marks a block failed and schedules a retry while attempts remain. */
  private handleBlockFailed(
    n: number,
    block: VirtualScrollerBlock,
    error: unknown,
  ): void {
    const o = this.options();
    const start = n * this.size;
    const end = start + this.size;
    block.status = 'error';
    block.attempts++;
    this.emit('rangefailed', { start, end, error, attempt: block.attempts });
    if (block.attempts <= o.retryAttempts) {
      const delay = computeRetryDelay(o, block.attempts);
      block.timer = setTimeout(() => this.load(n), delay);
    }
    this.changed();
    this.loadQueuedBlocks();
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

  private applyEviction(): void {
    const o = this.options();
    if (o.maxCachedBlocks <= 0) return;
    for (;;) {
      const loaded = [...this.blocks].filter(
        ([n, b]) => b.items.length && !this.visible.has(n),
      );
      if (loaded.length <= o.maxCachedBlocks) return;
      const pick = getEvictedBlock(loaded, o.policy, this.centre);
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
    this.emit('cacheinvalidated', { ranges: getBlockRanges(blocks, size) });
    this.changed();
    this.loadQueuedBlocks();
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
      ranges: getBlockRanges([...this.blocks.keys()], size),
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
    this.loadQueuedBlocks();
  }

  /** Continues after a pause; only blocks that are missing are requested. */
  resume(): void {
    this.loadQueuedBlocks();
  }

  /** Each block with its status and when it was last used. */
  getCacheState(): VirtualScrollerCacheEntry[] {
    return getCacheState(this.blocks, this.size);
  }

  statusOf(index: number): WarVirtualScrollerBlockStatus {
    return this.blocks.get(Math.floor(index / this.size))?.status ?? 'empty';
  }
}
