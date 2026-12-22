import { getBlockRanges } from './virtual-scroller-source-blocks.js';
import type { VirtualScrollerSource } from './virtual-scroller-source.js';
import type { VirtualScrollerCacheEntry } from './virtual-scroller-source-blocks.js';
import type { WarVirtualScrollerBlockStatus } from './virtual-scroller-source-types.js';

/** What the list reads and calls on its block loader. */
export type VirtualScrollerEngine = Pick<
  VirtualScrollerSource,
  keyof VirtualScrollerSource
> & {
  /** Set only on the stand-in used before `features/source` has loaded. */
  readonly isIdle?: boolean;
};

/**
 * The stand-in for a loader that has not fetched yet: it answers as a new one
 * does, so lists without `fetchRange` never download the loader.
 */
export class VirtualScrollerIdleSource implements VirtualScrollerEngine {
  readonly isIdle = true;
  readonly ready = false;
  readonly extent = 0;
  total: number | null = null;
  done = false;
  inFlight = 0;
  peak = 0;
  requests = 0;

  constructor(
    private readonly options: ConstructorParameters<
      typeof VirtualScrollerSource
    >[0],
    private readonly emit: ConstructorParameters<
      typeof VirtualScrollerSource
    >[1],
    private readonly changed: ConstructorParameters<
      typeof VirtualScrollerSource
    >[2],
  ) {}

  row(): unknown {
    return undefined;
  }

  hasRow(): boolean {
    return false;
  }

  statusOf(): WarVirtualScrollerBlockStatus {
    return 'empty';
  }

  getCacheState(): VirtualScrollerCacheEntry[] {
    return [];
  }

  need(): void {}

  cancel(): void {}

  cancelAll(): void {}

  retryFailed(): void {}

  resume(): void {}

  invalidate(blocks: number[]): void {
    const size = Math.max(1, Math.floor(this.options().blockSize));
    this.emit('cacheinvalidated', { ranges: getBlockRanges(blocks, size) });
    this.changed();
  }

  refresh(): void {
    this.invalidate([]);
  }

  purge(): void {
    this.emit('cacheinvalidated', { ranges: [] });
    this.total = null;
    this.done = false;
    this.changed();
  }
}
