/**
 * GRID-A17: a tree over records. It turns nested, parent id or path data into
 * visible rows with expansion, lazy and paged children, filtering, sorting,
 * aggregation, selection, saved state, export and reparenting.
 */
import { isInjectionRisk } from './formula-injection-guard.js';

export type TreeFilterMode =
  'ancestors' | 'ancestorsAndDescendants' | 'leavesOnly' | 'strict';
export type TreeGridSelectionMode = 'cascade' | 'independent' | 'leavesOnly';
export type TreeSource = 'user' | 'api';

export interface TreeColumnSpec<TRow> {
  readonly id: string;
  readonly header?: string;
  readonly aggFunc?:
    | 'sum'
    | 'avg'
    | 'min'
    | 'max'
    | 'count'
    | ((values: readonly unknown[], rows: readonly TRow[]) => unknown);
  readonly comparator?: (a: unknown, b: unknown) => number;
}

export interface TreeViewRow<TRow> {
  readonly kind: 'row' | 'loading' | 'error' | 'loadMore';
  readonly id: string;
  readonly data: TRow | undefined;
  /** Starts at 1, like aria-level. */
  readonly level: number;
  readonly parentId: string | undefined;
  readonly expandable: boolean;
  readonly expanded: boolean;
  readonly posinset: number;
  readonly setsize: number;
  /** Shown only as the context of a match. */
  readonly context: boolean;
  readonly filler: boolean;
}

export interface ChildPageRequest {
  readonly offset: number;
  readonly limit: number;
  readonly sort: readonly TreeSort[];
  readonly filter: string;
}

export interface TreeSort {
  readonly columnId: string;
  readonly direction: 'asc' | 'desc';
}

export interface TreeExpansionState {
  readonly version: 1;
  readonly expanded: readonly string[];
}

export interface TreeStateAdapter {
  get(key: string): string | null;
  set(key: string, value: string): void;
}

export interface TreeGridOptions<TRow extends object> {
  readonly rows: readonly TRow[];
  readonly getRowId?: (row: TRow) => string;
  readonly getParentId?: (row: TRow) => string | undefined | null;
  /** Path data: segments, or a string split by `pathSeparator`. */
  readonly getDataPath?: (row: TRow) => string | readonly string[];
  readonly pathSeparator?: string;
  readonly columns?: readonly TreeColumnSpec<TRow>[];
  readonly getValue?: (row: TRow, columnId: string) => unknown;
  readonly defaultExpandedLevel?: number;
  readonly expandParents?: boolean;
  readonly isRowExpandable?: (row: TRow) => boolean;
  readonly loadChildren?: (
    row: TRow,
    page: ChildPageRequest,
  ) => Promise<readonly TRow[] | { rows: readonly TRow[]; total?: number }>;
  readonly childPageSize?: number;
  readonly groupsFirst?: boolean;
  readonly treeFilterMode?: TreeFilterMode;
  readonly autoExpandFilteredPaths?: boolean;
  readonly treeSelectionMode?: TreeGridSelectionMode;
  readonly aggregateOnlyFiltered?: boolean;
  /** Parents aggregate leaf values (default) or their direct children. */
  readonly aggregateLeavesOnly?: boolean;
  readonly persistence?: {
    readonly key: string;
    readonly adapter: TreeStateAdapter;
    readonly debounceMs?: number;
  };
  readonly isValidDropTarget?: (row: TRow, parent: TRow | undefined) => boolean;
}

export interface TreeEvent {
  readonly rowId: string;
  readonly level: number;
  readonly source: TreeSource;
}

export interface TreeGridEvents {
  readonly rowExpanding: TreeEvent & { preventDefault(): void };
  readonly rowExpanded: TreeEvent;
  readonly rowCollapsed: TreeEvent;
  readonly childrenLoaded: { readonly rowId: string; readonly count: number };
  readonly childrenLoadError: {
    readonly rowId: string;
    readonly error: unknown;
  };
  readonly selectionChanged: { readonly rowIds: readonly string[] };
  readonly rowDropping: {
    readonly rowId: string;
    readonly parentId: string | undefined;
    readonly index: number;
    preventDefault(): void;
  };
  readonly rowDropped: {
    readonly rowId: string;
    readonly parentId: string | undefined;
    readonly index: number;
  };
  readonly expansionStateChanged: TreeExpansionState;
  readonly changed: undefined;
}

interface Node<TRow> {
  readonly id: string;
  data: TRow | undefined;
  parent: Node<TRow> | undefined;
  children: Node<TRow>[];
  filler: boolean;
  label: string;
  load?: 'loading' | 'error' | 'done';
  total?: number | undefined;
}

export type TreeGrid<TRow extends object> = ReturnType<
  typeof createTreeGrid<TRow>
>;

const compare = (a: unknown, b: unknown): number => {
  if (a === b) return 0;
  if (a === undefined || a === null) return 1;
  if (b === undefined || b === null) return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return text(a).localeCompare(text(b), undefined, { numeric: true });
};

const text = (v: unknown): string => {
  if (typeof v === 'string') return v;
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  return v === null || v === undefined ? '' : JSON.stringify(v);
};

/** Quotes a CSV field and neutralises spreadsheet formulas. */
const csv = (v: unknown): string => {
  let value = text(v);
  if (isInjectionRisk(value) && typeof v !== 'number') value = `'${value}`;
  return /[",\n\r]/u.test(value) ? `"${value.replace(/"/gu, '""')}"` : value;
};

export function createTreeGrid<TRow extends object>(
  options: TreeGridOptions<TRow>,
) {
  const separator = options.pathSeparator ?? '/';
  const rowId =
    options.getRowId ??
    ((row: TRow) => text((row as Record<string, unknown>).id));
  const value =
    options.getValue ??
    ((row: TRow, id: string) => (row as Record<string, unknown>)[id]);
  const columns = options.columns ?? [];
  const nodes = new Map<string, Node<TRow>>();
  let roots: Node<TRow>[] = [];
  const expanded = new Set<string>();
  const collapsed = new Set<string>();
  const selected = new Set<string>();
  const listeners = new Map<string, Set<(payload: never) => void>>();
  let sort: readonly TreeSort[] = [];
  let filterText = '';
  let filterFn: ((row: TRow) => boolean) | undefined;
  /** Expansion saved while a filter opens the paths to its matches. */
  let beforeFilter: [string[], string[]] | undefined;
  let aggregates = new Map<string, Record<string, unknown>>();
  let cache: TreeViewRow<TRow>[] | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;

  function emit<K extends keyof TreeGridEvents>(
    name: K,
    payload: TreeGridEvents[K],
  ) {
    for (const listener of listeners.get(name) ?? [])
      (listener as (p: TreeGridEvents[K]) => void)(payload);
  }
  const changed = () => {
    cache = undefined;
    emit('changed', undefined);
  };

  const levelOf = (node: Node<TRow>) => {
    let level = 1;
    for (let p = node.parent; p; p = p.parent) level++;
    return level;
  };

  const attach = (node: Node<TRow>, parent: Node<TRow> | undefined) => {
    node.parent = parent;
    (parent ? parent.children : roots).push(node);
  };
  const detach = (node: Node<TRow>) => {
    if (node.parent)
      node.parent.children = node.parent.children.filter((c) => c !== node);
    else roots = roots.filter((c) => c !== node);
  };

  const makeNode = (id: string, data: TRow | undefined): Node<TRow> => {
    const node: Node<TRow> = {
      id,
      data,
      parent: undefined,
      children: [],
      filler: data === undefined,
      label: id,
    };
    nodes.set(id, node);
    return node;
  };

  /**
   * Path rows: empty segments are dropped ("a//b" is "a/b"). Missing parents
   * become filler nodes with the stable id `path:<segments>`.
   */
  const insertPath = (row: TRow) => {
    const raw = options.getDataPath!(row);
    const parts = (
      typeof raw === 'string' ? raw.split(separator) : [...raw]
    ).filter((part) => part !== '');
    let parent: Node<TRow> | undefined;
    parts.forEach((part, index) => {
      const id = `path:${parts.slice(0, index + 1).join(separator)}`;
      let node = nodes.get(id);
      if (!node) {
        node = makeNode(id, undefined);
        node.label = part;
        attach(node, parent);
      }
      if (index === parts.length - 1) {
        node.data = row;
        node.filler = false;
      }
      parent = node;
    });
  };

  const insert = (rows: readonly TRow[], under?: Node<TRow>) => {
    if (options.getDataPath) return rows.forEach(insertPath);
    const added = rows.map((row) => [makeNode(rowId(row), row), row] as const);
    for (const [node, row] of added) {
      const parentId = options.getParentId?.(row);
      let parent =
        under ??
        (parentId === undefined || parentId === null
          ? undefined
          : nodes.get(parentId));
      // A parent chain that comes back to the node would be a cycle.
      for (let p = parent; p; p = p.parent) if (p === node) parent = undefined;
      attach(node, parent);
    }
  };
  insert(options.rows);

  const matches = (node: Node<TRow>) => {
    if (filterFn && (!node.data || !filterFn(node.data))) return false;
    if (!filterText) return true;
    const haystack = node.data
      ? [
          node.label,
          ...Object.values(node.data as Record<string, unknown>),
          ...columns.map((c) => value(node.data!, c.id)),
        ]
      : [node.label];
    return haystack.some((v) => text(v).toLowerCase().includes(filterText));
  };
  const filtering = () => filterText !== '' || filterFn !== undefined;

  /** Ids shown by the filter, mapped to whether they are only context. */
  const visibleSet = (): Map<string, boolean> | undefined => {
    if (!filtering()) return undefined;
    const mode = options.treeFilterMode ?? 'ancestors';
    const result = new Map<string, boolean>();
    const walk = (node: Node<TRow>, inside: boolean): boolean => {
      const hit =
        matches(node) && (mode !== 'leavesOnly' || !node.children.length);
      if (mode === 'strict') {
        if (!hit) return false;
        result.set(node.id, false);
        node.children.forEach((child) => walk(child, false));
        return true;
      }
      const keepAll = inside || (hit && mode === 'ancestorsAndDescendants');
      let below = false;
      for (const child of node.children) below = walk(child, keepAll) || below;
      if (hit || below || inside) result.set(node.id, !hit && !inside);
      return hit || below;
    };
    roots.forEach((node) => walk(node, false));
    return result;
  };

  const expandableNode = (node: Node<TRow>) =>
    node.children.length > 0 ||
    (options.loadChildren !== undefined &&
      node.load !== 'done' &&
      node.data !== undefined &&
      (options.isRowExpandable?.(node.data) ?? true));

  const isOpen = (node: Node<TRow>) => {
    if (expanded.has(node.id)) return true;
    if (collapsed.has(node.id)) return false;
    return levelOf(node) < (options.defaultExpandedLevel ?? 1);
  };

  const sorted = (list: Node<TRow>[]) => {
    if (!sort.length && !options.groupsFirst) return list;
    return [...list].sort((a, b) => {
      if (options.groupsFirst) {
        const diff = Number(expandableNode(b)) - Number(expandableNode(a));
        if (diff) return diff;
      }
      for (const key of sort) {
        const column = columns.find((c) => c.id === key.columnId);
        const get = (n: Node<TRow>) =>
          column?.aggFunc && n.children.length
            ? aggregate(n)[key.columnId]
            : n.data
              ? value(n.data, key.columnId)
              : n.label;
        const result = (column?.comparator ?? compare)(get(a), get(b));
        if (result) return key.direction === 'asc' ? result : -result;
      }
      return 0;
    });
  };

  const leaves = (
    node: Node<TRow>,
    only?: Map<string, boolean>,
  ): Node<TRow>[] =>
    node.children
      .filter((c) => !only || only.has(c.id))
      .flatMap((c) =>
        c.children.length ? leaves(c, only) : c.data ? [c] : [],
      );

  function aggregate(node: Node<TRow>): Record<string, unknown> {
    const hit = aggregates.get(node.id);
    if (hit) return hit;
    const only = options.aggregateOnlyFiltered ? visibleSet() : undefined;
    const result: Record<string, unknown> = {};
    for (const column of columns) {
      const func = column.aggFunc;
      if (!func) continue;
      const children = node.children.filter((c) => !only || only.has(c.id));
      // Averages always come from leaf values, never from child averages.
      const sources =
        options.aggregateLeavesOnly !== false || func === 'avg'
          ? leaves(node, only)
          : children;
      const values = sources.map((n) =>
        n.children.length ? aggregate(n)[column.id] : value(n.data!, column.id),
      );
      if (typeof func === 'function') {
        result[column.id] = func(
          values,
          sources.flatMap((n) => (n.data ? [n.data] : [])),
        );
        continue;
      }
      const numbers = values.filter(
        (v): v is number => typeof v === 'number' && Number.isFinite(v),
      );
      const sum = numbers.reduce((a, b) => a + b, 0);
      result[column.id] =
        func === 'count'
          ? sources.length
          : !numbers.length
            ? undefined
            : func === 'sum'
              ? sum
              : func === 'avg'
                ? sum / numbers.length
                : func === 'min'
                  ? Math.min(...numbers)
                  : Math.max(...numbers);
    }
    aggregates.set(node.id, result);
    return result;
  }

  /** Drops the cached totals of a node and its ancestors only. */
  const stale = (node: Node<TRow> | undefined) => {
    for (let n = node; n; n = n.parent) aggregates.delete(n.id);
  };

  const getRows = (): readonly TreeViewRow<TRow>[] => {
    if (cache) return cache;
    const only = visibleSet();
    const list: TreeViewRow<TRow>[] = [];
    const walk = (
      siblings: Node<TRow>[],
      level: number,
      parent?: Node<TRow>,
    ) => {
      const shown = sorted(siblings.filter((n) => !only || only.has(n.id)));
      const total = !only && parent?.total ? parent.total : shown.length;
      shown.forEach((node, index) => {
        const expandable = expandableNode(node);
        const open = expandable && isOpen(node);
        list.push({
          kind: 'row',
          id: node.id,
          data: node.data,
          level,
          parentId: parent?.id,
          expandable,
          expanded: open,
          posinset: index + 1,
          setsize: total,
          context: only?.get(node.id) === true,
          filler: node.filler,
        });
        if (open) walk(node.children, level + 1, node);
      });
      if (!parent) return;
      const status =
        parent.load === 'loading'
          ? 'loading'
          : parent.load === 'error'
            ? 'error'
            : parent.total !== undefined &&
                parent.children.length < parent.total
              ? 'loadMore'
              : undefined;
      if (status)
        list.push({
          kind: status,
          id: `${status}:${parent.id}`,
          data: undefined,
          level,
          parentId: parent.id,
          expandable: false,
          expanded: false,
          posinset: shown.length + 1,
          setsize: shown.length + 1,
          context: false,
          filler: false,
        });
    };
    walk(roots, 1);
    return (cache = list);
  };

  const load = async (id: string): Promise<void> => {
    const node = nodes.get(id);
    if (!node?.data || !options.loadChildren || node.load === 'loading') return;
    const offset = node.children.length;
    node.load = 'loading';
    changed();
    const asked = `${JSON.stringify(sort)}|${filterText}`;
    try {
      const answer = await options.loadChildren(node.data, {
        offset,
        limit: options.childPageSize ?? Infinity,
        sort,
        filter: filterText,
      });
      // A sort or filter change reset the pages while this was in flight.
      if (asked !== `${JSON.stringify(sort)}|${filterText}`) return;
      const rows: readonly TRow[] = 'rows' in answer ? answer.rows : answer;
      node.total = 'rows' in answer ? answer.total : undefined;
      insert(rows, node);
      node.load = 'done';
      if (
        selected.has(id) &&
        (options.treeSelectionMode ?? 'cascade') === 'cascade'
      )
        for (const row of rows) selected.add(rowId(row));
      stale(node);
      emit('childrenLoaded', { rowId: id, count: rows.length });
    } catch (error) {
      node.load = 'error';
      emit('childrenLoadError', { rowId: id, error });
    }
    changed();
  };

  const persist = () => {
    const state: TreeExpansionState = {
      version: 1,
      expanded: [...nodes.values()]
        .filter((n) => expandableNode(n) && isOpen(n))
        .map((n) => n.id),
    };
    emit('expansionStateChanged', state);
    const store = options.persistence;
    if (!store) return;
    clearTimeout(timer);
    timer = setTimeout(
      () => store.adapter.set(store.key, JSON.stringify(state)),
      store.debounceMs ?? 200,
    );
  };

  const open = (node: Node<TRow>) => {
    expanded.add(node.id);
    collapsed.delete(node.id);
    if (
      options.loadChildren &&
      node.load === undefined &&
      !node.children.length
    )
      void load(node.id);
  };

  const setExpanded = (
    id: string,
    state: boolean,
    source: TreeSource = 'api',
  ): boolean => {
    const node = nodes.get(id);
    if (!node || !expandableNode(node) || isOpen(node) === state) return false;
    const event: TreeEvent = { rowId: id, level: levelOf(node), source };
    if (state) {
      let prevented = false;
      emit('rowExpanding', {
        ...event,
        preventDefault: () => {
          prevented = true;
        },
      });
      if (prevented) return false;
      if (options.expandParents !== false)
        for (let p = node.parent; p; p = p.parent) open(p);
      open(node);
    } else {
      collapsed.add(id);
      expanded.delete(id);
    }
    changed();
    emit(state ? 'rowExpanded' : 'rowCollapsed', event);
    persist();
    return true;
  };

  const expandWhere = (test: (node: Node<TRow>) => boolean) => {
    expanded.clear();
    collapsed.clear();
    for (const node of nodes.values())
      if (node.children.length)
        (test(node) ? expanded : collapsed).add(node.id);
    changed();
    persist();
  };

  const applyFilter = () => {
    aggregates = new Map();
    if (filtering() && options.autoExpandFilteredPaths !== false) {
      beforeFilter ??= [[...expanded], [...collapsed]];
      for (const [id] of visibleSet() ?? []) {
        const node = nodes.get(id)!;
        if (node.children.length) {
          expanded.add(id);
          collapsed.delete(id);
        }
      }
    } else if (beforeFilter) {
      expanded.clear();
      collapsed.clear();
      beforeFilter[0].forEach((id) => expanded.add(id));
      beforeFilter[1].forEach((id) => collapsed.add(id));
      beforeFilter = undefined;
    }
    changed();
  };

  /** Lazy parents forget their pages when sort or filter must reach the server. */
  const resetPages = () => {
    if (!options.loadChildren || !options.childPageSize) return;
    for (const node of [...nodes.values()]) {
      if (node.total === undefined) continue;
      const drop = (child: Node<TRow>) => {
        child.children.forEach(drop);
        nodes.delete(child.id);
      };
      node.children.forEach(drop);
      node.children = [];
      node.total = undefined;
      delete node.load;
      if (isOpen(node)) void load(node.id);
    }
  };

  const descendants = (node: Node<TRow>): Node<TRow>[] =>
    node.children.flatMap((c) => [c, ...descendants(c)]);

  const selectionState = (id: string): 'all' | 'some' | 'none' => {
    const node = nodes.get(id);
    if (!node) return 'none';
    if (
      (options.treeSelectionMode ?? 'cascade') === 'independent' ||
      !node.children.length
    )
      return selected.has(id) ? 'all' : 'none';
    const states = node.children.map((c) => selectionState(c.id));
    if (states.every((s) => s === 'all')) return 'all';
    return states.some((s) => s !== 'none') ? 'some' : 'none';
  };

  const emitSelection = () => {
    changed();
    emit('selectionChanged', { rowIds: getSelectedIds() });
  };

  const getSelectedIds = (): string[] => {
    const mode = options.treeSelectionMode ?? 'cascade';
    if (mode === 'independent') return [...selected];
    return [...nodes.values()]
      .filter((n) =>
        mode === 'leavesOnly'
          ? !n.children.length && selected.has(n.id)
          : selectionState(n.id) === 'all',
      )
      .map((n) => n.id);
  };

  const select = (id: string, state: boolean) => {
    const node = nodes.get(id);
    if (!node) return;
    const mode = options.treeSelectionMode ?? 'cascade';
    const targets =
      mode === 'independent' ? [node] : [node, ...descendants(node)];
    for (const target of targets)
      if (state) selected.add(target.id);
      else selected.delete(target.id);
    if (mode !== 'independent') {
      for (let p = node.parent; p; p = p.parent)
        if (p.children.every((c) => selected.has(c.id))) selected.add(p.id);
        else selected.delete(p.id);
    }
    emitSelection();
  };

  const canMove = (id: string, parentId: string | undefined): boolean => {
    const node = nodes.get(id);
    const parent = parentId === undefined ? undefined : nodes.get(parentId);
    if (!node?.data || (parentId !== undefined && !parent)) return false;
    for (let p = parent; p; p = p.parent) if (p === node) return false;
    return options.isValidDropTarget?.(node.data, parent?.data) ?? true;
  };

  const moveRow = (
    id: string,
    parentId: string | undefined,
    index = Infinity,
  ): boolean => {
    if (!canMove(id, parentId)) return false;
    let prevented = false;
    const move = { rowId: id, parentId, index };
    emit('rowDropping', {
      ...move,
      preventDefault: () => {
        prevented = true;
      },
    });
    if (prevented) return false;
    const node = nodes.get(id)!;
    const parent = parentId === undefined ? undefined : nodes.get(parentId);
    stale(node.parent);
    detach(node);
    node.parent = parent;
    const siblings = parent ? parent.children : roots;
    siblings.splice(Math.min(index, siblings.length), 0, node);
    if (parent) open(parent);
    stale(parent);
    changed();
    emit('rowDropped', move);
    return true;
  };

  return {
    on<K extends keyof TreeGridEvents>(
      name: K,
      listener: (payload: TreeGridEvents[K]) => void,
    ): () => void {
      let set = listeners.get(name);
      if (!set) listeners.set(name, (set = new Set()));
      set.add(listener);
      return () => void set.delete(listener);
    },
    getRows,
    getRow: (id: string): TRow | undefined => nodes.get(id)?.data,
    getLabel: (id: string) => nodes.get(id)?.label ?? id,
    getAggregates(id: string): Readonly<Record<string, unknown>> {
      const node = nodes.get(id);
      return node?.children.length ? aggregate(node) : {};
    },
    getGrandTotal(): Readonly<Record<string, unknown>> {
      const top = makeNode('__total__', undefined);
      nodes.delete(top.id);
      top.children = roots;
      aggregates.delete(top.id);
      const result = aggregate(top);
      aggregates.delete(top.id);
      return result;
    },
    expandRow: (id: string, source?: TreeSource) =>
      setExpanded(id, true, source),
    collapseRow: (id: string, source?: TreeSource) =>
      setExpanded(id, false, source),
    toggleRow(id: string, source?: TreeSource) {
      const node = nodes.get(id);
      return node ? setExpanded(id, !isOpen(node), source) : false;
    },
    isRowExpanded(id: string) {
      const node = nodes.get(id);
      return node ? expandableNode(node) && isOpen(node) : false;
    },
    expandAll: () => expandWhere(() => true),
    collapseAll: () => expandWhere(() => false),
    /** Expands exactly the levels below `depth`. */
    expandToLevel: (depth: number) =>
      expandWhere((node) => levelOf(node) < depth),
    load,
    reloadChildren(id: string) {
      const node = nodes.get(id);
      if (!node) return Promise.resolve();
      const drop = (child: Node<TRow>) => {
        child.children.forEach(drop);
        nodes.delete(child.id);
      };
      node.children.forEach(drop);
      node.children = [];
      node.total = undefined;
      delete node.load;
      return load(id);
    },
    setSort(next: readonly TreeSort[]) {
      sort = next;
      resetPages();
      changed();
    },
    setQuickFilter(query: string) {
      filterText = query.trim().toLowerCase();
      resetPages();
      applyFilter();
    },
    setFilter(fn: ((row: TRow) => boolean) | undefined) {
      filterFn = fn;
      applyFilter();
    },
    getFilterText: () => filterText,
    /** Applies an edit or live update, recomputing only the affected chain. */
    applyTransaction(transaction: {
      readonly add?: readonly TRow[];
      readonly update?: readonly TRow[];
      readonly remove?: readonly string[];
    }) {
      for (const id of transaction.remove ?? []) {
        const node = nodes.get(id);
        if (!node) continue;
        stale(node.parent);
        detach(node);
        for (const gone of [node, ...descendants(node)]) {
          nodes.delete(gone.id);
          expanded.delete(gone.id);
          collapsed.delete(gone.id);
          selected.delete(gone.id);
        }
      }
      for (const row of transaction.update ?? []) {
        const node = nodes.get(rowId(row));
        if (!node) continue;
        node.data = row;
        stale(node.parent);
      }
      for (const row of transaction.add ?? []) {
        insert([row]);
        stale(nodes.get(rowId(row))?.parent);
        if (options.getDataPath) aggregates = new Map();
      }
      changed();
    },
    /** Replaces the data, keeping expansion and selection of surviving ids. */
    setRows(rows: readonly TRow[]) {
      nodes.clear();
      roots = [];
      aggregates = new Map();
      insert(rows);
      for (const set of [expanded, collapsed, selected])
        for (const id of set) if (!nodes.has(id)) set.delete(id);
      changed();
    },
    // ----- selection -----
    selectRow: select,
    toggleSelection: (id: string) => select(id, selectionState(id) !== 'all'),
    getSelectionState: selectionState,
    getSelectedIds,
    getSelectedRows: (): TRow[] =>
      getSelectedIds().flatMap((id) => {
        const data = nodes.get(id)?.data;
        return data ? [data] : [];
      }),
    getSelectedLeafRows: (): TRow[] =>
      [...nodes.values()].flatMap((n) =>
        !n.children.length && selected.has(n.id) && n.data ? [n.data] : [],
      ),
    selectAll({ filteredOnly = true } = {}) {
      const only = filteredOnly ? visibleSet() : undefined;
      for (const node of nodes.values())
        if (!only || only.get(node.id) === false) selected.add(node.id);
      emitSelection();
    },
    clearSelection() {
      selected.clear();
      emitSelection();
    },
    // ----- state -----
    getExpansionState(): TreeExpansionState {
      return {
        version: 1,
        expanded: [...nodes.values()]
          .filter((n) => expandableNode(n) && isOpen(n))
          .map((n) => n.id),
      };
    },
    /** Opens ancestors first, loading lazy ones; unknown ids are ignored. */
    async setExpansionState(state: TreeExpansionState) {
      if (state.version !== 1) return;
      expanded.clear();
      collapsed.clear();
      for (const node of nodes.values())
        if (node.children.length && !state.expanded.includes(node.id))
          collapsed.add(node.id);
      let waiting = [...state.expanded];
      for (let progress = true; progress;) {
        progress = false;
        for (const id of [...waiting]) {
          const node = nodes.get(id);
          if (!node) continue;
          waiting = waiting.filter((x) => x !== id);
          progress = true;
          expanded.add(id);
          collapsed.delete(id);
          if (options.loadChildren && !node.load && !node.children.length)
            await load(id);
        }
      }
      changed();
    },
    async restore() {
      const raw = options.persistence?.adapter.get(options.persistence.key);
      if (!raw) return;
      try {
        await this.setExpansionState(JSON.parse(raw) as TreeExpansionState);
      } catch {
        /* a corrupt saved state is ignored */
      }
    },
    // ----- keyboard (WAI-ARIA treegrid) -----
    /** Returns the row to focus, or undefined when the key is not a tree key. */
    handleKey(id: string, key: string): string | undefined {
      const node = nodes.get(id);
      if (!node) return undefined;
      const open = expandableNode(node) && isOpen(node);
      if (key === 'ArrowRight') {
        if (!expandableNode(node)) return undefined;
        if (!open) setExpanded(id, true, 'user');
        else return node.children[0] ? sorted(node.children)[0]!.id : id;
        return id;
      }
      if (key === 'ArrowLeft') {
        if (open) {
          setExpanded(id, false, 'user');
          return id;
        }
        return node.parent?.id;
      }
      return undefined;
    },
    // ----- export -----
    exportData(settings: {
      readonly format: 'indent' | 'levelColumn' | 'pathColumn' | 'nested';
      readonly onlyExpanded?: boolean;
      readonly includeAggregates?: boolean;
    }): string {
      const cell = (node: Node<TRow>, id: string) =>
        node.children.length && columns.find((c) => c.id === id)?.aggFunc
          ? settings.includeAggregates === false
            ? ''
            : aggregate(node)[id]
          : node.data
            ? value(node.data, id)
            : '';
      const kids = (node: Node<TRow>) =>
        settings.onlyExpanded && !isOpen(node) ? [] : sorted(node.children);
      if (settings.format === 'nested') {
        const build = (node: Node<TRow>): object => ({
          ...(node.data ?? { id: node.id }),
          ...(kids(node).length && { children: kids(node).map(build) }),
        });
        return JSON.stringify(sorted(roots).map(build), null, 2);
      }
      const header = columns.map((c) => c.header ?? c.id);
      const lines: unknown[][] = [
        settings.format === 'levelColumn'
          ? ['Level', 'Name', ...header]
          : settings.format === 'pathColumn'
            ? ['Path', ...header]
            : ['Name', ...header],
      ];
      const walk = (node: Node<TRow>, path: string[]) => {
        const here = [...path, node.label];
        const values = columns.map((c) => cell(node, c.id));
        lines.push(
          settings.format === 'levelColumn'
            ? [here.length, node.label, ...values]
            : settings.format === 'pathColumn'
              ? [here.join(separator), ...values]
              : [`${'  '.repeat(path.length)}${node.label}`, ...values],
        );
        kids(node).forEach((child) => walk(child, here));
      };
      sorted(roots).forEach((node) => walk(node, []));
      return lines.map((line) => line.map(csv).join(',')).join('\r\n');
    },
    setLabel(id: string, label: string) {
      const node = nodes.get(id);
      if (node) node.label = label;
    },
    canMove,
    moveRow,
    /** Keyboard move: up or down among siblings, right into the previous one, left out. */
    moveByKey(id: string, key: string): boolean {
      const node = nodes.get(id);
      if (!node) return false;
      const siblings = node.parent ? node.parent.children : roots;
      const index = siblings.indexOf(node);
      if (key === 'ArrowUp')
        return index > 0 && moveRow(id, node.parent?.id, index - 1);
      if (key === 'ArrowDown')
        return (
          index < siblings.length - 1 && moveRow(id, node.parent?.id, index + 1)
        );
      if (key === 'ArrowRight')
        return index > 0 && moveRow(id, siblings[index - 1]!.id);
      if (key === 'ArrowLeft' && node.parent) {
        const above = node.parent.parent;
        const list = above ? above.children : roots;
        return moveRow(id, above?.id, list.indexOf(node.parent) + 1);
      }
      return false;
    },
    dispose() {
      clearTimeout(timer);
      listeners.clear();
    },
  };
}
