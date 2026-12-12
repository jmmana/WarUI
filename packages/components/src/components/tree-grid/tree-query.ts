import { html, type PropertyDeclarations, type PropertyValues } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import { nodeState, treeRead, treeStr, type TreeNode } from './tree-model.js';
import type { TreeColumnDef } from './tree-columns.js';

// ---------------------------------------------------------------- types

export type TreeSortDirection = 'asc' | 'desc';
export type TreeSortState = TreeSortDirection | 'none';
export interface TreeSortItem {
  colId: string;
  sort: TreeSortDirection;
}
export interface TreeComparatorContext {
  readonly direction: TreeSortDirection;
  readonly column: TreeColumnDef;
  readonly colId: string;
}
export type TreeComparator = (
  a: unknown,
  b: unknown,
  nodeA: TreeNode,
  nodeB: TreeNode,
  context: TreeComparatorContext,
) => number;

export interface TreeFilterCondition {
  operator: string;
  value?: unknown;
  valueTo?: unknown;
}
export interface TreeColumnFilter {
  conditions: TreeFilterCondition[];
  join?: 'AND' | 'OR';
  custom?: unknown;
}
export interface TreeFilterModel {
  version: number;
  columns: Record<string, TreeColumnFilter>;
  quickSearch?: string;
}
export interface TreeFilterDefinition {
  predicate(
    value: unknown,
    row: unknown,
    node: TreeNode,
    model: unknown,
  ): boolean;
  isActive?(model: unknown): boolean;
  getModel?(): unknown;
  setModel?(model: unknown): void;
  ui?(context: { model: unknown; setModel(model: unknown): void }): unknown;
}
export type TreeFilterMode = 'ancestors' | 'descendants' | 'leaves';
export type TreeRowFilterState = 'match' | 'inherited' | 'context' | 'none';
export interface TreeMatchCount {
  matches: number;
  context: number;
  inherited: number;
  visibleRows: number;
  groups: number;
}
export interface TreeServerRequest {
  requestId: number;
  parentId: string | null;
  sortModel: readonly TreeSortItem[];
  filterModel: TreeFilterModel;
  quickSearch: string;
  filterMode: TreeFilterMode;
  range: { start: number; end: number };
  signal: AbortSignal;
}
export interface TreeServerResponse {
  rows: readonly unknown[];
  total?: number;
  matchCount?: number;
  ancestorPaths?: readonly (readonly string[])[];
}

export interface TreeQueryProps {
  sortable?: boolean;
  sortCycle?: string | readonly TreeSortState[];
  multiSort?: boolean;
  multiSortKey?: 'shift' | 'ctrl' | 'always';
  maxSortColumns?: number;
  collator?: string | Intl.CollatorOptions | Intl.Collator;
  collatorOptions?: Intl.CollatorOptions;
  sortCollation?: 'locale' | 'binary';
  sortNulls?: 'first' | 'last' | 'natural';
  sortGroup?: (node: TreeNode) => number;
  controlledSort?: boolean;
  filterRow?: boolean;
  filterDebounceMs?: number;
  defaultFilterOperator?: string;
  filterMode?: TreeFilterMode;
  pruneEmptyParents?: boolean;
  contextRowClass?: string;
  isContextRow?: (id: string) => boolean;
  filterExpandMode?: 'expand-to-matches' | 'keep-current' | 'expand-all';
  restoreExpansionOnClear?: boolean;
  quickSearch?: string;
  quickSearchColumns?: readonly string[];
  quickSearchBehavior?: 'filter' | 'highlight-only';
  caseSensitive?: boolean;
  diacriticSensitive?: boolean;
  highlightClass?: string;
  searchBox?: boolean;
  wrapSearch?: boolean;
  searchReveal?: boolean;
  externalFilter?: (row: unknown, node: TreeNode) => boolean;
  columnMenu?: boolean | import('./tree-menu.js').ColumnMenuConfig;
  filterApplyMode?: 'instant' | 'apply';
  showFilterIndicator?: boolean;
  announceMatches?: boolean;
  matchCountFormatter?: (count: {
    matches: number;
    visibleRows: number;
    groups: number;
  }) => string;
  emptyFilterTemplate?: (context: { clear(): void }) => unknown;
  liveRegionPoliteness?: 'polite' | 'assertive';
  showFilteredCounts?: boolean | 'always';
  countScope?: 'children' | 'leaves';
  countFormatter?: (count: { matched: number; total: number }) => string;
  operationsMode?: 'client' | 'server';
  workerProcessing?: boolean;
  incrementalFilter?: boolean;
}

export interface TreeQueryColumn {
  sortable?: boolean;
  sortCycle?: string | readonly TreeSortState[];
  sortNulls?: 'first' | 'last' | 'natural';
  filterable?: boolean;
  filterOperators?: readonly string[];
  filterType?: 'text' | 'number' | 'date' | 'boolean' | 'enum';
  filterValues?: readonly string[];
  filter?: string | TreeFilterDefinition;
  menuTabs?: readonly ('filter' | 'set')[];
}

export const TREE_OPERATORS: Record<string, readonly string[]> = {
  text: [
    'contains',
    'notContains',
    'equals',
    'notEqual',
    'startsWith',
    'endsWith',
    'blank',
    'notBlank',
  ],
  number: [
    'equals',
    'notEqual',
    'gt',
    'gte',
    'lt',
    'lte',
    'between',
    'blank',
    'notBlank',
  ],
  date: [
    'equals',
    'notEqual',
    'before',
    'after',
    'between',
    'blank',
    'notBlank',
  ],
  boolean: ['equals', 'blank', 'notBlank'],
  enum: ['equals', 'notEqual', 'in', 'blank', 'notBlank'],
};

/** Natural-number aware comparison, for use as a column comparator. */
export const treeNaturalComparator = (a: unknown, b: unknown): number =>
  String(a).localeCompare(String(b), undefined, { numeric: true });

const str = (v: unknown): string => treeStr(v ?? '');
const isNull = (v: unknown): boolean =>
  v === null || v === undefined || (typeof v === 'number' && Number.isNaN(v));
const DAY = 86_400_000;

export interface TreeView {
  /** Visible node ids, or undefined when no filter is active. */
  visible: Set<string> | undefined;
  state: Map<string, TreeRowFilterState>;
  direct: Set<string>;
  sub: Map<string, number>;
  matches: number;
  context: number;
  inherited: number;
  evals: number;
}

interface Draft {
  operator?: string;
  value?: string;
  valueTo?: string;
  join?: 'AND' | 'OR';
  operator2?: string;
  value2?: string;
  invalid?: boolean;
}

/** Sorting, filtering, quick search and server delegation of the tree grid. */
export class TreeQuery {
  static properties: PropertyDeclarations = {
    sortable: { type: Boolean },
    sortCycle: { attribute: 'sort-cycle' },
    multiSort: { attribute: 'multi-sort', type: Boolean },
    multiSortKey: { attribute: 'multi-sort-key' },
    maxSortColumns: { attribute: 'max-sort-columns', type: Number },
    collator: { attribute: false },
    collatorOptions: { attribute: false },
    sortCollation: { attribute: 'sort-collation' },
    sortNulls: { attribute: 'sort-nulls' },
    sortGroup: { attribute: false },
    controlledSort: { attribute: 'controlled-sort', type: Boolean },
    filterRow: { attribute: 'filter-row', type: Boolean },
    filterDebounceMs: { attribute: 'filter-debounce-ms', type: Number },
    defaultFilterOperator: { attribute: 'default-filter-operator' },
    filterMode: { attribute: 'filter-mode' },
    pruneEmptyParents: { attribute: 'prune-empty-parents', type: Boolean },
    contextRowClass: { attribute: 'context-row-class' },
    isContextRow: { attribute: false },
    filterExpandMode: { attribute: 'filter-expand-mode' },
    restoreExpansionOnClear: {
      attribute: 'restore-expansion-on-clear',
      type: Boolean,
    },
    quickSearch: { attribute: 'quick-search' },
    quickSearchColumns: { attribute: false },
    quickSearchBehavior: { attribute: 'quick-search-behavior' },
    caseSensitive: { attribute: 'case-sensitive', type: Boolean },
    diacriticSensitive: { attribute: 'diacritic-sensitive', type: Boolean },
    highlightClass: { attribute: 'highlight-class' },
    searchBox: { attribute: 'search-box', type: Boolean },
    wrapSearch: { attribute: 'wrap-search', type: Boolean },
    searchReveal: { attribute: 'search-reveal', type: Boolean },
    externalFilter: { attribute: false },
    columnMenu: { attribute: 'column-menu', type: Boolean },
    filterApplyMode: { attribute: 'filter-apply-mode' },
    showFilterIndicator: { attribute: 'show-filter-indicator', type: Boolean },
    announceMatches: { attribute: 'announce-matches', type: Boolean },
    matchCountFormatter: { attribute: false },
    emptyFilterTemplate: { attribute: false },
    liveRegionPoliteness: { attribute: 'live-region-politeness' },
    showFilteredCounts: { attribute: 'show-filtered-counts' },
    countScope: { attribute: 'count-scope' },
    countFormatter: { attribute: false },
    operationsMode: { attribute: 'operations-mode' },
    workerProcessing: { attribute: 'worker-processing', type: Boolean },
    incrementalFilter: { attribute: 'incremental-filter', type: Boolean },
  };

  version = 0;
  /** Number of predicate evaluations of the last filter pass. */
  evalCount = 0;
  readonly custom = new Map<string, TreeFilterDefinition>();
  drafts = new Map<string, Draft>();
  menuOpen: string | undefined;
  menuTab: 'filter' | 'set' = 'filter';
  menuDraft: Draft = {};
  menuSet: Set<string> | undefined;
  menuSetSearch = '';
  announcement = '';
  activeIndex = -1;
  focusEmpty = false;
  serverError: unknown;
  private viewKey = '';
  private cachedView: TreeView | undefined;
  private lastEval:
    { key: string; criteria: Criteria; direct: Set<string> } | undefined;
  private sortKey = '';
  private sortCache = new Map<string, readonly TreeNode[]>();
  private lastGood = new Map<string, readonly TreeNode[]>();
  private comparatorFailed = false;
  private criteriaKey = '';
  private sortApplied = '[]';
  private timer: ReturnType<typeof setTimeout> | undefined;
  private announceTimer: ReturnType<typeof setTimeout> | undefined;
  private metrics: { operation: string; durationMs: number; nodes: number }[] =
    [];
  private snapshot: string[] | undefined;
  private searchKey = '';
  private searchList: string[] = [];
  private searchSet = new Set<string>();
  private collatorCache = new Map<string, Intl.Collator>();
  private requestId = 0;
  private abort: AbortController | undefined;
  private serverKey = '';
  private serverMatchCount: number | undefined;
  private lastExpandKey = '';
  private searchTerm = '';

  constructor(private readonly grid: WarTreeGrid) {
    grid.model.viewVersion = () =>
      `${this.version}:${grid.selection.version}:${this.g.page ?? 0}:${this.g.pageSize ?? 25}:${this.g.pagination ? 1 : 0}:${this.g.showSelectedOnly ? 1 : 0}:${grid.sortModel.length}`;
    grid.model.viewIdentity = () =>
      !this.server &&
      !this.view()?.visible &&
      !this.grid.sortModel.length &&
      !(this.g.showSelectedOnly && this.grid.selection.mode !== 'none') &&
      !this.rootsPaged();
    grid.model.view = {
      list: (list, parent) => this.list(list, parent),
    };
  }

  dispose(): void {
    clearTimeout(this.timer);
    clearTimeout(this.announceTimer);
    this.abort?.abort();
  }

  private fire(name: string, detail: unknown, cancelable = false): boolean {
    return (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit(name, detail, { cancelable });
  }

  // ----------------------------------------------------------- settings

  private get g(): WarTreeGrid & TreeQueryProps {
    return this.grid;
  }
  private get mode(): TreeFilterMode {
    const m = this.g.filterMode;
    return m === 'descendants' || m === 'leaves' ? m : 'ancestors';
  }
  private get server(): boolean {
    return this.g.operationsMode === 'server' && !!this.serverSource;
  }
  private get serverSource():
    | { getChildren(r: TreeServerRequest): Promise<TreeServerResponse> }
    | undefined {
    const ds = this.grid.dataSource as
      { getChildren?: unknown } | null | undefined;
    return typeof ds?.getChildren === 'function'
      ? (ds as {
          getChildren(r: TreeServerRequest): Promise<TreeServerResponse>;
        })
      : undefined;
  }

  columnDef(id: string): TreeColumnDef & TreeQueryColumn {
    const all = this.grid.colsUi.cols.leaves(true);
    return all.find((l) => l.id === id)?.def ?? {};
  }
  knownColumn(id: string): boolean {
    const all = this.grid.colsUi.cols.leaves(true);
    return !all.length || all.some((l) => l.id === id);
  }
  isSortable(def: TreeColumnDef & TreeQueryColumn): boolean {
    return def.sortable ?? this.g.sortable === true;
  }
  isFilterable(def: TreeColumnDef & TreeQueryColumn): boolean {
    return def.filterable !== false;
  }
  filterTypeOf(def: TreeColumnDef & TreeQueryColumn): string {
    if (def.filterType) return def.filterType;
    const base = this.grid.colsUi.cols.resolved(def).baseType ?? 'text';
    return base === 'currency' ? 'number' : base;
  }
  operatorsOf(def: TreeColumnDef & TreeQueryColumn): readonly string[] {
    return (
      def.filterOperators ??
      TREE_OPERATORS[this.filterTypeOf(def)] ??
      TREE_OPERATORS['text']!
    );
  }
  defaultOperator(def: TreeColumnDef & TreeQueryColumn): string {
    const ops = this.operatorsOf(def);
    const wanted = this.g.defaultFilterOperator;
    if (wanted && ops.includes(wanted)) return wanted;
    const t = this.filterTypeOf(def);
    const natural =
      t === 'text' ? 'contains' : t === 'enum' ? 'equals' : 'equals';
    return ops.includes(natural) ? natural : ops[0]!;
  }

  // ------------------------------------------------------------- sorting

  private cycleOf(def: TreeColumnDef & TreeQueryColumn): TreeSortState[] {
    const raw = def.sortCycle ?? this.g.sortCycle;
    const list =
      typeof raw === 'string'
        ? raw.split(/[,>\s]+|→/).filter(Boolean)
        : raw
          ? [...raw]
          : ['asc', 'desc', 'none'];
    const ok = list.filter(
      (x): x is TreeSortState => x === 'asc' || x === 'desc' || x === 'none',
    );
    return ok.length ? ok : ['asc', 'desc', 'none'];
  }

  sortStateOf(colId: string): TreeSortState {
    return (
      (this.grid.sortModel as TreeSortItem[]).find((s) => s.colId === colId)
        ?.sort ?? 'none'
    );
  }
  priorityOf(colId: string): number {
    return (
      (this.grid.sortModel as TreeSortItem[]).findIndex(
        (s) => s.colId === colId,
      ) + 1
    );
  }
  /** The state a header activation moves a column to. */
  nextSort(colId: string): TreeSortState {
    const cycle = this.cycleOf(this.columnDef(colId));
    const at = cycle.indexOf(this.sortStateOf(colId));
    return cycle[(at + 1) % cycle.length]!;
  }

  private normalizeSort(
    model: readonly unknown[],
    warn: boolean,
  ): TreeSortItem[] {
    const out: TreeSortItem[] = [];
    for (const raw of model) {
      const item = raw as Partial<TreeSortItem>;
      if (!item || typeof item.colId !== 'string') continue;
      if (!this.knownColumn(item.colId)) {
        if (warn)
          devWarn(
            'war-tree-grid',
            `sort model names unknown column "${item.colId}"; ignored.`,
            true,
          );
        continue;
      }
      if (item.sort !== 'asc' && item.sort !== 'desc') {
        if (warn)
          devWarn(
            'war-tree-grid',
            `invalid sort direction "${String(item.sort)}" for "${item.colId}"; ignored.`,
            true,
          );
        continue;
      }
      if (out.some((o) => o.colId === item.colId)) continue;
      out.push({ colId: item.colId, sort: item.sort });
    }
    const max = this.g.multiSort ? (this.g.maxSortColumns ?? 3) : 1;
    if (out.length > max) {
      if (warn)
        devWarn(
          'war-tree-grid',
          `sort model has ${out.length} keys; only ${max} are kept.`,
          true,
        );
      out.length = max;
    }
    return out;
  }

  getSortModel(): TreeSortItem[] {
    return (this.grid.sortModel as TreeSortItem[]).map((s) => ({ ...s }));
  }

  setSortModel(
    model: readonly unknown[],
    source: 'user' | 'api' | 'reset' = 'api',
  ): boolean {
    const next = this.normalizeSort(model ?? [], true);
    return this.commitSort(next, source);
  }

  clearSort(): boolean {
    return this.commitSort([], 'reset');
  }

  private commitSort(
    next: TreeSortItem[],
    source: 'user' | 'api' | 'reset',
  ): boolean {
    const g = this.grid;
    const previous = this.getSortModel();
    if (JSON.stringify(next) === JSON.stringify(previous)) return false;
    const detail = { sortModel: next, previous, source };
    if (!this.fire('sort-changing', detail, true)) return false;
    if (this.grid.apiState.guard('sortChange', detail) !== true) return false;
    if (this.g.controlledSort && source === 'user') {
      this.fire('sort-changed', {
        ...detail,
        controlled: true,
      });
      return false;
    }
    g.sortModel = next;
    this.sortApplied = JSON.stringify(next);
    this.version++;
    this.fire('sort-changed', detail);
    g.requestUpdate();
    this.announce(`Sorted by ${this.describeSort(next)}`, true);
    return true;
  }

  private describeSort(model: readonly TreeSortItem[]): string {
    if (!model.length) return 'none';
    return model
      .map((s) => {
        const def = this.columnDef(s.colId);
        return `${def.header ?? s.colId} ${s.sort === 'asc' ? 'ascending' : 'descending'}`;
      })
      .join(', then ');
  }

  /** A header activation; `multi` is true when the modifier is held. */
  activateHeader(colId: string, multi: boolean): void {
    const def = this.columnDef(colId);
    if (!this.isSortable(def)) return;
    const grid = this.g;
    const next = this.nextSort(colId);
    const model = this.getSortModel();
    const asMulti = grid.multiSort && (multi || grid.multiSortKey === 'always');
    const at = model.findIndex((s) => s.colId === colId);
    let result: TreeSortItem[];
    if (asMulti) {
      result = model;
      if (at >= 0) {
        if (next === 'none') result.splice(at, 1);
        else result[at] = { colId, sort: next };
      } else if (next !== 'none') {
        const max = grid.maxSortColumns ?? 3;
        while (result.length >= max) result.pop();
        result.push({ colId, sort: next });
      }
    } else result = next === 'none' ? [] : [{ colId, sort: next }];
    this.commitSort(result, 'user');
  }

  private collatorFor(): Intl.Collator {
    const c = this.g.collator;
    if (c instanceof Intl.Collator) return c;
    const locale = this.grid.colsUi.cols.locale as string | undefined;
    const extra = this.g.collatorOptions;
    const key = JSON.stringify([c, locale, extra, this.g.sortCollation]);
    const hit = this.collatorCache.get(key);
    if (hit) return hit;
    let value: Intl.Collator;
    try {
      value =
        this.g.sortCollation === 'binary'
          ? ({
              compare: (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0),
            } as Intl.Collator)
          : typeof c === 'string'
            ? new Intl.Collator(c, extra)
            : new Intl.Collator(locale, { ...extra, ...c });
    } catch {
      value = new Intl.Collator(undefined, extra);
    }
    if (this.collatorCache.size > 50) this.collatorCache.clear();
    this.collatorCache.set(key, value);
    return value;
  }

  private defaultCompare(a: unknown, b: unknown, def: TreeColumnDef): number {
    const base = this.grid.colsUi.cols.resolved(def).baseType;
    if (base === 'number' || base === 'currency') {
      const x = Number(a);
      const y = Number(b);
      if (!Number.isNaN(x) && !Number.isNaN(y)) return x - y;
    }
    if (base === 'date' || a instanceof Date || b instanceof Date) {
      const x = new Date(a as string).getTime();
      const y = new Date(b as string).getTime();
      if (!Number.isNaN(x) && !Number.isNaN(y)) return x - y;
    }
    if (typeof a === 'number' && typeof b === 'number') return a - b;
    if (typeof a === 'boolean' && typeof b === 'boolean')
      return Number(a) - Number(b);
    if (typeof a !== typeof b)
      return typeof a < typeof b ? -1 : typeof a > typeof b ? 1 : 0;
    return this.collatorFor().compare(String(a), String(b));
  }

  private sortList(
    list: readonly TreeNode[],
    model: readonly TreeSortItem[],
    parentKey: string,
  ): readonly TreeNode[] {
    const cols = this.grid.colsUi.cols;
    const keys = model.map((s) => {
      const def = this.columnDef(s.colId);
      return { s, def };
    });
    const decorated = list.map((node, index) => ({
      node,
      index,
      values: keys.map(({ def }) => cols.valueOf(def, node.row)),
    }));
    const group = this.g.sortGroup;
    try {
      decorated.sort((x, y) => {
        if (group) {
          const d = group(x.node) - group(y.node);
          if (d) return d;
        }
        for (let k = 0; k < keys.length; k++) {
          const { s, def } = keys[k]!;
          const dir = s.sort === 'asc' ? 1 : -1;
          const va = x.values[k];
          const vb = y.values[k];
          const na = isNull(va);
          const nb = isNull(vb);
          if (na || nb) {
            if (na && nb) continue;
            const place = def.sortNulls ?? this.g.sortNulls ?? 'natural';
            if (place === 'first') return na ? -1 : 1;
            if (place === 'last') return na ? 1 : -1;
            return (na ? -1 : 1) * dir;
          }
          const ctx: TreeComparatorContext = {
            direction: s.sort,
            column: def,
            colId: s.colId,
          };
          const cmp = def.comparator;
          const r = cmp
            ? cmp(va, vb, x.node, y.node, ctx)
            : this.defaultCompare(va, vb, def);
          if (r) return r * dir;
        }
        return x.index - y.index;
      });
    } catch (error) {
      if (!this.comparatorFailed) {
        this.comparatorFailed = true;
        this.fire('error', {
          source: 'comparator',
          error,
        });
      }
      return this.lastGood.get(parentKey) ?? list;
    }
    const out = decorated.map((d) => d.node);
    this.lastGood.set(parentKey, out);
    return out;
  }

  /** Orders and filters one sibling list. */
  private rootsPaged(): boolean {
    const g = this.g as TreeQueryProps & {
      pagination?: boolean;
      paginationMode?: string;
      rowModelType?: string;
    };
    return (
      !!g.pagination &&
      g.paginationMode !== 'flat' &&
      g.rowModelType !== 'serverPaged'
    );
  }
  list(
    list: readonly TreeNode[],
    parent: TreeNode | undefined,
  ): readonly TreeNode[] {
    if (this.server) return list;
    const view = this.view();
    const model = this.grid.sortModel as TreeSortItem[];
    const g = this.g;
    const only = g.showSelectedOnly && this.grid.selection.mode !== 'none';
    const paged = g.pagination && !parent && this.rootsPaged();
    if (!view?.visible && !model.length && !only && !paged) return list;
    const key = `${this.grid.model.rev}:${this.version}:${this.grid.selection.version}:${g.page ?? 0}`;
    if (key !== this.sortKey) {
      this.sortKey = key;
      this.sortCache.clear();
      this.comparatorFailed = false;
    }
    const pid = parent ? nodeState(parent).id : '';
    const cached = this.sortCache.get(pid);
    if (cached) return cached;
    let out = list;
    if (view?.visible) {
      const keep = view.visible;
      out = out.filter((n) => keep.has(nodeState(n).id));
    }
    if (only) {
      const keep = this.grid.selection.visibleWithContext();
      out = out.filter((n) => keep.has(nodeState(n).id));
    }
    if (model.length && out.length > 1) {
      const t = performance.now();
      out = this.sortList(out, model, pid);
      this.metrics.push({
        operation: 'sort',
        durationMs: performance.now() - t,
        nodes: out.length,
      });
    }
    if (paged) {
      const size = g.pageSize ?? 25;
      out = out.slice((g.page ?? 0) * size, (g.page ?? 0) * size + size);
    }
    this.sortCache.set(pid, out);
    return out;
  }

  // ----------------------------------------------------------- filtering

  private parseNumber(text: string): number | null {
    const t = text.trim();
    if (!t) return null;
    const loc = this.grid.colsUi.cols.locale as string | undefined;
    const parts = new Intl.NumberFormat(loc).formatToParts(12345.6);
    const group = parts.find((p) => p.type === 'group')?.value ?? ',';
    const dec = parts.find((p) => p.type === 'decimal')?.value ?? '.';
    const clean = t.split(group).join('').replace(dec, '.').replace(/\s/g, '');
    if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(clean)) return null;
    return Number(clean);
  }

  private parseDate(text: string): number | null {
    const t = text.trim();
    if (!t) return null;
    const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t);
    let y: number;
    let m: number;
    let d: number;
    if (iso) {
      y = +iso[1]!;
      m = +iso[2]!;
      d = +iso[3]!;
    } else {
      const nums = t.split(/\D+/).filter(Boolean).map(Number);
      if (nums.length !== 3 || !/^[\d\s./-]+$/.test(t)) return null;
      const loc = this.grid.colsUi.cols.locale as string | undefined;
      const order = new Intl.DateTimeFormat(loc, {
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
      })
        .formatToParts(new Date(2000, 10, 22))
        .filter(
          (p) => p.type === 'year' || p.type === 'month' || p.type === 'day',
        )
        .map((p) => String(p.type));
      const at = (kind: string) => nums[order.indexOf(kind)]!;
      y = at('year');
      m = at('month');
      d = at('day');
    }
    const ts = Date.UTC(y, m - 1, d);
    const back = new Date(ts);
    if (back.getUTCMonth() !== m - 1 || back.getUTCDate() !== d) return null;
    return ts;
  }

  /** Parses an input string for a column type; null when it is invalid. */
  parseInput(def: TreeColumnDef & TreeQueryColumn, text: string): unknown {
    const type = this.filterTypeOf(def);
    if (type === 'number') return this.parseNumber(text);
    if (type === 'date') return this.parseDate(text);
    if (type === 'boolean') return text === 'true';
    return text;
  }

  private norm(text: string): string {
    let t = text;
    // Plain ASCII has nothing to strip; skip the per-character work.
    if (!this.g.diacriticSensitive && /[^\x00-\x7f]/.test(t)) {
      let out = '';
      for (const ch of t) out += ch.normalize('NFD')[0];
      t = out;
    }
    return this.g.caseSensitive ? t : t.toLowerCase();
  }

  private test(
    cond: TreeFilterCondition,
    type: string,
    value: unknown,
  ): boolean {
    const op = cond.operator;
    const blank = isNull(value) || value === '';
    if (op === 'blank') return blank;
    if (op === 'notBlank') return !blank;
    if (op === 'in' && type !== 'text') {
      const list = Array.isArray(cond.value) ? cond.value.map(String) : [];
      return list.includes(String(value));
    }
    if (type === 'number') {
      const n = Number(value);
      const a = Number(cond.value);
      if (blank || Number.isNaN(n)) return op === 'notEqual';
      switch (op) {
        case 'equals':
          return n === a;
        case 'notEqual':
          return n !== a;
        case 'gt':
          return n > a;
        case 'gte':
          return n >= a;
        case 'lt':
          return n < a;
        case 'lte':
          return n <= a;
        case 'between':
          return (
            n >= Math.min(a, Number(cond.valueTo)) &&
            n <= Math.max(a, Number(cond.valueTo))
          );
        default:
          return false;
      }
    }
    if (type === 'date') {
      const raw =
        value instanceof Date
          ? value.getTime()
          : new Date(value as string).getTime();
      if (blank || Number.isNaN(raw)) return op === 'notEqual';
      const day = Math.floor(raw / DAY) * DAY;
      const a = Number(cond.value);
      switch (op) {
        case 'equals':
          return day === a;
        case 'notEqual':
          return day !== a;
        case 'before':
          return day < a;
        case 'after':
          return day > a;
        case 'between':
          return (
            day >= Math.min(a, Number(cond.valueTo)) &&
            day <= Math.max(a, Number(cond.valueTo))
          );
        default:
          return false;
      }
    }
    if (type === 'boolean')
      return !!value === (cond.value === true || cond.value === 'true');
    if (op === 'in') {
      const set = (Array.isArray(cond.value) ? cond.value : []).map((x) =>
        this.norm(String(x)),
      );
      return set.includes(this.norm(str(value)));
    }
    const s = this.norm(str(value));
    const q = this.norm(str(cond.value ?? ''));
    switch (op) {
      case 'contains':
        return s.includes(q);
      case 'notContains':
        return !s.includes(q);
      case 'equals':
        return s === q;
      case 'notEqual':
        return s !== q;
      case 'startsWith':
        return s.startsWith(q);
      case 'endsWith':
        return s.endsWith(q);
      default:
        return false;
    }
  }

  /** The normalised filter model (conditions as arrays). */
  normalizeFilter(
    raw: unknown,
    warn: boolean,
  ): { columns: Record<string, TreeColumnFilter>; quickSearch?: string } {
    const columns: Record<string, TreeColumnFilter> = {};
    const model = (raw ?? {}) as Partial<TreeFilterModel>;
    for (const [id, entry] of Object.entries(model.columns ?? {})) {
      if (!this.knownColumn(id)) {
        if (warn)
          devWarn(
            'war-tree-grid',
            `filter model names unknown column "${id}"; ignored.`,
            true,
          );
        continue;
      }
      const e = entry as Partial<TreeColumnFilter> & TreeFilterCondition;
      if ('custom' in e) {
        columns[id] = { conditions: [], custom: e.custom };
        continue;
      }
      const conditions = (
        Array.isArray(e.conditions)
          ? e.conditions
          : e.operator
            ? [e as TreeFilterCondition]
            : []
      )
        .filter((c) => c && typeof c.operator === 'string')
        .map((c) => ({ ...c }));
      if (conditions.length)
        columns[id] = {
          conditions,
          ...(conditions.length > 1
            ? { join: e.join === 'OR' ? 'OR' : 'AND' }
            : {}),
        };
    }
    return {
      columns,
      ...(typeof model.quickSearch === 'string' && model.quickSearch
        ? { quickSearch: model.quickSearch }
        : {}),
    };
  }

  getFilterModel(): TreeFilterModel {
    const m = this.normalizeFilter(this.grid.filterModel, false);
    const q = this.g.quickSearch;
    return JSON.parse(
      JSON.stringify({
        version: 1,
        columns: m.columns,
        ...(q ? { quickSearch: q } : {}),
      }),
    ) as TreeFilterModel;
  }

  filterActive(): boolean {
    return !!this.criteria().active;
  }

  private criteria(): Criteria {
    const columns = this.normalizeFilter(this.grid.filterModel, false).columns;
    const defs = new Map<string, TreeFilterDefinition>();
    const active: string[] = [];
    for (const [id, f] of Object.entries(columns)) {
      const def = this.columnDef(id);
      const custom = this.customOf(def);
      if (f.custom !== undefined || custom) {
        if (!custom) continue;
        const live = custom.isActive
          ? custom.isActive(f.custom)
          : f.custom !== undefined && f.custom !== null;
        if (!live) continue;
        defs.set(id, custom);
      }
      active.push(id);
    }
    const q = (this.g.quickSearch ?? '').toString();
    const behavior = this.g.quickSearchBehavior ?? 'filter';
    const searchFilter = !!q && behavior === 'filter';
    const external = this.g.externalFilter;
    return {
      columns,
      ids: active,
      defs,
      search: q,
      searchFilter,
      external,
      active: active.length > 0 || searchFilter || !!external,
    };
  }

  private customOf(
    def: TreeColumnDef & TreeQueryColumn,
  ): TreeFilterDefinition | undefined {
    const f = def.filter;
    if (!f) return undefined;
    return typeof f === 'string' ? this.custom.get(f) : f;
  }

  registerFilter(name: string, definition: TreeFilterDefinition): void {
    this.custom.set(name, definition);
    this.version++;
    this.grid.requestUpdate();
  }

  /** Re-evaluates filters, for state that lives outside the grid. */
  refreshFilters(): void {
    this.version++;
    this.grid.requestUpdate();
    this.afterApply('api');
  }

  private searchCols(): TreeColumnDef[] {
    const leaves = this.grid.colsUi.cols.leaves();
    const only = this.g.quickSearchColumns;
    return leaves
      .filter((l) => !only || only.includes(l.id))
      .map((l) => ({ ...l.def, id: l.id }));
  }

  searchHit(node: TreeNode): boolean {
    const q = this.norm(this.g.quickSearch ?? '');
    if (!q) return false;
    const cols = this.grid.colsUi.cols;
    return this.searchCols().some((def) =>
      this.norm(cols.text(def, node.row)).includes(q),
    );
  }

  private isLeaf(node: TreeNode): boolean {
    return this.grid.model.isLeafNode(node);
  }

  private evalNode(c: Criteria, node: TreeNode): boolean {
    const cols = this.grid.colsUi.cols;
    for (const id of c.ids) {
      const f = c.columns[id]!;
      c.info ??= new Map();
      let info = c.info.get(id);
      if (!info) {
        const def = this.columnDef(id);
        const r = cols.resolved({ ...def, id });
        info = {
          type: this.filterTypeOf(def),
          get: (row: unknown) =>
            r.valueGetter ? r.valueGetter(row) : treeRead(row, r.field ?? id),
        };
        c.info.set(id, info);
      }
      const value = info.get(node.row);
      const custom = c.defs.get(id);
      if (custom) {
        try {
          if (!custom.predicate(value, node.row, node, f.custom)) return false;
        } catch (error) {
          this.fire('error', {
            source: 'filter',
            column: id,
            error,
          });
        }
        continue;
      }
      const tests = f.conditions.map((cond) =>
        this.test(cond, info.type, value),
      );
      const ok = f.join === 'OR' ? tests.some(Boolean) : tests.every(Boolean);
      if (!ok) return false;
    }
    if (c.searchFilter && !this.searchHit(node)) return false;
    if (c.external) {
      try {
        if (!c.external(node.row, node)) return false;
      } catch (error) {
        this.fire('error', {
          source: 'filter',
          error,
        });
      }
    }
    return true;
  }

  private narrows(prev: Criteria, next: Criteria): boolean {
    if (prev.external !== next.external || prev.defs.size || next.defs.size)
      return false;
    const grew = (a: string, b: string) => b !== a && b.includes(a) && !!a;
    let changed = false;
    if (prev.search !== next.search) {
      if (!prev.searchFilter || !next.searchFilter) return false;
      if (!grew(prev.search.toLowerCase(), next.search.toLowerCase()))
        return false;
      changed = true;
    }
    const ids = new Set([...prev.ids, ...next.ids]);
    for (const id of ids) {
      const a = prev.columns[id];
      const b = next.columns[id];
      if (JSON.stringify(a) === JSON.stringify(b)) continue;
      if (!a || !b) {
        if (a) return false;
        changed = true;
        continue;
      }
      const ca = a.conditions[0];
      const cb = b.conditions[0];
      if (
        a.conditions.length !== 1 ||
        b.conditions.length !== 1 ||
        !ca ||
        !cb ||
        ca.operator !== cb.operator ||
        !['contains', 'startsWith', 'equals'].includes(ca.operator) ||
        ca.operator === 'equals' ||
        !grew(
          str(ca.value ?? '').toLowerCase(),
          str(cb.value ?? '').toLowerCase(),
        )
      )
        return false;
      changed = true;
    }
    return changed;
  }

  /** The filter result, cached until the data or the criteria change. */
  view(): TreeView | undefined {
    if (this.server) return undefined;
    const key = `${this.grid.model.rev}:${this.version}`;
    if (key === this.viewKey) return this.cachedView;
    this.viewKey = key;
    const c = this.criteria();
    if (!c.active) {
      this.cachedView = undefined;
      this.lastEval = undefined;
      this.evalCount = 0;
      return undefined;
    }
    const t = performance.now();
    const model = this.grid.model;
    const mode = this.mode;
    const all: TreeNode[] = [];
    const walk = (list: readonly TreeNode[]) => {
      const stack = [...list].reverse();
      while (stack.length) {
        const n = stack.pop()!;
        all.push(n);
        const kids = nodeState(n).children;
        for (let i = kids.length - 1; i >= 0; i--) stack.push(kids[i]!);
      }
    };
    walk(model.roots);
    let pool: readonly TreeNode[] = all;
    if (
      this.g.incrementalFilter &&
      this.lastEval &&
      this.lastEval.key === `${model.rev}:${mode}` &&
      this.narrows(this.lastEval.criteria, c)
    ) {
      const prior = this.lastEval.direct;
      pool = all.filter((n) => prior.has(nodeState(n).id));
    }
    const direct = new Set<string>();
    let evals = 0;
    const leafOnly = mode === 'leaves';
    for (const n of pool) {
      if (leafOnly && !this.isLeaf(n)) continue;
      evals++;
      if (this.evalNode(c, n)) direct.add(nodeState(n).id);
    }
    this.evalCount = evals;
    this.lastEval = { key: `${model.rev}:${mode}`, criteria: c, direct };
    const state = new Map<string, TreeRowFilterState>();
    const sub = new Map<string, number>();
    for (const id of direct) state.set(id, 'match');
    const up = (node: TreeNode) => {
      for (let p = node.parent; p; p = p.parent) {
        const id = nodeState(p).id;
        if (!state.has(id)) state.set(id, 'context');
      }
    };
    for (const id of direct) {
      const node = model.getNode(id)!;
      up(node);
      for (let p = node.parent; p; p = p.parent) {
        const pid = nodeState(p).id;
        sub.set(pid, (sub.get(pid) ?? 0) + 1);
      }
      if (mode === 'descendants')
        model.walkSubtree(node, (d) => {
          const did = nodeState(d).id;
          if (did !== id && !state.has(did)) state.set(did, 'inherited');
        });
    }
    if (leafOnly && this.g.pruneEmptyParents === false)
      for (const n of all)
        if (!this.isLeaf(n) && !state.has(nodeState(n).id))
          state.set(nodeState(n).id, 'context');
    let matches = 0;
    let context = 0;
    let inherited = 0;
    for (const s of state.values()) {
      if (s === 'match') matches++;
      else if (s === 'context') context++;
      else inherited++;
    }
    this.cachedView = {
      visible: new Set(state.keys()),
      state,
      direct,
      sub,
      matches,
      context,
      inherited,
      evals,
    };
    this.metrics.push({
      operation: 'filter',
      durationMs: performance.now() - t,
      nodes: all.length,
    });
    return this.cachedView;
  }

  rowState(id: string): TreeRowFilterState {
    return this.view()?.state.get(String(id)) ?? 'none';
  }
  isContext(id: string): boolean {
    const custom = this.g.isContextRow;
    if (custom) return !!custom(id);
    return this.rowState(id) === 'context';
  }

  getMatchCount(): TreeMatchCount {
    const rows = this.grid.getRows().filter((r) => r.kind === 'node');
    if (this.server)
      return {
        matches: this.serverMatchCount ?? rows.length,
        context: 0,
        inherited: 0,
        visibleRows: rows.length,
        groups: 0,
      };
    const v = this.view();
    return {
      matches: v ? v.matches : rows.length,
      context: v?.context ?? 0,
      inherited: v?.inherited ?? 0,
      visibleRows: rows.length,
      groups: v?.context ?? 0,
    };
  }

  getNodeMatchCount(id: string): { matched: number; total: number } {
    const model = this.grid.model;
    const node = model.getNode(String(id));
    if (!node) return { matched: 0, total: 0 };
    const v = this.view();
    const scope = this.g.countScope ?? 'children';
    let total = 0;
    let matched = 0;
    const counts = (n: TreeNode) => {
      total++;
      const key = nodeState(n).id;
      if (
        !v ||
        v.state.get(key) === 'match' ||
        v.state.get(key) === 'inherited'
      )
        matched++;
    };
    if (scope === 'children')
      for (const k of nodeState(node).children) counts(k);
    else
      model.walkSubtree(node, (d) => {
        if (d !== node && this.isLeaf(d)) counts(d);
      });
    return { matched, total };
  }

  subtreeMatches(id: string): number {
    return this.view()?.sub.get(id) ?? 0;
  }

  setFilterModel(
    raw: unknown,
    source: 'user' | 'api' | 'reset' = 'api',
  ): boolean {
    const m = this.normalizeFilter(raw, true);
    this.drafts.clear();
    for (const [id, f] of Object.entries(m.columns))
      if (f.custom !== undefined)
        this.customOf(this.columnDef(id))?.setModel?.(f.custom);
    const quick =
      typeof (raw as TreeFilterModel | undefined)?.quickSearch === 'string'
        ? (raw as TreeFilterModel).quickSearch!
        : (this.g.quickSearch ?? '');
    return this.applyFilter(m.columns, quick, source);
  }

  clearFilters(): boolean {
    this.drafts.clear();
    return this.applyFilter({}, '', 'reset');
  }

  /** Applies columns and quick search; emits the events once. */
  applyFilter(
    columns: Record<string, TreeColumnFilter>,
    quick: string,
    source: 'user' | 'api' | 'reset',
  ): boolean {
    const g = this.g;
    const previous = this.getFilterModel();
    const next: TreeFilterModel = {
      version: 1,
      columns: JSON.parse(
        JSON.stringify(columns),
      ) as TreeFilterModel['columns'],
      ...(quick ? { quickSearch: quick } : {}),
    };
    if (JSON.stringify(previous) === JSON.stringify(next)) return false;
    const emit = this.fire.bind(this);
    if (!emit('filter-changing', { filterModel: next, previous, source }, true))
      return false;
    this.prepareExpansion(next);
    g.filterModel = next;
    g.quickSearch = quick;
    this.criteriaKey = this.currentKey();
    this.version++;
    this.afterApply(source, next);
    g.requestUpdate();
    return true;
  }

  private currentKey(): string {
    const g = this.g;
    return JSON.stringify([
      g.filterModel,
      g.quickSearch ?? '',
      g.filterMode,
      g.quickSearchBehavior,
      g.caseSensitive,
      g.diacriticSensitive,
      g.pruneEmptyParents,
      g.quickSearchColumns,
    ]);
  }

  /** Keeps the expansion from before the first filter, to restore it later. */
  private prepareExpansion(next: TreeFilterModel): void {
    const had = this.filterActive();
    const will =
      Object.keys(next.columns).length > 0 ||
      (!!next.quickSearch &&
        (this.g.quickSearchBehavior ?? 'filter') === 'filter') ||
      !!this.g.externalFilter;
    if (!had && will) this.snapshot = [...this.grid.model.expanded];
  }

  private afterApply(
    source: 'user' | 'api' | 'reset',
    model?: TreeFilterModel,
  ): void {
    const emit = this.fire.bind(this);
    const m = model ?? this.getFilterModel();
    const active = this.filterActive();
    this.expandForFilter(active);
    const count = this.getMatchCount();
    emit('filter-changed', { filterModel: m, source, ...count });
    this.activeIndex = -1;
    this.refreshSearch(true);
    this.grid.selection.onFilterApplied();
    this.announce(this.formatCount(count), false);
    if (active && count.visibleRows === 0) this.focusEmpty = true;
  }

  private expandForFilter(active: boolean): void {
    const model = this.grid.model;
    if (!active) {
      if (this.snapshot && this.g.restoreExpansionOnClear) {
        const keep = new Set(this.snapshot);
        const open = [...model.expanded].filter((id) => !keep.has(id));
        if (open.length) model.setMany('filter', false, open, 'filter');
        const close = [...keep].filter((id) => !model.expanded.has(id));
        if (close.length) model.setMany('filter', true, close, 'filter');
      }
      this.snapshot = undefined;
      return;
    }
    const v = this.view();
    const mode = this.g.filterExpandMode ?? 'expand-to-matches';
    if (!v) return;
    if (mode === 'expand-all') {
      const ids = [...v.state.keys()].filter((id) => {
        const n = model.getNode(id);
        return n && !model.isLeafNode(n);
      });
      model.setMany('filter', true, ids, 'filter');
    } else if (mode === 'expand-to-matches') {
      const ids = [...v.state.entries()]
        .filter(([, s]) => s === 'context')
        .map(([id]) => id);
      model.setMany('filter', true, ids, 'filter');
    }
  }

  // ------------------------------------------------------- announcements

  private formatCount(count: TreeMatchCount): string {
    const f = this.g.matchCountFormatter;
    const detail = {
      matches: count.matches,
      visibleRows: count.visibleRows,
      groups: count.groups,
    };
    if (f) {
      try {
        return f(detail);
      } catch {
        /* fall through to the default text */
      }
    }
    return `${count.matches} ${count.matches === 1 ? 'match' : 'matches'}, ${count.visibleRows} rows shown`;
  }

  private announce(text: string, sortOnly: boolean): void {
    if (this.g.announceMatches === false && !sortOnly) return;
    if (!sortOnly && !this.filterActive())
      text = this.formatCount(this.getMatchCount());
    this.announcement = text;
    this.grid.requestUpdate();
  }

  // -------------------------------------------------------- quick search

  highlight(text: string): unknown {
    const q = this.g.quickSearch;
    if (!q) return text;
    const ranges = this.ranges(text, q);
    if (!ranges.length) return text;
    const cls = this.g.highlightClass ?? 'war-match';
    const parts: unknown[] = [];
    let at = 0;
    for (const [a, b] of ranges) {
      if (a > at) parts.push(text.slice(at, a));
      parts.push(html`<mark class=${cls}>${text.slice(a, b)}</mark>`);
      at = b;
    }
    if (at < text.length) parts.push(text.slice(at));
    return parts;
  }

  ranges(text: string, term: string): [number, number][] {
    const hay = this.norm(text);
    const q = this.norm(term);
    const out: [number, number][] = [];
    if (!q || hay.length !== text.length) {
      // Case folding can change the length; fall back to plain search.
      const h = text.toLowerCase();
      const needle = term.toLowerCase();
      if (!needle || h.length !== text.length) return out;
      for (
        let i = h.indexOf(needle);
        i >= 0;
        i = h.indexOf(needle, i + needle.length)
      )
        out.push([i, i + needle.length]);
      return out;
    }
    for (let i = hay.indexOf(q); i >= 0; i = hay.indexOf(q, i + q.length))
      out.push([i, i + q.length]);
    return out;
  }

  private refreshSearch(reset: boolean): void {
    const key = `${this.grid.model.rev}:${this.version}:${this.g.quickSearch ?? ''}`;
    if (key === this.searchKey && !reset) return;
    this.searchKey = key;
    const model = this.grid.model;
    const list: string[] = [];
    const set = new Set<string>();
    if (this.g.quickSearch && !this.server) {
      const walk = (kids: readonly TreeNode[], parent?: TreeNode) => {
        for (const n of this.list(kids, parent)) {
          if (this.searchHit(n)) {
            list.push(nodeState(n).id);
            set.add(nodeState(n).id);
          }
          walk(nodeState(n).children, n);
        }
      };
      walk(model.roots);
    }
    this.searchList = list;
    this.searchSet = set;
    if (reset) {
      const was = this.activeIndex;
      this.activeIndex = list.length ? 0 : -1;
      if (was !== this.activeIndex || list.length) this.emitActive(false);
    }
  }

  matches(): readonly string[] {
    this.refreshSearch(false);
    return this.searchList;
  }
  isMatchRow(id: string): boolean {
    this.refreshSearch(false);
    return this.searchSet.has(id);
  }
  get activeMatch(): { index: number; total: number; id: string | undefined } {
    this.refreshSearch(false);
    return {
      index: this.activeIndex,
      total: this.searchList.length,
      id: this.searchList[this.activeIndex],
    };
  }

  private emitActive(reveal: boolean): void {
    const m = this.activeMatch;
    this.fire('active-match-changed', m);
    if (reveal && m.id) this.reveal(m.id);
    this.grid.requestUpdate();
  }

  private reveal(id: string): void {
    const model = this.grid.model;
    if (this.g.searchReveal !== false) {
      const node = model.getNode(id);
      const ids = node
        ? model.getAncestors(id).map((n) => nodeState(n).id)
        : [];
      const closed = ids.filter((x) => !model.expanded.has(x));
      if (closed.length) model.setMany('search', true, closed, 'search');
    }
    void this.grid.updateComplete.then(() => this.grid.scrollToKey(id));
  }

  searchNext(): boolean {
    return this.step(1);
  }
  searchPrevious(): boolean {
    return this.step(-1);
  }
  private step(by: number): boolean {
    this.refreshSearch(false);
    const n = this.searchList.length;
    if (!n) return false;
    let next = this.activeIndex + by;
    if (next >= n || next < 0) {
      if (this.g.wrapSearch === false) return false;
      next = (next + n) % n;
    }
    this.activeIndex = next;
    this.emitActive(true);
    return true;
  }

  // ---------------------------------------------------------- lifecycle

  /** Reacts to property changes; called from willUpdate. */
  sync(changed: PropertyValues): void {
    const g = this.g;
    if (changed.has('sortModel')) {
      const now = JSON.stringify(g.sortModel);
      if (now !== this.sortApplied) {
        this.sortApplied = now;
        this.version++;
      }
    }
    const key = this.currentKey();
    const search = g.quickSearch ?? '';
    if (key !== this.criteriaKey) {
      const first = this.criteriaKey === '';
      this.criteriaKey = key;
      this.version++;
      if (!first) {
        if (!this.snapshot && this.filterActive())
          this.snapshot = [...g.model.expanded];
        this.afterApply('api');
      }
    }
    if (search !== this.searchTerm) this.searchTerm = search;
    if (
      [
        'data',
        'operationsMode',
        'sortGroup',
        'collator',
        'collatorOptions',
        'sortCollation',
        'sortNulls',
        'locale',
        'columns',
      ].some((k) => changed.has(k))
    )
      this.version++;
    this.serverSync();
  }

  /** Emits the metrics of the last pass and moves focus to the empty state. */
  afterUpdate(): void {
    if (this.metrics.length) {
      const grouped = new Map<string, { durationMs: number; nodes: number }>();
      for (const m of this.metrics.splice(0)) {
        const cur = grouped.get(m.operation) ?? { durationMs: 0, nodes: 0 };
        cur.durationMs += m.durationMs;
        cur.nodes = Math.max(cur.nodes, m.nodes);
        grouped.set(m.operation, cur);
      }
      for (const [operation, v] of grouped) {
        this.fire('perf-metrics', {
          operation,
          durationMs: v.durationMs,
          nodeCount: v.nodes,
        });
        if (v.durationMs > 150)
          this.fire('operation-progress', {
            operation,
            processed: v.nodes,
            total: v.nodes,
            done: true,
          });
      }
    }
    if (this.focusEmpty) {
      this.focusEmpty = false;
      this.grid.shadowRoot
        ?.querySelector<HTMLElement>('.empty [data-clear]')
        ?.focus();
    }
  }

  // --------------------------------------------------------- server mode

  private serverSync(): void {
    if (!this.server) {
      if (this.serverKey) {
        this.serverKey = '';
        this.abort?.abort();
      }
      return;
    }
    const g = this.g;
    const key = JSON.stringify([
      g.sortModel,
      g.filterModel,
      g.quickSearch ?? '',
      this.mode,
      this.grid.dataSource === undefined,
    ]);
    if (key === this.serverKey) return;
    const first = this.serverKey === '';
    this.serverKey = key;
    const model = this.grid.model;
    model.opt.loadChildren = (node, ctx) =>
      this.fetchLevel(node.id, ctx.cursor as number | undefined, true);
    void this.reload(first);
  }

  private request(
    parentId: string | null,
    start: number,
    signal: AbortSignal,
    id: number,
  ): TreeServerRequest {
    const size = this.grid.model.opt.childPageSize ?? 1000;
    return {
      requestId: id,
      parentId,
      sortModel: this.getSortModel(),
      filterModel: this.getFilterModel(),
      quickSearch: this.g.quickSearch ?? '',
      filterMode: this.mode,
      range: { start, end: start + size },
      signal,
    };
  }

  private async fetchLevel(
    parentId: string | null,
    start = 0,
    child = false,
  ): Promise<{ rows: unknown[]; totalCount?: number }> {
    const source = this.serverSource!;
    const mine = child ? this.requestId : ++this.requestId;
    const signal = (this.abort ?? new AbortController()).signal;
    const res = await source.getChildren(
      this.request(parentId, start, signal, mine),
    );
    if (mine !== this.requestId) throw new Error('stale response');
    return { rows: [...res.rows], totalCount: res.total };
  }

  /** Re-queries the root and the expanded branches with the new criteria. */
  async reload(first = false): Promise<void> {
    const model = this.grid.model;
    this.abort?.abort();
    this.abort = new AbortController();
    const id = ++this.requestId;
    const emit = this.fire.bind(this);
    try {
      const res = await this.serverSource!.getChildren(
        this.request(null, 0, this.abort.signal, id),
      );
      if (id !== this.requestId) {
        emit('stale-response-discarded', { requestId: id });
        return;
      }
      const expandedBefore = [...model.expanded];
      model.bind([...res.rows]);
      this.serverMatchCount = res.matchCount;
      this.serverError = undefined;
      const paths = (res.ancestorPaths ?? []).flat();
      const ids = [...new Set([...(first ? [] : expandedBefore), ...paths])];
      for (const x of ids) if (model.nodes.has(x)) model.expanded.add(x);
      const byLevel = ids
        .filter((x) => model.nodes.has(x))
        .sort((a, b) => model.nodes.get(a)!.level - model.nodes.get(b)!.level);
      for (const x of byLevel) {
        const node = model.getNode(x);
        if (node && model.isLazy(node) && id === this.requestId)
          await model.loadNode(node, { force: true });
      }
      if (id !== this.requestId) return;
      emit('query-loaded', {
        requestId: id,
        matchCount: res.matchCount,
        ancestorPaths: res.ancestorPaths,
      });
      this.grid.requestUpdate();
    } catch (error) {
      if (id !== this.requestId) return;
      this.serverError = error;
      emit('query-error', { requestId: id, error });
      this.grid.requestUpdate();
    }
  }

  cancelRequest(): void {
    this.abort?.abort();
    this.requestId++;
  }
  retryQuery(): Promise<void> {
    return this.reload(false);
  }
}

interface Criteria {
  info?: Map<string, { type: string; get(row: unknown): unknown }>;
  columns: Record<string, TreeColumnFilter>;
  ids: string[];
  defs: Map<string, TreeFilterDefinition>;
  search: string;
  searchFilter: boolean;
  external: ((row: unknown, node: TreeNode) => boolean) | undefined;
  active: boolean;
}
