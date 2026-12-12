import {
  html,
  nothing,
  type PropertyDeclarations,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { cssomStyle } from '../../base/cssom-style.js';
import { devWarn } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import {
  TreeModel,
  nodeState,
  treeRead,
  treeStr,
  type TreeNode,
  type TreeOptions,
  type TreeRow,
  type TreeTransaction,
  type TreeTransactionResult,
} from './tree-model.js';
import { treeGridStyles } from './tree-grid-styles.js';
import { TreeExpansion, type TreeExpansionProps } from './tree-expansion.js';

export interface TreeColumn {
  readonly field: string;
  readonly header?: string;
  readonly width?: string;
  readonly hidden?: boolean;
  readonly pinned?: boolean;
}

/** Option names the element forwards to the model one for one. */
const OPTION_KEYS = [
  'dataMode',
  'childrenField',
  'getChildren',
  'maxChildren',
  'hasChildren',
  'hasChildrenField',
  'isLeaf',
  'emptyChildrenAsLeaf',
  'idField',
  'parentIdField',
  'rootParentValue',
  'siblingOrder',
  'idNormalization',
  'pathField',
  'pathSeparator',
  'getDataPath',
  'fillerRowFactory',
  'caseSensitivePaths',
  'getRowId',
  'immutableData',
  'orphanPolicy',
  'cyclePolicy',
  'orphanGroupLabel',
  'defaultExpandDepth',
  'expandedField',
  'initialExpandedRowIds',
  'autoLoadOnDefaultExpand',
  'emitPerRowEvents',
  'canMove',
  'loadChildren',
  'loadChildrenRange',
  'rangeLoadDebounceMs',
  'rangeBuffer',
  'childLoadRetry',
  'childCachePolicy',
  'childCacheTtlMs',
  'maxCachedNodes',
  'abortOnCollapse',
  'childPageSize',
  'childCountField',
  'rowModel',
  'serverDataSource',
  'asyncTransactionWaitMillis',
  'restoreLazyExpansion',
  'maxRestoreDepth',
  'resolveAncestorPath',
  'beforeRowExpand',
  'beforeRowCollapse',
  'preserveExpansionOnReload',
  'expansionReconcile',
] as const;

const KEBAB: Record<string, string> = {
  dataMode: 'data-mode',
  childrenField: 'children-field',
  hasChildrenField: 'has-children-field',
  idField: 'id-field',
  parentIdField: 'parent-id-field',
  pathField: 'path-field',
  pathSeparator: 'path-separator',
  siblingOrder: 'sibling-order',
  orphanPolicy: 'orphan-policy',
  cyclePolicy: 'cycle-policy',
  expandedField: 'expanded-field',
  rowModel: 'row-model',
  childCountField: 'child-count-field',
};

/**
 * A tree of records in a grid: nested, flat or path data, lazy children,
 * expansion, and the ARIA treegrid pattern.
 *
 * @element war-tree-grid
 * @fires {CustomEvent} war-data-bound - Data was bound: `{count, maxDepth}`.
 * @fires {CustomEvent} war-row-expand - A row expanded.
 * @fires {CustomEvent} war-row-collapse - A row collapsed.
 * @fires {CustomEvent} war-before-row-expand - Cancelable, before expanding.
 * @fires {CustomEvent} war-before-row-collapse - Cancelable, before collapsing.
 * @fires {CustomEvent} war-expansion-state-change - Expansion changed.
 * @fires {CustomEvent} war-data-error - A child accessor threw.
 * @fires {CustomEvent} war-duplicate-row-id - Two rows share an id.
 * @fires {CustomEvent} war-row-data-changed - A row object changed.
 * @fires {CustomEvent} war-transaction-applied - A transaction ran.
 * @fires {CustomEvent} war-row-moved - A row moved.
 * @fires {CustomEvent} war-children-load-start - A child load began.
 * @fires {CustomEvent} war-children-loaded - Children arrived.
 * @fires {CustomEvent} war-children-load-error - A child load failed.
 * @fires {CustomEvent} war-children-load-aborted - A child load was dropped.
 * @csspart row - One row.
 * @csspart toggle - The expand toggle.
 * @csspart cell - One cell.
 * @cssprop --war-tree-indent - Indent per level.
 * @cssprop --war-tree-toggle-size - Size of the toggle.
 */
// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging
export class WarTreeGrid extends WarElement {
  static override styles = [WarElement.styles, ...treeGridStyles];

  static override properties: PropertyDeclarations = {
    data: { attribute: false },
    dataSource: { attribute: false },
    columns: { attribute: false },
    treeColumn: { attribute: 'tree-column' },
    rowHeight: { attribute: 'row-height', type: Number },
    viewportRows: { attribute: 'viewport-rows', type: Number },
    indentSize: { attribute: 'indent-size', type: Number },
    label: {},
    emptyText: { attribute: 'empty-text' },
    noItemsText: { attribute: 'no-items-text' },
    sortModel: { attribute: false },
    filterModel: { attribute: false },
    ...Object.fromEntries(
      OPTION_KEYS.map((key) => {
        const attr = KEBAB[key];
        const numeric = [
          'defaultExpandDepth',
          'maxChildren',
          'childCacheTtlMs',
          'maxCachedNodes',
          'childPageSize',
          'asyncTransactionWaitMillis',
          'maxRestoreDepth',
        ].includes(key);
        const bool = [
          'emptyChildrenAsLeaf',
          'immutableData',
          'abortOnCollapse',
          'autoLoadOnDefaultExpand',
          'emitPerRowEvents',
          'caseSensitivePaths',
          'restoreLazyExpansion',
        ].includes(key);
        return [
          key,
          attr || numeric || bool
            ? {
                ...(attr ? { attribute: attr } : {}),
                ...(numeric ? { type: Number } : {}),
                ...(bool ? { type: Boolean } : {}),
              }
            : { attribute: false },
        ];
      }),
    ),
    ...TreeExpansion.properties,
  };

  declare data: readonly unknown[] | null | undefined;
  declare dataSource: unknown;
  declare columns: readonly TreeColumn[] | undefined;
  declare treeColumn: string | undefined;
  declare rowHeight: number;
  declare viewportRows: number;
  declare indentSize: number | undefined;
  declare label: string;
  declare emptyText: string;
  declare noItemsText: string;
  declare sortModel: readonly unknown[];
  declare filterModel: unknown;

  readonly model: TreeModel;
  readonly expansion: TreeExpansion;
  private bodyScroll = 0;
  private lastData: readonly unknown[] | null | undefined;
  private lastKey = '';
  private unsubscribe: (() => void) | undefined;
  private sourceCancelled = false;
  private pendingFrame: ReturnType<typeof setTimeout> | undefined;
  private pendingData: unknown[] | undefined;
  protected focusedKey: string | undefined;

  constructor() {
    super();
    this.rowHeight = 32;
    this.viewportRows = 60;
    this.label = 'Tree grid';
    this.emptyText = 'No data';
    this.noItemsText = 'No items';
    this.sortModel = [];
    this.model = new TreeModel({
      emit: (name, detail, cancelable) =>
        this.emit(name, detail, { cancelable: !!cancelable }),
      warn: (message) => devWarn('war-tree-grid', message, true),
      changed: () => this.requestUpdate(),
    });
    // The model reads every option live from the element; options the
    // model sets itself stay in the overlay.
    const overlay: Record<string | symbol, unknown> = {};
    this.model.opt = new Proxy(overlay, {
      get: (target, key) =>
        key in target
          ? target[key]
          : (this as unknown as Record<string | symbol, unknown>)[key],
      set: (target, key, value) => {
        target[key] = value;
        return true;
      },
    });
    this.expansion = new TreeExpansion(this);
  }

  // ------------------------------------------------------------ lifecycle

  protected override willUpdate(changed: PropertyValues): void {
    const optionChanged = OPTION_KEYS.some((key) => changed.has(key));
    this.expansion.sync(changed);
    if (changed.has('dataSource')) this.subscribeSource();
    const serverMode = this.rowModel === 'server';
    if (serverMode) {
      this.serverSync(changed);
      return;
    }
    const dataChanged =
      this.data !== this.lastData ||
      (optionChanged && this.structuralChange(changed));
    if (dataChanged && !(this.dataSource && this.data === undefined)) {
      this.lastData = this.data;
      this.bindNow();
    }
  }

  private structuralChange(changed: PropertyValues): boolean {
    return [
      'dataMode',
      'childrenField',
      'getChildren',
      'hasChildren',
      'hasChildrenField',
      'isLeaf',
      'emptyChildrenAsLeaf',
      'idField',
      'parentIdField',
      'rootParentValue',
      'siblingOrder',
      'idNormalization',
      'pathField',
      'pathSeparator',
      'getDataPath',
      'caseSensitivePaths',
      'getRowId',
      'orphanPolicy',
      'cyclePolicy',
    ].some((k) => changed.has(k));
  }

  /** Binds `data` now. A policy error keeps the previous data. */
  bindNow(): void {
    try {
      this.model.bind(this.data ?? []);
      this.lastKey = '';
    } catch (error) {
      this.emit('data-error', { error });
      devWarn('war-tree-grid', `bind rejected: ${String(error)}`, true);
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.sourceCancelled = true;
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    this.expansion.dispose();
    this.model.destroy();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.sourceCancelled = false;
    if (this.dataSource && this.hasUpdated && !this.unsubscribe)
      this.subscribeSource();
  }

  // ------------------------------------------------------- observable source

  private subscribeSource(): void {
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    this.sourceCancelled = false;
    const source = this.dataSource as
      | {
          subscribe?: (o: unknown) => unknown;
          [Symbol.asyncIterator]?: () => AsyncIterator<unknown>;
        }
      | undefined;
    if (!source) return;
    const push = (rows: unknown) => {
      this.pendingData = Array.isArray(rows) ? (rows as unknown[]) : [];
      if (this.pendingFrame !== undefined) return;
      const run = () => {
        this.pendingFrame = undefined;
        if (this.sourceCancelled || !this.pendingData) return;
        this.data = this.pendingData;
        this.pendingData = undefined;
      };
      this.pendingFrame =
        typeof requestAnimationFrame === 'function'
          ? requestAnimationFrame(run)
          : setTimeout(run, 16);
    };
    if (typeof source.subscribe === 'function') {
      let done = false;
      const result = source.subscribe({
        next: push,
        error: (error: unknown) => {
          this.emit('source-error', { error });
        },
        complete: () => this.emit('source-complete', {}),
      });
      this.unsubscribe = () => {
        if (done) return;
        done = true;
        if (typeof result === 'function') (result as () => void)();
        else
          (result as { unsubscribe?: () => void } | undefined)?.unsubscribe?.();
      };
    } else if (typeof source[Symbol.asyncIterator] === 'function') {
      const iterator = source[Symbol.asyncIterator]!();
      this.unsubscribe = () => {
        this.sourceCancelled = true;
        void iterator.return?.();
      };
      void (async () => {
        try {
          for (;;) {
            const step = await iterator.next();
            if (this.sourceCancelled) return;
            if (step.done) break;
            push(step.value);
          }
          if (!this.sourceCancelled) this.emit('source-complete', {});
        } catch (error) {
          if (!this.sourceCancelled) this.emit('source-error', { error });
        }
      })();
    }
  }

  // -------------------------------------------------------------- server mode

  private serverKey = '';
  private serverSync(changed: PropertyValues): void {
    const o = this.model.opt;
    if (!o.serverDataSource) return;
    o.loadChildren = (node, ctx) =>
      this.fetchLevel(
        [...node.path, node.id],
        ctx.cursor as number | undefined,
      );
    const key = JSON.stringify([this.sortModel, this.filterModel]);
    if (
      !changed.has('rowModel') &&
      !changed.has('serverDataSource') &&
      key === this.serverKey
    )
      return;
    const first = this.serverKey === '' && !this.model.roots.length;
    this.serverKey = key;
    if (first) void this.refreshServerSide({ route: [] });
    else void this.refreshServerSide({ route: [], purge: true });
  }

  private async fetchLevel(route: string[], start = 0) {
    const size = this.model.opt.childPageSize ?? 1000;
    const res = await this.model.opt.serverDataSource!.getRows({
      parentRoute: route,
      sortModel: this.sortModel,
      filterModel: this.filterModel,
      startRow: start,
      endRow: start + size,
    });
    return { rows: res.rows, totalCount: res.lastRow };
  }

  /** Reloads one level from the server; with `purge` the loaded levels below go too. */
  async refreshServerSide(
    args: { route?: string[]; purge?: boolean } = {},
  ): Promise<void> {
    const route = args.route ?? [];
    if (!route.length) {
      const expandedBefore = [...this.model.expanded];
      const res = await this.fetchLevel([]);
      this.model.bind(res.rows);
      const lazy = expandedBefore.filter((id) => this.model.nodes.has(id));
      for (const id of lazy) this.model.expanded.add(id);
      // Levels load top-down so a child exists before its own children.
      const load = async (ids: string[]) => {
        for (const id of ids.sort(
          (a, b) =>
            (this.model.nodes.get(a)?.level ?? 0) -
            (this.model.nodes.get(b)?.level ?? 0),
        )) {
          const node = this.model.getNode(id);
          if (node && this.model.isLazy(node))
            await this.model.loadNode(node, { force: true });
        }
      };
      await load(expandedBefore);
      this.requestUpdate();
      return;
    }
    const id = route[route.length - 1]!;
    if (args.purge) this.model.invalidateNode(id);
    await this.model.refreshNode(id);
  }

  // ----------------------------------------------------------- public API

  getNodeById(id: string): TreeNode | undefined {
    return this.model.getNode(id);
  }
  getRootNodes(): readonly TreeNode[] {
    return [...this.model.roots];
  }
  forEachNode(cb: (node: TreeNode) => void): void {
    this.model.forEachNode(cb);
  }
  walkSubtree(id: string, cb: (node: TreeNode) => boolean | void): void {
    const node = this.model.getNode(id);
    if (node) this.model.walkSubtree(node, cb);
  }
  findNodes(pred: (node: TreeNode) => boolean): TreeNode[] {
    return this.model.findNodes(pred);
  }
  getAncestors(id: string): TreeNode[] {
    return this.model.getAncestors(id);
  }
  isFillerRow(node: TreeNode): boolean {
    return node.filler;
  }
  isLeafNode(id: string): boolean {
    const node = this.model.getNode(id);
    return node ? this.model.isLeafNode(node) : true;
  }
  applyTransaction(tx: TreeTransaction): TreeTransactionResult {
    return this.model.applyTransaction(tx);
  }
  applyTransactionAsync(tx: TreeTransaction): Promise<TreeTransactionResult> {
    return this.model.applyTransactionAsync(tx);
  }
  flushAsyncTransactions(): void {
    this.model.flushAsyncTransactions();
  }
  refreshNode(id: string): Promise<void> {
    return this.model.refreshNode(id);
  }
  invalidateNode(id: string): void {
    this.model.invalidateNode(id);
  }
  invalidateAll(): void {
    this.model.invalidateAll();
  }
  retryNodeLoad(id: string): Promise<void> {
    return this.model.retryNodeLoad(id);
  }
  loadMoreChildren(id: string): Promise<void> {
    return this.model.loadMoreChildren(id);
  }
  expandRow(
    id: string,
    source: 'api' | 'keyboard' | 'pointer' | 'reveal' = 'api',
  ): boolean | Promise<boolean> {
    return this.model.setExpanded(id, true, source);
  }
  collapseRow(
    id: string,
    source: 'api' | 'keyboard' | 'pointer' | 'reveal' = 'api',
  ): boolean | Promise<boolean> {
    return this.model.setExpanded(id, false, source);
  }
  toggleRow(id: string): boolean | Promise<boolean> {
    return this.model.setExpanded(id, !this.model.isExpanded(id), 'api');
  }
  isExpanded(id: string): boolean {
    return this.model.isExpanded(id);
  }
  getExpansionState() {
    return this.model.getExpansionState(this.expansion.focusedId());
  }
  restoreExpansionState(state: {
    expanded?: readonly string[];
    routes?: readonly (readonly string[])[];
  }) {
    return this.model.restoreExpansion(state);
  }
  expandAll(options?: Parameters<TreeExpansion['expandAll']>[0]) {
    return this.expansion.expandAll(options);
  }
  collapseAll(): string[] {
    return this.expansion.collapseAll();
  }
  expandSubtree(id: string, options?: { maxDepth?: number }): string[] {
    return this.expansion.expandSubtree(id, options);
  }
  collapseSubtree(id: string): string[] {
    return this.expansion.collapseSubtree(id);
  }
  cancelBulkExpand(): void {
    this.expansion.cancelBulkExpand();
  }
  revealRow(id: string, options?: Parameters<TreeExpansion['revealRow']>[1]) {
    return this.expansion.revealRow(id, options);
  }
  setExpansionState(state: { expanded?: readonly string[] }) {
    return this.expansion.setState(state);
  }
  clearPersistedExpansion(): void {
    this.expansion.clearPersisted();
  }
  reloadChildren(id: string): Promise<void> {
    return this.model.refreshNode(id);
  }
  invalidateChildren(id: string): void {
    this.model.invalidateNode(id);
  }
  retryChildren(id: string): Promise<void> {
    return this.model.retryNodeLoad(id);
  }
  /** Scrolls so that the row with this key is the first drawn row. */
  scrollToKey(key: string): void {
    const index = this.getRows().findIndex((r) => r.key === key);
    if (index < 0) return;
    this.bodyScroll = index * this.rowHeight;
    const scroller = this.shadowRoot?.querySelector<HTMLElement>('.scroller');
    if (scroller) scroller.scrollTop = this.bodyScroll;
    this.requestUpdate();
  }
  /** Field names of the shown columns, in order. */
  fieldsInOrder(): string[] {
    return this.shownColumns.map((c) => c.field);
  }
  getDirtyAggregateIds(): string[] {
    return [...this.model.dirtyAggregates];
  }
  getRecalcCount(): number {
    return this.model.recalcCount;
  }
  getChildrenCallCount(row: unknown): number {
    return this.model.childrenCalls.get(row) ?? 0;
  }

  // ---------------------------------------------------------------- render

  protected get shownColumns(): readonly TreeColumn[] {
    const cols = (this.columns ?? []).filter((c) => !c.hidden);
    if (cols.length) return cols;
    return [
      { field: this.treeColumn ?? 'name', header: this.treeColumn ?? 'Name' },
    ];
  }

  get treeField(): string {
    return this.expansion.treeField(this.shownColumns, this.columns);
  }

  /** The rows to draw; cached until the model changes. */
  getRows(): TreeRow[] {
    return this.model.rows();
  }

  protected cellText(row: unknown, field: string): string {
    const value = treeRead(row, field);
    if (value === undefined || value === null) return '';
    return treeStr(value);
  }

  protected override render(): TemplateResult {
    const rows = this.getRows();
    const cols = this.shownColumns;
    const first = Math.max(0, Math.floor(this.bodyScroll / this.rowHeight) - 5);
    const last = Math.min(rows.length, first + this.viewportRows);
    const shown = rows.slice(first, last);
    this.expansion.rendered(rows);
    this.requestRanges(rows.slice(first, last));
    return html`
      <div class="scroller" part="scroller" @scroll=${this.onScroll}>
        <div
          class="grid"
          part="grid"
          role="treegrid"
          aria-label=${this.label}
          aria-rowcount=${rows.length + 1}
          aria-colcount=${cols.length}
          @click=${this.expansion.onClick}
          @dblclick=${this.expansion.onDblClick}
          @keydown=${this.expansion.onKeydown}
          @focusin=${this.expansion.onFocusIn}
        >
          <div class="head" role="row" part="header-row">
            ${cols.map(
              (c) =>
                html`<div class="hcell" role="columnheader" part="header-cell">
                  ${c.header ?? c.field}
                </div>`,
            )}
          </div>
          <div
            role="presentation"
            data-top
            style=${cssomStyle({ 'block-size': `${first * this.rowHeight}px` })}
          ></div>
          ${repeat(
            shown,
            (r) => r.key,
            (r, i) => this.renderRow(r, cols, first + i + 2),
          )}
          <div
            role="presentation"
            style=${cssomStyle({
              'block-size': `${Math.max(0, rows.length - last) * this.rowHeight}px`,
            })}
          ></div>
          ${
            rows.length === 0
              ? html`<div class="empty" part="empty" role="row">
                  <div role="gridcell">${this.emptyText}</div>
                </div>`
              : nothing
          }
        </div>
      </div>
    `;
  }

  private rangeTimers = new Map<string, ReturnType<typeof setTimeout>>();
  private requestRanges(shown: TreeRow[]): void {
    const o = this.model.opt;
    if (!o.loadChildrenRange) return;
    const want = new Map<TreeNode, [number, number]>();
    for (const r of shown)
      if (r.kind === 'placeholder') {
        const cur = want.get(r.node);
        const i = r.posinset - 1;
        want.set(
          r.node,
          cur ? [Math.min(cur[0], i), Math.max(cur[1], i)] : [i, i],
        );
      }
    for (const [node, [lo, hi]] of want) {
      const buffer = o.rangeBuffer ?? 10;
      const total = nodeState(node).rangeTotal ?? 0;
      const start = Math.max(0, lo - buffer);
      const end = Math.min(total, hi + 1 + buffer);
      const key = `${node.id}:${start}`;
      if (this.rangeTimers.has(key)) continue;
      this.rangeTimers.set(
        key,
        setTimeout(() => {
          const slots = nodeState(node).slots ?? [];
          let a = start;
          while (a < end && slots[a]) a++;
          let b = end;
          while (b > a && slots[b - 1]) b--;
          this.rangeTimers.delete(key);
          if (a >= b) return;
          void o.loadChildrenRange!(node, a, b).then((rows) =>
            this.model.acceptRange(node, a, rows),
          );
        }, o.rangeLoadDebounceMs ?? 100),
      );
    }
  }

  private onScroll = (event: Event) => {
    this.bodyScroll = (event.target as HTMLElement).scrollTop;
    this.requestUpdate();
  };

  protected renderRow(
    row: TreeRow,
    cols: readonly TreeColumn[],
    index: number,
  ): TemplateResult {
    const node = row.node;
    const s = nodeState(node);
    const levelVars = cssomStyle({
      '--_level': String(row.level - 1),
      ...(this.indentSize !== undefined
        ? { '--_indent': `${this.indentSize}px` }
        : {}),
    });
    if (row.kind !== 'node') return this.renderNotice(row, levelVars, index);
    const expandable = this.model.isExpandable(node);
    const open = this.model.isExpanded(node.id);
    const cls = [
      'row',
      `${this.levelClassPrefix ?? 'war-tree-level-'}${row.level - 1}`,
      s.filler ? 'filler' : '',
      this.expansion.isEntering(row.key) ? 'entering' : '',
      this.expansion.isRevealed(row.key)
        ? this.expansion.reducedMotion()
          ? 'revealed static'
          : 'revealed'
        : '',
    ]
      .filter(Boolean)
      .join(' ');
    const duration = this.expandAnimation?.duration ?? 200;
    return html`<div
      class=${cls}
      part="row"
      role="row"
      data-key=${node.id}
      style=${cssomStyle({
        '--_enter-dur': this.expandAnimation ? `${duration}ms` : undefined,
        '--_enter-ease': this.expandAnimation?.easing,
      })}
      tabindex=${this.expansion.tabIndexFor(node.id)}
      aria-level=${row.level}
      aria-setsize=${row.setsize}
      aria-posinset=${row.posinset}
      aria-rowindex=${index}
      aria-expanded=${expandable ? String(open) : nothing}
      aria-busy=${s.loadState === 'loading' ? 'true' : nothing}
      aria-label=${s.filler ? this.fillerLabel(node) : nothing}
    >
      ${cols.map((c) =>
        c.field === this.treeField
          ? html`<div
              class="cell tree-cell ${c.pinned ? 'pinned' : ''}"
              role="gridcell"
              part="cell"
              data-field=${c.field}
              tabindex=${this.expansion.cellTabIndex(node.id, c.field)}
              style=${levelVars}
            >
              ${this.expansion.renderLead(row)}
              ${this.expansion.renderToggle(node, expandable, open, s.loadState)}
              <span class="label">${this.cellText(s.row, c.field)}</span>
            </div>`
          : html`<div
              class="cell ${c.pinned ? 'pinned' : ''}"
              role="gridcell"
              part="cell"
              data-field=${c.field}
              tabindex=${this.expansion.cellTabIndex(node.id, c.field)}
            >
              ${this.cellText(s.row, c.field)}
            </div>`,
      )}
    </div>`;
  }

  private fillerLabel(node: TreeNode): string {
    const last = node.id.split(this.model.opt.pathSeparator ?? '/').pop();
    return last ?? node.id;
  }

  private renderNotice(
    row: TreeRow,
    levelVars: ReturnType<typeof cssomStyle>,
    index: number,
  ): TemplateResult {
    const id = row.node.id;
    const base = html`<div
      class="row notice-row war-tree-level-${row.level - 1}"
      role="row"
      part="row"
      data-key=${row.key}
      aria-level=${row.level}
      aria-rowindex=${index}
    ></div>`;
    void base;
    const body =
      row.kind === 'placeholder'
        ? html`<span class="notice" aria-hidden="true">...</span>`
        : row.kind === 'loading'
          ? this.loadingRowTemplate
            ? this.loadingRowTemplate(row.node)
            : this.skeletonRows
              ? html`${Array.from(
                    { length: this.skeletonRows },
                    () =>
                      html`<span class="skeleton" aria-hidden="true"></span>`,
                  )}<span class="sr-only" role="status">Loading</span>`
              : html`<span class="spin" aria-hidden="true"></span>
                  <span class="notice" role="status">Loading</span>`
          : row.kind === 'error'
            ? this.errorRowTemplate
              ? this.errorRowTemplate(
                  row.node,
                  () => void this.retryNodeLoad(id),
                )
              : html`<span class="notice" role="alert">Could not load</span>
                  <button
                    type="button"
                    class="retry"
                    data-retry=${id}
                    @click=${() => void this.retryNodeLoad(id)}
                  >
                    Retry
                  </button>`
            : row.kind === 'loadMore'
              ? html`<button
                  type="button"
                  class="more"
                  data-more=${id}
                  @click=${() => void this.loadMoreChildren(id)}
                >
                  Load more
                </button>`
              : html`<span class="notice" role="status" aria-hidden="false"
                  >${this.noItemsText}</span
                >`;
    return html`<div
      class="row notice-row war-tree-level-${row.level - 1}"
      role="row"
      part="row"
      data-key=${row.key}
      data-kind=${row.kind}
      aria-level=${row.level}
      aria-rowindex=${index}
    >
      <div class="cell tree-cell" role="gridcell" style=${levelVars}>
        <span class="toggle spacer"></span>${body}
      </div>
    </div>`;
  }
}

// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging
export interface WarTreeGrid
  extends Partial<Omit<TreeOptions, 'dataMode'>>, TreeExpansionProps {
  dataMode?: TreeOptions['dataMode'];
  beforeRowExpand?: (detail: unknown) => unknown;
  beforeRowCollapse?: (detail: unknown) => unknown;
}

defineWarElement('tree-grid', WarTreeGrid);

declare global {
  interface HTMLElementTagNameMap {
    'war-tree-grid': WarTreeGrid;
  }
}
