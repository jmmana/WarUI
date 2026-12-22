import { VirtualAxis } from '@warlockcode/warui-core/virtualizer/axis';
/** The position cache used by a scroller. */
export type WarVirtualScrollerCache = 'fenwick' | 'prefix';

/** Where a requested item lands in the viewport. */
export type WarVirtualScrollerAlign = 'start' | 'center' | 'end' | 'auto';

/** The minimal axis contract the scroller needs. */
export interface VirtualScrollerAxis {
  readonly totalSize: number;
  offset(index: number): number;
  visibleRange(
    scroll: number,
    viewport: number,
  ): { visible: { start: number; end: number } };
  measure(
    index: number,
    size: number,
    scroll: number,
    viewport: number,
  ): number;
  scrollSize(viewport: number): number;
  toLogical(scroll: number, viewport: number): number;
  toPhysical(scroll: number, viewport: number): number;
  sizeAt?(index: number): number;
  lane?(index: number): number;
  crossOf?(index: number): { start: number; size: number };
}

/** A plain prefix-sum position cache, rebuilt lazily after size changes. */
export class VirtualScrollerPrefixAxis implements VirtualScrollerAxis {
  private readonly sizes: Float64Array;
  private prefix: Float64Array | null = null;
  recomputeCount = 0;
  lastInvalidateIndex = -1;

  constructor(
    private readonly count: number,
    private readonly estimate: number,
    private readonly overscan: number,
  ) {
    this.sizes = new Float64Array(count).fill(estimate);
  }

  private getTable(): Float64Array {
    if (!this.prefix) {
      const table = new Float64Array(this.count + 1);
      for (let i = 0; i < this.count; i++)
        table[i + 1] = (table[i] ?? 0) + (this.sizes[i] ?? 0);
      this.prefix = table;
      this.recomputeCount++;
    }
    return this.prefix;
  }

  get totalSize(): number {
    return this.getTable()[this.count] ?? 0;
  }

  offset(index: number): number {
    return this.getTable()[Math.max(0, Math.min(this.count, index))] ?? 0;
  }

  /** The first item whose end is after the position. */
  private getFind(position: number): number {
    const table = this.getTable();
    let low = 0;
    let high = this.count;
    while (low < high) {
      const mid = (low + high) >> 1;
      if ((table[mid + 1] ?? 0) <= position) low = mid + 1;
      else high = mid;
    }
    return low;
  }

  visibleRange(scroll: number, viewport: number) {
    if (!this.count) return { visible: { start: 0, end: 0 } };
    const start = Math.min(
      this.getFind(Math.max(0, scroll - this.overscan)),
      this.count - 1,
    );
    const end = Math.min(
      this.count,
      this.getFind(scroll + viewport + this.overscan) + 1,
    );
    return { visible: { start, end: Math.max(start, end) } };
  }

  measure(index: number, size: number): number {
    if (this.sizes[index] !== size) {
      this.sizes[index] = size;
      this.prefix = null;
      this.lastInvalidateIndex = index;
    }
    return 0;
  }

  get validUpTo(): number {
    return this.prefix ? this.count : Math.max(0, this.lastInvalidateIndex);
  }

  scrollSize(): number {
    return this.totalSize;
  }

  toLogical(scroll: number): number {
    return scroll;
  }

  toPhysical(scroll: number): number {
    return scroll;
  }
}

/** Builds the position cache for a list. */
export function createVirtualScrollerAxis(
  cache: WarVirtualScrollerCache,
  count: number,
  estimate: number,
  overscan: number,
  maxScrollSize = 16_000_000,
): VirtualScrollerAxis {
  return cache === 'prefix'
    ? new VirtualScrollerPrefixAxis(count, estimate, overscan)
    : new VirtualAxis({ count, estimate, overscan, maxScrollSize });
}

/** Where to scroll so that an item lands at the alignment. */
export function getVirtualScrollerTarget(
  start: number,
  size: number,
  viewport: number,
  current: number,
  align: WarVirtualScrollerAlign,
): number {
  const end = start + size;
  switch (align) {
    case 'start':
      return start;
    case 'center':
      return start - (viewport - size) / 2;
    case 'end':
      return end - viewport;
    default:
      if (start < current) return start;
      if (end > current + viewport) return end - viewport;
      return current;
  }
}

/** The number of items that can be mounted at most. */
export function getVirtualScrollerMountLimit(
  viewport: number,
  size: number,
  overscan: number,
): number {
  return Math.ceil(viewport / size) + 2 * overscan + 1;
}

export { createVirtualScrollerAxis as virtualScrollerAxis };
export { getVirtualScrollerTarget as virtualScrollerTarget };
export { getVirtualScrollerMountLimit as virtualScrollerMountLimit };
