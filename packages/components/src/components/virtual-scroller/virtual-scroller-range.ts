import { VirtualScrollerAxisBuild } from './virtual-scroller-axis.js';
import type { WarVirtualScrollerRange } from './virtual-scroller-api-types.js';

/** The mounted range and size queries. */
export abstract class VirtualScrollerRange extends VirtualScrollerAxisBuild {
  /** The mounted range and the visible range of the current scroll position. */
  protected rangeOf(): WarVirtualScrollerRange {
    const axis = this.axis;
    if (!axis || !this.totalItems)
      return { start: 0, end: 0, visibleStart: 0, visibleEnd: 0 };
    if (!this.hydrated && this.initialRange) {
      const [a, b] = this.initialRange;
      const end = Math.min(this.totalItems, b);
      return { start: a, end, visibleStart: a, visibleEnd: end };
    }
    let viewport = this.viewportSize;
    if (this.targetKind !== 'element') {
      if (
        this.scrollOffset + viewport <= 0 ||
        this.scrollOffset >= axis.totalSize + this.padStart + this.padEnd
      )
        return { start: 0, end: 0, visibleStart: 0, visibleEnd: 0 };
      if (this.scrollOffset < 0) viewport += this.scrollOffset;
    }
    const count = this.totalItems;
    const pinS =
      this.pinStart > 0 ? axis.offset(Math.min(this.pinStart, count)) : 0;
    const pinE =
      this.pinEnd > 0
        ? axis.totalSize - axis.offset(Math.max(0, count - this.pinEnd))
        : 0;
    const scroll = Math.max(0, this.scrollOffset - this.padStart) + pinS;
    const { visible } = axis.visibleRange(
      scroll,
      Math.max(1, viewport - pinS - pinE),
    );
    const [ahead, behind] = this.getOverscanSides();
    const clampEnd = this.devUnbounded ? this.devSafetyCap : Infinity;
    return {
      start: Math.max(0, visible.start - (this.scrollDir > 0 ? behind : ahead)),
      end: Math.min(
        this.totalItems,
        visible.end + (this.scrollDir > 0 ? ahead : behind),
        Math.max(visible.start, 0) + clampEnd,
      ),
      visibleStart: visible.start,
      visibleEnd: visible.end,
    };
  }

  /** The items to mount ahead of and behind the visible ones. */
  protected getOverscanSides(): [number, number] {
    const inset = Math.ceil(
      (this.scrollPaddingStart + this.scrollPaddingEnd) / this.estimate(),
    );
    const extra =
      Math.ceil(Math.max(0, this.overscan) * this.boost) + Math.max(0, inset);
    const lean =
      this.overscanDirectionBias && this.flagScrolling && this.scrollDir !== 0;
    const adapt =
      this.adaptiveOverscan > 0 && this.flagScrolling && this.scrollDir !== 0
        ? Math.min(
            this.adaptiveOverscan,
            Math.ceil((this.lastSpeed * 16) / this.estimate()),
          )
        : 0;
    const ahead = (lean ? Math.round(extra * 1.5) : extra) + adapt;
    const behind = lean ? extra * 2 - ahead + adapt : extra;
    return [ahead, behind];
  }

  /** The mounted and visible ranges. */
  getVisibleRange(): WarVirtualScrollerRange {
    this.rebuild();
    return this.rangeOf();
  }

  /** The full scrollable size of the list, in pixels. */
  getTotalSize(): number {
    this.rebuild();
    const axis = this.axis;
    if (!axis) return 0;
    const gaps = this.totalItems ? this.gap : 0;
    return (
      axis.scrollSize(this.viewportSize) - gaps + this.padStart + this.padEnd
    );
  }

  /** The start of an item along the scroll axis. */
  offsetOf(index: number): number {
    this.rebuild();
    return this.padStart + (this.axis?.offset(index) ?? 0);
  }

  /** The size of an item along the scroll axis, without the gap. */
  sizeOf(index: number): number {
    this.rebuild();
    const axis = this.axis;
    if (!axis) return 0;
    if (axis.sizeAt) return axis.sizeAt(index) - this.gap;
    return axis.offset(index + 1) - axis.offset(index) - this.gap;
  }

  /** Offsets of the items from `from` up to `to`, from the position cache. */
  getPrefixSums(from = 0, to = this.totalItems): number[] {
    this.rebuild();
    const result: number[] = [];
    for (let i = Math.max(0, from); i <= Math.min(this.totalItems, to); i++)
      result.push(this.axis?.offset(i) ?? 0);
    return result;
  }

  /** Counts that show how much work the scroller has done. */
  getStats(): {
    mounted: number;
    total: number;
    created: number;
    recycled: number;
    measured: number;
  } {
    const range = this.getVisibleRange();
    return {
      mounted: range.end - range.start,
      total: this.getTotalSize(),
      created: this.created,
      recycled: this.recycled,
      measured: this.measured.size,
    };
  }
}
