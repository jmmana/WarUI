import type { VirtualScrollerAxis } from './virtual-scroller-axis-types.js';
import type { VirtualScrollerPackedRow } from './virtual-scroller-axis-flow.js';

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
