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
import { TreeColumnsUi, type TreeColumnProps } from './tree-columns-ui.js';
import {
  TreeQuery,
  type TreeFilterDefinition,
  type TreeQueryProps,
} from './tree-query.js';
import { TreeApiState, type TreeApiProps } from './tree-api.js';
import { TreeMenu, type TreeMenuProps } from './tree-menu.js';
import { TreeCommands, type TreeCommandProps } from './tree-commands.js';
import type { TreeToolbarProps } from './features/toolbar.js';
import type { TreeStatusProps } from './features/status.js';
import { TreePlugins, type TreePluginProps } from './tree-plugins.js';
import { TreePlatform, type TreePlatformProps } from './tree-platform.js';
import { TreeAliases, type TreeAliasProps } from './tree-aliases.js';
import type { TreeRendererProps, TreeRenderers } from './features/renderers.js';
import { TreeMiddleware } from './tree-middleware.js';
import { TREE_PARTS, TreeIntl, type TreeIntlProps } from './tree-intl.js';
import { TreeQueryUi } from './tree-query-ui.js';
import {
  TreeSelection,
  type TreeCellRange,
  type TreeSelectOptions,
  type TreeSelectionProps,
} from './tree-selection.js';
import { TreeEditing, type TreeEditingProps } from './tree-editing.js';
import {
  TreeA11y,
  type TreeA11yProps,
  type TreeNavigationMode,
} from './tree-a11y.js';
import { TreeServer, type TreeServerProps } from './tree-server.js';
import {
  TreeIo,
  TreeExportError,
  type TreeExportJob,
  type TreeExportAdapter,
  type TreeExportFormat,
  type TreeExportOptions,
  type TreeExportScope,
  type TreeIoProps,
} from './tree-io.js';
import type { TreeImportOptions } from './features/importing.js';
import { defineFeatures, provideFeature } from '../../base/features.js';
import { TreePrint, type TreePrintOptions } from './tree-print.js';
import {
  TreeState,
  treeDecodeState,
  treeEncodeState,
  type TreeGridState,
  type TreeSetStateOptions,
  type TreeStatePart,
  type TreeStateProps,
} from './tree-state.js';
import {
  TreeScale,
  type TreeScaleProps,
  type TreeScrollToNodeOptions,
  type TreeViewState,
} from './tree-scale.js';
import {
  TreeRows,
  registerTreeAggregate,
  type TreeAggregateFn,
  type TreeAggregateInfo,
  type TreeRowsProps,
} from './tree-rows.js';
import { TreeEditingUi } from './tree-editing-ui.js';
import { TreeClipboard } from './tree-clipboard.js';
import {
  TreeDnd,
  type TreeDndProps,
  type TreeDropPosition,
} from './tree-dnd.js';
import {
  registerTreeColumnType,
  type TreeColumnDef,
  type TreeColumns,
  type TreeColumnType,
  type TreeDensity,
  type TreeLeaf,
} from './tree-columns.js';

export type TreeColumn = TreeColumnDef;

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

  static override features = defineFeatures({
    exporting: {
      props: { exportOptions: undefined },
      load: () => import('./features/exporting.js'),
    },
    importing: {
      props: { importOptions: undefined },
      load: () => import('./features/importing.js'),
    },
    print: {
      props: { printOptions: undefined },
      load: () => import('./features/print.js'),
    },
    renderers: {
      props: { rendererRecycling: undefined, rendererPoolSize: undefined },
      load: () => import('./features/renderers.js'),
    },
    status: {
      props: { statusBar: undefined },
      load: () => import('./features/status.js'),
    },
    toolbar: {
      props: { toolbar: undefined, toolbarRender: undefined },
      load: () => import('./features/toolbar.js'),
    },
  });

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
    ...TreeColumnsUi.properties,
    ...TreeQuery.properties,
    ...TreeSelection.properties,
    ...TreeEditing.properties,
    ...TreeDnd.properties,
    ...TreeRows.properties,
    ...TreeScale.properties,
    ...TreeServer.properties,
    ...TreeA11y.properties,
    ...TreeIntl.properties,
    ...TreeApiState.properties,
    ...TreeMenu.properties,
    ...TreeCommands.properties,
    toolbar: { attribute: false },
    toolbarRender: { attribute: false },
    statusBar: { attribute: false },
    ...TreePlugins.properties,
    ...TreePlatform.properties,
    ...TreeAliases.properties,
    rendererRecycling: { attribute: 'renderer-recycling', type: Boolean },
    rendererPoolSize: { attribute: 'renderer-pool-size', type: Number },
    exportOptions: { attribute: false },
    importOptions: { attribute: false },
    ...TreePrint.properties,
    ...TreeState.properties,
    totalRootCount: { attribute: 'total-root-count', type: Number },
  };

  declare data: readonly unknown[] | null | undefined;
  declare dataSource: unknown;
  declare columns: readonly TreeColumn[] | undefined;
  declare treeColumn: string | undefined;
  declare rowHeight: number | undefined;
  declare viewportRows: number;
  declare indentSize: number | undefined;
  declare label: string;
  declare emptyText: string;
  declare noItemsText: string;
  declare sortModel: readonly unknown[];
  declare filterModel: unknown;
  declare totalRootCount: number | undefined;

  readonly model: TreeModel;
  readonly expansion: TreeExpansion;
  readonly colsUi: TreeColumnsUi;
  readonly query: TreeQuery;
  readonly queryUi: TreeQueryUi;
  readonly selection: TreeSelection;
  readonly edit: TreeEditing;
  readonly editUi: TreeEditingUi;
  readonly clip: TreeClipboard;
  readonly dnd: TreeDnd;
  readonly rowx: TreeRows;
  readonly scale: TreeScale;
  readonly server: TreeServer;
  readonly a11y: TreeA11y;
  readonly intl: TreeIntl;
  readonly apiState: TreeApiState;
  readonly menu: TreeMenu;
  readonly commandRegistry: TreeCommands;
  get toolbarUi() {
    return this.feature<typeof import('./features/toolbar.js')>('toolbar')?.get(
      this,
    );
  }
  get statusUi() {
    return this.feature<typeof import('./features/status.js')>('status')?.get(
      this,
    );
  }
  readonly pluginHost: TreePlugins;
  readonly platform: TreePlatform;
  readonly aliases: TreeAliases;
  private rendererLoad: Promise<void> | undefined;
  get renderers(): TreeRenderers {
    return this.feature<typeof import('./features/renderers.js')>(
      'renderers',
    )?.get(this) as TreeRenderers;
  }

  protected override async getUpdateComplete(): Promise<boolean> {
    let done = await super.getUpdateComplete();
    while (this.rendererLoad) {
      await this.rendererLoad;
      done = await super.getUpdateComplete();
    }
    return done;
  }

  private ensureRenderers(): void {
    const hasRenderer = (columns: readonly TreeColumn[] | undefined): boolean =>
      !!columns?.some(
        (column) => !!column.cellRenderer || hasRenderer(column.children),
      );
    if (this.renderers || this.rendererLoad || !hasRenderer(this.columns))
      return;
    this.rendererLoad = import('./features/renderers.js')
      .then((module) => {
        provideFeature(WarTreeGrid.features.renderers, module);
      })
      .finally(() => {
        this.rendererLoad = undefined;
      });
  }
  readonly middlewareHost: TreeMiddleware;
  readonly io: TreeIo;
  get importer() {
    return this.feature<typeof import('./features/importing.js')>(
      'importing',
    )?.get(this);
  }
  readonly printer: TreePrint;
  readonly viewState: TreeState;
  private bodyScroll = 0;
  private colKeep: Set<number> | undefined;
  private lastData: readonly unknown[] | null | undefined;
  private lastKey = '';
  private unsubscribe: (() => void) | undefined;
  private sourceCancelled = false;
  private pendingFrame: ReturnType<typeof setTimeout> | undefined;
  private pendingData: unknown[] | undefined;
  protected focusedKey: string | undefined;

  constructor() {
    super();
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
    this.colsUi = new TreeColumnsUi(this);
    this.expansion = new TreeExpansion(this);
    this.query = new TreeQuery(this);
    this.queryUi = new TreeQueryUi(this, this.query);
    this.selection = new TreeSelection(this);
    this.edit = new TreeEditing(this);
    this.editUi = new TreeEditingUi(this, this.edit);
    this.clip = new TreeClipboard(this, this.edit, this.editUi);
    this.dnd = new TreeDnd(this);
    this.rowx = new TreeRows(this);
    this.scale = new TreeScale(this);
    this.server = new TreeServer(this);
    this.a11y = new TreeA11y(this);
    this.intl = new TreeIntl(this);
    this.apiState = new TreeApiState(this);
    this.commandRegistry = new TreeCommands(this);
    this.menu = new TreeMenu(this);
    this.pluginHost = new TreePlugins(this);
    this.platform = new TreePlatform(this);
    this.aliases = new TreeAliases(this);
    this.middlewareHost = new TreeMiddleware(this);
    this.io = new TreeIo(this);
    this.printer = new TreePrint(this, this.io);
    this.viewState = new TreeState(this);
  }

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    if (this.apiState?.intercept(name, detail, !!options.cancelable))
      return true;
    const ok = super.emit(name, detail, options);
    this.apiState?.record(name, detail, !!options.cancelable);
    return ok;
  }
  /** Lifecycle events of the platform layer ('ready', 'destroy', 'hydrated'). */
  announceLifecycle(name: string, detail: unknown): void {
    this.emit(name, detail, { cancelable: false });
  }
  /** Emits a queued batch event once the batch ends. */
  flushEmit(name: string, detail: unknown): void {
    super.emit(name, detail, { cancelable: false });
    this.apiState.record(name, detail, false);
  }

  // ------------------------------------------------------------ lifecycle

  protected override willUpdate(changed: PropertyValues): void {
    this.platform.gate();
    const optionChanged = OPTION_KEYS.some((key) => changed.has(key));
    this.ensureRenderers();
    this.colsUi.sync(changed);
    this.expansion.sync(changed);
    this.query.sync(changed);
    this.selection.sync(changed);
    this.edit.sync(changed);
    this.dnd.sync(changed);
    this.rowx.sync(changed);
    this.scale.sync(changed);
    this.server.sync(changed);
    this.viewState.sync(changed);
    this.a11y.sync(changed);
    this.intl.sync(changed);
    this.apiState.sync(changed);
    this.commandRegistry.sync(changed as Map<string, unknown>);
    this.toolbarUi?.sync(changed);
    this.pluginHost.sync(changed);
    this.menu.sync();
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
    this.rowx.dispose();
    this.scale.dispose();
    this.server.dispose();
    this.io.dispose();
    this.a11y.dispose();
    this.apiState.dispose();
    this.menu.dispose();
    this.toolbarUi?.dispose();
    this.statusUi?.dispose();
    this.pluginHost.dispose();
    this.platform.dispose();
    this.renderers?.dispose();
    this.viewState.dispose();
    this.sourceCancelled = true;
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    this.expansion.dispose();
    this.colsUi.dispose();
    this.query.dispose();
    this.selection.dispose();
    this.edit.dispose();
    this.dnd.dispose();
    this.queryUi.dispose();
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

  /** Registers a named aggregate usable from any column. */
  registerAggregate(name: string, fn: TreeAggregateFn): void {
    registerTreeAggregate(name, fn);
    this.rowx.refreshAggregates();
  }
  refreshAggregates(): void {
    this.rowx.refreshAggregates();
  }
  getAggregateValue(id: string, field: string): unknown {
    return this.rowx.getAggregateValue(id, field);
  }
  getAggregateInfo(id: string, field: string): TreeAggregateInfo | undefined {
    return this.rowx.getAggregateInfo(id, field);
  }
  pinRow(id: string, side: 'top' | 'bottom' = 'top'): boolean {
    return this.rowx.pinRow(id, side);
  }
  unpinRow(id: string): boolean {
    return this.rowx.unpinRow(id);
  }
  getRowPath(id: string): string {
    return this.rowx.getRowPath(id);
  }
  toggleDetail(id: string, open?: boolean): boolean {
    return this.rowx.toggleDetail(id, open);
  }
  isDetailOpen(id: string): boolean {
    return this.rowx.isDetailOpen(id);
  }

  get scrollTop(): number {
    return this.bodyScroll;
  }
  setScrollTop(top: number, behavior: 'instant' | 'smooth' = 'instant'): void {
    this.bodyScroll = top;
    this.scale.touchAnchor();
    const scroller = this.shadowRoot?.querySelector<HTMLElement>('.scroller');
    if (scroller) {
      if (behavior === 'smooth' && typeof scroller.scrollTo === 'function')
        scroller.scrollTo({ top, behavior });
      else scroller.scrollTop = top;
    }
    this.requestUpdate();
  }
  getRenderedRowRange(): { first: number; last: number } {
    return this.scale.getRenderedRowRange();
  }
  get virtualScrollHeight(): number {
    return this.scale.virtualScrollHeight;
  }
  setRowHeight(height: number): Promise<void> {
    return this.scale.setRowHeight(height);
  }
  getRenderedColumnRange(): { first: number; last: number } {
    return this.scale.getRenderedColumnRange();
  }
  getFlatRowCount(): number {
    return this.scale.getFlatRowCount();
  }
  get flattenStats() {
    return this.scale.flattenStats;
  }
  setNodeExpanded(id: string, open: boolean) {
    return this.scale.setNodeExpanded(id, open);
  }
  toggleNode(id: string) {
    return this.scale.toggleNode(id);
  }
  expandToLevel(
    level: number,
    options?: { signal?: AbortSignal; chunkSize?: number },
  ) {
    return this.scale.expandToLevel(level, options);
  }
  scrollToNode(
    id: string,
    options?: TreeScrollToNodeOptions,
  ): Promise<boolean> {
    return this.scale.scrollToNode(id, options);
  }
  ensureNodeVisible(id: string): Promise<boolean> {
    return this.scale.ensureNodeVisible(id);
  }
  getViewState(): TreeViewState {
    return this.scale.getViewState();
  }
  setViewState(
    state: TreeViewState,
    options?: { strategy?: 'anchor' | 'pixel' },
  ) {
    return this.scale.setViewState(state, options);
  }
  get focusedNode(): TreeNode | undefined {
    return this.scale.focusedNode;
  }
  setFocusedNode(id: string): Promise<boolean> {
    return this.scale.setFocusedNode(id);
  }
  navigateToNextVisible(direction: 1 | -1 = 1): string | undefined {
    return this.scale.navigateToNextVisible(direction);
  }

  // ------------------------------------------------- export, import, state
  private exportJob<T>(
    run: (
      exporter: import('./features/exporting.js').TreeExport,
    ) => import('./tree-io.js').TreeExportJob<T>,
  ) {
    const generation = this.io.generation;
    let inner: import('./tree-io.js').TreeExportJob<T> | undefined;
    let cancelled = false;
    const loaded = this.feature<typeof import('./features/exporting.js')>(
      'exporting',
    );
    // Already loaded: start at once, as the grid always did.
    if (loaded) return run(loaded.get(this, this.io));
    const job = import('./features/exporting.js').then((module) => {
      if (this.io.generation !== generation)
        throw new TreeExportError('destroyed', 'the grid was removed');
      provideFeature(WarTreeGrid.features.exporting, module);
      inner = run(module.get(this, this.io));
      if (cancelled) inner.cancel?.();
      return inner;
    }) as import('./tree-io.js').TreeExportJob<T>;
    job.cancel = () => {
      cancelled = true;
      inner?.cancel?.();
    };
    return job;
  }
  export(format: TreeExportFormat, options?: TreeExportOptions): TreeExportJob {
    return this.exportJob((io) => io.export(format, options));
  }
  exportCsv(options?: TreeExportOptions) {
    return this.exportJob((io) => io.exportCsv(options));
  }
  exportJson(options?: TreeExportOptions) {
    return this.exportJob((io) => io.exportJson(options));
  }
  exportExcel(options?: TreeExportOptions) {
    return this.exportJob((io) => io.exportExcel(options));
  }
  exportPdf(options?: TreeExportOptions) {
    return this.exportJob((io) => io.exportPdf(options));
  }
  getExportRows(scope?: TreeExportScope, options?: TreeExportOptions) {
    return this.io.getExportRows(scope, options);
  }
  registerExportAdapter(format: string, adapter: TreeExportAdapter): void {
    this.io.registerExportAdapter(format, adapter);
  }
  private async loadImporter() {
    const module = await import('./features/importing.js');
    provideFeature(WarTreeGrid.features.importing, module);
    return module.get(this);
  }
  async importJson(source: unknown, options?: TreeImportOptions) {
    return (await this.loadImporter()).importJson(source, options);
  }
  async importCsv(source: string, options?: TreeImportOptions) {
    return (await this.loadImporter()).importCsv(source, options);
  }
  async importPreview(
    source: string,
    options?: TreeImportOptions & { format?: 'csv' | 'json' },
  ) {
    return (await this.loadImporter()).importPreview(source, options);
  }
  getImportReport(page?: { page?: number; pageSize?: number }) {
    return (
      this.importer?.getImportReport(page) ?? {
        inserted: 0,
        updated: 0,
        skipped: 0,
        errors: 0,
        total: 0,
        pages: 1,
        page: page?.page ?? 0,
        issues: [],
      }
    );
  }
  exportImportReportCsv(): string {
    return (
      this.importer?.exportImportReportCsv() ?? 'line,field,value,code,message'
    );
  }
  print(options?: TreePrintOptions) {
    return this.printer.print(options);
  }
  buildPrintHtml(options?: TreePrintOptions) {
    return this.printer.buildHtml(options);
  }
  getState(parts?: readonly TreeStatePart[]) {
    return this.viewState.getState(parts);
  }
  setState(state: TreeGridState | string, options?: TreeSetStateOptions) {
    return this.viewState.setState(state, options);
  }
  encodeState(state: TreeGridState): string {
    return treeEncodeState(state);
  }
  decodeState(text: string): TreeGridState {
    return treeDecodeState(text);
  }
  flushPersistedState(): Promise<boolean> {
    return this.viewState.flushPersist();
  }
  clearPersistedState(): Promise<void> {
    return this.viewState.clearPersistedState();
  }
  get exportAnnouncement(): string {
    return this.io.announcement;
  }

  refreshServerData(): Promise<void> {
    return this.server.refreshServerData();
  }
  purgeInfiniteCache(): void {
    this.server.purgeInfiniteCache();
  }
  getPerfMetrics() {
    return this.server.getPerfMetrics();
  }
  runBenchmark(preset: string, frames?: number, scale?: number) {
    return this.server.runBenchmark(preset, frames, scale);
  }
  runTask<T>(
    kind: string,
    payload: unknown,
    local: (payload: unknown) => T | Promise<T>,
  ) {
    return this.server.runTask(kind, payload, local);
  }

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
    return this.server.loadMore(id);
  }
  expandRow(
    id: string,
    source: 'api' | 'keyboard' | 'pointer' | 'reveal' = 'api',
  ): boolean | Promise<boolean> {
    if (!this.a11y.expandRowChecked(id)) return false;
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
    this.bodyScroll = this.colsUi.heights(this.getRows()).offset(index);
    const scroller = this.shadowRoot?.querySelector<HTMLElement>('.scroller');
    if (scroller) scroller.scrollTop = this.bodyScroll;
    this.requestUpdate();
  }
  // ---------------------------------------------------- sort and filter API

  getSortModel() {
    return this.query.getSortModel();
  }
  setSortModel(model: readonly unknown[]): boolean {
    return this.query.setSortModel(model, 'api');
  }
  clearSort(): boolean {
    return this.query.clearSort();
  }
  getFilterModel() {
    return this.query.getFilterModel();
  }
  setFilterModel(model: unknown): boolean {
    return this.query.setFilterModel(model, 'api');
  }
  clearFilters(): boolean {
    return this.query.clearFilters();
  }
  registerFilter(name: string, definition: TreeFilterDefinition): void {
    this.query.registerFilter(name, definition);
  }
  refreshFilters(): void {
    this.query.refreshFilters();
  }
  searchNext(): boolean {
    return this.query.searchNext();
  }
  searchPrevious(): boolean {
    return this.query.searchPrevious();
  }
  get activeMatch() {
    return this.query.activeMatch;
  }
  getMatchCount() {
    return this.query.getMatchCount();
  }
  getNodeMatchCount(id: string) {
    return this.query.getNodeMatchCount(id);
  }
  rowFilterState(id: string) {
    return this.query.rowState(id);
  }
  cancelRequest(): void {
    this.query.cancelRequest();
  }
  retryQuery(): Promise<void> {
    return this.query.retryQuery();
  }
  // ------------------------------------------------------- selection API

  selectRows(keys: readonly string[], options?: TreeSelectOptions) {
    return this.selection.selectRows(keys, options);
  }
  deselectRows(keys: readonly string[], options?: TreeSelectOptions) {
    return this.selection.deselectRows(keys, options);
  }
  toggleRowSelection(key: string, options?: TreeSelectOptions) {
    return this.selection.toggleRow(key, options);
  }
  setSelection(keys: readonly string[], options?: TreeSelectOptions) {
    return this.selection.setSelection(keys, options);
  }
  clearSelection(): boolean {
    return this.selection.clearSelection();
  }
  selectSubtree(id: string, options?: TreeSelectOptions) {
    return this.selection.selectSubtree(id, options);
  }
  isRowSelected(key: string): boolean {
    return this.selection.isRowSelected(key);
  }
  getSelectedKeys(options?: { includeHidden?: boolean }) {
    return this.selection.getSelectedKeys(options);
  }
  getSelectedRows(options?: { includeHidden?: boolean }) {
    return this.selection.getSelectedRows(options);
  }
  getCheckState(key: string) {
    return this.selection.getCheckState(key);
  }
  indeterminateKeys() {
    return this.selection.indeterminateKeys();
  }
  selectAll(options?: Parameters<TreeSelection['selectAll']>[0]) {
    return this.selection.selectAll(options);
  }
  deselectAll(options?: Parameters<TreeSelection['deselectAll']>[0]) {
    return this.selection.deselectAll(options);
  }
  getSelectionModel() {
    return this.selection.getSelectionModel();
  }
  getSelectionState() {
    return this.selection.getSelectionState();
  }
  setSelectionState(
    state: unknown,
    options?: { unknownKeys?: 'ignore' | 'keep' | 'report' },
  ) {
    return this.selection.setSelectionState(state, options);
  }
  resolveSelection(options?: { load?: boolean }) {
    return this.selection.resolveSelection(options);
  }
  getSelectionSummary(
    options?: Parameters<TreeSelection['getSelectionSummary']>[0],
  ) {
    return this.selection.getSelectionSummary(options);
  }
  getSelectedDescendantCount(id: string) {
    return this.selection.getSelectedDescendantCount(id);
  }
  expandToSelection() {
    return this.selection.expandToSelection();
  }
  selectCell(rowKey: string, columnId: string, options?: { toggle?: boolean }) {
    this.selection.selectCell(rowKey, columnId, options);
  }
  getSelectedCells() {
    return this.selection.getSelectedCells();
  }
  addRange(range: TreeCellRange) {
    this.selection.addRange(range);
  }
  clearRanges() {
    this.selection.clearRanges();
  }
  getSelectedRanges() {
    return this.selection.getSelectedRanges();
  }
  setCascadeMode(
    mode: 'cascade' | 'independent',
    options: {
      direction?: 'both' | 'down' | 'up';
      onChange?: 'keep' | 'recompute' | 'clear';
    } = {},
  ): void {
    const keys = this.selection.getSelectedKeys();
    this.cascadeMode = mode;
    if (options.direction) this.cascadeDirection = options.direction;
    if (options.onChange === 'clear') this.selection.clearSelection('mode');
    else if (options.onChange === 'recompute')
      this.selection.setSelection(keys, { source: 'mode', cascade: false });
    this.requestUpdate();
  }

  // ------------------------------------------------------------ editing API
  startCellEdit(id: string, column: string): boolean {
    return this.editUi.startCell(id, column);
  }
  stopCellEdit(): boolean | Promise<boolean> {
    return this.editUi.stopCell();
  }
  cancelCellEdit(): boolean {
    return this.editUi.cancelCell();
  }
  startRowEdit(id: string): boolean {
    return this.editUi.startRow(id);
  }
  commitRowEdit(id: string): boolean | Promise<boolean> {
    return this.editUi.commitRow(id);
  }
  cancelRowEdit(id: string): boolean {
    return this.editUi.cancelRow(id);
  }
  focusCell(id: string, column: string): boolean {
    if (this.editUi.focusCell(id, column)) {
      this.expansion.setFocus(id, column);
      this.emit('cell-focus', { rowId: id, colId: column, source: 'api' });
      return true;
    }
    return this.a11y.focusCell(id, column);
  }
  get focusedCell() {
    return this.a11y.focusedCell;
  }
  setNavigationMode(mode: TreeNavigationMode): void {
    this.a11y.setNavigationMode(mode);
  }
  announce(
    message: string,
    politeness: 'polite' | 'assertive' = 'polite',
  ): void {
    this.a11y.say(message, 'custom', politeness);
  }
  getRowAriaAttributes(id: string) {
    return this.a11y.getRowAriaAttributes(id);
  }
  getAccessibilityTree() {
    return this.a11y.getAccessibilityTree();
  }
  get expandedRowIds(): string[] {
    return this.a11y.expandedRowIds;
  }
  openKeyboardHelp(): void {
    this.a11y.openKeyboardHelp();
  }
  closeKeyboardHelp(): void {
    this.a11y.closeKeyboardHelp();
  }
  getKeyBindings() {
    return this.a11y.getKeyBindings();
  }
  moveRow(
    id: string,
    targetId: string,
    position?: 'before' | 'after' | 'inside',
  ) {
    return this.a11y.moveRow(id, targetId, position);
  }
  getMoveAvailability(
    id: string,
    action: 'up' | 'down' | 'indent' | 'outdent',
  ) {
    return this.a11y.getMoveAvailability(id, action);
  }
  get effectiveMotion() {
    return this.a11y.effectiveMotion();
  }
  formatMessage(
    template: string,
    vars?: Record<string, string | number>,
    options?: { escape?: boolean },
  ) {
    return this.intl.formatMessage(template, vars, options);
  }
  registerIcon(name: string, source: Parameters<TreeIntl['registerIcon']>[1]) {
    this.intl.registerIcon(name, source);
  }
  exportThemeCss(selector?: string) {
    return this.intl.exportThemeCss(selector);
  }
  importThemeCss(css: string) {
    return this.intl.importThemeCss(css);
  }
  getContrastReport() {
    return this.intl.contrastReport();
  }
  getParts() {
    return TREE_PARTS;
  }
  getComputedTokens() {
    return this.intl.getComputedTokens();
  }
  getKeyMap() {
    return this.intl.keyMap();
  }
  getLogicalScroll() {
    return this.intl.logicalScroll();
  }
  setLogicalScroll(distance: number) {
    this.intl.setLogicalScroll(distance);
  }
  setLocale(locale: string) {
    this.intl.setLocale(locale);
  }
  get api() {
    return this.apiState.api;
  }
  getMessage(key: string, vars?: Record<string, string | number>) {
    return this.intl.getMessage(key, vars);
  }
  runA11yAudit(options?: Parameters<TreeA11y['runA11yAudit']>[0]) {
    return this.a11y.runA11yAudit(options);
  }
  exportA11yReport(format?: 'json' | 'csv' | 'markdown') {
    return this.a11y.exportA11yReport(format);
  }
  getPendingChanges() {
    return this.edit.getPendingChanges();
  }
  saveBatch(): boolean {
    return this.editUi.saveBatch();
  }
  discardBatch(): boolean {
    return this.editUi.discardBatch();
  }
  get hasPendingChanges(): boolean {
    return this.edit.hasPendingChanges();
  }
  getValidationErrors() {
    return this.edit.getValidationErrors();
  }
  revalidateNode(id: string) {
    return this.edit.revalidateNode(id);
  }
  isDirty(): boolean {
    return this.edit.isDirty();
  }
  getDirtyNodes(): string[] {
    return this.edit.getDirtyNodes();
  }
  getChangeSet() {
    return this.edit.getChangeSet();
  }
  markClean(): void {
    this.edit.markClean();
  }
  undo(): boolean {
    return this.edit.undo();
  }
  redo(): boolean {
    return this.edit.redo();
  }
  canUndo(): boolean {
    return this.edit.canUndo();
  }
  canRedo(): boolean {
    return this.edit.canRedo();
  }
  beginTransaction(): void {
    this.edit.beginTransaction();
  }
  endTransaction(): void {
    this.edit.endTransaction();
  }
  clearHistory(): void {
    this.edit.clearHistory();
  }
  addChild(parentId: string, data?: Record<string, unknown>) {
    return this.edit.addChild(parentId, data);
  }
  addSibling(
    refId: string,
    position: 'before' | 'after' = 'after',
    data?: Record<string, unknown>,
  ) {
    return this.edit.addSibling(refId, position, data);
  }
  deleteNode(id: string): boolean | Promise<boolean> {
    return this.edit.deleteNode(id);
  }
  deleteNodes(ids: readonly string[]): boolean | Promise<boolean> {
    return this.edit.deleteNodes(ids);
  }
  retrySave(opId?: number): number {
    return this.edit.retrySave(opId);
  }
  rollbackNode(id: string): number {
    return this.edit.rollbackNode(id);
  }
  copySelection(options?: Parameters<TreeClipboard['copySelection']>[0]) {
    return this.clip.copySelection(options);
  }
  pasteNodes(
    payload: string,
    targetId: string | null,
    options?: Parameters<TreeClipboard['pasteNodes']>[2],
  ) {
    return this.clip.pasteNodes(payload, targetId, options);
  }
  pasteCells(
    text: string,
    startId: string,
    startColumn: string,
    options?: Parameters<TreeClipboard['pasteCells']>[3],
  ) {
    return this.clip.pasteCells(text, startId, startColumn, options);
  }

  // ----------------------------------------------------------- drag and drop API
  moveNodes(
    ids: readonly string[],
    targetId: string,
    position: TreeDropPosition,
    options?: Parameters<TreeDnd['moveNodes']>[3],
  ) {
    return this.dnd.moveNodes(ids, targetId, position, options);
  }
  canMoveNodes(
    ids: readonly string[],
    targetId: string,
    position: TreeDropPosition,
  ) {
    return this.dnd.canMoveNodes(ids, targetId, position);
  }
  undoMove(): boolean {
    return this.dnd.undoMove();
  }
  redoMove(): boolean {
    return this.dnd.redoMove();
  }
  batchMoves(fn: () => void | Promise<void>) {
    return this.dnd.batchMoves(fn);
  }
  getDropPosition(targetId: string, fraction: number) {
    return this.dnd.getDropPosition(targetId, fraction);
  }
  getNodeIndex(id: string): number {
    return this.dnd.getNodeIndex(id);
  }
  getNodeLevel(id: string): number {
    return this.dnd.getNodeLevel(id);
  }
  isDescendantOf(id: string, ancestorId: string): boolean {
    return this.dnd.isDescendantOf(id, ancestorId);
  }
  getDraggedNodes() {
    return this.dnd.getDraggedNodes();
  }
  cancelDrag(reason?: Parameters<TreeDnd['cancelDrag']>[0]): boolean {
    return this.dnd.cancelDrag(reason);
  }
  enterMoveMode(id: string): boolean {
    return this.dnd.enterMoveMode(id);
  }
  exitMoveMode(commit = false): boolean {
    return this.dnd.exitMoveMode(commit);
  }
  transferNodes(
    ids: readonly string[],
    other: WarTreeGrid,
    targetId: string,
    position: TreeDropPosition,
    options?: { effect?: 'move' | 'copy' },
  ) {
    return this.dnd.transferNodes(ids, other, targetId, position, options);
  }
  get pendingMoveCount(): number {
    return this.dnd.pendingMoves;
  }
  goToPage(page: number): void {
    this.page = Math.max(0, page);
    this.emit('page-changed', {
      page: this.page,
      pageSize: this.pageSize ?? 25,
    });
  }

  private onGridClick = (event: MouseEvent): void => {
    this.expansion.onClick(event);
    const target = event.target as HTMLElement;
    if (this.editUi.onClick(event)) return;
    if (target.closest('input,select,textarea,[data-custom-editor]')) return;
    const row = target.closest<HTMLElement>('.row[data-key]');
    if (!row || target.closest('[data-toggle],[data-select]')) return;
    const id = row.dataset['key']!;
    if (row.dataset['sticky']) {
      this.scale.onStickyClick(id);
      return;
    }
    const cell = target.closest<HTMLElement>('.cell[data-field]');
    if (this.selection.unit !== 'row') {
      if (cell) this.selection.onCellClick(event, id, cell.dataset['field']!);
      return;
    }
    this.selection.onRowClick(event, id);
  };
  private onGridKey = (event: KeyboardEvent): void => {
    if (
      this.menu.onKeydown(event) ||
      this.commandRegistry.onKeydown(event) ||
      this.a11y.onKeydown(event) ||
      this.rowx.onKeydown(event) ||
      this.scale.onKeydown(event) ||
      this.dnd.onKeydown(event) ||
      this.editUi.onKeydown(event) ||
      this.clip.onKeydown(event)
    )
      return;
    this.selection.onKeydown(event);
    this.expansion.onKeydown(event);
  };
  private onGridDbl = (event: MouseEvent): void => {
    if (this.editUi.onDblClick(event)) return;
    this.expansion.onDblClick(event);
  };
  private onGridFocus = (event: FocusEvent): void => {
    this.expansion.onFocusIn(event);
    this.rowx.onFocusIn(event);
    const fr = (event.target as HTMLElement).closest<HTMLElement>(
      '.row[data-key]',
    );
    if (fr) this.scale.noteFocus(fr.dataset['key']!);
    const row = (event.target as HTMLElement).closest<HTMLElement>(
      '.row[data-key]',
    );
    if (row) this.selection.onFocusIn(row.dataset['key']!);
  };
  private onGridDown = (event: MouseEvent): void => {
    const cell = (event.target as HTMLElement).closest<HTMLElement>(
      '.cell[data-field]',
    );
    const row = (event.target as HTMLElement).closest<HTMLElement>(
      '.row[data-key]',
    );
    if (cell && row)
      this.selection.onCellDown(
        event,
        row.dataset['key']!,
        cell.dataset['field']!,
      );
  };
  private onGridOver = (event: MouseEvent): void => {
    const cell = (event.target as HTMLElement).closest<HTMLElement>(
      '.cell[data-field]',
    );
    const row = (event.target as HTMLElement).closest<HTMLElement>(
      '.row[data-key]',
    );
    if (cell && row)
      this.selection.onCellOver(row.dataset['key']!, cell.dataset['field']!);
  };

  /** Marks the search matches inside a custom cell renderer. */
  highlight(text: string): unknown {
    return this.query.highlight(text);
  }

  /** Field names of the shown columns, in order. */
  fieldsInOrder(): string[] {
    return this.colsUi.cols.leaves().map((l) => l.id);
  }
  // --- columns (A03)
  static registerColumnType(
    name: string,
    type: TreeColumnType,
    options: { override?: boolean } = {},
  ): boolean {
    return registerTreeColumnType(name, type, {
      ...options,
      warn: (m) => devWarn('war-tree-grid', m, true),
    });
  }
  setColumnWidth(id: string, width: number): number {
    return this.colsUi.cols.setWidth(
      id,
      width,
      this.resizeMode ?? 'expand',
      this.colsUi.width(),
    );
  }
  getColumnLayout() {
    const { widths, scroll } = this.colsUi.layout();
    return { widths: Object.fromEntries(widths), scroll };
  }
  autoSizeColumn(id: string): number {
    return this.colsUi.autoSizeColumn(id);
  }
  autoSizeColumns(): Promise<Record<string, number>> {
    return this.colsUi.autoSizeColumns();
  }
  moveColumn(id: string, index: number): boolean {
    const from = this.colsUi.cols.siblingIds(id).indexOf(id);
    this.colsUi.fire('column-reorder-start', { id, from });
    const ok = this.colsUi.cols.move(id, index);
    this.colsUi.fire('column-reorder-end', { id, from, to: ok ? index : from });
    return ok;
  }
  pinColumn(id: string, side: 'left' | 'right' = 'left'): void {
    this.colsUi.pin(id, side);
  }
  unpinColumn(id: string): void {
    this.colsUi.cols.unpin(id);
  }
  setColumnVisible(id: string, visible: boolean): boolean {
    return this.colsUi.cols.setVisible(id, visible);
  }
  showColumnChooser(open = true): void {
    this.colsUi.chooserOpen = open;
    this.requestUpdate();
  }
  toggleColumnGroup(id: string): boolean {
    return this.colsUi.cols.toggleGroup(id);
  }
  getColumnState() {
    return this.colsUi.cols.getState();
  }
  applyColumnState(state: unknown) {
    return this.colsUi.cols.applyState(state);
  }
  resetColumnState(): void {
    this.colsUi.cols.reset();
  }
  getFooterValues(): Record<string, unknown> {
    return this.colsUi.getFooterValues(this.getRows());
  }
  refreshRowHeights(): void {
    this.colsUi.refreshRowHeights();
  }
  resetRowHeights(): void {
    this.colsUi.resetRowHeights();
  }
  scrollToRow(index: number): void {
    const key = this.getRows()[index]?.key;
    if (key) this.scrollToKey(key);
  }
  registerDensity(name: string, density: TreeDensity): void {
    this.colsUi.registerDensity(name, density);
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

  /** Definitions of the visible leaf columns, in display order. */
  protected get shownColumns(): readonly TreeColumn[] {
    return this.colsUi.cols.leaves().map((l) => ({ ...l.def, id: l.id }));
  }

  protected get checkboxFirst(): boolean {
    return this.checkboxColumnPosition !== 'afterTree';
  }

  /** The id of the column that draws the tree. */
  get treeField(): string {
    const leaves = this.colsUi.cols.leaves();
    const all = this.colsUi.cols.leaves(true);
    const named = (x?: string) =>
      all.find((l) => l.id === x || l.field === x)?.id;
    const wanted =
      named(this.treeColumn) ?? all.find((l) => l.def.isTreeColumn)?.id;
    return this.expansion.treeField(
      leaves.map((l) => l.id),
      all.map((l) => l.id),
      wanted,
    );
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

  protected override firstUpdated(): void {
    this.colsUi.firstRender();
  }

  protected override updated(): void {
    this.colsUi.measure();
    this.colsUi.maybeAutoSizeOnLoad();
    this.query.afterUpdate();
    this.editUi.afterUpdate();
    this.rowx.afterUpdate();
    this.scale.afterUpdate();
    this.server.endRender();
    this.server.autoLoadMore();
    this.viewState.afterUpdate();
    this.a11y.update();
    this.a11y.afterUpdate();
    this.intl.afterUpdate();
    this.apiState.afterUpdate();
    this.menu.afterUpdate();
    this.toolbarUi?.afterUpdate();
    this.statusUi?.afterUpdate();
    this.platform.afterUpdate();
  }

  protected override render(): TemplateResult {
    this.server.beginRender();
    const allRows = this.server.infinite
      ? this.server.infiniteRows()
      : this.getRows();
    const rows = this.scale.pageRows(allRows);
    const ui = this.colsUi;
    const { widths } = ui.layout();
    const leaves = ui.cols.leaves();
    const total = leaves.reduce((a, l) => a + (widths.get(l.id) ?? 0), 0);
    const heights = ui.heights(rows);
    const { first, last } = this.scale.window(rows, heights, this.bodyScroll);
    this.scale.note(first, last, heights.total);
    this.server.requestWindow(first, last);
    const sticky = this.scale.stickyRows(rows, this.bodyScroll, heights);
    this.colKeep = this.scale.columnWindow(
      leaves,
      widths,
      this.colsUi.scrollLeft,
    );
    const shown = rows.slice(first, last);
    this.expansion.rendered(rows);
    this.rowx.prepare(rows, leaves);
    const pinTop = this.rowx.pinnedRows('top');
    const pinBottom = this.rowx.pinnedRows('bottom');
    const rowBase = 2 + (this.filterRow ? 1 : 0);
    this.requestRanges(shown);
    const density = ui.densityPreset();
    const template = leaves.map((l) => `${widths.get(l.id) ?? 0}px`).join(' ');
    const rtl = ui.rtl;
    return html`
      ${this.renderFeature('toolbar', 'top')}${this.queryUi.renderSearch()}
      <div
        class="scroller"
        part="scroller"
        dir=${this.layoutDirection ?? nothing}
        lang=${this.intl.locale}
        style=${cssomStyle({
          '--war-grid-row-height': `${ui.baseRowHeight}px`,
          '--war-grid-cell-padding': density
            ? `${density.cellPadding}px`
            : undefined,
          '--_target': density ? `${density.target}px` : undefined,
        })}
        data-scrolled=${
          ui.scrolledX && this.pinnedShadow !== false ? 'true' : nothing
        }
        @scroll=${this.onScroll}
      >
        <div
          class="grid"
          part="grid"
          role="treegrid"
          aria-label=${this.a11y.gridLabel()}
          aria-roledescription=${this.intl.resolve('roleDescription') ?? nothing}
          aria-description=${this.a11y.describedBy() ?? nothing}
          aria-multiselectable=${this.a11y.multiselectable() ?? nothing}
          aria-rowcount=${this.a11y.rowCountAttr(rows.length + (this.filterRow ? 1 : 0) + pinTop.length + pinBottom.length, 1)}
          aria-colcount=${leaves.length}
          style=${cssomStyle({
            '--_cols': template,
            'inline-size': `${total}px`,
          })}
          @click=${this.onGridClick}
          @mousedown=${this.onGridDown}
          @mouseover=${this.onGridOver}
          @mouseup=${() => this.selection.onCellUp()}
          @dblclick=${this.onGridDbl}
          @focusout=${(e: FocusEvent) => {
            this.editUi.onFocusOut(e);
            if (!e.relatedTarget) this.dnd.onBlur();
            this.rowx.onFocusOut();
            this.scale.onFocusOut(e);
          }}
          @pointerover=${(e: PointerEvent) => this.rowx.onOver(e)}
          @pointerout=${(e: PointerEvent) => this.rowx.onOut(e)}
          @pointerdown=${(e: PointerEvent) => {
            this.menu.onPointerDown(e);
            this.dnd.onPointerDown(e);
          }}
          @pointermove=${(e: PointerEvent) => this.dnd.onPointerMove(e)}
          @pointerup=${(e: PointerEvent) => {
            this.menu.cancelPress();
            this.dnd.onPointerUp(e);
          }}
          @pointercancel=${() => {
            this.menu.cancelPress();
            this.dnd.onPointerCancel();
          }}
          @dragover=${(e: DragEvent) => this.dnd.onDragOver(e)}
          @drop=${(e: DragEvent) => void this.dnd.onDrop(e)}
          @dragstart=${(e: DragEvent) => this.dnd.onDragStart(e)}
          @dragend=${(e: DragEvent) => this.dnd.onDragEnd(e)}
          @keydown=${this.onGridKey}
          @contextmenu=${this.menu.onContextMenu}
          @focusin=${this.onGridFocus}
        >
          ${this.renderHeader(leaves, widths)}
          ${this.renderSummary('top', leaves, widths)}
          ${
            sticky.length
              ? html`<div class="sticky-block" role="presentation">
                  ${sticky.map((r, i) =>
                    this.renderRow(r, leaves, widths, rowBase + i, 'sticky', i),
                  )}
                </div>`
              : nothing
          }
          ${
            pinTop.length
              ? html`<div
                  class="rg pinned pinned-top"
                  role="rowgroup"
                  aria-label=${this.getMessage('pinnedRows')}
                  data-region="top"
                >
                  ${pinTop.map((r, i) =>
                    this.renderRow(r, leaves, widths, rowBase + i, 'top'),
                  )}
                </div>`
              : nothing
          }
          <div class="rg" role="rowgroup" part="body">
            <div
              role="presentation"
              data-top
              style=${cssomStyle({ 'block-size': `${heights.offset(first)}px` })}
            ></div>
            ${repeat(
              shown,
              (r) => r.key,
              (r, i) =>
                this.renderRow(
                  r,
                  leaves,
                  widths,
                  first + i + rowBase + pinTop.length,
                  r.key.startsWith('ctx:') ? 'context' : undefined,
                ),
            )}
            <div
              role="presentation"
              style=${cssomStyle({
                'block-size': `${Math.max(0, heights.total - heights.offset(last))}px`,
              })}
            ></div>
          </div>
          ${this.server.renderStatus()}
          ${
            rows.length === 0 &&
            !this.server.loading &&
            this.server.loadError === undefined
              ? this.query.filterActive()
                ? this.queryUi.renderEmpty()
                : html`<div class="empty" part="empty" role="row">
                    <div role="gridcell">
                      ${
                        this.emptyTemplate
                          ? this.intl.runTemplate(
                              'empty',
                              undefined,
                              [rows.length],
                              () =>
                                this.emptyTemplate!(
                                  this.intl.templateContext(),
                                ),
                              this.getMessage('noRows'),
                            )
                          : html`<slot name="empty"
                              >${this.emptyText !== 'No data' ? this.emptyText : this.getMessage('noRows')}</slot
                            >`
                      }
                    </div>
                  </div>`
              : nothing
          }
          ${
            pinBottom.length
              ? html`<div
                  class="rg pinned pinned-bottom"
                  role="rowgroup"
                  aria-label=${this.getMessage('pinnedRows')}
                  data-region="bottom"
                >
                  ${pinBottom.map((r, i) =>
                    this.renderRow(
                      r,
                      leaves,
                      widths,
                      rowBase + pinTop.length + rows.length + i,
                      'bottom',
                    ),
                  )}
                </div>`
              : nothing
          }
          ${this.renderFooter(leaves, widths, rows)}
        </div>
        ${this.rowx.renderTip()}${this.server.renderOverlay()}
        ${ui.chooserOpen ? this.renderChooser() : nothing}
        ${this.queryUi.renderMenu(leaves, widths)}${this.menu.render()}
      </div>
      ${this.renderFeature('status')}${this.renderFeature('toolbar', 'bottom')}${this.dnd.renderPreview()}${this.dnd.renderLive()}${this.editUi.renderBar()}${this.selection.renderSummary()}${this.selection.renderPager()}${this.queryUi.renderLive()}${this.selection.renderLive()}${this.rowx.renderLive()}${this.io.renderLive()}${this.a11y.renderLive()}${this.a11y.renderHelp()}
    `;
    void rtl;
  }

  private pinStyle(
    leaves: readonly TreeLeaf[],
    widths: Map<string, number>,
    index: number,
  ): { cls: string; style: Record<string, string> } {
    const cols = this.colsUi.cols;
    const side = cols.pinOf(leaves[index]!.id);
    if (!side) return { cls: '', style: {} };
    let offset = 0;
    const range =
      side === 'left'
        ? leaves.slice(0, index)
        : leaves.slice(index + 1).reverse();
    for (const l of range)
      if (cols.pinOf(l.id) === side) offset += widths.get(l.id) ?? 0;
    const edge =
      side === 'left'
        ? cols.pinOf(leaves[index + 1]?.id ?? '') !== 'left'
        : cols.pinOf(leaves[index - 1]?.id ?? '') !== 'right';
    return {
      cls: `pinned pinned-${side}${edge ? ' pinned-edge' : ''}`,
      style: {
        [side === 'left' ? 'inset-inline-start' : 'inset-inline-end']:
          `${offset}px`,
      },
    };
  }

  private renderHeader(
    leaves: readonly TreeLeaf[],
    widths: Map<string, number>,
  ): TemplateResult {
    const ui = this.colsUi;
    const { cells, depth } = ui.cols.groupCells(widths);
    const rowsCount = depth + 1;
    const headH = this.headerRowHeight;
    const rowStyle = cssomStyle({
      '--_head-h': typeof headH === 'number' ? `${headH}px` : undefined,
    });
    const rowsOut: TemplateResult[] = [];
    for (let r = 0; r < rowsCount; r++) {
      const groups = cells.filter((c) => c.depth === r);
      const own = leaves
        .map((l, i) => ({ l, i }))
        .filter(({ l }) => l.path.length === r);
      rowsOut.push(
        html`<div
          class="hrow"
          role="row"
          aria-rowindex=${r + 1}
          style=${rowStyle}
        >
          ${groups.map((g) => this.renderGroupCell(g, r))}
          ${own
            .filter(({ i }) => !this.colKeep || this.colKeep.has(i))
            .map(({ l, i }) =>
              this.renderHeaderCell(l, i, leaves, widths, r, rowsCount),
            )}
        </div>`,
      );
    }
    return html`<div
      class="head ${headH === 'auto' ? 'auto' : ''}"
      role="rowgroup"
      part="header"
      @pointerdown=${ui.onPointerDown}
      @pointermove=${ui.onPointerMove}
      @pointerup=${ui.onPointerUp}
      @keydown=${ui.onKeyDown}
      @dblclick=${ui.onDblClick}
    >
      ${rowsOut}
      ${
        this.filterRow
          ? this.queryUi.renderFilterRow(
              leaves,
              (i) => this.pinStyle(leaves, widths, i),
              rowsCount + 1,
            )
          : nothing
      }
    </div>`;
  }

  private renderGroupCell(
    g: ReturnType<TreeColumns['groupCells']>['cells'][number],
    row: number,
  ): TemplateResult {
    const ui = this.colsUi;
    const collapsed = ui.cols.collapsed.has(g.id);
    return html`<div
      class="hcell group ${g.def.headerClass ?? ''}"
      role="columnheader"
      data-col=${g.id}
      data-group
      tabindex="0"
      aria-colspan=${g.span}
      aria-expanded=${g.def.collapsible ? String(!collapsed) : nothing}
      style=${cssomStyle({
        'grid-column': `${g.start + 1} / span ${g.span}`,
        'grid-row': String(row + 1),
      })}
    >
      <span class="label">${g.def.header ?? g.id}</span>
      ${
        g.def.collapsible
          ? html`<button
              type="button"
              class="group-toggle"
              data-group-toggle=${g.id}
              aria-label=${this.getMessage(collapsed ? 'expandGroup' : 'collapseGroup')}
              @click=${() => ui.cols.toggleGroup(g.id)}
            >
              ${collapsed ? '+' : '-'}
            </button>`
          : nothing
      }
    </div>`;
  }

  private renderHeaderCell(
    leaf: TreeLeaf,
    index: number,
    leaves: readonly TreeLeaf[],
    widths: Map<string, number>,
    row: number,
    rows: number,
  ): TemplateResult {
    const ui = this.colsUi;
    const def = ui.cols.resolved(leaf.def);
    const pin = this.pinStyle(leaves, widths, index);
    let content: unknown = def.header ?? leaf.id;
    if (def.headerTemplate) {
      try {
        content = def.headerTemplate({
          column: leaf.def,
          sort: this.sortModel.find(
            (s) => (s as { colId?: string }).colId === leaf.id,
          ),
          filter: this.filterModel,
          groupPath: leaf.path,
          ...this.intl.templateContext(),
        });
      } catch (error) {
        devWarn(
          'war-tree-grid',
          `header template of "${leaf.id}" threw: ${String(error)}`,
          true,
        );
        content = def.header ?? leaf.id;
      }
    }
    const width = widths.get(leaf.id) ?? 0;
    const target = ui.dropTarget === leaf.id;
    const qa = this.queryUi.headerAttrs(
      leaf.id,
      typeof def.header === 'string' ? def.header : leaf.id,
    );
    return html`<div
      class="hcell ${pin.cls} ${def.headerClass ?? ''} ${target ? 'drop' : ''}"
      role="columnheader"
      part="header-cell"
      data-col=${leaf.id}
      data-align=${ui.cols.alignOf(leaf.def)}
      tabindex="0"
      title=${def.headerTooltip ?? nothing}
      aria-sort=${qa.ariaSort ?? nothing}
      aria-label=${qa.name ?? nothing}
      aria-description=${qa.description ?? this.rowx.headerDescription(leaf.def) ?? nothing}
      data-sortable=${qa.sortable ? '' : nothing}
      @click=${(e: MouseEvent) => this.queryUi.onHeaderClick(e, leaf.id)}
      @keydown=${(e: KeyboardEvent) => {
        if (!this.menu.onHeaderKey(e, leaf.id))
          this.queryUi.onHeaderKey(e, leaf.id);
      }}
      aria-colindex=${index + 1}
      style=${cssomStyle({
        'grid-column': String(index + 1),
        'grid-row': `${row + 1} / span ${rows - row}`,
        ...pin.style,
      })}
    >
      ${leaf.id === this.treeField ? this.selection.headerCheckbox() : nothing}<span
        class="label"
        >${content}</span
      >
      ${this.queryUi.renderSortMark(leaf.id)}${
        this.menu.columnMenuEnabled
          ? this.menu.renderButton(
              leaf.id,
              typeof def.header === 'string' ? def.header : leaf.id,
            )
          : this.queryUi.renderMenuButton(
              leaf.id,
              typeof def.header === 'string' ? def.header : leaf.id,
            )
      }
      ${
        def.resizable !== false && this.resizable !== false
          ? html`<span
              class="resize"
              role="separator"
              aria-orientation="vertical"
              aria-label=${this.getMessage('resizeColumn', { column: def.header ?? leaf.id })}
              aria-valuenow=${Math.round(width)}
              aria-valuemin=${ui.cols.minOf(def)}
              tabindex="0"
              data-resize=${leaf.id}
            ></span>`
          : nothing
      }
    </div>`;
  }

  private footCell(
    leaves: readonly TreeLeaf[],
    widths: Map<string, number>,
    i: number,
    content: unknown,
    header?: string,
  ): TemplateResult {
    const l = leaves[i]!;
    const pin = this.pinStyle(leaves, widths, i);
    return html`<div
      class="fcell ${pin.cls}"
      role=${header ? 'rowheader' : 'gridcell'}
      scope=${header ? 'row' : nothing}
      data-col=${l.id}
      data-align=${this.colsUi.cols.alignOf(l.def)}
      style=${cssomStyle(pin.style)}
    >
      ${content}
    </div>`;
  }

  private renderSummary(
    where: 'top' | 'bottom',
    leaves: readonly TreeLeaf[],
    widths: Map<string, number>,
  ): unknown {
    const list =
      (this.summaryPosition ?? 'bottom') === where
        ? (this.summaryRows ?? [])
        : [];
    if (!list.length) return nothing;
    const body = list.map(
      (sr, ri) =>
        html`<div
          class="foot sum"
          role="row"
          part="summary-row"
          data-summary=${sr.id}
          data-index=${ri}
        >
          ${leaves.map((l, i) =>
            i === 0
              ? this.footCell(leaves, widths, i, sr.label, sr.label)
              : this.footCell(
                  leaves,
                  widths,
                  i,
                  this.rowx.summaryContent(l.def, sr),
                ),
          )}
        </div>`,
    );
    return where === 'top'
      ? html`<div
          class="rg sumtop"
          role="rowgroup"
          aria-label=${this.getMessage('summary')}
        >
          ${body}
        </div>`
      : body;
  }

  private renderFooter(
    leaves: readonly TreeLeaf[],
    widths: Map<string, number>,
    rows: TreeRow[],
  ): unknown {
    const bottom = this.renderSummary('bottom', leaves, widths);
    if (!this.showFooter && bottom === nothing) return nothing;
    const ui = this.colsUi;
    const rx = this.rowx;
    let foot: unknown = nothing;
    if (this.showFooter) {
      const data = ui.footerRows(rows);
      const count = Math.max(
        1,
        rx.footerRowCount(),
        ...leaves.map((l) =>
          Array.isArray(l.def.aggregate) ? l.def.aggregate.length : 1,
        ),
      );
      foot = Array.from(
        { length: count },
        (_, r) =>
          html`<div class="foot" role="row" part="footer">
            ${leaves.map((l, i) => {
              if (rx.hasFooterAggregate(l.def)) {
                const spec = rx.footerSpecs(l.def)[r];
                return this.footCell(
                  leaves,
                  widths,
                  i,
                  spec === undefined ? '' : rx.footerContent(l.def, spec),
                );
              }
              const values = (
                Array.isArray(l.def.aggregate)
                  ? l.def.aggregate
                  : [l.def.aggregate]
              ).map((_a, k) => ui.cols.aggregateOf(l.def, data, k));
              const value = values[r];
              const content = l.def.footerTemplate
                ? l.def.footerTemplate({ column: l.def, values, rows: data })
                : value === undefined
                  ? ''
                  : ui.cols.text({ ...l.def, valueGetter: () => value }, {});
              return this.footCell(
                leaves,
                widths,
                i,
                i === 0 && r === 0 && this.footerLabel && content === ''
                  ? this.footerLabel
                  : content,
              );
            })}
          </div>`,
      );
    }
    return html`<div
      class="rg totals"
      role="rowgroup"
      aria-label=${this.getMessage('totals')}
      tabindex="-1"
      data-totals
    >
      ${foot}${bottom}
    </div>`;
  }

  private renderChooser(): TemplateResult {
    const ui = this.colsUi;
    const opts = this.columnChooser ?? {};
    const items = ui.cols.chooserItems(ui.chooserQuery);
    return html`<div
      class="chooser"
      role="dialog"
      aria-label=${this.getMessage('columns')}
      data-position=${opts.position ?? 'right'}
    >
      ${
        opts.searchable
          ? html`<input
              type="search"
              class="chooser-search"
              aria-label=${this.getMessage('searchColumns')}
              .value=${ui.chooserQuery}
              @input=${(e: Event) => {
                ui.chooserQuery = (e.target as HTMLInputElement).value;
                this.requestUpdate();
              }}
            />`
          : nothing
      }
      <ul>
        ${items.map(
          (item) =>
            html`<li data-depth=${item.depth}>
              <label>
                <input
                  type="checkbox"
                  data-chooser=${item.id}
                  .checked=${item.state === 'all'}
                  .indeterminate=${item.state === 'some'}
                  @change=${(e: Event) => {
                    const ok = ui.cols.setVisible(
                      item.id,
                      (e.target as HTMLInputElement).checked,
                    );
                    if (!ok) this.requestUpdate();
                  }}
                />
                ${item.label}${item.byGroup ? ' (hidden by group)' : ''}
              </label>
            </li>`,
        )}
      </ul>
    </div>`;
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
    const el = event.target as HTMLElement;
    this.bodyScroll = el.scrollTop;
    this.colsUi.onScrollX(el.scrollLeft);
    this.scale.onScroll(el.scrollTop);
    this.apiState.scrolled();
    this.requestUpdate();
  };

  protected renderRow(
    row: TreeRow,
    leaves: readonly TreeLeaf[],
    widths: Map<string, number>,
    index: number,
    region?: 'top' | 'bottom' | 'context' | 'sticky',
    stickyIndex = 0,
  ): TemplateResult {
    const node = row.node;
    const s = nodeState(node);
    const rx = this.rowx;
    const rr = rx.rowRules(row);
    const pinSide = region ? undefined : rx.pinnedSide(node.id);
    const ph = this.scale.placeholders;
    const fw = rx.fullWidth(node);
    const ui = this.colsUi;
    const levelVars = cssomStyle({
      '--_level': String(row.level - 1),
      ...(this.indentSize !== undefined
        ? { '--_indent': `${this.indentSize}px` }
        : {}),
    });
    const height = ui.heightOf(row, index - 2);
    const heightStyle: Record<string, string> =
      this.rowHeightMode === 'auto'
        ? { 'min-block-size': `${height}px` }
        : { 'block-size': `${height}px` };
    if (row.kind !== 'node')
      return this.renderNotice(row, levelVars, index, heightStyle);
    const expandable = this.model.isExpandable(node);
    const open = this.model.isExpanded(node.id);
    const fstate = this.query.rowState(node.id);
    const sel = this.selection;
    const selOn = sel.mode !== 'none' && sel.unit === 'row';
    const checked = selOn && sel.getCheckState(node.id) === 'checked';
    const label0 = this.cellText(s.row, this.treeField);
    const badge = this.queryUi.badge(node.id, open);
    const activeMatch = this.query.activeMatch.id === node.id;
    const cls = [
      'row',
      `${this.levelClassPrefix ?? 'war-tree-level-'}${row.level - 1}`,
      s.filler ? 'filler' : '',
      region === 'top' || region === 'bottom' ? 'pinned-row' : '',
      region === 'context' ? 'ancestor-context' : '',
      region === 'sticky' ? 'sticky-row' : '',
      this.scale.highlightId === node.id ? 'flash-target' : '',
      pinSide ? 'pin-placeholder' : '',
      rr.cls,
      this.intl.rowClassOf(s.row, node.id, row.level - 1),
      this.levelTint ? 'tinted' : '',
      checked ? 'selected' : '',
      fstate === 'context' && this.query.isContext(node.id)
        ? (this.contextRowClass ?? 'war-context-row')
        : '',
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
    const spans = ui.spanMap(s.row, leaves);
    const treeId = this.treeField;
    const viewRow = this.edit.viewRow(node.id, s.row);
    const rowEx = this.editUi.rowExtras(node.id);
    const dnd = this.dnd.rowState(node.id);
    const tokens = this.intl.rowTokens(s.row, node.id, row.level - 1);
    const cells: TemplateResult[] = [];
    let flash = false;
    for (let i = 0; i < (fw ? 0 : leaves.length); i++) {
      const leaf = leaves[i]!;
      if (this.colKeep && !this.colKeep.has(i)) continue;
      const def = ui.cols.resolved(leaf.def);
      const span = spans.get(i) ?? 1;
      const pin = this.pinStyle(leaves, widths, i);
      const value = ui.cols.valueOf(leaf.def, viewRow);
      const ctx = {
        row: viewRow,
        value,
        level: row.level - 1,
        isExpanded: open,
        hasChildren: expandable,
        column: leaf.def,
        highlight: (text: string) => this.query.highlight(text),
        ...this.intl.templateContext(),
      };
      const extra =
        typeof def.cellClass === 'function'
          ? def.cellClass(ctx)
          : (def.cellClass ?? '');
      const isTree = leaf.id === treeId;
      const st = this.editUi.cellState(node.id, leaf.id, leaf.def);
      const agg = rx.aggregateOf(node, leaf.def);
      if (agg && rx.flash.has(node.id)) flash = true;
      const mg = rx.mergeOf(row.key, leaf.id);
      const rules = rx.cellRules(
        leaf.def,
        node,
        agg ? agg.value : value,
        !!agg,
        row.level - 1,
      );
      const loc = this.edit.displayLocale(leaf.def);
      const editorKind =
        this.edit.mode === 'none' ? undefined : this.edit.editorOf(leaf.def);
      const colEditable =
        (leaf.def as { editable?: boolean }).editable === true;
      const base: unknown =
        mg?.role === 'cont'
          ? ''
          : agg
            ? rx.render(leaf.def, agg, node)
            : st.editing !== undefined
              ? this.editUi.renderEditor(node, leaf.id, leaf.def)
              : colEditable && editorKind === 'checkbox'
                ? this.editUi.renderCheckbox(node.id, leaf.id)
                : loc
                  ? this.edit.format(leaf.def, value)
                  : def.cellTemplate || def.cellRenderer
                    ? ph
                      ? (this.cellRendererPlaceholder?.({
                          column: leaf.def,
                          row: viewRow,
                        }) ?? html`<span class="ph" aria-hidden="true"></span>`)
                      : this.intl.runTemplate(
                          `${node.id}|${leaf.id}`,
                          viewRow,
                          [value, ctx.level, open, expandable],
                          () =>
                            def.cellTemplate
                              ? def.cellTemplate(ctx)
                              : html`${this.renderers.slot(
                                  def.cellRenderer!,
                                  ctx,
                                )}`,
                          this.query.highlight(ui.cols.text(leaf.def, viewRow)),
                        )
                    : def.type === 'boolean'
                      ? html`<span
                          class="bool"
                          role="img"
                          aria-label=${this.getMessage(value ? 'yes' : 'no')}
                          data-value=${String(!!value)}
                          >${this.intl.icon(value ? 'check' : 'cross') ?? (value ? '✓' : '✗')}</span
                        >`
                      : this.query.highlight(ui.cols.text(leaf.def, viewRow));
      const content = rules.marks.length ? html`${base}${rules.marks}` : base;
      const tpl =
        isTree && region === 'context' && this.ancestorContextRowRenderer
          ? this.ancestorContextRowRenderer(node, row.level - 1)
          : isTree && st.editing === undefined && !agg
            ? rx.templateFor(node, row.level - 1)
            : undefined;
      const num = isTree && rx.numberingOn() ? rx.getRowPath(node.id) : '';
      cells.push(
        html`<div
          class="cell ${isTree ? 'tree-cell' : ''} ${pin.cls} ${extra} ${
            def.wrapText ? 'wrap' : ''
          } ${agg ? rx.aggregateClasses(leaf.def) : ''} ${rules.cls} ${
            mg ? 'merged-' + mg.role : ''
          }"
          role=${(isTree && num) || leaf.id === this.a11y.rowHeaderField() ? 'rowheader' : 'gridcell'}
          part=${isTree ? 'cell tree-cell' : 'cell'}
          aria-colindex=${i + 1}
          aria-colspan=${span > 1 ? String(span) : nothing}
          aria-rowspan=${mg?.role === 'first' ? String(mg.n) : nothing}
          aria-description=${agg ? rx.describe(leaf.def, agg) : nothing}
          aria-busy=${agg?.stale ? 'true' : nothing}
          data-mismatch=${agg?.mismatch ? '' : nothing}
          data-aggregate=${agg ? agg.fn : nothing}
          aria-describedby=${rx.tipFor(node.id, leaf.id) ?? nothing}
          data-field=${leaf.id}
          dir=${isTree ? nothing : (this.intl.contentDir(def) ?? nothing)}
          data-align=${ui.cols.alignOf(leaf.def)}
          tabindex=${this.expansion.cellTabIndex(node.id, leaf.id)}
          aria-readonly=${st.readonly ?? nothing}
          aria-invalid=${agg?.error ? 'true' : (st.invalid ?? nothing)}
          data-editing=${st.editing ?? nothing}
          data-editable=${st.editable ?? nothing}
          data-dirty=${st.dirty ?? nothing}
          data-pending=${st.pending ?? nothing}
          data-batch-pending=${st.batch ?? nothing}
          title=${st.title ?? (agg && this.aggregateLabelMode === 'tooltip' ? rx.describe(leaf.def, agg) : nothing)}
          aria-selected=${sel.unit !== 'row' && sel.mode !== 'none' ? String(sel.cellSelected(node.id, leaf.id)) : nothing}
          style=${cssomStyle({
            ...(span > 1
              ? { 'grid-column': `${i + 1} / span ${span}` }
              : this.colKeep
                ? { 'grid-column': String(i + 1) }
                : {}),
            ...pin.style,
            ...rules.style,
            ...(leaf.def as { tokens?: Record<string, string> }).tokens,
            ...tokens.row,
            ...(isTree
              ? { '--_level': String(this.intl.indentLevel(row.level - 1)) }
              : {}),
            ...(isTree && this.indentSize !== undefined
              ? { '--_indent': `${this.indentSize}px` }
              : {}),
          })}
        >
          ${
            isTree
              ? html`${this.intl.levelBadge(row.level - 1)}${this.dnd.renderHandle(node.id)}${this.checkboxFirst ? sel.checkbox(node.id, label0) : nothing}${this.expansion.renderLead(row)}${this.expansion.renderToggle(
                    node,
                    expandable,
                    open,
                    s.loadState,
                  )}${rx.renderToggle(node)}${
                    num
                      ? html`<span class="rownum" part="row-number"
                          >${num}</span
                        >`
                      : nothing
                  }${
                    pinSide
                      ? html`<span
                          class="pin-mark"
                          role="img"
                          aria-label=${this.getMessage('pinned')}
                          >⚲</span
                        >`
                      : nothing
                  }<span
                    class="label"
                    dir=${this.intl.contentDir(def) ?? nothing}
                    >${tpl ?? content}</span
                  >${this.editUi.cellExtras(node.id, leaf.id)}${this.editUi.renderRowActions(node.id)}${
                    badge
                      ? html`<span class="count-badge" part="count-badge"
                          >${badge}</span
                        >`
                      : nothing
                  }${sel.indicator(node.id, open)}${this.checkboxFirst ? nothing : sel.checkbox(node.id, label0)}`
              : html`${content}${this.editUi.cellExtras(node.id, leaf.id)}${i === leaves.length - 1 ? this.editUi.renderRowActions(node.id) : nothing}`
          }
        </div>`,
      );
      i += span - 1;
    }
    if (fw) {
      const treeLeaf = leaves.find((l) => l.id === treeId) ?? leaves[0]!;
      cells.push(
        html`<div
          class="cell tree-cell fw"
          role="gridcell"
          part="cell"
          data-field=${treeLeaf.id}
          aria-colindex="1"
          aria-colspan=${String(leaves.length)}
          tabindex=${this.expansion.cellTabIndex(node.id, treeLeaf.id)}
          style=${cssomStyle({
            'grid-column': '1 / -1',
            '--_level': String(row.level - 1),
            ...(this.indentSize !== undefined
              ? { '--_indent': `${this.indentSize}px` }
              : {}),
          })}
        >
          ${this.expansion.renderLead(row)}${this.expansion.renderToggle(
            node,
            expandable,
            open,
            s.loadState,
          )}<span class="label">${rx.fullWidthContent(row)}</span>
        </div>`,
      );
    }
    void levelVars;
    return html`<div
        class=${cls + (flash ? ' agg-flash' : '')}
        part=${this.intl.rowParts(expandable, open, checked, row.level - 1)}
        role="row"
        data-key=${region === 'context' ? row.key : node.id}
        data-context=${region === 'context' ? 'true' : nothing}
        data-sticky=${region === 'sticky' ? 'true' : nothing}
        style=${cssomStyle({
          '--_sticky-i': region === 'sticky' ? String(stickyIndex) : undefined,
          '--_enter-dur': this.expandAnimation ? `${duration}ms` : undefined,
          '--_enter-ease': this.expandAnimation?.easing,
          ...heightStyle,
          ...rr.style,
          ...tokens.level,
          ...tokens.row,
          ...(this.levelTint
            ? {
                '--_tint': `${Math.min(30, (row.level - 1) * this.levelTint)}%`,
              }
            : {}),
        })}
        data-region=${region ?? nothing}
        data-pinned=${pinSide ?? nothing}
        aria-description=${rr.description ?? this.a11y.rowDescription(row) ?? nothing}
        tabindex=${region === 'context' || region === 'sticky' ? '-1' : this.expansion.tabIndexFor(node.id)}
        aria-level=${this.a11y.levelOf(row)}
        aria-setsize=${this.a11y.setsizeOf(row)}
        aria-posinset=${row.posinset}
        aria-rowindex=${index}
        aria-expanded=${expandable ? String(open) : nothing}
        draggable=${this.externalDragEnabled ? 'true' : nothing}
        data-dragging=${dnd.dragging ?? nothing}
        data-drop=${dnd.drop ?? nothing}
        data-drop-invalid=${dnd.invalid ?? nothing}
        data-dirty=${rowEx.dirty ?? nothing}
        data-dirty-descendant=${rowEx.ancestor ?? nothing}
        data-filter-state=${fstate === 'none' ? nothing : fstate}
        data-active-match=${activeMatch ? '' : nothing}
        aria-selected=${selOn ? String(checked) : nothing}
        aria-busy=${s.loadState === 'loading' ? 'true' : nothing}
        aria-label=${s.filler ? this.fillerLabel(node) : (this.a11y.rowLabel(row) ?? nothing)}
      >
        ${cells}${this.dnd.renderIndicator(node.id)}
      </div>
      ${region ? nothing : rx.renderDetail(row, label0 || node.id)}`;
  }

  private fillerLabel(node: TreeNode): string {
    const last = node.id.split(this.model.opt.pathSeparator ?? '/').pop();
    return last ?? node.id;
  }

  private renderNotice(
    row: TreeRow,
    levelVars: ReturnType<typeof cssomStyle>,
    index: number,
    heightStyle: Record<string, string>,
  ): TemplateResult {
    void heightStyle;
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
          ? this.loadingRowTemplate || this.loadingTemplate
            ? (this.loadingRowTemplate ?? this.loadingTemplate)!(row.node)
            : this.skeletonRows
              ? html`${Array.from(
                    { length: this.skeletonRows },
                    () =>
                      html`<span class="skeleton" aria-hidden="true"></span>`,
                  )}<span class="sr-only" role="status"
                    >${this.getMessage('loadingText')}</span
                  >`
              : html`<span class="spin" aria-hidden="true"></span>
                  <span class="notice" role="status"
                    >${this.getMessage('loadingText')}</span
                  >`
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
                  Load
                  more${this.server.remaining(id) === undefined ? '' : ` (${this.server.remaining(id)} remaining)`}
                </button>`
              : html`<span class="notice" role="status" aria-hidden="false"
                  >${this.noItemsText !== 'No items' ? this.noItemsText : this.getMessage('noItems')}</span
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
  extends
    Partial<Omit<TreeOptions, 'dataMode'>>,
    TreeExpansionProps,
    TreeColumnProps,
    TreeQueryProps,
    TreeSelectionProps,
    TreeEditingProps,
    TreeDndProps,
    TreeRowsProps,
    TreeScaleProps,
    TreeServerProps,
    TreeIoProps,
    TreeA11yProps,
    TreeIntlProps,
    TreeApiProps,
    TreeMenuProps,
    TreeCommandProps,
    TreeToolbarProps,
    TreeStatusProps,
    TreePluginProps,
    TreePlatformProps,
    TreeAliasProps,
    TreeRendererProps,
    TreeStateProps {
  importOptions?: TreeImportOptions;
  printOptions?: TreePrintOptions;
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
