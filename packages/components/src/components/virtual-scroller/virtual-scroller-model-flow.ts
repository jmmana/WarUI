import type { VirtualScrollerAxis } from './virtual-scroller-model-axis.js';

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

  private getRow(index: number): number {
    return Math.floor(index / this.laneCount);
  }

  offset(index: number): number {
    return this.inner.offset(this.getRow(Math.min(index, this.count)));
  }

  sizeAt(index: number): number {
    const row = this.getRow(index);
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
    const row = this.getRow(index);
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
