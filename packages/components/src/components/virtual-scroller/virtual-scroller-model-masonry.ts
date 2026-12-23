import type { VirtualScrollerAxis } from './virtual-scroller-model-axis.js';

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
  private updateLayout(): void {
    if (this.dirty >= this.count && this.bottoms.length) return;
    if (this.dirty === 0 || !this.bottoms.length) {
      this.bottoms = new Array<number>(this.laneCount).fill(0);
      this.laneItems = Array.from({ length: this.laneCount }, () => []);
      this.dirty = 0;
    } else {
      this.bottoms = new Array<number>(this.laneCount).fill(0);
      this.laneItems = Array.from({ length: this.laneCount }, () => []);
      for (let i = 0; i < this.dirty; i++) this.setPlace(i);
    }
    for (let i = this.dirty; i < this.count; i++) this.setPlace(i);
    this.dirty = this.count;
  }

  private setPlace(i: number): void {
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
    this.updateLayout();
    return Math.max(0, ...this.bottoms);
  }

  offset(index: number): number {
    this.updateLayout();
    return index >= this.count ? this.totalSize : (this.tops[index] ?? 0);
  }

  sizeAt(index: number): number {
    return (this.heights[index] ?? 0) + this.gap;
  }

  lane(index: number): number {
    this.updateLayout();
    return this.lanes[index] ?? 0;
  }

  visibleRange(scroll: number, viewport: number) {
    this.updateLayout();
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
export function computeVirtualScrollerColumns(
  width: number,
  gap: number,
  minItemWidth: number,
): number {
  return Math.max(1, Math.floor((width + gap) / (minItemWidth + gap)));
}

/** The columns of the largest breakpoint that is at most the width. */
export function resolveVirtualScrollerBreakpoint(
  width: number,
  breakpoints: Record<number, number>,
  fallback: number,
): number {
  let best = -1;
  for (const key of Object.keys(breakpoints).map(Number))
    if (key <= width && key > best) best = key;
  return best < 0 ? fallback : (breakpoints[best] ?? fallback);
}

export { computeVirtualScrollerColumns as virtualScrollerColumns };
export { resolveVirtualScrollerBreakpoint as virtualScrollerBreakpoint };
