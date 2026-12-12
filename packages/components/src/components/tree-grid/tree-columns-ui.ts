import type { PropertyDeclarations, PropertyValues } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import {
  TreeColumns,
  TreeRowHeights,
  type TreeLeaf,
  registerTreeDensity,
  treeDensity,
  treeDensityPresets,
  type TreeColumnDef,
  type TreeColumnType,
  type TreeDensity,
  type TreePinInput,
} from './tree-columns.js';
import { nodeState, type TreeRow } from './tree-model.js';
import type { WarTreeGrid } from './war-tree-grid.js';

/** Properties the column controller adds to the element. */
export interface TreeColumnProps {
  columnTypes?: Record<string, TreeColumnType>;
  defaultColumnWidth?: number;
  resizeMode?: 'shift' | 'expand';
  resizable?: boolean;
  reorderable?: boolean;
  maxPinnedWidth?: number;
  pinnedShadow?: boolean;
  responsive?: boolean;
  layoutWidth?: number;
  layoutDirection?: 'ltr' | 'rtl';
  autoSizeOnLoad?: boolean;
  autoSizeStrategy?: 'all' | 'visible' | 'sample';
  autoSizeSampleSize?: number;
  includeHeaderInAutoSize?: boolean;
  measureText?: (text: string, column: TreeColumnDef) => number;
  showFooter?: boolean;
  footerAggregateScope?: 'all' | 'visible' | 'leaves';
  headerRowHeight?: number | 'auto';
  rowHeightMode?: 'fixed' | 'auto' | 'callback';
  getRowHeight?: (context: {
    row: unknown;
    level: number;
    index: number;
  }) => unknown;
  estimatedRowHeight?: number;
  minRowHeight?: number;
  maxRowHeight?: number;
  density?: string;
  columnChooser?: { searchable?: boolean; position?: 'left' | 'right' };
  stateVersion?: number;
  onStateMigrate?: (state: unknown, from: number) => never;
  showTreeLines?: boolean;
  cellOverflow?: 'clip' | 'ellipsis';
  getColSpan?: (context: { row: unknown; column: TreeColumnDef }) => number;
  spanAcrossPinned?: boolean;
  locale?: string;
}

const SORT_GUARD =
  'a, button, input, select, textarea, label, [contenteditable], [data-interactive]';

export class TreeColumnsUi {
  static properties: PropertyDeclarations = {
    columnTypes: { attribute: false },
    defaultColumnWidth: { attribute: 'default-column-width', type: Number },
    resizeMode: { attribute: 'resize-mode' },
    resizable: { type: Boolean },
    reorderable: { type: Boolean },
    maxPinnedWidth: { attribute: 'max-pinned-width', type: Number },
    pinnedShadow: { attribute: 'pinned-shadow', type: Boolean },
    responsive: { type: Boolean },
    layoutWidth: { attribute: 'layout-width', type: Number },
    layoutDirection: { attribute: 'direction' },
    autoSizeOnLoad: { attribute: 'auto-size-on-load', type: Boolean },
    autoSizeStrategy: { attribute: 'auto-size-strategy' },
    autoSizeSampleSize: { attribute: 'auto-size-sample-size', type: Number },
    includeHeaderInAutoSize: {
      attribute: 'include-header-in-auto-size',
      type: Boolean,
    },
    measureText: { attribute: false },
    showFooter: { attribute: 'show-footer', type: Boolean },
    footerAggregateScope: { attribute: 'footer-aggregate-scope' },
    headerRowHeight: { attribute: false },
    rowHeightMode: { attribute: 'row-height-mode' },
    getRowHeight: { attribute: false },
    estimatedRowHeight: { attribute: 'estimated-row-height', type: Number },
    minRowHeight: { attribute: 'min-row-height', type: Number },
    maxRowHeight: { attribute: 'max-row-height', type: Number },
    density: {},
    columnChooser: { attribute: false },
    stateVersion: { attribute: 'state-version', type: Number },
    onStateMigrate: { attribute: false },
    showTreeLines: { attribute: 'show-tree-lines', type: Boolean },
    cellOverflow: { attribute: 'cell-overflow' },
    getColSpan: { attribute: false },
    spanAcrossPinned: { attribute: 'span-across-pinned', type: Boolean },
    locale: {},
  };

  readonly cols: TreeColumns;
  chooserOpen = false;
  chooserQuery = '';
  dropTarget: string | undefined;
  scrolledX = false;
  private lastDefs: unknown;
  private measured = 0;
  private frame: ReturnType<typeof setTimeout> | undefined;
  private observer: ResizeObserver | undefined;
  private sized = false;
  private heightCache = new Map<string, number>();
  private measuredHeights = new Map<string, number>();
  private gesture:
    | {
        kind: 'resize' | 'reorder';
        id: string;
        startX: number;
        start: number;
        moved: boolean;
      }
    | undefined;
  private layoutPasses = 0;

  constructor(private readonly grid: WarTreeGrid) {
    Object.assign(grid, {
      resizable: true,
      reorderable: true,
      resizeMode: 'expand',
      defaultColumnWidth: 160,
      layoutWidth: 800,
      autoSizeStrategy: 'all',
      autoSizeSampleSize: 200,
      includeHeaderInAutoSize: true,
      footerAggregateScope: 'all',
      rowHeightMode: 'fixed',
      pinnedShadow: true,
      stateVersion: 1,
      locale: 'en',
      columnTypes: {},
    });
    this.cols = new TreeColumns({
      warn: (m) => devWarn('war-tree-grid', m, true),
      emit: (name, detail) => this.fire(name, detail),
      changed: () => grid.requestUpdate(),
    });
  }

  fire(name: string, detail: unknown): void {
    this.grid.dispatchEvent(
      new CustomEvent(`war-${name}`, { detail, bubbles: true, composed: true }),
    );
  }

  // ------------------------------------------------------------- lifecycle

  sync(changed: PropertyValues): void {
    const g = this.grid;
    const c = this.cols;
    c.defaultColumnWidth = g.defaultColumnWidth ?? 160;
    c.maxPinnedWidth = g.maxPinnedWidth ?? Infinity;
    c.responsive = !!g.responsive;
    c.stateVersion = g.stateVersion ?? 1;
    c.onStateMigrate = g.onStateMigrate;
    c.columnTypes = g.columnTypes ?? {};
    c.locale = g.locale ?? 'en';
    c.timeZone = (g as { timeZone?: string }).timeZone;
    c.calendar = (g as { calendar?: string }).calendar;
    c.warn = (m) => devWarn('war-tree-grid', m, true);
    if (g.columns !== this.lastDefs || !this.lastDefs) {
      this.lastDefs = g.columns;
      c.setDefs(
        g.columns?.length
          ? g.columns
          : [{ field: g.treeColumn ?? 'name', header: g.treeColumn ?? 'Name' }],
      );
    }
    if (
      changed.has('layoutWidth') ||
      changed.has('columns') ||
      changed.has('responsive')
    )
      c.applyResponsive(this.width());
  }

  connected(): void {
    if (typeof ResizeObserver === 'function' && !this.observer) {
      this.observer = new ResizeObserver(() => this.schedule());
      const scroller = this.grid.shadowRoot?.querySelector('.scroller');
      if (scroller) this.observer.observe(scroller);
    }
  }
  /** Observes the scroller once it exists. */
  firstRender(): void {
    this.connected();
    const scroller = this.grid.shadowRoot?.querySelector('.scroller');
    if (scroller && this.observer) this.observer.observe(scroller);
  }
  dispose(): void {
    this.observer?.disconnect();
    this.observer = undefined;
    clearTimeout(this.frame);
    this.cols.dispose();
  }

  /** One layout pass per animation frame, however many resizes arrive. */
  private schedule(): void {
    if (this.frame !== undefined) return;
    const run = () => {
      this.frame = undefined;
      this.layoutPasses++;
      const scroller =
        this.grid.shadowRoot?.querySelector<HTMLElement>('.scroller');
      this.measured = scroller?.clientWidth ?? 0;
      this.cols.applyResponsive(this.width());
      this.grid.requestUpdate();
    };
    this.frame =
      typeof requestAnimationFrame === 'function'
        ? requestAnimationFrame(run)
        : setTimeout(run, 16);
  }
  get passes(): number {
    return this.layoutPasses;
  }

  width(): number {
    return this.measured || (this.grid.layoutWidth ?? 800);
  }
  layout() {
    return this.cols.layout(this.width());
  }
  get rtl(): boolean {
    return (
      this.grid.layoutDirection === 'rtl' ||
      (this.grid.layoutDirection === undefined &&
        typeof getComputedStyle === 'function' &&
        getComputedStyle(this.grid).direction === 'rtl')
    );
  }

  // --------------------------------------------------------------- heights

  get baseRowHeight(): number {
    const d = treeDensity(this.grid.intl.density());
    return this.grid.rowHeight ?? d?.rowHeight ?? 32;
  }
  densityPreset(): TreeDensity | undefined {
    return treeDensity(this.grid.intl.density());
  }
  heightOf(row: TreeRow, index: number): number {
    const g = this.grid;
    const mode = g.autoRowHeight ? 'auto' : (g.rowHeightMode ?? 'fixed');
    const base = this.baseRowHeight;
    if (mode === 'callback' && g.getRowHeight && row.kind === 'node') {
      const cached = this.heightCache.get(row.key);
      if (cached !== undefined) return cached;
      const v = g.getRowHeight({
        row: nodeState(row.node).row,
        level: row.level - 1,
        index,
      });
      let h = base;
      if (typeof v === 'number' && Number.isFinite(v) && v > 0) h = v;
      else
        devWarn(
          'war-tree-grid',
          'getRowHeight returned a non-numeric value; rowHeight is used.',
          true,
        );
      this.heightCache.set(row.key, h);
      return h;
    }
    if (mode === 'auto') {
      const m = this.measuredHeights.get(row.key);
      return m ?? g.estimatedRowHeight ?? base;
    }
    return base;
  }
  private heightRev = -1;
  heights(rows: readonly TreeRow[]): TreeRowHeights {
    if (this.heightRev !== this.grid.model.rev) {
      this.heightRev = this.grid.model.rev;
      this.heightCache.clear();
    }
    return new TreeRowHeights(
      rows.map(
        (r, i) => this.heightOf(r, i) + this.grid.rowx.detailHeight(r.key),
      ),
    );
  }
  refreshRowHeights(): void {
    this.heightCache.clear();
    this.fire('row-heights-changed', { reason: 'refresh' });
    this.grid.requestUpdate();
  }
  resetRowHeights(): void {
    this.measuredHeights.clear();
    this.refreshRowHeights();
  }
  /** Reads the height of the drawn rows in auto mode. */
  measure(): void {
    const g = this.grid;
    if (g.rowHeightMode !== 'auto' && !g.autoRowHeight) return;
    let changed = false;
    const rowsNow = g.getRows();
    const top = this.heights(rowsNow).indexAt(g.scrollTop);
    const above = new Map(rowsNow.slice(0, top).map((r, i) => [r.key, i]));
    let shift = 0;
    for (const el of g.shadowRoot?.querySelectorAll<HTMLElement>(
      '.row[data-key]',
    ) ?? []) {
      const key = el.dataset['key']!;
      const raw =
        el.offsetHeight ||
        this.measuredHeights.get(key) ||
        g.estimatedRowHeight ||
        this.baseRowHeight;
      const h = Math.min(
        g.maxRowHeight ?? Infinity,
        Math.max(g.minRowHeight ?? 0, raw),
      );
      if (this.measuredHeights.get(key) !== h) {
        const old = this.measuredHeights.get(key);
        this.measuredHeights.set(key, h);
        changed = true;
        if (above.has(key))
          shift += h - (old ?? g.estimatedRowHeight ?? this.baseRowHeight);
        this.fire('row-height-change', { key, height: h, previous: old });
      }
    }
    if (changed) {
      if (shift) g.setScrollTop(Math.max(0, g.scrollTop + shift));
      this.fire('row-heights-changed', { reason: 'measure', shift });
      g.requestUpdate();
    }
  }

  // ---------------------------------------------------------------- footer

  footerRows(rows: readonly TreeRow[]): unknown[] {
    const g = this.grid;
    const scope = g.footerAggregateScope ?? 'all';
    const all: TreeRow[] = [];
    if (scope === 'visible') all.push(...rows.filter((r) => r.kind === 'node'));
    else
      g.model.forEachNode((n) => {
        if (
          scope === 'leaves' &&
          g.model.isExpandable(n) &&
          nodeState(n).children.length
        )
          return;
        all.push({
          kind: 'node',
          node: n,
          level: n.level + 1,
          posinset: 1,
          setsize: 1,
          key: n.id,
        });
      });
    return all.map((r) => nodeState(r.node).row);
  }
  getFooterValues(rows: readonly TreeRow[]): Record<string, unknown> {
    const data = this.footerRows(rows);
    const out: Record<string, unknown> = {};
    for (const leaf of this.cols.leaves()) {
      if (!leaf.def.aggregate) continue;
      const list = Array.isArray(leaf.def.aggregate)
        ? leaf.def.aggregate
        : [leaf.def.aggregate];
      const values = list.map((_, i) =>
        this.cols.aggregateOf(leaf.def, data, i),
      );
      out[leaf.id] = values.length === 1 ? values[0] : values;
    }
    return out;
  }

  // ------------------------------------------------------------ auto size

  private textWidth(text: string, def: TreeColumnDef): number {
    const g = this.grid;
    if (g.measureText) return g.measureText(text, def);
    return text.length * 7.5;
  }

  autoSizeColumn(
    id: string,
    rows: readonly TreeRow[] = this.grid.getRows(),
  ): number {
    const g = this.grid;
    const def = this.cols.get(id);
    if (!def) return 0;
    const strategy = g.autoSizeStrategy ?? 'all';
    let nodes: TreeRow[];
    if (strategy === 'all') {
      nodes = [];
      g.model.forEachNode((n) =>
        nodes.push({
          kind: 'node',
          node: n,
          level: n.level + 1,
          posinset: 1,
          setsize: 1,
          key: n.id,
        }),
      );
    } else nodes = rows.filter((r) => r.kind === 'node');
    if (strategy === 'sample')
      nodes = nodes.slice(0, g.autoSizeSampleSize ?? 200);
    const isTree = g.treeField === id;
    const indent = g.indentSize ?? 16;
    let widest = 0;
    for (const r of nodes) {
      const text = this.cols.text(def, nodeState(r.node).row);
      const extra = isTree ? (r.level - 1) * indent + 24 : 0;
      widest = Math.max(widest, this.textWidth(text, def) + extra);
    }
    if (g.includeHeaderInAutoSize !== false)
      widest = Math.max(widest, this.textWidth(def.header ?? id, def));
    const width = this.cols.setWidth(
      id,
      Math.ceil(widest + 16),
      'expand',
      this.width(),
    );
    this.fire('column-auto-sized', { id, width });
    return width;
  }
  async autoSizeColumns(): Promise<Record<string, number>> {
    const out: Record<string, number> = {};
    const rows = this.grid.getRows();
    for (const leaf of this.cols.leaves()) {
      out[leaf.id] = this.autoSizeColumn(leaf.id, rows);
      await Promise.resolve();
    }
    return out;
  }
  maybeAutoSizeOnLoad(): void {
    if (this.grid.autoSizeOnLoad && !this.sized && this.grid.model.nodes.size) {
      this.sized = true;
      void this.autoSizeColumns();
    }
  }

  // --------------------------------------------------------------- gestures

  private cell(event: Event): HTMLElement | null {
    return (
      (event.target as HTMLElement).closest?.<HTMLElement>('[data-col]') ?? null
    );
  }

  onPointerDown = (event: PointerEvent): void => {
    const target = event.target as HTMLElement;
    const handle = target.closest<HTMLElement>('[data-resize]');
    if (handle) {
      const id = handle.dataset['resize']!;
      const def = this.cols.get(id);
      if (!def || def.resizable === false || this.grid.resizable === false)
        return;
      const start =
        this.layout().widths.get(id) ?? this.cols.defaultColumnWidth;
      this.gesture = {
        kind: 'resize',
        id,
        startX: event.clientX,
        start,
        moved: false,
      };
      this.fire('column-resize-start', { id, width: start });
      return;
    }
    const cell = this.cell(event);
    if (!cell || target.closest(SORT_GUARD)) return;
    const id = cell.dataset['col']!;
    if (this.grid.reorderable === false || !this.cols.canMove(id)) {
      this.gesture = {
        kind: 'reorder',
        id,
        startX: event.clientX,
        start: -1,
        moved: false,
      };
      return;
    }
    this.gesture = {
      kind: 'reorder',
      id,
      startX: event.clientX,
      start: this.cols.siblingIds(id).indexOf(id),
      moved: false,
    };
  };

  onPointerMove = (event: PointerEvent): void => {
    const g = this.gesture;
    if (!g) return;
    const dx = event.clientX - g.startX;
    if (g.kind === 'resize') {
      g.moved = true;
      this.cols.setWidth(
        g.id,
        g.start + (this.rtl ? -dx : dx),
        this.grid.resizeMode ?? 'expand',
        this.width(),
      );
      this.fire('column-resize', {
        id: g.id,
        width: this.layout().widths.get(g.id),
      });
      return;
    }
    if (Math.abs(dx) < 5 || g.start < 0) return;
    if (!g.moved)
      this.fire('column-reorder-start', { id: g.id, from: g.start });
    g.moved = true;
    const target = this.targetIndex(g.id, g.start, this.rtl ? -dx : dx);
    const siblings = this.cols.siblingIds(g.id);
    const valid =
      target !== g.start && this.cols.canMove(siblings[target] ?? '');
    this.dropTarget = valid ? siblings[target] : undefined;
    this.grid.requestUpdate();
  };

  private targetIndex(id: string, from: number, dx: number): number {
    const siblings = this.cols.siblingIds(id);
    const widths = this.layout().widths;
    const widthOf = (sid: string) => {
      const def = this.cols.get(sid);
      return def?.children
        ? (this.cols.groupCells(widths).cells.find((c) => c.id === sid)
            ?.width ?? 0)
        : (widths.get(sid) ?? 0);
    };
    let remaining = Math.abs(dx);
    let at = from;
    const dir = dx >= 0 ? 1 : -1;
    for (;;) {
      const next = siblings[at + dir];
      if (next === undefined) break;
      const w = widthOf(next);
      if (remaining < w / 2) break;
      remaining -= w;
      at += dir;
    }
    return at;
  }

  onPointerUp = (event: PointerEvent): void => {
    const g = this.gesture;
    this.gesture = undefined;
    if (!g) return;
    if (g.kind === 'resize') {
      const now = this.layout().widths.get(g.id) ?? g.start;
      this.fire('column-resize-end', {
        id: g.id,
        oldWidth: g.start,
        newWidth: now,
      });
      return;
    }
    const dx = event.clientX - g.startX;
    this.dropTarget = undefined;
    if (!g.moved || Math.abs(dx) < 5) {
      this.fire('column-click', { id: g.id });
      this.grid.requestUpdate();
      return;
    }
    const to = this.targetIndex(g.id, g.start, this.rtl ? -dx : dx);
    const ok = to !== g.start && this.cols.move(g.id, to);
    this.fire('column-reorder-end', {
      id: g.id,
      from: g.start,
      to: ok ? to : g.start,
    });
    this.grid.requestUpdate();
  };

  onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this.gesture) {
      const g = this.gesture;
      this.gesture = undefined;
      this.dropTarget = undefined;
      if (g.kind === 'resize')
        this.cols.setWidth(g.id, g.start, 'expand', this.width());
      this.fire('column-reorder-cancel', { id: g.id });
      this.grid.requestUpdate();
      return;
    }
    const target = event.target as HTMLElement;
    const handle = target.closest<HTMLElement>('[data-resize]');
    if (handle && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault();
      const id = handle.dataset['resize']!;
      const step = event.shiftKey || event.altKey ? 1 : 10;
      const dir = (event.key === 'ArrowRight' ? 1 : -1) * (this.rtl ? -1 : 1);
      const old = this.layout().widths.get(id) ?? 0;
      this.fire('column-resize-start', { id, width: old });
      this.cols.setWidth(
        id,
        old + dir * step,
        this.grid.resizeMode ?? 'expand',
        this.width(),
      );
      const now = this.layout().widths.get(id) ?? old;
      this.fire('column-resize', { id, width: now });
      this.fire('column-resize-end', { id, oldWidth: old, newWidth: now });
      return;
    }
    const cell = this.cell(event);
    if (
      cell &&
      event.altKey &&
      (event.key === 'ArrowLeft' || event.key === 'ArrowRight') &&
      target === cell
    ) {
      event.preventDefault();
      const id = cell.dataset['col']!;
      const from = this.cols.siblingIds(id).indexOf(id);
      const dir = (event.key === 'ArrowRight' ? 1 : -1) * (this.rtl ? -1 : 1);
      this.fire('column-reorder-start', { id, from });
      const ok = this.cols.move(id, from + dir);
      this.fire('column-reorder-end', { id, from, to: ok ? from + dir : from });
    }
  };

  onDblClick = (event: MouseEvent): void => {
    const handle = (event.target as HTMLElement).closest<HTMLElement>(
      '[data-resize]',
    );
    if (handle) this.autoSizeColumn(handle.dataset['resize']!);
  };

  scrollLeft = 0;
  onScrollX = (left: number): void => {
    this.scrollLeft = left;
    const next = Math.abs(left) > 0;
    if (next !== this.scrolledX) {
      this.scrolledX = next;
      this.grid.requestUpdate();
    }
  };

  // --------------------------------------------------------------- the rest

  pin(id: string, side: TreePinInput = 'left'): void {
    this.cols.pin(id, side);
    this.cols.enforcePinLimit(this.width());
  }

  registerDensity(name: string, d: TreeDensity): void {
    registerTreeDensity(name, d);
    this.fire('density-registered', { name });
  }
  densityPresets(): Record<string, TreeDensity> {
    return treeDensityPresets();
  }

  /** Columns covered by the span of an earlier cell in this row. */
  spanMap(row: unknown, leaves: readonly TreeLeaf[]): Map<number, number> {
    const g = this.grid;
    const spans = new Map<number, number>();
    for (let i = 0; i < leaves.length; i++) {
      const leaf = leaves[i]!;
      const def = this.cols.resolved(leaf.def);
      const raw = g.getColSpan
        ? g.getColSpan({ row, column: leaf.def })
        : typeof def.colSpan === 'function'
          ? def.colSpan(row)
          : def.colSpan;
      let n = Math.max(1, Math.floor(raw ?? 1));
      if (n > 1) {
        const pin = this.cols.pinOf(leaf.id);
        n = Math.min(n, leaves.length - i);
        if (!g.spanAcrossPinned && g.spanRespectsPinning !== false)
          for (let k = 1; k < n; k++)
            if (this.cols.pinOf(leaves[i + k]!.id) !== pin) {
              n = k;
              break;
            }
        spans.set(i, n);
        i += n - 1;
      }
    }
    return spans;
  }
}
