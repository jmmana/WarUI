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

  private table(): Float64Array {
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
    return this.table()[this.count] ?? 0;
  }

  offset(index: number): number {
    return this.table()[Math.max(0, Math.min(this.count, index))] ?? 0;
  }

  /** The first item whose end is after the position. */
  private find(position: number): number {
    const table = this.table();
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
      this.find(Math.max(0, scroll - this.overscan)),
      this.count - 1,
    );
    const end = Math.min(
      this.count,
      this.find(scroll + viewport + this.overscan) + 1,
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
export function virtualScrollerAxis(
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
export function virtualScrollerTarget(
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
export function virtualScrollerMountLimit(
  viewport: number,
  size: number,
  overscan: number,
): number {
  return Math.ceil(viewport / size) + 2 * overscan + 1;
}

/** A waterfall layout: every item goes to the shortest lane. */
export class VirtualScrollerMasonryAxis implements VirtualScrollerAxis {
  private readonly heights: Float64Array;
  private tops = new Float64Array(0);
  private lanes = new Int32Array(0);
  private bottoms: number[] = [];
  private laneItems: number[][] = [];
  private dirty = 0;

  constructor(
    private readonly count: number,
    private readonly estimate: number,
    readonly laneCount: number,
    private readonly gap: number,
  ) {
    this.heights = new Float64Array(count).fill(Math.max(1, estimate - gap));
    this.tops = new Float64Array(count);
    this.lanes = new Int32Array(count);
  }

  /** Lays out items from the first dirty index; earlier items never move. */
  private layout(): void {
    if (this.dirty >= this.count && this.bottoms.length) return;
    if (this.dirty === 0 || !this.bottoms.length) {
      this.bottoms = new Array<number>(this.laneCount).fill(0);
      this.laneItems = Array.from({ length: this.laneCount }, () => []);
      this.dirty = 0;
    } else {
      this.bottoms = new Array<number>(this.laneCount).fill(0);
      this.laneItems = Array.from({ length: this.laneCount }, () => []);
      for (let i = 0; i < this.dirty; i++) this.place(i);
    }
    for (let i = this.dirty; i < this.count; i++) this.place(i);
    this.dirty = this.count;
  }

  private place(i: number): void {
    let lane = 0;
    for (let l = 1; l < this.laneCount; l++)
      if ((this.bottoms[l] ?? 0) < (this.bottoms[lane] ?? 0)) lane = l;
    this.lanes[i] = lane;
    this.tops[i] = this.bottoms[lane] ?? 0;
    this.bottoms[lane] =
      (this.bottoms[lane] ?? 0) + (this.heights[i] ?? 0) + this.gap;
    this.laneItems[lane]?.push(i);
  }

  get totalSize(): number {
    this.layout();
    return Math.max(0, ...this.bottoms);
  }

  offset(index: number): number {
    this.layout();
    return index >= this.count ? this.totalSize : (this.tops[index] ?? 0);
  }

  sizeAt(index: number): number {
    return (this.heights[index] ?? 0) + this.gap;
  }

  lane(index: number): number {
    this.layout();
    return this.lanes[index] ?? 0;
  }

  visibleRange(scroll: number, viewport: number) {
    this.layout();
    let start = this.count;
    let end = 0;
    for (const items of this.laneItems) {
      let low = 0;
      let high = items.length;
      while (low < high) {
        const mid = (low + high) >> 1;
        const i = items[mid] as number;
        if ((this.tops[i] ?? 0) + (this.heights[i] ?? 0) + this.gap <= scroll)
          low = mid + 1;
        else high = mid;
      }
      for (let k = low; k < items.length; k++) {
        const i = items[k] as number;
        if ((this.tops[i] ?? 0) >= scroll + viewport) break;
        start = Math.min(start, i);
        end = Math.max(end, i + 1);
      }
    }
    return { visible: end ? { start, end } : { start: 0, end: 0 } };
  }

  measure(index: number, size: number): number {
    const height = Math.max(1, size - this.gap);
    if (this.heights[index] !== height) {
      this.heights[index] = height;
      this.dirty = Math.min(this.dirty, index);
    }
    return 0;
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

/** The number of columns for a width, from a minimum item width. */
export function virtualScrollerColumns(
  width: number,
  gap: number,
  minItemWidth: number,
): number {
  return Math.max(1, Math.floor((width + gap) / (minItemWidth + gap)));
}

/** The columns of the largest breakpoint that is at most the width. */
export function virtualScrollerBreakpoint(
  width: number,
  breakpoints: Record<number, number>,
  fallback: number,
): number {
  let best = -1;
  for (const key of Object.keys(breakpoints).map(Number))
    if (key <= width && key > best) best = key;
  return best < 0 ? fallback : (breakpoints[best] ?? fallback);
}

/** Several items per row: the position cache works on rows. */
export class VirtualScrollerFlowAxis implements VirtualScrollerAxis {
  private readonly rowMax = new Map<number, number>();

  constructor(
    private readonly inner: VirtualScrollerAxis,
    private readonly count: number,
    readonly laneCount: number,
    private readonly rowEstimate: number,
  ) {}

  get totalSize(): number {
    return this.inner.totalSize;
  }

  private row(index: number): number {
    return Math.floor(index / this.laneCount);
  }

  offset(index: number): number {
    return this.inner.offset(this.row(Math.min(index, this.count)));
  }

  sizeAt(index: number): number {
    const row = this.row(index);
    return this.inner.offset(row + 1) - this.inner.offset(row);
  }

  lane(index: number): number {
    return index % this.laneCount;
  }

  visibleRange(scroll: number, viewport: number) {
    const { visible } = this.inner.visibleRange(scroll, viewport);
    return {
      visible: {
        start: visible.start * this.laneCount,
        end: Math.min(this.count, visible.end * this.laneCount),
      },
    };
  }

  measure(
    index: number,
    size: number,
    scroll: number,
    viewport: number,
  ): number {
    const row = this.row(index);
    const best = Math.max(size, this.rowMax.get(row) ?? 0);
    this.rowMax.set(row, best);
    if (best === this.rowEstimate) return 0;
    return this.inner.measure(row, best, scroll, viewport);
  }

  scrollSize(viewport: number): number {
    return this.inner.scrollSize(viewport);
  }

  toLogical(scroll: number, viewport: number): number {
    return this.inner.toLogical(scroll, viewport);
  }

  toPhysical(scroll: number, viewport: number): number {
    return this.inner.toPhysical(scroll, viewport);
  }
}

/** One packed row of a wrapped layout. */
export interface VirtualScrollerPackedRow {
  start: number;
  end: number;
}

/** Packs items of different widths into rows no wider than the container. */
export function virtualScrollerPackRows(
  count: number,
  width: (index: number) => number,
  container: number,
  gap: number,
  stretch: boolean,
): {
  rows: VirtualScrollerPackedRow[];
  cross: { start: number; size: number }[];
} {
  const rows: VirtualScrollerPackedRow[] = [];
  const cross: { start: number; size: number }[] = [];
  let start = 0;
  let used = 0;
  const flush = (end: number, last: boolean) => {
    const filled = used - (end - start > 0 ? gap : 0);
    const factor = stretch && !last && filled > 0 ? container / filled : 1;
    let x = 0;
    for (let i = start; i < end; i++) {
      const size = Math.min(width(i), container) * factor;
      cross[i] = { start: x, size };
      x += size + gap * factor;
    }
    rows.push({ start, end });
  };
  for (let i = 0; i < count; i++) {
    const w = Math.min(width(i), container);
    if (i > start && used + w > container) {
      flush(i, false);
      start = i;
      used = 0;
    }
    used += w + gap;
  }
  if (count) flush(count, true);
  return { rows, cross };
}

/** A packed, wrapped layout: the position cache works on rows. */
export class VirtualScrollerWrapAxis implements VirtualScrollerAxis {
  private readonly rowOf: Int32Array;
  readonly rows: VirtualScrollerPackedRow[];

  constructor(
    private readonly inner: VirtualScrollerAxis,
    rows: VirtualScrollerPackedRow[],
    private readonly crossBoxes: { start: number; size: number }[],
    private readonly count: number,
  ) {
    this.rows = rows;
    this.rowOf = new Int32Array(count);
    rows.forEach((row, r) => {
      for (let i = row.start; i < row.end; i++) this.rowOf[i] = r;
    });
  }

  get totalSize(): number {
    return this.inner.totalSize;
  }

  offset(index: number): number {
    return index >= this.count
      ? this.inner.totalSize
      : this.inner.offset(this.rowOf[index] ?? 0);
  }

  sizeAt(index: number): number {
    const row = this.rowOf[index] ?? 0;
    return this.inner.offset(row + 1) - this.inner.offset(row);
  }

  crossOf(index: number): { start: number; size: number } {
    return this.crossBoxes[index] ?? { start: 0, size: 0 };
  }

  visibleRange(scroll: number, viewport: number) {
    if (!this.rows.length) return { visible: { start: 0, end: 0 } };
    const { visible } = this.inner.visibleRange(scroll, viewport);
    return {
      visible: {
        start: this.rows[visible.start]?.start ?? 0,
        end: this.rows[Math.max(visible.start, visible.end - 1)]?.end ?? 0,
      },
    };
  }

  measure(
    index: number,
    size: number,
    scroll: number,
    viewport: number,
  ): number {
    return this.inner.measure(this.rowOf[index] ?? 0, size, scroll, viewport);
  }

  scrollSize(viewport: number): number {
    return this.inner.scrollSize(viewport);
  }

  toLogical(scroll: number, viewport: number): number {
    return this.inner.toLogical(scroll, viewport);
  }

  toPhysical(scroll: number, viewport: number): number {
    return this.inner.toPhysical(scroll, viewport);
  }
}
