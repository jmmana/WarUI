import type { VirtualScrollerAxis } from './virtual-scroller-axis-types.js';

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
