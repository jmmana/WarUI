/**
 * Scale features of war-tree-grid (A09): the render window, column
 * virtualization, incremental flattening stats, bulk expansion, scroll to
 * node, view state and keyboard navigation over large trees.
 */
import type { PropertyDeclarations, PropertyValues } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import {
  nodeState,
  treeRead,
  type TreeNode,
  type TreeRow,
} from './tree-model.js';
import type { TreeRowHeights } from './tree-columns.js';

export interface TreeViewState {
  version: 1;
  expanded: string[];
  scrollTop: number;
  anchor: { id: string; offset: number } | null;
  focused: string | null;
  page: number;
}
export interface TreeScrollToNodeOptions {
  align?: 'start' | 'center' | 'end' | 'nearest';
  expandAncestors?: boolean;
  focus?: boolean;
  highlight?: boolean;
  behavior?: 'instant' | 'smooth';
}

export interface TreeScaleProps {
  rowVirtualization?: boolean;
  rowBuffer?: number;
  columnVirtualization?: boolean;
  columnBuffer?: number;
  flattenStrategy?: 'incremental' | 'full';
  getNodeId?: (row: unknown, parent: TreeNode | undefined) => unknown;
  asyncTransactionWaitMs?: number | 'frame';
  batchExpandChunkSize?: number;
  autoRowHeight?: boolean;
  restoreStrategy?: 'anchor' | 'pixel';
  typeAheadSearch?: boolean;
  pageKeyRows?: number;
  paginationMode?: 'roots' | 'flat';
  showAncestorContext?: boolean;
  ancestorContextRowRenderer?: (
    node: TreeNode,
    level: number,
  ) => import('lit').TemplateResult;
  stickyAncestors?: boolean;
  maxStickyLevels?: number;
  scrollAnchoring?: boolean;
  fastScrollThreshold?: number;
  cellRendererPlaceholder?: (context: {
    column: unknown;
    row: unknown;
  }) => import('lit').TemplateResult | string;
  suppressCellRenderDuringFastScroll?: boolean;
}

const UNVIRTUALIZED_CAP = 5000;

export class TreeScale {
  static properties: PropertyDeclarations = {
    rowVirtualization: { attribute: 'row-virtualization', type: Boolean },
    rowBuffer: { attribute: 'row-buffer', type: Number },
    columnVirtualization: {
      attribute: 'column-virtualization',
      type: Boolean,
    },
    columnBuffer: { attribute: 'column-buffer', type: Number },
    flattenStrategy: { attribute: 'flatten-strategy' },
    getNodeId: { attribute: false },
    asyncTransactionWaitMs: { attribute: false },
    batchExpandChunkSize: {
      attribute: 'batch-expand-chunk-size',
      type: Number,
    },
    autoRowHeight: { attribute: 'auto-row-height', type: Boolean },
    restoreStrategy: { attribute: 'restore-strategy' },
    typeAheadSearch: { attribute: 'type-ahead-search', type: Boolean },
    pageKeyRows: { attribute: 'page-key-rows', type: Number },
    paginationMode: { attribute: 'pagination-mode' },
    showAncestorContext: { attribute: 'show-ancestor-context', type: Boolean },
    ancestorContextRowRenderer: { attribute: false },
    stickyAncestors: { attribute: 'sticky-ancestors', type: Boolean },
    maxStickyLevels: { attribute: 'max-sticky-levels', type: Number },
    scrollAnchoring: { attribute: 'scroll-anchoring', type: Boolean },
    fastScrollThreshold: { attribute: 'fast-scroll-threshold', type: Number },
    cellRendererPlaceholder: { attribute: false },
    suppressCellRenderDuringFastScroll: {
      attribute: 'suppress-cell-render-during-fast-scroll',
      type: Boolean,
    },
  };

  rendered = { first: 0, last: 0 };
  private announced = '';
  virtualHeight = 0;
  blankFrames = 0;
  columnRange = { first: 0, last: 0 };
  private warnedCap = false;
  private lastClient = 0;
  private lastFlat: string | undefined;
  private typeBuffer = '';
  private typeTimer: ReturnType<typeof setTimeout> | undefined;
  private focusInside = false;
  focusKey: string | undefined;
  highlightId: string | undefined;
  private highlightTimer: ReturnType<typeof setTimeout> | undefined;
  private bulkToken = 0;
  fast = false;
  private lastTop = 0;
  private lastT = 0;
  private idleTimer: ReturnType<typeof setTimeout> | undefined;
  private lastAnchor: { id: string; offset: number } | null = null;
  private lastCount = -1;
  private pageFocusFrom: string | undefined;

  constructor(private readonly grid: WarTreeGrid) {}

  private get g(): WarTreeGrid & TreeScaleProps {
    return this.grid;
  }
  private fire(name: string, detail: unknown): void {
    (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit(name, detail, { cancelable: false });
  }
  private scroller(): HTMLElement | null | undefined {
    return this.grid.shadowRoot?.querySelector<HTMLElement>('.scroller');
  }
  sync(changed: PropertyValues): void {
    void changed;
  }
  dispose(): void {
    clearTimeout(this.typeTimer);
    clearTimeout(this.highlightTimer);
    clearTimeout(this.idleTimer);
  }

  // ------------------------------------------------------------ row window

  viewportHeight(): number {
    return this.scroller()?.clientHeight ?? 0;
  }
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
  note(first: number, last: number, total: number): void {
    this.rendered = { first, last };
    this.virtualHeight = total;
  }
  touchAnchor(): void {
    this.lastAnchor = this.anchorNow();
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
  private anchorNow(): { id: string; offset: number } | null {
    const rows = this.grid.getRows();
    if (!rows.length) return null;
    const h = this.grid.colsUi.heights(rows);
    const scroll = this.grid.scrollTop;
    const i = h.indexAt(scroll);
    return { id: rows[i]!.key, offset: h.offset(i) - scroll };
  }
  private restoreAnchor(a: { id: string; offset: number } | null): void {
    if (!a) return;
    void this.grid.updateComplete.then(() => {
      const rows = this.grid.getRows();
      const i = rows.findIndex((r) => r.key === a.id);
      if (i < 0) return;
      this.grid.setScrollTop(
        Math.max(0, this.grid.colsUi.heights(rows).offset(i) - a.offset),
      );
    });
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
    if (grid.pagination) {
      let root: TreeNode = node;
      while (root.parent) root = root.parent;
      const at = model.roots.indexOf(root);
      const size = grid.pageSize ?? 25;
      if (at >= 0 && Math.floor(at / size) !== (grid.page ?? 0)) {
        grid.goToPage(Math.floor(at / size));
      }
    }
    await grid.updateComplete;
    const rows = grid.getRows();
    const index = rows.findIndex((r) => r.key === id);
    if (index < 0) return false;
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
    grid.setScrollTop(Math.max(0, target), options.behavior);
    if (options.highlight) {
      this.highlightId = id;
      clearTimeout(this.highlightTimer);
      this.highlightTimer = setTimeout(() => {
        this.highlightId = undefined;
        grid.requestUpdate();
      }, 1200);
    }
    grid.requestUpdate();
    await grid.updateComplete;
    if (options.focus) grid.expansion.focusRow(id);
    this.fire('node-scrolled-into-view', {
      id,
      align: options.align ?? 'nearest',
    });
    return true;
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

  // --------------------------------------------------------------- keyboard

  get focusedNode(): TreeNode | undefined {
    return this.focusKey ? this.grid.model.getNode(this.focusKey) : undefined;
  }
  async setFocusedNode(id: string): Promise<boolean> {
    const ok = await this.scrollToNode(id, { align: 'nearest', focus: true });
    if (ok) this.noteFocus(id);
    return ok;
  }
  navigateToNextVisible(direction: 1 | -1 = 1): string | undefined {
    const rows = this.grid.getRows();
    const i = rows.findIndex((r) => r.key === this.focusKey);
    const next = rows[Math.max(0, Math.min(rows.length - 1, i + direction))];
    if (next) void this.setFocusedNode(next.key);
    return next?.key;
  }
  noteFocus(id: string): void {
    this.focusInside = true;
    if (this.focusKey === id) return;
    this.focusKey = id;
    this.fire('focus-changed', { id });
  }
  onFocusOut(event: FocusEvent): void {
    const key = this.focusKey;
    const row = (event.target as HTMLElement).closest?.<HTMLElement>(
      '.row[data-key]',
    );
    if (!key || row?.dataset['key'] !== key) return;
    const to = event.relatedTarget as Node | null;
    // Focus lost because the row left the DOM, not because the user moved on.
    this.focusInside = !to && !row.isConnected;
  }
  onKeydown(event: KeyboardEvent): boolean {
    const g = this.g;
    const row = (event.target as HTMLElement).closest?.<HTMLElement>(
      '.row[data-key]',
    );
    if (!row || (event.target as HTMLElement).closest('input,select,textarea'))
      return false;
    const rows = this.grid.getRows();
    const at = rows.findIndex((r) => r.key === row.dataset['key']);
    if (at < 0) return false;
    if (event.key === 'PageDown' || event.key === 'PageUp') {
      const size = Math.max(
        1,
        g.pageKeyRows ??
          Math.floor(
            (this.viewportHeight() || this.grid.viewportRows * 32) /
              this.grid.colsUi.baseRowHeight,
          ) - 1,
      );
      const to =
        rows[
          Math.max(
            0,
            Math.min(
              rows.length - 1,
              at + (event.key === 'PageDown' ? size : -size),
            ),
          )
        ];
      if (to) {
        event.preventDefault();
        void this.setFocusedNode(to.key);
      }
      return true;
    }
    if (event.key === 'End' || event.key === 'Home') {
      const to = rows[event.key === 'End' ? rows.length - 1 : 0];
      if (to && to.key !== row.dataset['key']) {
        event.preventDefault();
        event.stopPropagation();
        void this.setFocusedNode(to.key);
        return true;
      }
      return false;
    }
    if (
      g.typeAheadSearch &&
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      event.key !== ' '
    ) {
      this.typeBuffer += event.key.toLowerCase();
      clearTimeout(this.typeTimer);
      this.typeTimer = setTimeout(() => (this.typeBuffer = ''), 600);
      const field = this.grid.treeField;
      const label = (r: TreeRow): string => {
        const v = treeRead(nodeState(r.node).row, field);
        return (
          typeof v === 'string' || typeof v === 'number' ? String(v) : r.key
        ).toLowerCase();
      };
      const start = this.typeBuffer.length > 1 ? at : at + 1;
      for (let k = 0; k < rows.length; k++) {
        const r = rows[(start + k) % rows.length]!;
        if (r.kind === 'node' && label(r).startsWith(this.typeBuffer)) {
          event.preventDefault();
          void this.setFocusedNode(r.key);
          return true;
        }
      }
      return true;
    }
    return false;
  }

  afterUpdate(): void {
    const g = this.g;
    if (g.scrollAnchoring && this.lastAnchor && this.grid.scrollTop > 0) {
      const a = this.lastAnchor;
      const rows = this.grid.getRows();
      const i = rows.findIndex((r) => r.key === a.id);
      if (i >= 0) {
        const want = Math.max(
          0,
          this.grid.colsUi.heights(rows).offset(i) - a.offset,
        );
        if (Math.abs(want - this.grid.scrollTop) > 0.5)
          this.grid.setScrollTop(want);
      }
    }
    this.lastAnchor = this.anchorNow();
    const sc = this.scroller();
    if (sc && sc.clientHeight !== this.lastClient) {
      this.lastClient = sc.clientHeight;
      this.grid.requestUpdate();
    }
    const key = `${this.rendered.first}:${this.rendered.last}`;
    if (key !== this.announced) {
      this.announced = key;
      this.fire('rendered-rows-changed', this.getRenderedRowRange());
    }
    const stats = this.grid.model.flatStats;
    const flat = stats.last
      ? `${stats.last.id}:${stats.last.open}:${stats.rebuilds}:${stats.rowsTouched}`
      : undefined;
    if (flat && flat !== this.lastFlat) {
      this.lastFlat = flat;
      this.fire('row-expanded-changed', {
        id: stats.last!.id,
        open: stats.last!.open,
        rowsTouched: stats.rowsTouched,
        strategy: stats.strategy,
      });
    }
    if (this.focusInside && this.focusKey) {
      const el = this.grid.shadowRoot?.querySelector<HTMLElement>(
        `.row[data-key="${CSS.escape(this.focusKey)}"]`,
      );
      try {
        if (el && !this.grid.shadowRoot?.activeElement)
          el.focus({ preventScroll: true });
      } catch {
        /* the element was detached while the update finished */
      }
    }
  }
}
