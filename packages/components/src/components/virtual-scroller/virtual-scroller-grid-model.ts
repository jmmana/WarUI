import { VirtualAxis } from '@warlockcode/warui-core/virtualizer/axis';
import { VirtualScrollerItemPlace } from './virtual-scroller-item-place.js';
import type { WarVirtualScrollerRange } from './virtual-scroller-api-types.js';

/** Pinned items and grid cells. */
export abstract class VirtualScrollerGridModel extends VirtualScrollerItemPlace {
  protected pinned(range: WarVirtualScrollerRange): number[] {
    const result: number[] = [];
    const outside = (i: number) =>
      i >= 0 && i < this.totalItems && (i < range.start || i >= range.end);
    if (
      this.pinFocusedItem !== false &&
      (this.focusModel === 'pinned' ||
        (this.focusModel === 'roving' && this.pinFocusedItem === true)) &&
      outside(this.focusIndex)
    )
      result.push(this.focusIndex);
    if (
      this.focusModel === 'activedescendant' &&
      this.keepActiveMounted &&
      outside(this.activeIndex)
    )
      result.push(this.activeIndex);
    for (let i = 0; i < this.pinStart; i++) if (outside(i)) result.push(i);
    if (this.pinEnd)
      for (
        let i = Math.max(0, this.totalItems - this.pinEnd);
        i < this.totalItems;
        i++
      )
        if (outside(i)) result.push(i);
    if (this.keepMounted)
      for (let i = 0; i < this.totalItems && result.length < 50; i++)
        if (outside(i) && !result.includes(i) && this.keepMounted(i))
          result.push(i);
    return result;
  }

  protected columnSize(column: number): number {
    const w = this.columnWidth;
    return Math.max(1, typeof w === 'function' ? w(column) : w);
  }

  protected grid(): { rows: VirtualAxis; cols: VirtualAxis } {
    const rowCount = this.totalItems;
    const key = [
      rowCount,
      this.columnCount,
      this.itemSize,
      this.headerRows,
      this.footerRows,
      this.pinnedStartColumns,
      this.pinnedEndColumns,
      typeof this.columnWidth === 'function' ? 'fn' : this.columnWidth,
      this.itemSizes ? 'sizes' : '',
    ].join('|');
    if (key !== this.gridKey || !this.gridRows || !this.gridCols) {
      this.gridKey = key;
      const head = Math.min(this.headerRows, rowCount);
      const foot = Math.min(this.footerRows, rowCount - head);
      const rows = new VirtualAxis({
        count: rowCount,
        estimate: this.itemSize,
        pinnedStart: head,
        pinnedEnd: foot,
      });
      const base =
        typeof this.columnWidth === 'function' ? 120 : this.columnWidth;
      const cols = new VirtualAxis({
        count: this.columnCount,
        estimate: Math.max(1, base),
        pinnedStart: Math.min(this.pinnedStartColumns, this.columnCount),
        pinnedEnd: Math.min(this.pinnedEndColumns, this.columnCount),
      });
      for (let c = 0; c < this.columnCount; c++)
        if (this.columnSize(c) !== Math.max(1, base))
          cols.measure(c, this.columnSize(c), 0, 1);
      if (this.itemSizes)
        for (let r = 0; r < rowCount; r++) {
          const size = this.slotOf(r) - this.gap;
          if (size !== this.itemSize) rows.measure(r, size, 0, 1);
        }
      this.gridRows = rows;
      this.gridCols = cols;
    }
    return { rows: this.gridRows, cols: this.gridCols };
  }

  /** The rows and columns that are mounted, and the pinned ones. */
  getVisibleCells(): {
    rowStart: number;
    rowEnd: number;
    colStart: number;
    colEnd: number;
    pinnedRows: number[];
    pinnedColumns: number[];
  } {
    const { rows, cols } = this.grid();
    const r = rows.visibleRange(this.scrollOffset, this.height);
    const c = cols.visibleRange(this.scrollCross, this.width || 400);
    const extra = Math.max(0, this.overscan);
    const list = (
      a: { start: number; end: number },
      b: { start: number; end: number },
    ) => [
      ...Array.from({ length: a.end - a.start }, (_, i) => a.start + i),
      ...Array.from({ length: b.end - b.start }, (_, i) => b.start + i),
    ];
    return {
      rowStart: Math.max(r.pinnedStart.end, r.visible.start - extra),
      rowEnd: Math.min(r.pinnedEnd.start, r.visible.end + extra),
      colStart: Math.max(c.pinnedStart.end, c.visible.start - extra),
      colEnd: Math.min(c.pinnedEnd.start, c.visible.end + extra),
      pinnedRows: list(r.pinnedStart, r.pinnedEnd),
      pinnedColumns: list(c.pinnedStart, c.pinnedEnd),
    };
  }

  /** The size of the grid in pixels. */
  getGridSize(): { width: number; height: number } {
    const { rows, cols } = this.grid();
    return { width: cols.totalSize, height: rows.totalSize };
  }
}
