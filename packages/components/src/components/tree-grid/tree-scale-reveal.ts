import { nodeState, type TreeRow } from './tree-model.js';
import { type TreeScrollToNodeOptions, applyPageForNode, type TreeViewState } from './tree-scale-types.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import { TreeScaleWindow } from './tree-scale-window.js';

/** Expansion levels, scrolling a node into view and the saved view state. */
export abstract class TreeScaleReveal extends TreeScaleWindow {
  // -------------------------------------------------------------- flatten

  getFlatRowCount(): number {
    return this.grid.getRows().length;
  }

  get flattenStats() {
    const s = this.grid.model.flatStats;
    return { ...s };
  }

  setNodeExpanded(id: string, open: boolean) {
    return this.grid.model.setExpanded(id, open, 'api');
  }

  toggleNode(id: string) {
    return this.grid.model.setExpanded(
      id,
      !this.grid.model.isExpanded(id),
      'api',
    );
  }


  // ------------------------------------------------------------ bulk expand

  async expandToLevel(
    level: number,
    options: { signal?: AbortSignal; chunkSize?: number } = {},
  ): Promise<{ expanded: number; cancelled: boolean }> {
    const model = this.grid.model;
    const token = ++this.bulkToken;
    const open: string[] = [];
    const close: string[] = [];
    model.forEachNode((n) => {
      if (model.isLeafNode(n) || !nodeState(n).children.length) return;
      (n.level + 1 < level ? open : close).push(n.id);
    });
    const size = Math.max(
      1,
      options.chunkSize ?? this.g.batchExpandChunkSize ?? Infinity,
    );
    const anchor = this.anchorNow();
    let done = 0;
    let cancelled = false;
    model.setMany('bulk', false, close, 'api');
    for (let i = 0; i < open.length; i += Math.min(size, open.length)) {
      if (options.signal?.aborted || token !== this.bulkToken) {
        cancelled = true;
        break;
      }
      const chunk = open.slice(i, i + size);
      model.setMany('bulk', true, chunk, 'api');
      done += chunk.length;
      if (size < open.length) {
        this.fire('bulk-expand-progress', { done, total: open.length });
        await new Promise((r) => setTimeout(r, 0));
      }
    }
    this.restoreAnchor(anchor);
    this.fire('bulk-expand-complete', { expanded: done, cancelled });
    this.fire('row-expanded-changed', {
      bulk: true,
      count: done + close.length,
    });
    return { expanded: done, cancelled };
  }


  // ------------------------------------------------------------ scroll to

  async scrollToNode(
    id: string,
    options: TreeScrollToNodeOptions = {},
  ): Promise<boolean> {
    const grid = this.grid;
    const model = grid.model;
    let node = model.getNode(id);
    if (!node && grid.resolveAncestorPath) {
      try {
        await grid.expansion.revealRow(id);
      } catch {
        return false;
      }
      node = model.getNode(id);
    }
    if (!node) return false;
    const collapsed = model
      .getAncestors(id)
      .filter((a) => !model.isExpanded(a.id));
    if (collapsed.length && options.expandAncestors === false) return false;
    for (const a of collapsed) {
      if (model.isLazy(a)) await model.loadNode(a);
      await model.setExpanded(a.id, true, 'reveal');
    }
    applyPageForNode(grid, node, model);
    await grid.updateComplete;
    const rows = grid.getRows();
    const index = rows.findIndex((r) => r.key === id);
    if (index < 0) return false;
    const target = this.computeScrollTarget(grid, rows, index, options);
    grid.setScrollTop(Math.max(0, target), options.behavior);
    this.highlightNode(options, id, grid);
    grid.requestUpdate();
    await grid.updateComplete;
    if (options.focus) grid.expansion.focusRow(id);
    this.fire('node-scrolled-into-view', {
      id,
      align: options.align ?? 'nearest',
    });
    return true;
  }

  /** Computes the scroll position that brings a row into view. */
  protected computeScrollTarget(
    grid: WarTreeGrid,
    rows: TreeRow[],
    index: number,
    options: TreeScrollToNodeOptions,
  ) {
    const heights = grid.colsUi.heights(rows);
    const top = heights.offset(index);
    const h = heights.offset(index + 1) - top;
    const vh =
      this.viewportHeight() || grid.viewportRows * grid.colsUi.baseRowHeight;
    const cur = grid.scrollTop;
    let target = top;
    switch (options.align ?? 'nearest') {
      case 'start':
        target = top;
        break;
      case 'center':
        target = top - (vh - h) / 2;
        break;
      case 'end':
        target = top - vh + h;
        break;
      default:
        target = top < cur ? top : top + h > cur + vh ? top + h - vh : cur;
    }
    return target;
  }


  /** Highlights a node for a short time. */
  protected highlightNode(
    options: TreeScrollToNodeOptions,
    id: string,
    grid: WarTreeGrid,
  ) {
    if (options.highlight) {
      this.highlightId = id;
      clearTimeout(this.highlightTimer);
      this.highlightTimer = setTimeout(() => {
        this.highlightId = undefined;
        grid.requestUpdate();
      }, 1200);
    }
  }


  ensureNodeVisible(id: string): Promise<boolean> {
    return this.scrollToNode(id, { align: 'nearest' });
  }


  // ------------------------------------------------------------ view state

  getViewState(): TreeViewState {
    return {
      version: 1,
      expanded: [...this.grid.model.expanded],
      scrollTop: this.grid.scrollTop,
      anchor: this.anchorNow(),
      focused: this.focusKey ?? null,
      page: this.grid.page ?? 0,
    };
  }

  async setViewState(
    state: TreeViewState,
    options: { strategy?: 'anchor' | 'pixel' } = {},
  ): Promise<{ missing: string[]; restored: boolean }> {
    const grid = this.grid;
    if (state.version !== 1) return { missing: [], restored: false };
    for (let i = 0; i < 50 && !grid.model.roots.length; i++)
      await new Promise((r) => setTimeout(r, 20));
    const missing = state.expanded.filter((id) => !grid.model.getNode(id));
    const present = state.expanded.filter((id) => !missing.includes(id));
    grid.model.setMany(
      'restore',
      false,
      [...grid.model.expanded].filter((id) => !present.includes(id)),
      'api',
    );
    grid.model.setMany('restore', true, present, 'api');
    if (grid.pagination) grid.page = state.page;
    await grid.updateComplete;
    const strategy = options.strategy ?? this.g.restoreStrategy ?? 'anchor';
    const rows = grid.getRows();
    const a = state.anchor;
    const at = a ? rows.findIndex((r) => r.key === a.id) : -1;
    if (strategy === 'anchor' && a && at >= 0)
      grid.setScrollTop(
        Math.max(0, grid.colsUi.heights(rows).offset(at) - a.offset),
      );
    else grid.setScrollTop(state.scrollTop);
    await grid.updateComplete;
    if (state.focused && grid.model.getNode(state.focused))
      grid.expansion.focusRow(state.focused);
    this.fire('view-state-restored', { missing, strategy });
    return { missing, restored: true };
  }
}
