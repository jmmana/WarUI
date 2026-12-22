import type { VirtualScrollerAxis } from './virtual-scroller-model-axis.js';

/** One packed row of a wrapped layout. */
export interface VirtualScrollerPackedRow {
  start: number;
  end: number;
}

/** Packs items of different widths into rows no wider than the container. */
export function computeVirtualScrollerPackRows(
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

export { computeVirtualScrollerPackRows as virtualScrollerPackRows };
