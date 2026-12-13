/**
 * Public API layer of war-tree-grid (A13): controlled and uncontrolled state,
 * the imperative handle, events with before-guards, menus, commands, state
 * persistence, batches, plugins and middleware.
 */
import { type PropertyDeclarations, type PropertyValues } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import { nodeState, type TreeTransaction } from './tree-model.js';
import type { Plugin, TreeApiExtensions } from './tree-plugins.js';

export interface ExpansionChangeDetail {
  nextKeys: string[];
  key: string | undefined;
  expanded: boolean | undefined;
  source: 'user' | 'api' | 'keyboard';
}
export interface SelectionChangeDetail {
  nextKeys: string[];
  added: string[];
  removed: string[];
  source: string;
}

/** A read-only view of a node. */
export interface ApiNode {
  readonly key: string;
  readonly data: unknown;
  readonly level: number;
  readonly isLeaf: boolean;
  readonly visibleIndex: number;
  readonly parentKey: string | undefined;
}

/** The imperative handle: one object with every grid operation. */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type, @typescript-eslint/no-unsafe-declaration-merging
export interface TreeApi extends TreeApiExtensions {}
// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging
export class TreeApi {
  constructor(
    private readonly grid: WarTreeGrid,
    private readonly state: TreeApiState,
  ) {}

  /** False after the grid left the document; calls then warn and do nothing. */
  private live(method: string): boolean {
    if (this.grid.isConnected) return true;
    devWarn(
      'war-tree-grid',
      `api.${method}() called after the grid was destroyed; ignored`,
      true,
    );
    return false;
  }

  private get g(): WarTreeGrid & TreeApiProps {
    return this.grid;
  }

  // ------------------------------------------------------------ selection
  selectNode(key: string): boolean {
    return this.live('selectNode') && this.pick([key], 'select');
  }
  deselectNode(key: string): boolean {
    return this.live('deselectNode') && this.pick([key], 'deselect');
  }
  /** Selects the keys in one change; single mode keeps only the last key. */
  selectNodes(keys: readonly string[]): boolean {
    if (!this.live('selectNodes')) return false;
    let list = keys;
    if (this.grid.selectionMode === 'single' && keys.length > 1) {
      devWarn(
        'war-tree-grid',
        'selectNodes() with several keys in single selection mode: selecting the last key only',
        true,
      );
      list = keys.slice(-1);
    }
    return this.pick(list, 'select');
  }
  private pick(keys: readonly string[], op: 'select' | 'deselect'): boolean {
    const known = keys.filter((k) => this.grid.getNodeById(k));
    if (!known.length) return false;
    if (op === 'select')
      void this.grid.selectRows(known, { source: 'api' } as never);
    else void this.grid.deselectRows(known, { source: 'api' } as never);
    return true;
  }
  selectAll(options?: { scope?: 'all' | 'filtered' | 'currentPage' }): boolean {
    return this.live('selectAll') && this.grid.selectAll(options);
  }
  deselectAll(options?: {
    scope?: 'all' | 'filtered' | 'currentPage';
  }): boolean {
    return this.live('deselectAll') && this.grid.deselectAll(options);
  }
  /** Selects the visible rows between two keys, inclusive. */
  selectRange(from: string, to: string): boolean {
    if (!this.live('selectRange')) return false;
    const keys = this.grid.getRows().map((r) => r.key);
    const a = keys.indexOf(from);
    const b = keys.indexOf(to);
    if (a < 0 || b < 0) return false;
    return this.pick(keys.slice(Math.min(a, b), Math.max(a, b) + 1), 'select');
  }
  getSelectedKeys(): string[] {
    return this.getSelectedNodes().map((n) => n.key);
  }
  /** Selected nodes in tree (depth-first) order. */
  getSelectedNodes(): ApiNode[] {
    const chosen = new Set(this.grid.getSelectedKeys());
    const out: ApiNode[] = [];
    this.grid.forEachNode((n) => {
      if (chosen.has(n.id)) out.push(this.view(n));
    });
    return out;
  }
  /** True, false, or null when a cascading parent is partly selected. */
  isSelected(key: string): boolean | null {
    const s = this.grid.getCheckState(key);
    return s === 'checked' ? true : s === 'indeterminate' ? null : false;
  }
  /** A frozen view of a node. */
  view(node: {
    id: string;
    row: unknown;
    level: number;
    parent?: { id: string };
  }): ApiNode {
    const visible = this.grid.getRows().findIndex((r) => r.key === node.id);
    return Object.freeze({
      key: node.id,
      data: node.row,
      level: node.level,
      isLeaf: this.grid.isLeafNode(node.id),
      visibleIndex: visible,
      parentKey: node.parent?.id,
    });
  }

  // ----------------------------------------------------------------- events
  private wrappers = new Map<string, Map<unknown, EventListener>>();
  /** Adds a listener; the returned function removes it. */
  on(name: string, listener: (event: TreeGridEvent) => void): () => void {
    const wrapped: EventListener = (e) => {
      try {
        listener(this.state.toEvent(name, e as CustomEvent));
      } catch (error) {
        console.error(error);
      }
    };
    const byFn: Map<unknown, EventListener> =
      this.wrappers.get(name) ?? new Map<unknown, EventListener>();
    byFn.set(listener, wrapped);
    this.wrappers.set(name, byFn);
    this.grid.addEventListener(`war-${name}`, wrapped);
    return () => this.off(name, listener);
  }
  off(name: string, listener: (event: TreeGridEvent) => void): void {
    const wrapped = this.wrappers.get(name)?.get(listener);
    if (!wrapped) return;
    this.grid.removeEventListener(`war-${name}`, wrapped);
    this.wrappers.get(name)!.delete(listener);
  }
  once(name: string, listener: (event: TreeGridEvent) => void): () => void {
    const off = this.on(name, (e) => {
      off();
      listener(e);
    });
    return off;
  }
  addEventListener(
    name: string,
    listener: (event: TreeGridEvent) => void,
  ): void {
    this.on(name, listener);
  }
  removeEventListener(
    name: string,
    listener: (event: TreeGridEvent) => void,
  ): void {
    this.off(name, listener);
  }
  /** The last 100 events, newest last. */
  getEventLog(): readonly TreeGridEvent[] {
    return this.state.log.slice();
  }
  getEventCatalogue(): readonly TreeEventDoc[] {
    return TREE_EVENT_CATALOGUE;
  }

  // --------------------------------------------------------------- refresh
  /** Re-renders the templates of the given cells only. */
  refreshCells(
    options: { keys?: readonly string[]; columns?: readonly string[] } = {},
  ): void {
    if (!this.live('refreshCells')) return;
    this.grid.intl.invalidateTemplates(options.keys, options.columns);
    this.grid.requestUpdate();
  }
  refreshRows(keys: readonly string[]): void {
    this.refreshCells({ keys });
  }
  /** Re-renders everything. */
  redraw(): void {
    if (!this.live('redraw')) return;
    this.grid.intl.invalidateTemplates();
    this.grid.requestUpdate();
  }
  /** Runs sort and filter again over the current data. */
  reapplyModels(): void {
    if (!this.live('reapplyModels')) return;
    this.grid.query.version++;
    this.grid.requestUpdate();
  }
  /** Reloads the children of a lazy node; rejects when the load fails. */
  async reloadChildren(key: string): Promise<void> {
    if (!this.live('reloadChildren')) return;
    await this.grid.reloadChildren(key);
    const node = this.grid.getNodeById(key);
    if (node && nodeState(node).loadState === 'error')
      throw new Error(
        String(
          (nodeState(node).error as Error | undefined)?.message ??
            `could not load children of ${key}`,
        ),
      );
  }
  /** Replaces the data; with preserveState the expansion and selection of surviving keys stay. */
  async setRowData(
    data: readonly unknown[],
    options: { preserveState?: boolean } = {},
  ): Promise<void> {
    if (!this.live('setRowData')) return;
    const expanded = this.grid.getExpansionState().expanded;
    const selected = this.grid.getSelectedKeys();
    this.grid.data = data;
    await this.grid.updateComplete;
    if (options.preserveState) {
      this.state.silently(() => {
        this.grid.setExpansionState({
          expanded: expanded.filter((k) => this.grid.getNodeById(k)),
        });
        void this.grid.setSelection(
          selected.filter((k) => this.grid.getNodeById(k)),
        );
      });
      await this.grid.updateComplete;
    }
    this.g.onRowDataUpdated?.({
      added: 0,
      updated: 0,
      removed: 0,
      moved: 0,
      source: 'setRowData',
    });
  }
  /** Adds, updates and removes rows; one onRowDataUpdated reports the summary. */
  applyTransaction(tx: TreeTransaction): RowDataUpdate {
    if (!this.live('applyTransaction'))
      return {
        added: 0,
        updated: 0,
        removed: 0,
        moved: 0,
        source: 'transaction',
      };
    let txn = tx;
    const ok = this.grid.middlewareHost.runSync(
      'transaction',
      tx,
      (t) => (txn = t as TreeTransaction),
    );
    if (!ok)
      return {
        added: 0,
        updated: 0,
        removed: 0,
        moved: 0,
        source: 'transaction',
      };
    const r = this.grid.applyTransaction(txn);
    const summary: RowDataUpdate = {
      added: r.added.length,
      updated: r.updated.length,
      removed: r.removed.length,
      moved: r.moved.length,
      source: 'transaction',
    };
    this.g.onRowDataUpdated?.(summary);
    return summary;
  }

  // ---------------------------------------------------------------- editing
  /** Starts editing a cell; false when it is not editable. */
  showContextMenu(
    key: string,
    columnId?: string,
    point?: { x: number; y: number },
  ): Promise<boolean> {
    return this.live('showContextMenu')
      ? this.grid.menu.show(key, columnId, point)
      : Promise.resolve(false);
  }
  registerCommand(command: import('./tree-commands.js').Command): () => void {
    return this.grid.commandRegistry.register(command);
  }
  unregisterCommand(id: string): boolean {
    return this.grid.commandRegistry.unregister(id);
  }
  executeCommand(
    id: string,
    context?: Partial<import('./tree-commands.js').CommandContext>,
  ): Promise<unknown> {
    return this.grid.commandRegistry.execute(id, context);
  }
  canExecute(
    id: string,
    context?: Partial<import('./tree-commands.js').CommandContext>,
  ): boolean {
    return this.grid.commandRegistry.canExecute(id, context);
  }
  showColumnMenu(
    columnId: string,
    point?: { x: number; y: number },
  ): Promise<boolean> {
    return this.live('showColumnMenu')
      ? this.grid.menu.showColumn(columnId, point)
      : Promise.resolve(false);
  }
  hideColumnMenu(): void {
    if (this.grid.menu.open?.column) this.grid.menu.close();
  }
  getStatusPanel(
    id: string,
  ): { id: string; label: string; value: string } | undefined {
    return this.grid.statusUi.getPanel(id);
  }
  getState(slices?: readonly import('./tree-state.js').GridStateSlice[]) {
    return this.grid.viewState.getState(slices);
  }
  setState(
    state: import('./tree-state.js').TreeGridState | string,
    options?: { slices?: readonly import('./tree-state.js').GridStateSlice[] },
  ) {
    return this.grid.viewState.setState(state, options);
  }
  clearPersistedState(): Promise<void> {
    return this.grid.viewState.clearPersistedState();
  }
  /** Groups API calls into one render and one coalesced event per name. */
  batch<T>(fn: () => T, options?: BatchOptions): T;
  batch<T>(fn: () => Promise<T>, options?: BatchOptions): Promise<T>;
  batch<T>(
    fn: () => T | Promise<T>,
    options: BatchOptions = {},
  ): T | Promise<T> {
    const st = this.state;
    st.beginBatch(options);
    let result: T | Promise<T>;
    try {
      result = fn();
    } catch (error) {
      st.endBatch(error);
      throw error;
    }
    if (result && typeof (result as Promise<T>).then === 'function') {
      const timeout = options.timeoutMs ?? 5000;
      let timer: ReturnType<typeof setTimeout> | undefined;
      const limit = new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error(`batch timed out after ${timeout}ms`)),
          timeout,
        );
      });
      return Promise.race([result as Promise<T>, limit]).then(
        (v) => {
          clearTimeout(timer);
          st.endBatch();
          return v;
        },
        (error) => {
          clearTimeout(timer);
          st.endBatch(error);
          throw error;
        },
      );
    }
    st.endBatch();
    return result;
  }
  beginBatch(options?: BatchOptions): string {
    return this.state.beginBatch(options ?? {});
  }
  endBatch(): void {
    this.state.endBatch();
  }
  getPlugin(name: string) {
    return this.grid.pluginHost.get(name);
  }
  hasPlugin(name: string): boolean {
    return this.grid.pluginHost.has(name);
  }
  installPlugin(plugin: Plugin): boolean {
    return this.grid.pluginHost.install(plugin);
  }
  uninstallPlugin(name: string): boolean {
    return this.grid.pluginHost.uninstall(name);
  }
  /** Adds middleware; returns its disposer. */
  use(fn: import('./tree-middleware.js').Middleware): () => void {
    return this.grid.middlewareHost.use(fn);
  }
  undo(): boolean {
    return this.grid.middlewareHost.undo();
  }
  redo(): boolean {
    return this.grid.middlewareHost.redo();
  }
  canUndo(): boolean {
    return this.grid.middlewareHost.canUndo();
  }
  canRedo(): boolean {
    return this.grid.middlewareHost.canRedo();
  }
  hideContextMenu(): void {
    this.grid.menu.close();
  }
  isContextMenuOpen(): boolean {
    return this.grid.menu.isOpen;
  }
  startEdit(key: string, columnId: string, initial?: string): boolean {
    if (!this.live('startEdit')) return false;
    if (this.g.editSwitchBehavior === 'cancel' && this.grid.edit.cell)
      this.apiCall(() => this.grid.cancelCellEdit());
    return this.apiCall(() =>
      this.grid.editUi.startCell(key, columnId, initial),
    );
  }
  /** Commits the open editor; resolves false when validation keeps it open. */
  async stopEdit(): Promise<boolean> {
    if (!this.live('stopEdit')) return false;
    return this.apiCall(() => this.grid.stopCellEdit());
  }
  cancelEdit(): boolean {
    return (
      this.live('cancelEdit') && this.apiCall(() => this.grid.cancelCellEdit())
    );
  }
  getEditingCell(): { key: string; columnId: string } | null {
    const c = this.grid.edit.cell;
    return c ? { key: c.id, columnId: c.col } : null;
  }
  isEditing(key?: string, columnId?: string): boolean {
    const c = this.getEditingCell();
    return (
      !!c &&
      (key === undefined || c.key === key) &&
      (columnId === undefined || c.columnId === columnId)
    );
  }
  private fromApi = 0;
  apiCall<T>(fn: () => T): T {
    this.fromApi++;
    try {
      return fn();
    } finally {
      queueMicrotask(() => void this.fromApi--);
    }
  }
  get inApiCall(): boolean {
    return this.fromApi > 0;
  }

  // ------------------------------------------------------ scroll and focus
  private scrollToken = 0;
  /** Smooth scrolling is dropped when the user prefers reduced motion. */
  private behavior(
    asked: 'instant' | 'smooth' | undefined,
  ): 'instant' | 'smooth' {
    const motion = this.grid.a11y.effectiveScrollBehavior();
    return (asked ?? (motion === 'smooth' ? 'smooth' : 'instant')) ===
      'smooth' && motion === 'smooth'
      ? 'smooth'
      : 'instant';
  }
  /**
   * Scrolls a row into view and resolves once it is rendered. A newer scroll
   * call cancels an older one that is still pending (it resolves false).
   */
  async scrollToNode(
    key: string,
    options: {
      align?: 'auto' | 'start' | 'center' | 'end' | 'nearest';
      behavior?: 'instant' | 'smooth';
      focus?: boolean;
    } = {},
  ): Promise<boolean> {
    if (!this.live('scrollToNode')) return false;
    const token = ++this.scrollToken;
    const align = options.align === 'auto' ? 'nearest' : options.align;
    const ok = await this.grid.scale.scrollToNode(key, {
      align,
      behavior: this.behavior(options.behavior),
      focus: options.focus,
    });
    await this.grid.updateComplete;
    if (token !== this.scrollToken) return false;
    return (
      ok &&
      !!this.grid.shadowRoot?.querySelector(
        `.row[data-key="${CSS.escape(key)}"]`,
      )
    );
  }
  scrollToIndex(
    index: number,
    options?: Parameters<TreeApi['scrollToNode']>[1],
  ): Promise<boolean> {
    const row = this.grid.getRows()[index];
    return row ? this.scrollToNode(row.key, options) : Promise.resolve(false);
  }
  /** Scrolls horizontally so the column starts at the inline start. */
  scrollToColumn(columnId: string): boolean {
    if (!this.live('scrollToColumn')) return false;
    const { widths } = this.grid.colsUi.layout();
    let x = 0;
    let found = false;
    for (const leaf of this.grid.colsUi.cols.leaves()) {
      if (leaf.id === columnId) {
        found = true;
        break;
      }
      x += widths.get(leaf.id) ?? 0;
    }
    if (found) this.grid.setLogicalScroll(x);
    return found;
  }
  focusNode(key: string): Promise<boolean> {
    return this.live('focusNode')
      ? this.grid.scale.scrollToNode(key, { align: 'nearest', focus: true })
      : Promise.resolve(false);
  }
  getFocusedNode(): ApiNode | null {
    const id = this.grid.expansion.focusedId();
    return id ? this.getNode(id) : null;
  }
  getScrollPosition(): { top: number; left: number } {
    return { top: this.grid.scrollTop, left: this.grid.getLogicalScroll() };
  }

  // --------------------------------------------------------------- lookup
  /** The node of a key, or null. Never throws. */
  getNode(key: string): ApiNode | null {
    const n = this.grid.getNodeById(key);
    return n ? this.view(n) : null;
  }
  getParentNode(key: string): ApiNode | null {
    const p = this.grid.getNodeById(key)?.parent;
    return p ? this.view(p) : null;
  }
  getChildNodes(key: string): ApiNode[] {
    return (this.grid.getNodeById(key)?.children ?? []).map((c) =>
      this.view(c),
    );
  }
  /** Ancestors from the root down to the parent. */
  getAncestors(key: string): ApiNode[] {
    const out: ApiNode[] = [];
    for (let p = this.grid.getNodeById(key)?.parent; p; p = p.parent)
      out.unshift(this.view(p));
    return out;
  }
  /** Every node, depth-first in pre-order. */
  forEachNode(fn: (node: ApiNode) => void): void {
    this.grid.forEachNode((n) => fn(this.view(n)));
  }
  /** Visible rows in their displayed order: collapse, filter and sort apply. */
  forEachVisibleNode(fn: (node: ApiNode, index: number) => void): void {
    this.grid.getRows().forEach((r, i) => {
      const n = this.grid.getNodeById(r.key);
      if (n) fn(this.view(n), i);
    });
  }
  /** Nodes that match, in depth-first pre-order. */
  findNodes(predicate: (node: ApiNode) => boolean): ApiNode[] {
    const out: ApiNode[] = [];
    this.forEachNode((n) => {
      if (predicate(n)) out.push(n);
    });
    return out;
  }

  // ------------------------------------------------------------ expansion
  expandNode(key: string, options?: { silent?: boolean }): boolean {
    return this.live('expandNode') && this.setOpen(key, true, options?.silent);
  }
  collapseNode(key: string, options?: { silent?: boolean }): boolean {
    return (
      this.live('collapseNode') && this.setOpen(key, false, options?.silent)
    );
  }
  toggleNode(key: string, options?: { silent?: boolean }): boolean {
    return (
      this.live('toggleNode') &&
      this.setOpen(key, !this.isExpanded(key), options?.silent)
    );
  }
  private setOpen(key: string, open: boolean, silent = false): boolean {
    const node = this.grid.getNodeById(key);
    if (!node) return false;
    if (silent) this.state.silentDepth++;
    try {
      void this.grid.model.setExpanded(key, open, 'api');
    } finally {
      if (silent) this.state.silentDepth--;
    }
    return this.isExpanded(key);
  }
  isExpanded(key: string): boolean {
    return this.grid.getExpansionState().expanded.includes(key);
  }
  /** Sets the expansion, or only reports it when expansion is controlled. */
  private commitKeys(next: string[]): void {
    if (this.g.expandedKeys !== undefined) {
      const detail: ExpansionChangeDetail = {
        nextKeys: next,
        key: undefined,
        expanded: undefined,
        source: 'api',
      };
      this.g.onExpandedChange?.(detail);
      this.g.onExpandedKeysChange?.(detail);
      return;
    }
    this.grid.setExpansionState({ expanded: next });
  }
  expandAll(): void {
    if (!this.live('expandAll')) return;
    if (this.g.expandedKeys !== undefined) {
      const all: string[] = [];
      this.grid.forEachNode((n) => {
        if (!this.grid.isLeafNode(n.id)) all.push(n.id);
      });
      this.commitKeys(all);
    } else void this.grid.expandAll();
  }
  collapseAll(): void {
    if (!this.live('collapseAll')) return;
    if (this.g.expandedKeys !== undefined) this.commitKeys([]);
    else this.grid.collapseAll();
  }
  /** Expands exactly the nodes whose depth is below `level`. */
  expandToLevel(level: number): void {
    if (!this.live('expandToLevel')) return;
    const keys: string[] = [];
    this.grid.forEachNode((n) => {
      if (n.level < level && !this.grid.isLeafNode(n.id)) keys.push(n.id);
    });
    this.commitKeys(keys);
  }
  /** Expands each node along a root-to-node key path. False if the path is broken. */
  expandPath(path: readonly string[]): boolean {
    if (!this.live('expandPath')) return false;
    let parent: string | undefined;
    for (const key of path) {
      const node = this.grid.getNodeById(key);
      if (!node || (parent !== undefined && node.parent?.id !== parent))
        return false;
      parent = key;
    }
    const now = this.grid.getExpansionState().expanded;
    this.commitKeys([...new Set([...now, ...path.slice(0, -1)])]);
    return true;
  }
}

export interface EditCommitDetail {
  key: string;
  columnId: string;
  field: string | undefined;
  oldValue: unknown;
  newValue: unknown;
  source: 'user' | 'api';
}

/** One documented event: payload, when it fires and whether it can be cancelled. */
export interface TreeEventDoc {
  name: string;
  payload: string;
  source: string;
  timing: 'before' | 'after' | 'during';
  cancellable: boolean;
}
const doc = (
  name: string,
  payload: string,
  source: string,
  timing: TreeEventDoc['timing'],
  cancellable = false,
): TreeEventDoc => ({ name, payload, source, timing, cancellable });

/** The event catalogue: every name, payload, source, timing and cancellability. */
export const TREE_EVENT_CATALOGUE: readonly TreeEventDoc[] = [
  doc('plugin-installed', '{ name, version }', 'api', 'after'),
  doc('plugin-uninstalled', '{ name }', 'api', 'after'),
  doc('plugin-error', '{ plugin, phase, error }', 'api', 'after'),
  doc('column-menu-open', '{ columnId, items }', 'user|keyboard|api', 'after'),
  doc('column-menu-close', '{ columnId }', 'user|keyboard|api', 'after'),
  doc('command-executed', '{ id }', 'user|keyboard|api', 'after'),
  doc(
    'context-menu-open',
    '{ key, columnId, items }',
    'user|keyboard|api',
    'after',
  ),
  doc('context-menu-close', '{ key }', 'user|keyboard|api', 'after'),
  doc(
    'before-row-expand',
    '{ rowId, row, level, source }',
    'user|keyboard|api',
    'before',
    true,
  ),
  doc(
    'row-expand',
    '{ rowId, row, level, source }',
    'user|keyboard|api',
    'after',
  ),
  doc(
    'before-row-collapse',
    '{ rowId, row, level, source }',
    'user|keyboard|api',
    'before',
    true,
  ),
  doc(
    'row-collapse',
    '{ rowId, row, level, source }',
    'user|keyboard|api',
    'after',
  ),
  doc(
    'expansion-state-change',
    '{ reason, expanded, collapsed }',
    'any',
    'after',
  ),
  doc(
    'selection-changing',
    '{ source, added, removed, cancel() }',
    'user|keyboard|api',
    'before',
    true,
  ),
  doc(
    'selection-changed',
    '{ source, added, removed }',
    'user|keyboard|api',
    'after',
  ),
  doc('sort-changing', '{ model, source }', 'user|api', 'before', true),
  doc('sort-changed', '{ model, source }', 'user|api', 'after'),
  doc('filter-changing', '{ model, source }', 'user|api', 'before', true),
  doc('filter-changed', '{ model, matches, source }', 'user|api', 'after'),
  doc(
    'before-edit-start',
    '{ id, field, oldValue }',
    'user|api',
    'before',
    true,
  ),
  doc('edit-start', '{ id, field, oldValue }', 'user|api', 'after'),
  doc(
    'before-edit-commit',
    '{ id, field, oldValue, newValue }',
    'user|api',
    'before',
    true,
  ),
  doc('edit-commit', '{ id, field, oldValue, newValue }', 'user|api', 'after'),
  doc('edit-cancel', '{ id, field }', 'user|api', 'after'),
  doc('cell-focus', '{ rowId, colId, source }', 'user|keyboard|api', 'after'),
  doc('row-focus', '{ rowId, source }', 'user|keyboard|api', 'after'),
  doc('column-resize', '{ id, width }', 'user|api', 'during'),
  doc('column-pinned', '{ id, pinned }', 'user|api', 'after'),
  doc('node-moved', '{ id, parentId, index }', 'user|api', 'after'),
  doc('transaction-applied', '{ added, updated, removed }', 'api', 'after'),
  doc('data-bound', '{ count }', 'api', 'after'),
  doc('children-loaded', '{ id, count }', 'api', 'after'),
  doc('children-load-error', '{ id, error }', 'api', 'after'),
  doc('announcement', '{ message, category, politeness }', 'api', 'after'),
  doc('locale-change', '{ previous, next }', 'api', 'after'),
  doc('direction-change', '{ previous, next }', 'api', 'after'),
  doc('theme-change', '{ previous, next, effective }', 'api', 'after'),
  doc('density-change', '{ previous, next }', 'api', 'after'),
  doc('missing-message', '{ key, locale }', 'api', 'after'),
];

/** A grid event as api listeners see it. */
export interface BatchOptions {
  rollbackOnError?: boolean;
  /** Milliseconds an async batch may run before it fails (default 5000). */
  timeoutMs?: number;
}
export interface BatchSummary {
  batchId: string;
  events: string[];
  rolledBack: boolean;
  error?: unknown;
}

export interface TreeGridEvent<T = unknown> {
  readonly batchId?: string;
  readonly type: string;
  readonly detail: T;
  readonly source: string;
  readonly timestamp: number;
  readonly defaultPrevented: boolean;
  preventDefault(): void;
}

export interface RowDataUpdate {
  added: number;
  updated: number;
  removed: number;
  moved: number;
  source: 'transaction' | 'setRowData';
}

/** What an onBefore* handler receives. */
export interface TreeBeforeEvent<T = unknown> {
  readonly detail: T;
  readonly defaultPrevented: boolean;
  preventDefault(): void;
  /** Defers the action until the promise settles; a rejection or false cancels. */
  waitUntil(promise: Promise<boolean | void>): void;
}

export interface TreeApiProps {
  onBeforeExpand?: (event: TreeBeforeEvent) => void;
  onBeforeCollapse?: (event: TreeBeforeEvent) => void;
  onBeforeSelect?: (event: TreeBeforeEvent) => void;
  onBeforeEditStart?: (event: TreeBeforeEvent) => void;
  onBeforeSortChange?: (event: TreeBeforeEvent) => void;
  guardTimeoutMs?: number;
  onAnyEvent?: (event: TreeGridEvent) => void;
  onBatchEnd?: (summary: BatchSummary) => void;
  onBeforeEditCommitGuard?: (event: TreeBeforeEvent) => void;
  middleware?: readonly import('./tree-middleware.js').Middleware[];
  actionUndo?: boolean | { limit?: number };
  onRowDataUpdated?: (summary: RowDataUpdate) => void;
  onEditStart?: (detail: EditCommitDetail) => void;
  onEditCommit?: (detail: EditCommitDetail) => void;
  onEditCancel?: (detail: EditCommitDetail) => void;
  editSwitchBehavior?: 'commit' | 'cancel';
  onReady?: (api: TreeApi) => void;
  onScrollChange?: (position: { top: number; left: number }) => void;
  apiRef?: { current: TreeApi | null };
  defaultExpandedKeys?: readonly string[];
  defaultSelectedKeys?: readonly string[];
  defaultSortModel?: readonly unknown[];
  defaultFocusedKey?: string;
  getRowKey?: (row: unknown) => unknown;
  selectionCascade?: boolean;
  expandedKeys?: readonly string[];
  selectedKeys?: readonly string[];
  onExpandedChange?: (detail: ExpansionChangeDetail) => void;
  /** Alias of onExpandedChange, named like the expandedKeys it reports. */
  onExpandedKeysChange?: (detail: ExpansionChangeDetail) => void;
  /** Called with the next sort model after every sort change, controlled or not. */
  onSortModelChange?: (detail: {
    sortModel: readonly unknown[];
    previous: readonly unknown[];
    source: 'user' | 'api';
    controlled?: boolean;
  }) => void;
  onSelectionChange?: (detail: SelectionChangeDetail) => void;
}

const sourceOf = (s: unknown): ExpansionChangeDetail['source'] =>
  s === 'keyboard' ? 'keyboard' : s === 'api' ? 'api' : 'user';

export class TreeApiState {
  static properties: PropertyDeclarations = {
    middleware: { attribute: false },
    actionUndo: { attribute: false },
    defaultExpandedKeys: { attribute: false },
    defaultSelectedKeys: { attribute: false },
    defaultSortModel: { attribute: false },
    defaultFocusedKey: { attribute: 'default-focused-key' },
    getRowKey: { attribute: false },
    selectionCascade: { attribute: 'selection-cascade', type: Boolean },
    expandedKeys: { attribute: false },
    selectedKeys: { attribute: false },
    onExpandedChange: { attribute: false },
    onExpandedKeysChange: { attribute: false },
    onSortModelChange: { attribute: false },
    onSelectionChange: { attribute: false },
    onEditStart: { attribute: false },
    onEditCommit: { attribute: false },
    onEditCancel: { attribute: false },
    editSwitchBehavior: { attribute: 'edit-switch-behavior' },
    onRowDataUpdated: { attribute: false },
    onAnyEvent: { attribute: false },
    onBeforeExpand: { attribute: false },
    onBeforeCollapse: { attribute: false },
    onBeforeSelect: { attribute: false },
    onBeforeEditStart: { attribute: false },
    onBeforeSortChange: { attribute: false },
    guardTimeoutMs: { attribute: 'guard-timeout-ms', type: Number },
    onReady: { attribute: false },
    onScrollChange: { attribute: false },
    apiRef: { attribute: false },
  };

  /** Runs a change without reporting it through the change callbacks. */
  silently<T>(fn: () => T): T {
    return this.quiet(fn);
  }
  private handle: TreeApi | undefined;
  private ready = false;
  private defaultsApplied = false;
  private applying = false;
  private notifyExpanded(detail: ExpansionChangeDetail): void {
    this.g.onExpandedChange?.(detail);
    this.g.onExpandedKeysChange?.(detail);
  }
  private controlledExp: boolean | undefined;
  private controlledSel: boolean | undefined;
  private warnedSwitch = new Set<string>();

  constructor(private readonly grid: WarTreeGrid) {
    (grid.model.opt as Record<string, unknown>)['guard'] = (
      kind: Parameters<TreeApiState['guard']>[0],
      detail: unknown,
      key?: string,
    ) => this.guard(kind, detail, key);
    grid.addEventListener('war-expansion-state-change', (e) => {
      if (this.applying) return;
      const d = (
        e as CustomEvent<{
          expanded?: string[];
          collapsed?: string[];
          source?: string;
          reason?: string;
        }>
      ).detail;
      if (d.reason === 'init' || d.reason === 'data' || d.reason === 'restore')
        return;
      const opened = d.expanded ?? [];
      const closed = d.collapsed ?? [];
      const one = opened.length + closed.length === 1;
      this.notifyExpanded({
        nextKeys: this.grid.getExpansionState().expanded,
        key: one ? (opened[0] ?? closed[0]) : undefined,
        expanded: one ? opened.length === 1 : undefined,
        source: sourceOf(d.source),
      });
    });
    for (const open of [true, false])
      grid.addEventListener(
        open ? 'war-before-row-expand' : 'war-before-row-collapse',
        (e) => {
          if (this.applying || this.g.expandedKeys === undefined) return;
          const d = (e as CustomEvent<{ rowId: string; source?: string }>)
            .detail;
          e.preventDefault();
          const next = new Set(this.grid.getExpansionState().expanded);
          if (open) next.add(d.rowId);
          else next.delete(d.rowId);
          this.notifyExpanded({
            nextKeys: [...next],
            key: d.rowId,
            expanded: open,
            source: sourceOf(d.source),
          });
        },
      );
    grid.addEventListener('war-sort-changed', (e) => {
      const d = (
        e as CustomEvent<{
          sortModel: readonly unknown[];
          previous: readonly unknown[];
          source?: string;
          controlled?: boolean;
        }>
      ).detail;
      this.g.onSortModelChange?.({
        sortModel: d.sortModel,
        previous: d.previous,
        source: d.source === 'api' ? 'api' : 'user',
        controlled: d.controlled,
      });
    });
    grid.addEventListener('war-selection-changing', (e) => {
      if (this.applying || this.g.selectedKeys === undefined) return;
      const d = (
        e as CustomEvent<{
          source?: string;
          added: string[];
          removed: string[];
          cancel(): void;
        }>
      ).detail;
      d.cancel();
      e.preventDefault();
      const next = new Set(this.grid.getSelectedKeys());
      for (const k of d.added) next.add(k);
      for (const k of d.removed) next.delete(k);
      this.g.onSelectionChange?.({
        nextKeys: [...next],
        added: [...d.added],
        removed: [...d.removed],
        source: d.source ?? 'api',
      });
    });
    for (const [name, prop] of [
      ['war-edit-start', 'onEditStart'],
      ['war-edit-commit', 'onEditCommit'],
      ['war-edit-cancel', 'onEditCancel'],
    ] as const)
      grid.addEventListener(name, (e) => {
        const d = (
          e as CustomEvent<{
            id: string;
            field?: string;
            oldValue?: unknown;
            newValue?: unknown;
          }>
        ).detail;
        const col = this.grid.edit.cell?.col ?? d.field ?? '';
        this.g[prop]?.({
          key: d.id,
          columnId: col,
          field: d.field,
          oldValue: d.oldValue,
          newValue: d.newValue,
          source: this.api.inApiCall ? 'api' : 'user',
        });
      });
    grid.addEventListener('war-selection-changed', (e) => {
      if (this.applying) return;
      const d = (
        e as CustomEvent<{
          source?: string;
          added?: string[];
          removed?: string[];
        }>
      ).detail;
      this.g.onSelectionChange?.({
        nextKeys: this.grid.getSelectedKeys(),
        added: [...(d.added ?? [])],
        removed: [...(d.removed ?? [])],
        source: d.source ?? 'api',
      });
    });
  }

  private get g(): WarTreeGrid & TreeApiProps {
    return this.grid;
  }

  /** The imperative handle, available from construction. */
  get api(): TreeApi {
    return (this.handle ??= new TreeApi(this.grid, this));
  }

  dispose(): void {
    if (this.g.apiRef) this.g.apiRef.current = null;
    this.ready = false;
  }

  private mwOffs: (() => void)[] = [];
  sync(changed: PropertyValues): void {
    if (changed.has('middleware')) {
      for (const off of this.mwOffs.splice(0)) off();
      for (const m of this.g.middleware ?? [])
        this.mwOffs.push(this.grid.middlewareHost.use(m));
    }
    if (changed.has('actionUndo')) {
      const reg = this.grid.commandRegistry;
      if (this.g.actionUndo) {
        reg.register({
          id: 'tree.undo',
          label: 'Undo',
          shortcut: 'Mod+Z',
          run: () => this.api.undo(),
          isEnabled: () => this.api.canUndo(),
        });
        reg.register({
          id: 'tree.redo',
          label: 'Redo',
          shortcut: 'Mod+Shift+Z',
          run: () => this.api.redo(),
          isEnabled: () => this.api.canRedo(),
        });
      } else {
        reg.unregister('tree.undo');
        reg.unregister('tree.redo');
      }
    }
    for (const [prop, kind] of [
      ['expandedKeys', 'expansion'],
      ['selectedKeys', 'selection'],
    ] as const) {
      if (!changed.has(prop)) continue;
      const now = this.g[prop] !== undefined;
      const before =
        kind === 'expansion' ? this.controlledExp : this.controlledSel;
      if (
        before !== undefined &&
        before !== now &&
        !this.warnedSwitch.has(kind)
      )
        devWarn(
          'war-tree-grid',
          `${kind} switched between controlled and uncontrolled after mount; pick one mode`,
          true,
        );
      if (before !== undefined && before !== now) this.warnedSwitch.add(kind);
      if (kind === 'expansion') this.controlledExp = now;
      else this.controlledSel = now;
    }
    if (
      changed.has('selectionCascade') &&
      this.g.selectionCascade !== undefined
    )
      (this.grid as unknown as { cascadeMode: string }).cascadeMode = this.g
        .selectionCascade
        ? 'cascade'
        : 'independent';
    if (changed.has('getRowKey') && this.g.getRowKey && !this.grid.getRowId)
      this.grid.getRowId = (row) => this.g.getRowKey!(row);
  }

  private pendingGuards = new Map<string, Promise<unknown>>();
  silentDepth = 0;

  // ------------------------------------------------------------- batches
  private batchDepth = 0;
  private batchRollback = false;
  batchId: string | undefined;
  private batchSeq = 0;
  private batchQueue = new Map<string, { detail: unknown; count: number }>();
  private batchSnapshot: ReturnType<WarTreeGrid['getState']> | undefined;
  private flushing = false;
  rollingBack = false;
  pendingAnnounce = false;
  get batching(): boolean {
    return this.batchDepth > 0 || this.rollingBack;
  }

  beginBatch(options: BatchOptions): string {
    if (this.batchDepth++ === 0) {
      this.batchId = `batch-${++this.batchSeq}`;
      this.batchRollback = !!options.rollbackOnError;
      this.batchQueue = new Map();
      this.pendingAnnounce = false;
      this.batchSnapshot = options.rollbackOnError
        ? this.grid.getState([
            'expansion',
            'selection',
            'sort',
            'filters',
            'columns',
          ])
        : undefined;
    } else if (options.rollbackOnError) this.batchRollback = true;
    return this.batchId!;
  }
  endBatch(error?: unknown): void {
    if (this.batchDepth === 0)
      throw new Error('endBatch() called without a matching beginBatch()');
    if (--this.batchDepth > 0) return;
    const id = this.batchId!;
    const summary: BatchSummary = {
      batchId: id,
      events: [],
      rolledBack: false,
    };
    if (error !== undefined && this.batchRollback && this.batchSnapshot) {
      this.rollingBack = true;
      this.batchQueue = new Map();
      this.pendingAnnounce = false;
      this.grid.collapseAll();
      this.grid.api.deselectAll();
      this.grid.viewState.setState(this.batchSnapshot, { silent: true });
      summary.rolledBack = true;
      summary.error = error;
      void this.grid.updateComplete.then(() => {
        this.rollingBack = false;
      });
      setTimeout(() => (this.rollingBack = false), 50);
    } else {
      this.flushing = true;
      for (const [name, entry] of this.batchQueue) {
        summary.events.push(name);
        const d = entry.detail;
        const detail =
          d && typeof d === 'object'
            ? { ...d, batchId: id, batched: entry.count }
            : d;
        this.grid.flushEmit(name, detail);
      }
      this.flushing = false;
      if (this.pendingAnnounce)
        this.grid.a11y.say(this.grid.a11y.messageFor('batchApplied'), 'batch');
    }
    if (error !== undefined) summary.error = error;
    this.batchQueue = new Map();
    this.batchSnapshot = undefined;
    this.batchId = undefined;
    this.grid.middlewareHost.batchEnded(summary.rolledBack);
    this.g.onBatchEnd?.(summary);
  }
  /** Queues non-cancelable events while a batch runs; true when swallowed. */
  intercept(name: string, detail: unknown, cancelable: boolean): boolean {
    if (this.flushing || cancelable) return false;
    if (this.rollingBack) return true;
    if (this.batchDepth === 0) return false;
    const prior = this.batchQueue.get(name);
    this.batchQueue.set(name, { detail, count: (prior?.count ?? 0) + 1 });
    return true;
  }
  /**
   * Runs the onBefore* handler of an action. Returns false when it was
   * prevented, a promise when a handler deferred it with waitUntil.
   */
  guard(
    kind:
      | 'expand'
      | 'collapse'
      | 'select'
      | 'editStart'
      | 'sortChange'
      | 'editCommit',
    detail: unknown,
    key = '*',
  ): boolean | Promise<boolean> {
    if (this.silentDepth > 0) return true;
    const first = this.guardBefore(kind, detail, key);
    const mw = this.grid.middlewareHost;
    if (first instanceof Promise)
      return first.then((ok) => (ok ? mw.run(kind, detail) : false));
    return first ? mw.run(kind, detail) : false;
  }
  private guardBefore(
    kind:
      | 'expand'
      | 'collapse'
      | 'select'
      | 'editStart'
      | 'sortChange'
      | 'editCommit',
    detail: unknown,
    key: string,
  ): boolean | Promise<boolean> {
    const prop = (
      {
        expand: 'onBeforeExpand',
        collapse: 'onBeforeCollapse',
        select: 'onBeforeSelect',
        editStart: 'onBeforeEditStart',
        sortChange: 'onBeforeSortChange',
        editCommit: 'onBeforeEditCommitGuard',
      } as const
    )[kind] as keyof TreeApiProps;
    const handler = this.g[prop] as ((e: TreeBeforeEvent) => void) | undefined;
    if (!handler) return true;
    const run = (): boolean | Promise<boolean> => {
      let prevented = false;
      const waits: Promise<boolean | void>[] = [];
      const event: TreeBeforeEvent = {
        detail,
        get defaultPrevented() {
          return prevented;
        },
        preventDefault: () => {
          prevented = true;
        },
        waitUntil: (p) => void waits.push(p),
      };
      try {
        handler(event);
      } catch (error) {
        console.error(error);
      }
      if (prevented) return false;
      if (!waits.length) return true;
      const limit = this.g.guardTimeoutMs;
      const all = Promise.all(waits).then(
        (r) => r.every((v) => v !== false),
        () => false,
      );
      if (!limit) return all;
      return Promise.race([
        all,
        new Promise<boolean>((resolve) =>
          setTimeout(() => {
            devWarn(
              'war-tree-grid',
              `${prop} timed out after ${limit} ms; cancelled`,
              true,
            );
            resolve(false);
          }, limit),
        ),
      ]);
    };
    const id = `${kind}|${key}`;
    const before = this.pendingGuards.get(id);
    if (!before) {
      const first = run();
      if (first instanceof Promise) {
        const done = first.finally(() => {
          if (this.pendingGuards.get(id) === done)
            this.pendingGuards.delete(id);
        });
        this.pendingGuards.set(id, done);
      }
      return first;
    }
    const next = before.then(run, run);
    const done = next.finally(() => {
      if (this.pendingGuards.get(id) === done) this.pendingGuards.delete(id);
    });
    this.pendingGuards.set(id, done);
    return next;
  }

  readonly log: TreeGridEvent[] = [];
  toEvent(name: string, e: CustomEvent): TreeGridEvent {
    const d = e.detail as { source?: string; batchId?: string } | undefined;
    return {
      ...(d?.batchId || this.batchId
        ? { batchId: d?.batchId ?? this.batchId }
        : {}),
      type: name,
      detail: e.detail,
      source: d?.source ?? (this.api.inApiCall ? 'api' : 'user'),
      timestamp: this.grid.platform.currentTime,
      get defaultPrevented() {
        return e.defaultPrevented;
      },
      preventDefault: () => e.preventDefault(),
    };
  }
  /** Called by the grid for every event it emits. */
  record(name: string, detail: unknown, cancelable: boolean): void {
    const ev: TreeGridEvent = {
      ...(this.batchId ? { batchId: this.batchId } : {}),
      type: name,
      detail,
      source:
        (detail as { source?: string } | undefined)?.source ??
        (this.api.inApiCall ? 'api' : 'user'),
      timestamp: this.grid.platform.currentTime,
      defaultPrevented: false,
      preventDefault: () => undefined,
    };
    void cancelable;
    this.log.push(ev);
    if (this.log.length > 100) this.log.shift();
    try {
      this.g.onAnyEvent?.(ev);
    } catch (error) {
      console.error(error);
    }
  }

  /** Called by the grid after a scroll event. */
  scrolled(): void {
    this.g.onScrollChange?.(this.api.getScrollPosition());
  }

  /** Runs after each render: defaults once, controlled values every time. */
  afterUpdate(): void {
    if (!this.defaultsApplied && this.grid.getRootNodes().length) {
      this.defaultsApplied = true;
      this.applyDefaults();
    }
    this.enforceControlled();
    if (!this.ready) {
      this.ready = true;
      if (this.g.apiRef) this.g.apiRef.current = this.api;
      this.g.onReady?.(this.api);
    }
  }

  private same(a: readonly string[], b: readonly string[]): boolean {
    return a.length === b.length && a.every((k) => b.includes(k));
  }

  /** Makes the rendered state equal the controlled props. */
  private enforceControlled(): void {
    const g = this.g;
    if (g.expandedKeys !== undefined && this.grid.getRootNodes().length) {
      const now = this.grid.getExpansionState().expanded;
      if (!this.same(now, g.expandedKeys))
        this.silently(() =>
          this.grid.setExpansionState({ expanded: g.expandedKeys! }),
        );
    }
    if (g.selectedKeys !== undefined && this.grid.getRootNodes().length) {
      const now = this.grid.getSelectedKeys();
      if (!this.same(now, g.selectedKeys))
        this.silently(() => void this.grid.setSelection(g.selectedKeys!));
    }
  }

  private quiet<T>(fn: () => T): T {
    const was = this.applying;
    this.applying = true;
    try {
      return fn();
    } finally {
      this.applying = was;
    }
  }

  private applyDefaults(): void {
    const g = this.g;
    this.silently(() => {
      const unknown: string[] = [];
      const known = (key: string) => !!this.grid.getNodeById(key);
      if (g.defaultExpandedKeys?.length) {
        const ok = g.defaultExpandedKeys.filter((k) =>
          known(k) ? true : (unknown.push(k), false),
        );
        const now = this.grid.getExpansionState().expanded;
        this.grid.setExpansionState({
          expanded: [...new Set([...now, ...ok])],
        });
      }
      if (g.defaultSelectedKeys?.length) {
        const ok = g.defaultSelectedKeys.filter((k) =>
          known(k) ? true : (unknown.push(k), false),
        );
        void this.grid.selectRows(ok);
      }
      if (g.defaultSortModel?.length)
        this.grid.setSortModel(g.defaultSortModel);
      if (g.defaultFocusedKey) {
        if (known(g.defaultFocusedKey))
          void this.grid.setFocusedNode(g.defaultFocusedKey);
        else unknown.push(g.defaultFocusedKey);
      }
      if (unknown.length)
        devWarn(
          'war-tree-grid',
          `unknown keys in default* options ignored: ${unknown.join(', ')}`,
          true,
        );
    });
  }
}
