import {
  html,
  nothing,
  type PropertyDeclarations,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import { nodeState, type TreeNode, type TreeRow } from './tree-model.js';

export type TreeCheckState = 'checked' | 'unchecked' | 'indeterminate';
export type TreeSelectionSource =
  | 'click'
  | 'keyboard'
  | 'checkbox'
  | 'header'
  | 'api'
  | 'cascade'
  | 'filter-reconcile'
  | 'data-refresh'
  | 'restore'
  | 'mode';
export interface TreeCellRef {
  rowKey: string;
  columnId: string;
}
export interface TreeCellRange {
  start: TreeCellRef;
  end: TreeCellRef;
}
export interface TreeSelectOptions {
  cascade?: boolean;
  source?: TreeSelectionSource;
  force?: boolean;
  emit?: boolean;
  expandToReveal?: boolean;
  scrollIntoView?: boolean;
}
export interface TreeSelectionResult {
  changed: boolean;
  unknown: string[];
  skipped: string[];
}

export interface TreeSelectionProps {
  selectionMode?: 'none' | 'single' | 'multiple';
  allowDeselectOnClick?: boolean;
  selectedRowKeys?: readonly string[];
  clickBehavior?: 'replace' | 'toggle';
  rangeIncludesCollapsed?: boolean;
  keyboardSelection?: boolean;
  selectOnFocus?: boolean;
  checkboxSelection?: boolean;
  checkboxColumnPosition?: 'first' | 'afterTree';
  checkboxOnly?: boolean;
  cascadeMode?: 'cascade' | 'independent';
  cascadeDirection?: 'both' | 'down' | 'up';
  selectAllCheckbox?: boolean;
  selectAllScope?: 'all' | 'filtered' | 'currentPage';
  isRowSelectable?: (node: TreeNode) => boolean;
  rowSelectableField?: string;
  disabledSelectionReason?: (node: TreeNode) => string;
  selectionUnit?: 'row' | 'cell' | 'range';
  cellSelectionMode?: 'single' | 'multiple';
  multiRange?: boolean;
  maxSelection?: number;
  beforeSelectionChange?: (detail: unknown) => boolean | Promise<boolean>;
  selectionFilterPolicy?: 'keep' | 'keepButExcludeFromActions' | 'clearHidden';
  parentStateFromVisible?: boolean;
  selectionRemovedRowPolicy?: 'drop' | 'retain';
  pagination?: boolean;
  pageSize?: number;
  page?: number;
  selectionSummary?: boolean;
  summaryColumns?: readonly string[];
  summaryAggregates?: readonly ('count' | 'sum' | 'avg' | 'min' | 'max')[];
  summaryCountMode?: 'leaves' | 'all' | 'topmost';
  selectedDescendantIndicator?: 'badge' | 'dot' | 'none';
  showSelectedOnly?: boolean;
  announceSelection?: boolean | 'summary' | 'verbose';
  announceProgrammatic?: boolean;
  selectionMessages?: Partial<
    Record<'checked' | 'unchecked' | 'indeterminate' | 'summary', string>
  >;
  announcementDebounceMs?: number;
  ariaLabelSelectionColumn?: string;
}

interface Snap {
  inc: Set<string>;
  exc: Set<string>;
  all: boolean;
}

/** Row, cell and range selection of the tree grid, stored as intent. */
export class TreeSelection {
  static properties: PropertyDeclarations = {
    selectionMode: { attribute: 'selection-mode' },
    allowDeselectOnClick: {
      attribute: 'allow-deselect-on-click',
      type: Boolean,
    },
    selectedRowKeys: { attribute: false },
    clickBehavior: { attribute: 'click-behavior' },
    rangeIncludesCollapsed: {
      attribute: 'range-includes-collapsed',
      type: Boolean,
    },
    keyboardSelection: { attribute: 'keyboard-selection', type: Boolean },
    selectOnFocus: { attribute: 'select-on-focus', type: Boolean },
    checkboxSelection: { attribute: 'checkbox-selection', type: Boolean },
    checkboxColumnPosition: { attribute: 'checkbox-column-position' },
    checkboxOnly: { attribute: 'checkbox-only', type: Boolean },
    cascadeMode: { attribute: 'cascade-mode' },
    cascadeDirection: { attribute: 'cascade-direction' },
    selectAllCheckbox: { attribute: 'select-all-checkbox', type: Boolean },
    selectAllScope: { attribute: 'select-all-scope' },
    isRowSelectable: { attribute: false },
    rowSelectableField: { attribute: 'row-selectable-field' },
    disabledSelectionReason: { attribute: false },
    selectionUnit: { attribute: 'selection-unit' },
    cellSelectionMode: { attribute: 'cell-selection-mode' },
    multiRange: { attribute: 'multi-range', type: Boolean },
    maxSelection: { attribute: 'max-selection', type: Number },
    beforeSelectionChange: { attribute: false },
    selectionFilterPolicy: { attribute: 'selection-filter-policy' },
    parentStateFromVisible: {
      attribute: 'parent-state-from-visible',
      type: Boolean,
    },
    selectionRemovedRowPolicy: { attribute: 'selection-removed-row-policy' },
    pagination: { type: Boolean },
    pageSize: { attribute: 'page-size', type: Number },
    page: { type: Number },
    selectionSummary: { attribute: 'selection-summary', type: Boolean },
    summaryColumns: { attribute: false },
    summaryAggregates: { attribute: false },
    summaryCountMode: { attribute: 'summary-count-mode' },
    selectedDescendantIndicator: { attribute: 'selected-descendant-indicator' },
    showSelectedOnly: { attribute: 'show-selected-only', type: Boolean },
    announceSelection: { attribute: 'announce-selection' },
    announceProgrammatic: { attribute: 'announce-programmatic', type: Boolean },
    selectionMessages: { attribute: false },
    announcementDebounceMs: {
      attribute: 'announcement-debounce-ms',
      type: Number,
    },
    ariaLabelSelectionColumn: { attribute: 'aria-label-selection-column' },
  };

  inc = new Set<string>();
  exc = new Set<string>();
  all = false;
  version = 0;
  anchor: string | undefined;
  cursor: string | undefined;
  cells = new Map<string, Set<string>>();
  ranges: TreeCellRange[] = [];
  announcement = '';
  lastMs = 0;
  private memo = new Map<string, TreeCheckState>();
  private memoKey = '';
  private lastRev = -1;
  private lastUnit = 'row';
  private lastKeys: string | undefined;
  private announceTimer: ReturnType<typeof setTimeout> | undefined;
  private dragging: TreeCellRef | undefined;
  private warned = false;

  constructor(private readonly grid: WarTreeGrid) {}

  private get g(): WarTreeGrid & TreeSelectionProps {
    return this.grid;
  }
  private fire(name: string, detail: unknown, cancelable = false): boolean {
    return (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit(name, detail, { cancelable });
  }
  dispose(): void {
    clearTimeout(this.announceTimer);
  }

  get mode(): 'none' | 'single' | 'multiple' {
    const m = this.g.selectionMode;
    return m === 'single' || m === 'multiple' ? m : 'none';
  }
  get unit(): 'row' | 'cell' | 'range' {
    const u = this.g.selectionUnit;
    return u === 'cell' || u === 'range' ? u : 'row';
  }
  get cascading(): boolean {
    const m =
      this.g.cascadeMode ??
      (this.g.checkboxSelection ? 'cascade' : 'independent');
    return m === 'cascade' && this.mode === 'multiple';
  }
  private get down(): boolean {
    return this.cascading && this.g.cascadeDirection !== 'up';
  }
  private get up(): boolean {
    return this.cascading && this.g.cascadeDirection !== 'down';
  }

  // ------------------------------------------------------------ states

  selectable(node: TreeNode): boolean {
    const f = this.g.rowSelectableField;
    if (f && (node.row as Record<string, unknown>)[f] === false) return false;
    const p = this.g.isRowSelectable;
    if (!p) return true;
    try {
      return !!p(node);
    } catch {
      return false;
    }
  }

  private snap(): Snap {
    return { inc: this.inc, exc: this.exc, all: this.all };
  }
  private clone(): Snap {
    return { inc: new Set(this.inc), exc: new Set(this.exc), all: this.all };
  }

  private decision(s: Snap, node: TreeNode): boolean {
    if (!this.down) return s.inc.has(node.id) || (s.all && !s.exc.has(node.id));
    for (let n: TreeNode | undefined = node; n; n = nodeState(n).parent) {
      const id = nodeState(n).id;
      if (s.exc.has(id)) return false;
      if (s.inc.has(id)) return true;
    }
    return s.all;
  }

  private derive(
    s: Snap,
    node: TreeNode,
    memo: Map<string, TreeCheckState> | undefined,
  ): TreeCheckState {
    const id = nodeState(node).id;
    const hit = memo?.get(id);
    if (hit) return hit;
    let out: TreeCheckState;
    if (!this.selectable(node)) out = 'unchecked';
    else {
      const base: TreeCheckState = this.decision(s, node)
        ? 'checked'
        : 'unchecked';
      out = base;
      if (this.up) {
        let kids = nodeState(node).children.filter((k) => this.selectable(k));
        if (this.g.parentStateFromVisible) {
          const vis = this.grid.query.view()?.visible;
          if (vis) kids = kids.filter((k) => vis.has(nodeState(k).id));
        }
        if (kids.length) {
          let checked = 0;
          let some = 0;
          for (const k of kids) {
            const st = this.derive(s, k, memo);
            if (st === 'checked') checked++;
            else if (st === 'indeterminate') some++;
          }
          out =
            checked === kids.length
              ? 'checked'
              : checked || some
                ? 'indeterminate'
                : this.down
                  ? 'unchecked'
                  : base;
        }
      }
    }
    memo?.set(id, out);
    return out;
  }

  getCheckState(id: string): TreeCheckState {
    const node = this.grid.model.getNode(String(id));
    if (!node || this.mode === 'none') return 'unchecked';
    const key = `${this.grid.model.rev}:${this.version}:${this.grid.query.version}`;
    if (key !== this.memoKey) {
      this.memoKey = key;
      this.memo.clear();
    }
    return this.derive(this.snap(), node, this.memo);
  }
  isSelected(id: string): boolean {
    return this.getCheckState(id) === 'checked';
  }
  indeterminateKeys(): string[] {
    const out: string[] = [];
    this.grid.model.forEachNode((n) => {
      if (this.getCheckState(n.id) === 'indeterminate') out.push(n.id);
    });
    return out;
  }

  private resolve(s: Snap): Set<string> {
    const out = new Set<string>();
    const memo = new Map<string, TreeCheckState>();
    this.grid.model.forEachNode((n) => {
      if (this.derive(s, n, memo) === 'checked') out.add(n.id);
    });
    return out;
  }

  private visibleSet(): Set<string> | undefined {
    return this.grid.query.view()?.visible;
  }

  getSelectedKeys(options: { includeHidden?: boolean } = {}): string[] {
    const hide =
      options.includeHidden === false ||
      (options.includeHidden === undefined &&
        this.g.selectionFilterPolicy === 'keepButExcludeFromActions');
    const vis = hide ? this.visibleSet() : undefined;
    const out: string[] = [];
    for (const id of this.resolve(this.snap()))
      if (!vis || vis.has(id)) out.push(id);
    return out;
  }
  getSelectedRows(options: { includeHidden?: boolean } = {}): unknown[] {
    return this.getSelectedKeys(options).map(
      (k) => this.grid.model.getNode(k)!.row,
    );
  }
  getSelectionCounts(): { selected: number; hidden: number } {
    const vis = this.visibleSet();
    const keys = this.resolve(this.snap());
    let hidden = 0;
    if (vis) for (const k of keys) if (!vis.has(k)) hidden++;
    return { selected: keys.size, hidden };
  }
  getSelectionModel() {
    return {
      all: this.all,
      cascading: this.cascading,
      includedKeys: [...this.inc],
      excludedKeys: [...this.exc],
    };
  }
  getSelectedDescendantCount(id: string): number {
    const node = this.grid.model.getNode(id);
    if (!node) return 0;
    let n = 0;
    this.grid.model.walkSubtree(node, (d) => {
      if (d !== node && this.getCheckState(d.id) === 'checked') n++;
    });
    return n;
  }

  // ------------------------------------------------------------ changes

  private under(id: string, node: TreeNode): boolean {
    const n = this.grid.model.getNode(id);
    for (let p: TreeNode | undefined = n; p; p = nodeState(p).parent)
      if (p === node) return true;
    return false;
  }

  private setChecked(
    s: Snap,
    node: TreeNode,
    on: boolean,
    cascade: boolean,
  ): void {
    if (!this.selectable(node)) return;
    const id = nodeState(node).id;
    if (cascade && this.down) {
      for (const k of [...s.inc]) if (this.under(k, node)) s.inc.delete(k);
      for (const k of [...s.exc]) if (this.under(k, node)) s.exc.delete(k);
      const above = nodeState(node).parent;
      const eff = above ? this.decision(s, above) : s.all;
      if (on && !eff) s.inc.add(id);
      else if (!on && eff) s.exc.add(id);
    } else if (this.down) {
      s.exc.delete(id);
      s.inc.delete(id);
      const above = nodeState(node).parent;
      const eff = above ? this.decision(s, above) : s.all;
      if (on) {
        s.inc.add(id);
        for (const k of nodeState(node).children) s.exc.add(nodeState(k).id);
      } else if (eff) s.exc.add(id);
    } else if (on) {
      s.inc.add(id);
      s.exc.delete(id);
    } else {
      s.inc.delete(id);
      if (s.all) s.exc.add(id);
    }
  }

  private diff(prev: Snap, next: Snap) {
    let cache: { added: string[]; removed: string[] } | undefined;
    const compute = () => {
      if (cache) return cache;
      const before = this.resolve(prev);
      const after = this.resolve(next);
      cache = {
        added: [...after].filter((k) => !before.has(k)),
        removed: [...before].filter((k) => !after.has(k)),
      };
      return cache;
    };
    return {
      get added() {
        return compute().added;
      },
      get removed() {
        return compute().removed;
      },
    };
  }

  /** Applies a change after the changing event; returns whether it applied. */
  commit(
    next: Snap,
    source: TreeSelectionSource,
    emit = true,
  ): boolean | Promise<boolean> {
    const t0 = performance.now();
    const same =
      next.all === this.all &&
      next.inc.size === this.inc.size &&
      next.exc.size === this.exc.size &&
      [...next.inc].every((k) => this.inc.has(k)) &&
      [...next.exc].every((k) => this.exc.has(k));
    if (same) return false;
    const prev = this.snap();
    const d = this.diff(prev, next);
    let cancelled = false;
    const detail = {
      source,
      get added() {
        return d.added;
      },
      get removed() {
        return d.removed;
      },
      cancel: () => {
        cancelled = true;
      },
    };
    const max = this.g.maxSelection;
    if (
      max !== undefined &&
      source !== 'restore' &&
      this.resolve(next).size > max &&
      next.inc.size + (next.all ? 1 : 0) > 0
    ) {
      if (this.resolve(next).size > max) {
        this.fire('selection-limit', { max, source });
        return false;
      }
    }
    if (emit && !this.fire('selection-changing', detail, true)) return false;
    if (cancelled) return false;
    const hook = this.g.beforeSelectionChange;
    const own = hook ? hook(detail) : true;
    const gv = this.grid.apiState.guard('select', detail);
    const verdict =
      gv === true
        ? own
        : gv === false
          ? false
          : Promise.resolve(gv).then((ok) => (ok === false ? false : own));
    const summary = () => this.getSelectionSummary();
    const apply = () => {
      this.inc = next.inc;
      this.exc = next.exc;
      this.all = next.all;
      this.version++;
      this.lastMs = performance.now() - t0;
      if (emit) {
        this.fire('selection-changed', {
          source,
          get added() {
            return d.added;
          },
          get removed() {
            return d.removed;
          },
          selectedKeys: undefined,
        });
        if (this.g.selectionSummary)
          this.fire('selection-summary-changed', {
            get summary() {
              return summary();
            },
          });
      }
      this.lastKeys = undefined;
      this.announce(source);
      this.grid.requestUpdate();
      return true;
    };
    if (verdict && typeof (verdict as Promise<boolean>).then === 'function')
      return (verdict as Promise<boolean>).then((ok) =>
        ok === false ? false : apply(),
      );
    if (verdict === false) return false;
    return apply();
  }

  private rowsList(): TreeRow[] {
    return this.grid.getRows().filter((r) => r.kind === 'node');
  }

  private run(
    fn: (s: Snap) => void,
    source: TreeSelectionSource,
    emit = true,
  ): boolean | Promise<boolean> {
    if (this.mode === 'none') return false;
    this.warnIds();
    const s = this.clone();
    fn(s);
    return this.commit(s, source, emit);
  }

  private warnIds(): void {
    if (this.warned) return;
    const o = this.grid.model.opt;
    if (!o.getRowId && !o.idField) {
      this.warned = true;
      devWarn(
        'war-tree-grid',
        'selection is stored by row id; set getRowId or idField so it survives data updates (falling back to generated ids).',
        true,
      );
    }
  }

  selectRows(
    keys: readonly string[],
    options: TreeSelectOptions = {},
  ): TreeSelectionResult {
    return this.apply(keys, true, options);
  }
  deselectRows(
    keys: readonly string[],
    options: TreeSelectOptions = {},
  ): TreeSelectionResult {
    return this.apply(keys, false, options);
  }
  toggleRow(key: string, options: TreeSelectOptions = {}): TreeSelectionResult {
    return this.apply([key], !this.isSelected(key), options);
  }
  private apply(
    keys: readonly string[],
    on: boolean,
    o: TreeSelectOptions,
  ): TreeSelectionResult {
    const model = this.grid.model;
    const unknown: string[] = [];
    const skipped: string[] = [];
    const nodes: TreeNode[] = [];
    for (const k of keys) {
      const n = model.getNode(String(k));
      if (!n) unknown.push(String(k));
      else if (!this.selectable(n) && !o.force) skipped.push(n.id);
      else nodes.push(n);
    }
    const cascade = o.cascade ?? this.down;
    const changed = this.run(
      (s) => {
        if (this.mode === 'single' && on) {
          s.inc.clear();
          s.exc.clear();
          s.all = false;
          nodes.splice(1);
        }
        for (const n of nodes) {
          if (o.force && !this.selectable(n)) {
            s.inc.add(n.id);
            continue;
          }
          this.setChecked(s, n, on, cascade);
        }
      },
      o.source ?? 'api',
      o.emit !== false,
    );
    if (on && o.expandToReveal && nodes[0]) this.ensureVisible(nodes[0].id);
    return { changed: changed === true, unknown, skipped };
  }
  setSelection(
    keys: readonly string[],
    options: TreeSelectOptions = {},
  ): TreeSelectionResult {
    const model = this.grid.model;
    const unknown = keys.filter((k) => !model.getNode(String(k))).map(String);
    const nodes = keys
      .map((k) => model.getNode(String(k)))
      .filter((n): n is TreeNode => !!n);
    const cascade = options.cascade ?? this.down;
    const changed = this.run(
      (s) => {
        s.inc.clear();
        s.exc.clear();
        s.all = false;
        for (const n of this.mode === 'single' ? nodes.slice(0, 1) : nodes)
          this.setChecked(s, n, true, cascade);
      },
      options.source ?? 'api',
      options.emit !== false,
    );
    return { changed: changed === true, unknown, skipped: [] };
  }
  clearSelection(source: TreeSelectionSource = 'api'): boolean {
    return (
      this.run((s) => {
        s.inc.clear();
        s.exc.clear();
        s.all = false;
      }, source) === true
    );
  }
  selectSubtree(
    id: string,
    options: TreeSelectOptions = {},
  ): TreeSelectionResult {
    const node = this.grid.model.getNode(id);
    if (!node) return { changed: false, unknown: [id], skipped: [] };
    const ids: string[] = [];
    this.grid.model.walkSubtree(node, (n) => {
      ids.push(n.id);
    });
    return this.apply(ids, true, { ...options, cascade: false });
  }
  isRowSelected(key: string): boolean {
    return this.isSelected(key);
  }
  ensureVisible(id: string): void {
    const model = this.grid.model;
    const ids = model
      .getAncestors(id)
      .map((n) => nodeState(n).id)
      .filter((x) => !model.expanded.has(x));
    if (ids.length) model.setMany('reveal', true, ids, 'reveal');
    void this.grid.updateComplete.then(() => this.grid.scrollToKey(id));
  }
  expandToSelection(): string[] {
    const model = this.grid.model;
    const need = new Set<string>();
    for (const k of this.getSelectedKeys())
      for (const a of model.getAncestors(k))
        if (!model.expanded.has(nodeState(a).id)) need.add(nodeState(a).id);
    return model.setMany('selection', true, [...need], 'reveal');
  }

  /** Selected rows with their ancestors, for the selected-only view. */
  visibleWithContext(): Set<string> {
    const out = new Set<string>();
    for (const k of this.getSelectedKeys()) {
      out.add(k);
      for (const a of this.grid.model.getAncestors(k)) out.add(nodeState(a).id);
    }
    return out;
  }

  // ------------------------------------------------------------ scopes

  private scopeNodes(scope: 'all' | 'filtered' | 'currentPage'): TreeNode[] {
    const model = this.grid.model;
    const q = this.grid.query;
    if (scope === 'filtered') {
      const v = q.view();
      const ids = v ? [...v.direct] : null;
      const out: TreeNode[] = [];
      if (ids) for (const id of ids) out.push(model.getNode(id)!);
      else model.forEachNode((n) => out.push(n));
      return out.filter((n) => this.selectable(n));
    }
    if (scope === 'currentPage') {
      const roots = q.list(model.roots, undefined);
      const out: TreeNode[] = [];
      for (const r of roots) model.walkSubtree(r, (n) => void out.push(n));
      return out.filter((n) => this.selectable(n));
    }
    const out: TreeNode[] = [];
    model.forEachNode((n) => out.push(n));
    return out.filter((n) => this.selectable(n));
  }
  headerState(scope = this.g.selectAllScope ?? 'all'): TreeCheckState {
    const nodes = this.scopeNodes(scope);
    if (!nodes.length) return 'unchecked';
    let on = 0;
    for (const n of nodes) if (this.isSelected(n.id)) on++;
    return on === nodes.length ? 'checked' : on ? 'indeterminate' : 'unchecked';
  }
  selectAll(
    options: {
      scope?: 'all' | 'filtered' | 'currentPage';
      source?: TreeSelectionSource;
    } = {},
  ): boolean {
    const scope = options.scope ?? this.g.selectAllScope ?? 'all';
    if (this.mode !== 'multiple') return false;
    const r = this.run((s) => {
      if (scope === 'all') {
        s.inc.clear();
        s.exc.clear();
        s.all = true;
      } else
        for (const n of this.scopeNodes(scope))
          this.setChecked(s, n, true, false);
    }, options.source ?? 'api');
    this.fire('select-all-changed', { scope, selected: true });
    return r === true;
  }
  deselectAll(
    options: {
      scope?: 'all' | 'filtered' | 'currentPage';
      source?: TreeSelectionSource;
    } = {},
  ): boolean {
    const scope = options.scope ?? this.g.selectAllScope ?? 'all';
    const r = this.run((s) => {
      if (scope === 'all') {
        s.inc.clear();
        s.exc.clear();
        s.all = false;
      } else
        for (const n of this.scopeNodes(scope))
          this.setChecked(s, n, false, false);
    }, options.source ?? 'api');
    this.fire('select-all-changed', { scope, selected: false });
    return r === true;
  }
  toggleHeader(): void {
    if (this.headerState() === 'checked')
      this.deselectAll({ source: 'header' });
    else this.selectAll({ source: 'header' });
  }

  // ------------------------------------------------------------ input

  private modKey(e: MouseEvent | KeyboardEvent): boolean {
    return e.ctrlKey || e.metaKey;
  }

  private rangeIds(from: string, to: string): string[] {
    const rows = this.rowsList();
    let a = rows.findIndex((r) => r.key === from);
    let b = rows.findIndex((r) => r.key === to);
    if (a < 0 || b < 0) return [to];
    if (a > b) [a, b] = [b, a];
    const out: string[] = [];
    for (const r of rows.slice(a, b + 1)) {
      out.push(r.key);
      if (this.g.rangeIncludesCollapsed && !this.grid.model.isExpanded(r.key))
        this.grid.model.walkSubtree(r.node, (n) => {
          if (n !== r.node) out.push(n.id);
        });
    }
    return out.filter((k) => {
      const n = this.grid.model.getNode(k);
      return n && this.selectable(n);
    });
  }

  private selectRangeTo(
    target: string,
    union: boolean,
    source: TreeSelectionSource,
  ): void {
    const from = this.anchor ?? target;
    const ids = this.rangeIds(from, target);
    this.cursor = target;
    void this.run((s) => {
      if (!union) {
        s.inc.clear();
        s.exc.clear();
        s.all = false;
      }
      for (const id of ids)
        this.setChecked(s, this.grid.model.getNode(id)!, true, this.down);
    }, source);
  }

  /** A click on a row body. */
  onRowClick(event: MouseEvent, id: string): void {
    if (this.mode === 'none' || this.unit !== 'row') return;
    if (this.g.checkboxOnly) return;
    const node = this.grid.model.getNode(id);
    if (!node || !this.selectable(node)) return;
    if (this.mode === 'single') {
      if (this.isSelected(id)) {
        if (this.g.allowDeselectOnClick)
          void this.run((s) => this.setChecked(s, node, false, false), 'click');
      } else
        void this.run((s) => {
          s.inc.clear();
          s.exc.clear();
          s.all = false;
          s.inc.add(id);
        }, 'click');
      this.anchor = id;
      return;
    }
    if (event.shiftKey) this.selectRangeTo(id, this.modKey(event), 'click');
    else if (this.modKey(event) || this.g.clickBehavior === 'toggle') {
      void this.run(
        (s) => this.setChecked(s, node, !this.isSelected(id), this.down),
        'click',
      );
      this.anchor = id;
    } else {
      void this.run((s) => {
        s.inc.clear();
        s.exc.clear();
        s.all = false;
        this.setChecked(s, node, true, this.down);
      }, 'click');
      this.anchor = id;
    }
    this.cursor = id;
  }

  onCheckbox(id: string): void {
    const node = this.grid.model.getNode(id);
    if (!node || !this.selectable(node)) return;
    const st = this.getCheckState(id);
    const on = st !== 'checked';
    if (this.mode === 'single') {
      void this.run((s) => {
        s.inc.clear();
        s.exc.clear();
        s.all = false;
        if (on) s.inc.add(id);
      }, 'checkbox');
    } else
      void this.run((s) => this.setChecked(s, node, on, this.down), 'checkbox');
    this.anchor = id;
  }

  /** Called before the expansion handler moves focus. */
  onKeydown(event: KeyboardEvent): void {
    if (this.mode === 'none' || this.g.keyboardSelection === false) return;
    const target = event.target as HTMLElement;
    const row = target.closest<HTMLElement>('.row[data-key]');
    if (!row) return;
    const cell = target.closest<HTMLElement>('.cell[data-field]');
    if (target !== row && target !== cell) return;
    const id = row.dataset['key']!;
    const node = this.grid.model.getNode(id);
    if (this.unit !== 'row')
      return this.onCellKey(event, id, cell?.dataset['field']);
    if (event.key === ' ' || event.code === 'Space') {
      if (!node || event.shiftKey) return;
      event.preventDefault();
      if (this.mode === 'single')
        void this.run((s) => {
          s.inc.clear();
          s.exc.clear();
          s.all = false;
          if (!this.isSelected(id)) s.inc.add(id);
        }, 'keyboard');
      else
        void this.run(
          (s) => this.setChecked(s, node, !this.isSelected(id), this.down),
          'keyboard',
        );
      this.anchor = id;
      return;
    }
    if (
      (event.key === 'a' || event.key === 'A') &&
      this.modKey(event) &&
      this.mode === 'multiple'
    ) {
      event.preventDefault();
      this.selectAll({ source: 'keyboard' });
      return;
    }
    if (
      this.mode === 'multiple' &&
      event.shiftKey &&
      (event.key === 'ArrowDown' || event.key === 'ArrowUp')
    ) {
      const rows = this.rowsList();
      const at = rows.findIndex((r) => r.key === (this.cursor ?? id));
      const next = rows[at + (event.key === 'ArrowDown' ? 1 : -1)];
      if (!next) return;
      this.anchor ??= id;
      this.selectRangeTo(next.key, false, 'keyboard');
    }
  }

  onFocusIn(id: string): void {
    if (
      this.g.selectOnFocus &&
      this.mode === 'single' &&
      this.unit === 'row' &&
      !this.isSelected(id)
    ) {
      const node = this.grid.model.getNode(id);
      if (node && this.selectable(node))
        void this.run((s) => {
          s.inc.clear();
          s.exc.clear();
          s.all = false;
          s.inc.add(id);
        }, 'keyboard');
    }
  }

  // ------------------------------------------------- cells and ranges

  private leafIds(): string[] {
    return this.grid.colsUi.cols.leaves().map((l) => l.id);
  }
  private cellEmit(): void {
    this.fire('cell-selection-changed', { cells: this.getSelectedCells() });
    this.grid.requestUpdate();
  }
  selectCell(
    rowKey: string,
    columnId: string,
    options: { toggle?: boolean; extend?: boolean } = {},
  ): void {
    if (!this.grid.model.getNode(rowKey)) return;
    const multi = this.g.cellSelectionMode === 'multiple';
    const had = this.cells.get(rowKey)?.has(columnId) ?? false;
    if (!multi || !options.toggle) this.cells.clear();
    if (options.toggle && multi && had)
      this.cells.get(rowKey)?.delete(columnId);
    else {
      const set = this.cells.get(rowKey) ?? new Set<string>();
      set.add(columnId);
      this.cells.set(rowKey, set);
    }
    this.cellEmit();
  }
  getSelectedCells(): TreeCellRef[] {
    const leaves = new Set(this.leafIds());
    const out: TreeCellRef[] = [];
    for (const [rowKey, set] of this.cells)
      if (this.grid.model.getNode(rowKey))
        for (const columnId of set)
          if (leaves.has(columnId)) out.push({ rowKey, columnId });
    return out;
  }
  addRange(range: TreeCellRange): void {
    if (!this.g.multiRange) this.ranges = [];
    this.ranges.push({ start: { ...range.start }, end: { ...range.end } });
    this.fire('range-selection-changed', { ranges: this.getSelectedRanges() });
    this.grid.requestUpdate();
  }
  clearRanges(): void {
    this.ranges = [];
    this.fire('range-selection-changed', { ranges: [] });
    this.grid.requestUpdate();
  }
  getSelectedRanges(): TreeCellRange[] {
    return this.ranges.map((r) => ({
      start: { ...r.start },
      end: { ...r.end },
    }));
  }
  /** Whether a cell lies inside a range, by visible order. */
  inRange(rowKey: string, columnId: string): boolean {
    if (!this.ranges.length) return false;
    const rows = this.rowsList().map((r) => r.key);
    const cols = this.leafIds();
    const r = rows.indexOf(rowKey);
    const c = cols.indexOf(columnId);
    return this.ranges.some((g) => {
      const r0 = rows.indexOf(g.start.rowKey);
      const r1 = rows.indexOf(g.end.rowKey);
      const c0 = cols.indexOf(g.start.columnId);
      const c1 = cols.indexOf(g.end.columnId);
      return (
        r >= Math.min(r0, r1) &&
        r <= Math.max(r0, r1) &&
        c >= Math.min(c0, c1) &&
        c <= Math.max(c0, c1)
      );
    });
  }
  cellSelected(rowKey: string, columnId: string): boolean {
    return this.unit === 'range'
      ? this.inRange(rowKey, columnId)
      : (this.cells.get(rowKey)?.has(columnId) ?? false);
  }

  onCellClick(event: MouseEvent, rowKey: string, columnId: string): void {
    if (this.unit === 'cell')
      this.selectCell(rowKey, columnId, { toggle: this.modKey(event) });
    else if (this.unit === 'range') {
      const anchor = this.ranges.at(-1)?.start;
      if (event.shiftKey && anchor) {
        this.ranges[this.ranges.length - 1] = {
          start: anchor,
          end: { rowKey, columnId },
        };
        this.fire('range-selection-changed', {
          ranges: this.getSelectedRanges(),
        });
        this.grid.requestUpdate();
      } else if (!this.dragging)
        this.addRange({
          start: { rowKey, columnId },
          end: { rowKey, columnId },
        });
    }
  }
  onCellDown(event: MouseEvent, rowKey: string, columnId: string): void {
    if (this.unit !== 'range' || event.shiftKey || event.button !== 0) return;
    this.dragging = { rowKey, columnId };
    if (!(this.modKey(event) && this.g.multiRange)) this.ranges = [];
    this.ranges.push({
      start: { rowKey, columnId },
      end: { rowKey, columnId },
    });
    this.grid.requestUpdate();
  }
  onCellOver(rowKey: string, columnId: string): void {
    if (!this.dragging || !this.ranges.length) return;
    this.ranges[this.ranges.length - 1] = {
      start: this.dragging,
      end: { rowKey, columnId },
    };
    this.grid.requestUpdate();
  }
  onCellUp(): void {
    if (!this.dragging) return;
    this.dragging = undefined;
    this.fire('range-selection-changed', { ranges: this.getSelectedRanges() });
  }
  private onCellKey(
    event: KeyboardEvent,
    id: string,
    field: string | undefined,
  ): void {
    if (!field) return;
    if (
      this.unit === 'range' &&
      event.shiftKey &&
      event.key.startsWith('Arrow')
    ) {
      const rows = this.rowsList().map((r) => r.key);
      const cols = this.leafIds();
      const last = this.ranges.at(-1) ?? {
        start: { rowKey: id, columnId: field },
        end: { rowKey: id, columnId: field },
      };
      let r = rows.indexOf(last.end.rowKey);
      let c = cols.indexOf(last.end.columnId);
      if (event.key === 'ArrowDown') r++;
      else if (event.key === 'ArrowUp') r--;
      else if (event.key === 'ArrowRight') c++;
      else c--;
      const rowKey = rows[r];
      const columnId = cols[c];
      if (!rowKey || !columnId) return;
      const next = { start: last.start, end: { rowKey, columnId } };
      if (this.ranges.length) this.ranges[this.ranges.length - 1] = next;
      else this.ranges.push(next);
      this.fire('range-selection-changed', {
        ranges: this.getSelectedRanges(),
      });
      this.grid.requestUpdate();
    } else if (
      this.unit === 'cell' &&
      (event.key === ' ' || event.key === 'Enter')
    ) {
      event.preventDefault();
      this.selectCell(id, field, { toggle: true });
    }
  }

  // ------------------------------------------------------------ summary

  getSelectionSummary(
    options: {
      columns?: readonly string[];
      aggregates?: readonly string[];
      countMode?: 'leaves' | 'all' | 'topmost';
    } = {},
  ) {
    const g = this.g;
    const model = this.grid.model;
    const cols = this.grid.colsUi.cols;
    const mode = options.countMode ?? g.summaryCountMode ?? 'all';
    const keys = new Set(this.getSelectedKeys());
    const nodes = [...keys].map((k) => model.getNode(k)!).filter(Boolean);
    const counted = nodes.filter((n) => {
      if (mode === 'leaves') return !nodeState(n).children.length;
      if (mode === 'topmost') {
        for (let p = nodeState(n).parent; p; p = nodeState(p).parent)
          if (keys.has(nodeState(p).id)) return false;
      }
      return true;
    });
    const ids =
      options.columns ??
      g.summaryColumns ??
      this.grid.colsUi.cols
        .leaves()
        .filter(
          (l) => this.grid.colsUi.cols.resolved(l.def).baseType === 'number',
        )
        .map((l) => l.id);
    const columns: Record<string, Record<string, number | null>> = {};
    for (const id of ids) {
      const def = this.grid.query.columnDef(id);
      let sum = 0;
      let n = 0;
      let min = Infinity;
      let max = -Infinity;
      let skipped = 0;
      for (const node of counted) {
        const v = cols.valueOf({ ...def, id }, node.row);
        if (typeof v !== 'number' || Number.isNaN(v)) {
          skipped++;
          continue;
        }
        sum += v;
        n++;
        min = Math.min(min, v);
        max = Math.max(max, v);
      }
      columns[id] = {
        sum,
        avg: n ? sum / n : null,
        min: n ? min : null,
        max: n ? max : null,
        count: n,
        skipped,
      };
    }
    let partial = false;
    for (const id of this.inc) {
      const node = model.getNode(id);
      if (node && model.isLazy(node)) partial = true;
    }
    return { count: counted.length, selected: keys.size, partial, columns };
  }

  // -------------------------------------------------------- lifecycle

  private pruneMissing(): void {
    const model = this.grid.model;
    const gone = [...this.inc, ...this.exc].filter((k) => !model.getNode(k));
    if (!gone.length) return;
    if (this.g.selectionRemovedRowPolicy === 'retain') return;
    const s = this.clone();
    for (const k of gone) {
      s.inc.delete(k);
      s.exc.delete(k);
    }
    this.inc = s.inc;
    this.exc = s.exc;
    this.version++;
    this.fire('selection-changed', {
      source: 'data-refresh',
      added: [],
      removed: gone,
    });
  }

  sync(changed: PropertyValues): void {
    const g = this.g;
    if (this.lastRev !== this.grid.model.rev) {
      if (this.lastRev >= 0) this.pruneMissing();
      this.lastRev = this.grid.model.rev;
    }
    if (changed.has('selectedRowKeys') && g.selectedRowKeys) {
      const key = JSON.stringify(g.selectedRowKeys);
      if (key !== this.lastKeys) {
        this.lastKeys = key;
        const s = this.clone();
        s.inc.clear();
        s.exc.clear();
        s.all = false;
        for (const k of g.selectedRowKeys) {
          const n = this.grid.model.getNode(String(k));
          if (n) this.setChecked(s, n, true, false);
        }
        this.inc = s.inc;
        this.exc = s.exc;
        this.all = false;
        this.version++;
      }
    }
    if (
      changed.has('selectionMode') &&
      this.mode === 'none' &&
      changed.get('selectionMode') !== undefined
    ) {
      this.inc = new Set();
      this.exc = new Set();
      this.all = false;
      this.version++;
    }
    if (
      changed.has('selectionUnit') ||
      changed.has('cascadeMode') ||
      changed.has('cascadeDirection')
    ) {
      this.version++;
      if (
        changed.has('selectionUnit') &&
        changed.get('selectionUnit') === undefined
      )
        this.lastUnit = this.unit;
      else if (changed.has('selectionUnit')) {
        const nextUnit = this.unit;
        if (this.lastUnit !== nextUnit) {
          const wasRow = this.lastUnit === 'row';
          this.lastUnit = nextUnit;
          if (wasRow) {
            if (this.inc.size || this.exc.size || this.all) {
              this.inc = new Set();
              this.exc = new Set();
              this.all = false;
              this.fire('selection-changed', {
                source: 'mode',
                added: [],
                removed: [],
              });
            }
          } else if (
            nextUnit === 'row' &&
            (this.cells.size || this.ranges.length)
          ) {
            this.cells.clear();
            this.ranges = [];
            this.fire('cell-selection-changed', { cells: [] });
          }
        }
      }
    }
    if (
      ['isRowSelectable', 'rowSelectableField', 'parentStateFromVisible'].some(
        (k) => changed.has(k),
      )
    ) {
      this.version++;
      this.lockReconcile();
    }
  }

  /** Drops selection of rows that became non-selectable. */
  private lockReconcile(): void {
    const model = this.grid.model;
    const bad = [...this.inc].filter((k) => {
      const n = model.getNode(k);
      return n && !this.selectable(n);
    });
    if (!bad.length) return;
    const s = this.clone();
    for (const k of bad) s.inc.delete(k);
    void this.commit(s, 'data-refresh');
  }

  /** Reconciles the selection after a filter was applied. */
  onFilterApplied(): void {
    if (this.g.selectionFilterPolicy !== 'clearHidden' || this.mode === 'none')
      return;
    const vis = this.visibleSet();
    if (!vis) return;
    const hidden = this.getSelectedKeys({ includeHidden: true }).filter(
      (k) => !vis.has(k),
    );
    if (!hidden.length) return;
    void this.run((s) => {
      for (const k of hidden)
        this.setChecked(s, this.grid.model.getNode(k)!, false, false);
    }, 'filter-reconcile');
  }

  getSelectionState() {
    return {
      version: 1,
      all: this.all,
      cascading: this.cascading,
      included: [...this.inc].sort(),
      excluded: [...this.exc].sort(),
    };
  }
  setSelectionState(
    raw: unknown,
    options: { unknownKeys?: 'ignore' | 'keep' | 'report' } = {},
  ): { ok: boolean; unknown: string[]; reason?: string } {
    const st = raw as {
      version?: number;
      all?: boolean;
      included?: string[];
      excluded?: string[];
      keys?: string[];
    } | null;
    if (!st || typeof st !== 'object')
      return { ok: false, unknown: [], reason: 'invalid state' };
    const version = st.version ?? 0;
    if (version > 1)
      return {
        ok: false,
        unknown: [],
        reason: `unsupported version ${version}`,
      };
    const included = st.included ?? st.keys ?? [];
    const excluded = st.excluded ?? [];
    const model = this.grid.model;
    const unknown = [...included, ...excluded].filter((k) => !model.getNode(k));
    const keep = options.unknownKeys === 'keep';
    const s: Snap = {
      inc: new Set(included.filter((k) => keep || model.getNode(k))),
      exc: new Set(excluded.filter((k) => keep || model.getNode(k))),
      all: !!st.all,
    };
    void this.commit(s, 'restore');
    this.fire('selection-state-restored', { unknownKeys: unknown, version });
    return { ok: true, unknown };
  }

  /** Concrete keys of the logical selection, loading lazy branches on request. */
  async resolveSelection(options: { load?: boolean } = {}): Promise<string[]> {
    const model = this.grid.model;
    if (options.load)
      for (const id of [...this.inc]) {
        const node = model.getNode(id);
        if (node && model.isLazy(node))
          await model.loadNode(node, { force: false });
      }
    return this.getSelectedKeys();
  }

  // ----------------------------------------------------- announcements

  private announce(source: TreeSelectionSource): void {
    const mode = this.g.announceSelection;
    if (!mode) return;
    if (source === 'api' && !this.g.announceProgrammatic) return;
    clearTimeout(this.announceTimer);
    this.announceTimer = setTimeout(() => {
      const count = this.resolve(this.snap()).size;
      const m = this.g.selectionMessages ?? {};
      const template = m.summary ?? '{count} selected';
      const text = template
        .replace('{count}', String(count))
        .replace('{scope}', this.g.selectAllScope ?? 'all');
      this.announcement = text;
      this.grid.requestUpdate();
    }, this.g.announcementDebounceMs ?? 250);
  }

  // -------------------------------------------------------------- UI

  checkbox(id: string, label: string): TemplateResult | typeof nothing {
    if (!this.g.checkboxSelection || this.mode === 'none') return nothing;
    const node = this.grid.model.getNode(id);
    if (!node) return nothing;
    const st = this.getCheckState(id);
    const ok = this.selectable(node);
    const reason = ok ? undefined : this.g.disabledSelectionReason?.(node);
    return html`<span
      class="sel-box"
      role="checkbox"
      tabindex="-1"
      data-select=${id}
      aria-checked=${st === 'indeterminate' ? 'mixed' : String(st === 'checked')}
      aria-disabled=${ok ? nothing : 'true'}
      aria-label=${`Select ${label}`}
      title=${reason ?? nothing}
      @click=${(e: Event) => {
        e.stopPropagation();
        if (ok) this.onCheckbox(id);
      }}
      ><span aria-hidden="true"
        >${st === 'checked' ? '☑' : st === 'indeterminate' ? '▣' : '☐'}</span
      ></span
    >`;
  }

  headerCheckbox(): TemplateResult | typeof nothing {
    if (!this.g.selectAllCheckbox || this.mode !== 'multiple') return nothing;
    const st = this.headerState();
    return html`<span
      class="sel-box"
      role="checkbox"
      tabindex="0"
      data-select-all
      aria-checked=${st === 'indeterminate' ? 'mixed' : String(st === 'checked')}
      aria-label=${this.g.ariaLabelSelectionColumn ?? 'Select all rows'}
      @click=${(e: Event) => {
        e.stopPropagation();
        this.toggleHeader();
      }}
      @keydown=${(e: KeyboardEvent) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          this.toggleHeader();
        }
      }}
      ><span aria-hidden="true"
        >${st === 'checked' ? '☑' : st === 'indeterminate' ? '▣' : '☐'}</span
      ></span
    >`;
  }

  indicator(id: string, open: boolean): TemplateResult | typeof nothing {
    const mode = this.g.selectedDescendantIndicator;
    if (!mode || mode === 'none' || open || this.mode === 'none')
      return nothing;
    const n = this.getSelectedDescendantCount(id);
    if (!n) return nothing;
    return mode === 'dot'
      ? html`<span
          class="sel-dot"
          role="img"
          aria-label=${`${n} selected inside`}
          >•</span
        >`
      : html`<span class="sel-count" part="selected-count"
          >${n} selected</span
        >`;
  }

  renderSummary(): TemplateResult | typeof nothing {
    if (!this.g.selectionSummary) return nothing;
    const s = this.getSelectionSummary();
    const counts = this.getSelectionCounts();
    return html`<div class="sel-summary" role="status" data-sel-summary>
      <span data-sel-status
        >${this.grid.getMessage('selectedCount', { count: s.selected })}</span
      >
      Selected:
      ${s.selected}${counts.hidden ? ` (hidden: ${counts.hidden})` : ''}${s.partial ? ' (partial)' : ''}
      ${Object.entries(s.columns).map(([id, c]) => html`<span data-sum=${id}>${id}: ${c['sum']}</span>`)}
    </div>`;
  }

  renderPager(): TemplateResult | typeof nothing {
    const g = this.g;
    if (!g.pagination) return nothing;
    const size = g.pageSize ?? 25;
    const total = this.grid.scale.pageCount();
    void size;
    const page = Math.min(g.page ?? 0, total - 1);
    const go = (p: number) => {
      const next = Math.max(0, Math.min(total - 1, p));
      if (next === page) return;
      g.page = next;
      this.fire('page-changed', { page: next, pageSize: size });
    };
    return html`<div class="pager" role="navigation" aria-label="Pages">
      <button
        type="button"
        data-page-prev
        ?disabled=${page === 0}
        @click=${() => go(page - 1)}
      >
        ‹
      </button>
      <span data-page-label>${page + 1} / ${total}</span>
      <button
        type="button"
        data-page-next
        ?disabled=${page >= total - 1}
        @click=${() => go(page + 1)}
      >
        ›
      </button>
    </div>`;
  }

  renderLive(): TemplateResult {
    return html`<div
      class="sr-only"
      role="status"
      aria-live="polite"
      data-sel-live
    >
      ${this.announcement}
    </div>`;
  }
}
