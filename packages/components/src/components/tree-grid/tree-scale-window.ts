import type { TreeScrollToNodeOptions } from './tree-scale-types.js';
import type { TreeRow, TreeNode } from './tree-model.js';
import type { TreeRowHeights } from './tree-columns.js';
import { UNVIRTUALIZED_CAP } from './tree-scale-types.js';
import { devWarn } from '../../base/dev-warn.js';
import { TreeScaleBase } from './tree-scale-base.js';

/** Virtual row and column windows, sticky rows and scrolling. */
export abstract class TreeScaleWindow extends TreeScaleBase {
  abstract scrollToNode(
    id: string,
    options?: TreeScrollToNodeOptions,
  ): Promise<boolean>;
  /** The rows to draw for the current scroll offset. */
  window(
    rows: readonly TreeRow[],
    heights: TreeRowHeights,
    scroll: number,
  ): { first: number; last: number } {
    const g = this.g;
    if (g.rowVirtualization === false) {
      if (rows.length > UNVIRTUALIZED_CAP && !this.warnedCap) {
        this.warnedCap = true;
        devWarn(
          'war-tree-grid',
          `row virtualization is off: only the first ${UNVIRTUALIZED_CAP} rows are drawn.`,
          true,
        );
      }
      return {
        first: 0,
        last: Math.min(rows.length, UNVIRTUALIZED_CAP),
      };
    }
    const buffer = Math.max(0, g.rowBuffer ?? 5);
    const vh = this.viewportHeight();
    const top = heights.indexAt(scroll);
    if (!vh) {
      const first = Math.max(0, top - buffer);
      return {
        first,
        last: Math.min(rows.length, first + this.grid.viewportRows),
      };
    }
    const bottom = heights.indexAt(scroll + vh);
    return {
      first: Math.max(0, top - buffer),
      last: Math.min(rows.length, bottom + 1 + buffer),
    };
  }

  /** True while placeholders stand in for custom cell content. */
  get placeholders(): boolean {
    return (
      this.fast &&
      (!!this.g.suppressCellRenderDuringFastScroll ||
        !!this.g.cellRendererPlaceholder)
    );
  }


  // ------------------------------------------------------------ pagination

  get flatMode(): boolean {
    return !!this.g.pagination && this.g.paginationMode === 'flat';
  }

  pageCount(): number {
    const g = this.g;
    const size = g.pageSize ?? 25;
    const server = this.grid.server.totalPages();
    if (server !== undefined) return server;
    if (this.flatMode)
      return Math.max(1, Math.ceil(this.grid.getRows().length / size));
    return Math.max(1, Math.ceil(this.grid.model.roots.length / size));
  }

  /** The data rows of the current page, with ancestor context in flat mode. */
  pageRows(rows: TreeRow[]): TreeRow[] {
    if (!this.flatMode) return rows;
    const g = this.g;
    const size = g.pageSize ?? 25;
    const pages = Math.max(1, Math.ceil(rows.length / size));
    if (rows.length !== this.lastCount) {
      const keep = this.focusKey ?? this.pageFocusFrom;
      const at = keep ? rows.findIndex((r) => r.key === keep) : -1;
      if (this.lastCount !== -1 && at >= 0) g.page = Math.floor(at / size);
      this.lastCount = rows.length;
    }
    const page = Math.max(0, Math.min(pages - 1, g.page ?? 0));
    const slice = rows.slice(page * size, page * size + size);
    const first = slice[0];
    if (!first || !g.showAncestorContext || first.kind !== 'node') return slice;
    const chain: TreeNode[] = [];
    for (let n = first.node.parent; n; n = n.parent) chain.unshift(n);
    const ctx: TreeRow[] = chain.map((n, i) => ({
      kind: 'node',
      node: n,
      level: i + 1,
      posinset: 1,
      setsize: 1,
      key: `ctx:${n.id}`,
    }));
    return [...ctx, ...slice];
  }


  // ---------------------------------------------------------------- sticky

  stickyRows(
    rows: readonly TreeRow[],
    scroll: number,
    heights: TreeRowHeights,
  ): TreeRow[] {
    if (!this.g.stickyAncestors || !rows.length) return [];
    const top = rows[heights.indexAt(scroll)];
    if (!top || top.kind !== 'node') return [];
    const chain: TreeNode[] = [];
    for (let n = top.node.parent; n; n = n.parent) chain.unshift(n);
    const max = Math.max(1, this.g.maxStickyLevels ?? 3);
    return chain.slice(-max).map((n) => ({
      kind: 'node' as const,
      node: n,
      level: n.level + 1,
      posinset: 1,
      setsize: 1,
      key: n.id,
    }));
  }

  onStickyClick(id: string): void {
    this.fire('sticky-ancestor-clicked', { id });
    void this.scrollToNode(id, { align: 'start' });
  }

  getRenderedRowRange(): { first: number; last: number } {
    return { ...this.rendered };
  }

  get virtualScrollHeight(): number {
    return this.virtualHeight;
  }

  onScroll(scrollTop: number): void {
    const now = performance.now();
    const speed =
      Math.abs(scrollTop - this.lastTop) /
      Math.max(1, (now - this.lastT) / 16.7);
    this.lastTop = scrollTop;
    this.lastT = now;
    const threshold = this.g.fastScrollThreshold;
    if (threshold !== undefined && speed > threshold) {
      if (!this.fast) {
        this.fast = true;
        this.fire('fast-scroll-started', { speed });
        this.grid.requestUpdate();
      }
      clearTimeout(this.idleTimer);
      this.idleTimer = setTimeout(() => {
        this.fast = false;
        this.fire('scroll-idle', {});
        this.grid.requestUpdate();
      }, 100);
    }
    this.lastAnchor = this.anchorNow();
    const rows = this.grid.getRows();
    if (!rows.length) return;
    const h = this.grid.colsUi.heights(rows);
    const vh = this.viewportHeight() || this.grid.viewportRows * 32;
    const top = h.indexAt(scrollTop);
    const bottom = h.indexAt(scrollTop + vh);
    if (top < this.rendered.first || bottom >= this.rendered.last) {
      this.blankFrames++;
      this.fire('blank-area-detected', {
        first: top,
        last: bottom,
        rendered: this.getRenderedRowRange(),
        count: this.blankFrames,
      });
    }
  }

  async setRowHeight(height: number): Promise<void> {
    const rows = this.grid.getRows();
    const h = this.grid.colsUi.heights(rows);
    const anchor = rows[h.indexAt(this.grid.scrollTop)]?.key;
    this.grid.rowHeight = height;
    await this.grid.updateComplete;
    if (anchor) this.grid.scrollToKey(anchor);
  }


  // --------------------------------------------------------------- columns

  /** Which leaf indexes to draw; undefined draws all. */
  columnWindow(
    leaves: readonly { id: string }[],
    widths: Map<string, number>,
    scrollLeft: number,
  ): Set<number> | undefined {
    if (!this.g.columnVirtualization) return undefined;
    const sc = this.scroller();
    const vw = sc?.clientWidth || 800;
    const buffer = Math.max(0, this.g.columnBuffer ?? 2);
    const cols = this.grid.colsUi.cols;
    const edges: number[] = [];
    let x = 0;
    for (const l of leaves) {
      edges.push(x);
      x += widths.get(l.id) ?? 0;
    }
    const left = Math.abs(scrollLeft);
    let first = 0;
    let last = leaves.length - 1;
    for (let i = 0; i < leaves.length; i++) {
      const end = edges[i]! + (widths.get(leaves[i]!.id) ?? 0);
      if (end > left) {
        first = i;
        break;
      }
    }
    for (let i = first; i < leaves.length; i++)
      if (edges[i]! >= left + vw) {
        last = i - 1;
        break;
      }
    first = Math.max(0, first - buffer);
    last = Math.min(leaves.length - 1, last + buffer);
    this.columnRange = { first, last };
    const keep = new Set<number>();
    leaves.forEach((l, i) => {
      if (
        (i >= first && i <= last) ||
        cols.pinOf(l.id) ||
        l.id === this.grid.treeField
      )
        keep.add(i);
    });
    return keep;
  }

  getRenderedColumnRange(): { first: number; last: number } {
    return { ...this.columnRange };
  }
}
