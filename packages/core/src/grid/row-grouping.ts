/**
 * GRID-A16: grouping and aggregation over a flat row array. It turns rows into
 * a list of display rows (group, leaf, footer, total) that any grid can draw.
 */

export interface AggregatorDef<TState = unknown, TResult = unknown> {
  init(): TState;
  add(state: TState, value: unknown, weight: unknown): TState;
  remove?(state: TState, value: unknown, weight: unknown): TState;
  /** Rolls a child group's state into its parent without rescanning leaves. */
  merge?(into: TState, from: TState): TState;
  result(state: TState): TResult;
}

export type AggregateSpec =
  | string
  | {
      readonly type: 'weightedAvg' | 'weightedSum';
      readonly weightField: string;
    }
  | AggregatorDef;

export interface AggregateContext {
  readonly columnId: string;
  readonly level: number;
  readonly path: readonly unknown[];
  readonly count: number;
}

export interface GroupingColumn<TRow> {
  readonly id: string;
  readonly header?: string;
  readonly width?: number;
  readonly groupable?: boolean;
  readonly valueGetter?: (row: TRow) => unknown;
  readonly valueFormatter?: (value: unknown) => string;
  readonly aggregate?: AggregateSpec;
  readonly aggregateFormatter?: (
    value: unknown,
    aggregator: string,
    context: AggregateContext,
    locale: string,
  ) => string;
  readonly aggregateLabel?: string;
  readonly groupKeyGetter?: (row: TRow) => unknown;
  readonly groupKeyFormatter?: (key: unknown) => string;
}

/** A level: a column id, or a column with its own bucketing. */
export type GroupLevel<TRow> =
  | string
  | {
      readonly columnId: string;
      readonly id: string;
      readonly header?: string;
      readonly groupKeyGetter: (row: TRow) => unknown;
      readonly groupKeyFormatter?: (key: unknown) => string;
    };

export interface GroupSort {
  readonly column: string;
  readonly by: 'key' | 'aggregate';
  readonly direction: 'asc' | 'desc';
}

export interface LeafSort {
  readonly columnId: string;
  readonly direction: 'asc' | 'desc';
}

export interface GroupNodeInfo {
  readonly path: readonly unknown[];
  readonly key: unknown;
  readonly level: number;
  readonly label: string;
  readonly count: number;
  readonly aggregates: Readonly<Record<string, unknown>>;
  readonly expanded: boolean;
}

export type GroupDisplayRow<TRow> =
  | ({
      readonly kind: 'group' | 'footer';
      readonly id: string;
      readonly posinset: number;
      readonly setsize: number;
    } & GroupNodeInfo)
  | {
      readonly kind: 'leaf';
      readonly id: string;
      readonly level: number;
      readonly row: TRow;
      readonly posinset: number;
      readonly setsize: number;
    }
  | {
      readonly kind: 'total';
      readonly id: string;
      readonly level: 0;
      readonly aggregates: Readonly<Record<string, unknown>>;
      readonly count: number;
    };

export interface GroupingState {
  readonly version: 1;
  readonly groupBy: readonly string[];
  readonly expanded: readonly string[];
  readonly collapsed: readonly string[];
  readonly groupSort: readonly GroupSort[];
  readonly displayMode: GroupDisplayMode;
}

export type GroupDisplayMode =
  'singleColumn' | 'columnPerLevel' | 'fullWidthRow';

export interface RowTransaction<TRow> {
  readonly add?: readonly TRow[];
  readonly update?: readonly TRow[];
  readonly remove?: readonly string[];
}

export interface RowGroupingOptions<TRow> {
  readonly rows: readonly TRow[];
  readonly columns: readonly GroupingColumn<TRow>[];
  readonly getRowId: (row: TRow) => string;
  readonly groupBy?: readonly GroupLevel<TRow>[];
  readonly displayMode?: GroupDisplayMode;
  readonly hideGroupedColumns?: boolean;
  readonly groupColumnDef?: {
    readonly header?: string;
    readonly width?: number;
  };
  readonly defaultExpanded?: boolean | number;
  readonly groupSort?: readonly GroupSort[];
  readonly subtotalPosition?: 'header' | 'footer' | 'both' | 'none';
  readonly showFooterWhenCollapsed?: boolean;
  readonly grandTotal?: 'none' | 'top' | 'bottom';
  readonly grandTotalLabel?: string;
  readonly emptyAggregateText?: string;
  readonly locale?: string;
  readonly firstLastOrder?: 'sorted' | 'source';
  readonly hideEmptyGroups?: boolean;
  readonly aggregateScope?: 'filtered' | 'all';
  readonly groupMatchShowsChildren?: boolean;
  readonly recalcMode?: 'incremental' | 'full';
  readonly aggregators?: Readonly<Record<string, AggregatorDef>>;
  readonly onWarning?: (message: string) => void;
}

export interface GroupingEventMap {
  /** Fired before the change; `preventDefault` keeps the old grouping. */
  readonly groupingChanged: {
    readonly groupBy: readonly string[];
    readonly previous: readonly string[];
    preventDefault(): void;
  };
  readonly groupExpandedChanged: {
    /** `undefined` for bulk actions, which send one event. */
    readonly path: readonly unknown[] | undefined;
    readonly expanded: boolean | undefined;
  };
  readonly aggregatesUpdated: {
    readonly paths: readonly (readonly unknown[])[];
  };
  readonly selectionChanged: { readonly rowIds: readonly string[] };
  readonly groupingStateChanged: GroupingState;
  readonly changed: undefined;
}

interface Node<TRow> {
  readonly key: unknown;
  readonly path: readonly unknown[];
  readonly level: number;
  readonly rows: Map<string, TRow>;
  readonly children: Map<string, Node<TRow>>;
  cache?: Record<string, unknown> | undefined;
  states: Map<string, unknown>;
}

const str = (v: unknown): string => {
  if (typeof v === 'string') return v;
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  if (v instanceof Date) return v.toISOString();
  return v === null || v === undefined ? '' : JSON.stringify(v);
};

const pathId = (path: readonly unknown[]) =>
  JSON.stringify(
    path.map((key) =>
      key instanceof Date ? key.toISOString() : (key ?? null),
    ),
  );

const compare = (a: unknown, b: unknown): number => {
  if (a === b) return 0;
  if (a === undefined || a === null) return 1;
  if (b === undefined || b === null) return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  return str(a).localeCompare(str(b), undefined, {
    numeric: true,
  });
};

const num = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

interface Sums {
  sum: number;
  weight: number;
  count: number;
}
const sums = (
  result: (s: Sums) => unknown,
  weighted = false,
): AggregatorDef<Sums> => {
  const change = (s: Sums, v: unknown, w: unknown, sign: 1 | -1): Sums => {
    const weight = weighted ? w : 1;
    return num(v) && num(weight)
      ? {
          sum: s.sum + sign * v * weight,
          weight: s.weight + sign * weight,
          count: s.count + sign,
        }
      : s;
  };
  return {
    init: () => ({ sum: 0, weight: 0, count: 0 }),
    add: (s, v, w) => change(s, v, w, 1),
    remove: (s, v, w) => change(s, v, w, -1),
    merge: (a, b) => ({
      sum: a.sum + b.sum,
      weight: a.weight + b.weight,
      count: a.count + b.count,
    }),
    result,
  };
};

const extreme = (
  pick: (a: number, b: number) => number,
): AggregatorDef<number | undefined> => ({
  init: () => undefined,
  add: (s, v) => (num(v) ? (s === undefined ? v : pick(s, v)) : s),
  merge: (a, b) => (a === undefined ? b : b === undefined ? a : pick(a, b)),
  result: (s) => s,
});

const builtIns: Readonly<Record<string, AggregatorDef>> = {
  sum: sums((s) => (s.count ? s.sum : undefined)),
  avg: sums((s) => (s.count ? s.sum / s.count : undefined)),
  min: extreme(Math.min),
  max: extreme(Math.max),
  count: {
    init: () => 0,
    add: (s) => (s as number) + 1,
    remove: (s) => (s as number) - 1,
    merge: (a, b) => (a as number) + (b as number),
    result: (s) => s,
  },
  first: {
    init: () => undefined,
    add: (s, v) => (s === undefined ? v : s),
    result: (s) => s,
  },
  last: {
    init: () => undefined,
    add: (_s, v) => v,
    result: (s) => s,
  },
  weightedSum: sums((s) => (s.count ? s.sum : undefined), true),
  weightedAvg: sums(
    (s) => (s.weight === 0 ? undefined : s.sum / s.weight),
    true,
  ),
};

export const aggregatorNames: readonly string[] = Object.freeze(
  Object.keys(builtIns),
);

/** Built-in key getters for dates and numbers. */
export const groupBuckets = {
  dateYear:
    <TRow>(get: (row: TRow) => string | Date, timeZone = 'UTC') =>
    (row: TRow) =>
      dateParts(get(row), timeZone).year,
  dateQuarter:
    <TRow>(get: (row: TRow) => string | Date, timeZone = 'UTC') =>
    (row: TRow) => {
      const { year, month } = dateParts(get(row), timeZone);
      return `${year} Q${Math.ceil(Number(month) / 3)}`;
    },
  dateMonth:
    <TRow>(get: (row: TRow) => string | Date, timeZone = 'UTC') =>
    (row: TRow) => {
      const { year, month } = dateParts(get(row), timeZone);
      return `${year}-${month}`;
    },
  /** The key is the lower bound of the band, so bands sort numerically. */
  numericRange:
    <TRow>(get: (row: TRow) => number, bands: readonly number[]) =>
    (row: TRow) => {
      const value = get(row);
      return [...bands].reverse().find((band) => value >= band) ?? -Infinity;
    },
};

function dateParts(value: string | Date, timeZone: string) {
  // A date without a time is a calendar date: no time zone can move it.
  const plain =
    typeof value === 'string' && /^(\d{4})-(\d{2})-\d{2}$/u.exec(value);
  if (plain) return { year: plain[1] ?? '', month: plain[2] ?? '' };
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(new Date(value));
  return {
    year: parts.find((p) => p.type === 'year')?.value ?? '',
    month: parts.find((p) => p.type === 'month')?.value ?? '',
  };
}

export type RowGrouping<TRow extends object> = ReturnType<
  typeof createRowGrouping<TRow>
>;

export function createRowGrouping<TRow extends object>(
  options: RowGroupingOptions<TRow>,
) {
  const columns = options.columns;
  const columnById = new Map(columns.map((c) => [c.id, c]));
  const registry = new Map<string, AggregatorDef>(Object.entries(builtIns));
  const warn = options.onWarning ?? ((message) => console.warn(message));
  const levelsById = new Map<string, GroupLevel<TRow>>();
  const levelId = (level: GroupLevel<TRow>) =>
    typeof level === 'string' ? level : level.id;

  const register = (name: string, def: AggregatorDef) => {
    if (builtIns[name])
      throw new Error(`Aggregator "${name}" is built in; pick another name.`);
    registry.set(name, def);
    invalidateAll();
  };

  for (const [name, def] of Object.entries(options.aggregators ?? {}))
    if (builtIns[name])
      throw new Error(`Aggregator "${name}" is built in; pick another name.`);
    else registry.set(name, def);

  let levels: GroupLevel<TRow>[] = [...(options.groupBy ?? [])];
  for (const level of levels) levelsById.set(levelId(level), level);
  const rows = new Map<string, TRow>(
    options.rows.map((row) => [options.getRowId(row), row]),
  );
  let groupSort = [...(options.groupSort ?? [])];
  let leafSort: readonly LeafSort[] = [];
  let filter: ((row: TRow) => boolean) | undefined;
  let quick = '';
  let displayMode = options.displayMode ?? 'singleColumn';
  let locale = options.locale ?? 'en-US';
  let subtotal = options.subtotalPosition ?? 'header';
  const expanded = new Set<string>();
  const collapsed = new Set<string>();
  let bulk: boolean | number | undefined;
  const selected = new Set<string>();
  const listeners = new Map<string, Set<(payload: never) => void>>();
  let root: Node<TRow>;
  let display: GroupDisplayRow<TRow>[] | undefined;

  function emit<K extends keyof GroupingEventMap>(
    name: K,
    payload: GroupingEventMap[K],
  ) {
    for (const listener of listeners.get(name) ?? [])
      (listener as (p: GroupingEventMap[K]) => void)(payload);
  }

  const value = (row: TRow, columnId: string): unknown => {
    const column = columnById.get(columnId);
    return column?.valueGetter
      ? column.valueGetter(row)
      : (row as Record<string, unknown>)[columnId];
  };
  const keyOf = (row: TRow, level: GroupLevel<TRow>) => {
    if (typeof level !== 'string') return level.groupKeyGetter(row);
    const column = columnById.get(level);
    return column?.groupKeyGetter
      ? column.groupKeyGetter(row)
      : value(row, level);
  };
  const keyLabel = (key: unknown, depth: number) => {
    const level = levels[depth];
    const column = columnById.get(
      typeof level === 'string' ? level : (level?.columnId ?? ''),
    );
    const format =
      typeof level === 'object'
        ? level.groupKeyFormatter
        : column?.groupKeyFormatter;
    if (format) return format(key);
    return key === undefined || key === null || key === ''
      ? '(blank)'
      : str(key);
  };

  const makeNode = (
    key: unknown,
    path: readonly unknown[],
    level: number,
  ): Node<TRow> => ({
    key,
    path,
    level,
    rows: new Map(),
    children: new Map(),
    states: new Map(),
  });

  const insert = (id: string, row: TRow, touched?: Set<Node<TRow>>) => {
    let node = root;
    node.rows.set(id, row);
    touched?.add(node);
    levels.forEach((level, depth) => {
      const key = keyOf(row, level);
      const path = [...node.path, key];
      const childId = pathId([key]);
      let child = node.children.get(childId);
      if (!child)
        node.children.set(childId, (child = makeNode(key, path, depth)));
      child.rows.set(id, row);
      touched?.add(child);
      node = child;
    });
  };

  const rebuild = () => {
    root = makeNode(undefined, [], -1);
    for (const [id, row] of rows) insert(id, row);
    display = undefined;
  };
  function invalidateAll() {
    const visit = (node: Node<TRow>) => {
      node.cache = undefined;
      node.states.clear();
      node.children.forEach(visit);
    };
    if (root) visit(root);
    display = undefined;
  }

  const matchesQuick = (row: TRow) =>
    !quick ||
    columns.some((c) => str(value(row, c.id)).toLowerCase().includes(quick));
  const keyMatches = (node: Node<TRow>) =>
    options.groupMatchShowsChildren === true &&
    quick !== '' &&
    node.path.some((key, depth) =>
      keyLabel(key, depth).toLowerCase().includes(quick),
    );
  const passes = (row: TRow, node?: Node<TRow>) =>
    (!filter || filter(row)) &&
    (matchesQuick(row) ||
      (node !== undefined && keyMatches(node)) ||
      (options.groupMatchShowsChildren === true &&
        quick !== '' &&
        levels.some((level, depth) =>
          keyLabel(keyOf(row, level), depth).toLowerCase().includes(quick),
        )));

  const sortRows = (list: TRow[]) =>
    leafSort.length
      ? list.sort((a, b) => {
          for (const sort of leafSort) {
            const x = value(a, sort.columnId);
            const y = value(b, sort.columnId);
            const result = compare(x, y);
            // Blank values stay last in both directions.
            if (result)
              return sort.direction === 'asc' || x == null || y == null
                ? result
                : -result;
          }
          return 0;
        })
      : list;

  const visibleRows = (node: Node<TRow>) => {
    const list: TRow[] = [];
    for (const row of node.rows.values()) if (passes(row)) list.push(row);
    return list;
  };

  const resolve = (
    spec: AggregateSpec,
  ): { name: string; def: AggregatorDef; weight?: string } | undefined => {
    if (typeof spec === 'string') {
      const def = registry.get(spec);
      if (!def) warn(`Unknown aggregator "${spec}".`);
      return def && { name: spec, def };
    }
    if ('type' in spec)
      return {
        name: spec.type,
        def: registry.get(spec.type) as AggregatorDef,
        weight: spec.weightField,
      };
    return { name: 'custom', def: spec };
  };

  const stateOf = (node: Node<TRow>, column: GroupingColumn<TRow>): unknown => {
    const hit = node.states.get(column.id);
    if (hit !== undefined) return hit;
    const resolved = resolve(column.aggregate as AggregateSpec);
    if (!resolved) return undefined;
    const { def, name, weight } = resolved;
    let state = def.init();
    const ordered = name === 'first' || name === 'last';
    const scopeAll = options.aggregateScope === 'all';
    if (def.merge && node.children.size && !ordered) {
      for (const child of node.children.values())
        state = def.merge(state, stateOf(child, column));
    } else {
      let list = scopeAll ? [...node.rows.values()] : visibleRows(node);
      if (ordered && options.firstLastOrder !== 'source') list = sortRows(list);
      for (const row of list)
        state = def.add(
          state,
          value(row, column.id),
          weight === undefined ? undefined : value(row, weight),
        );
    }
    node.states.set(column.id, state);
    return state;
  };

  const aggregates = (node: Node<TRow>): Record<string, unknown> => {
    if (node.cache) return node.cache;
    const result: Record<string, unknown> = {};
    for (const column of columns) {
      if (!column.aggregate) continue;
      const resolved = resolve(column.aggregate);
      if (!resolved) continue;
      const state = stateOf(node, column);
      result[column.id] =
        state === undefined ? undefined : resolved.def.result(state);
    }
    return (node.cache = result);
  };

  const formatAggregate = (
    columnId: string,
    raw: unknown,
    context: Omit<AggregateContext, 'columnId'>,
  ): string => {
    const column = columnById.get(columnId);
    if (!column?.aggregate) return '';
    const name = resolve(column.aggregate)?.name ?? 'custom';
    let text: string;
    if (raw === undefined || raw === null || Number.isNaN(raw))
      return options.emptyAggregateText ?? '';
    if (column.aggregateFormatter)
      text = column.aggregateFormatter(
        raw,
        name,
        { columnId, ...context },
        locale,
      );
    else if (num(raw))
      text = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(
        raw,
      );
    else text = str(raw);
    return column.aggregateLabel ? `${column.aggregateLabel} ${text}` : text;
  };

  const isExpanded = (node: Node<TRow>): boolean => {
    const id = pathId(node.path);
    if (expanded.has(id)) return true;
    if (collapsed.has(id)) return false;
    const rule = bulk ?? options.defaultExpanded ?? false;
    return typeof rule === 'number' ? node.level < rule : rule;
  };

  const sortSiblings = (nodes: Node<TRow>[], depth: number) => {
    const level = levels[depth];
    const id = level === undefined ? '' : levelId(level);
    const rules = groupSort.filter(
      (s) => s.column === id || s.by === 'aggregate',
    );
    return nodes.sort((a, b) => {
      for (const rule of rules) {
        const result =
          rule.by === 'key'
            ? compare(a.key, b.key)
            : compare(aggregates(a)[rule.column], aggregates(b)[rule.column]);
        if (result) return rule.direction === 'asc' ? result : -result;
      }
      return rules.length ? 0 : compare(a.key, b.key);
    });
  };

  const info = (node: Node<TRow>): GroupNodeInfo => ({
    path: node.path,
    key: node.key,
    level: node.level,
    label: keyLabel(node.key, node.level),
    count: visibleRows(node).length,
    aggregates: aggregates(node),
    expanded: isExpanded(node),
  });

  const shownChildren = (node: Node<TRow>) =>
    sortSiblings(
      [...node.children.values()].filter(
        (child) =>
          options.hideEmptyGroups === false || visibleRows(child).length > 0,
      ),
      node.level + 1,
    );

  const getDisplayRows = (): readonly GroupDisplayRow<TRow>[] => {
    if (display) return display;
    const list: GroupDisplayRow<TRow>[] = [];
    const walk = (node: Node<TRow>) => {
      if (node.level === levels.length - 1) {
        const leaves = sortRows(visibleRows(node));
        leaves.forEach((row, index) =>
          list.push({
            kind: 'leaf',
            id: options.getRowId(row),
            level: node.level + 1,
            row,
            posinset: index + 1,
            setsize: leaves.length,
          }),
        );
        return;
      }
      const children = shownChildren(node);
      children.forEach((child, index) => {
        const data = info(child);
        const place = { posinset: index + 1, setsize: children.length };
        list.push({
          kind: 'group',
          id: `group:${pathId(child.path)}`,
          ...data,
          ...place,
        });
        if (data.expanded) walk(child);
        if (
          (subtotal === 'footer' || subtotal === 'both') &&
          (data.expanded || options.showFooterWhenCollapsed)
        )
          list.push({
            kind: 'footer',
            id: `footer:${pathId(child.path)}`,
            ...data,
            ...place,
          });
      });
    };
    walk(root);
    const total = options.grandTotal ?? 'none';
    if (total !== 'none') {
      const row = {
        kind: 'total' as const,
        id: 'total',
        level: 0 as const,
        aggregates: aggregates(root),
        count: visibleRows(root).length,
      };
      if (total === 'top') list.unshift(row);
      else list.push(row);
    }
    return (display = list);
  };

  const changed = () => {
    display = undefined;
    emit('changed', undefined);
  };

  const getState = (): GroupingState => ({
    version: 1,
    groupBy: levels.map(levelId),
    expanded: [...expanded],
    collapsed: [...collapsed],
    groupSort,
    displayMode,
  });
  const stateChanged = () => emit('groupingStateChanged', getState());

  const nodeAt = (path: readonly unknown[]) => {
    let node: Node<TRow> | undefined = root;
    for (const key of path) node = node?.children.get(pathId([key]));
    return node;
  };

  const setExpanded = (path: readonly unknown[], open: boolean) => {
    const node = nodeAt(path);
    if (!node || isExpanded(node) === open) return;
    const id = pathId(node.path);
    (open ? expanded : collapsed).add(id);
    (open ? collapsed : expanded).delete(id);
    changed();
    emit('groupExpandedChanged', { path: node.path, expanded: open });
    stateChanged();
  };

  const expandAllTo = (rule: boolean | number) => {
    bulk = rule;
    expanded.clear();
    collapsed.clear();
    changed();
    emit('groupExpandedChanged', {
      path: undefined,
      expanded: typeof rule === 'number' ? undefined : rule,
    });
    stateChanged();
  };

  const setGroupBy = (next: readonly GroupLevel<TRow>[]): boolean => {
    let prevented = false;
    emit('groupingChanged', {
      groupBy: next.map(levelId),
      previous: levels.map(levelId),
      preventDefault: () => {
        prevented = true;
      },
    });
    if (prevented) return false;
    levels = [...next];
    for (const level of levels) levelsById.set(levelId(level), level);
    expanded.clear();
    collapsed.clear();
    rebuild();
    changed();
    stateChanged();
    return true;
  };

  /** Descendant rows a group checkbox stands for. */
  const eligible = (path: readonly unknown[], includeHidden: boolean) => {
    const node = nodeAt(path);
    if (!node) return [];
    return [...node.rows]
      .filter(([, row]) => includeHidden || passes(row))
      .map(([id]) => id);
  };

  const selectionChanged = () => {
    emit('selectionChanged', { rowIds: [...selected] });
    changed();
  };

  const applyTransaction = (transaction: RowTransaction<TRow>) => {
    const before = new Set<Node<TRow>>();
    const added: [string, TRow][] = [];
    const removed: [string, TRow][] = [];
    const detach = (id: string) => {
      const row = rows.get(id);
      if (!row) return;
      removed.push([id, row]);
      const visit = (node: Node<TRow>) => {
        if (!node.rows.has(id)) return;
        node.rows.delete(id);
        before.add(node);
        for (const [key, child] of node.children) {
          visit(child);
          if (!child.rows.size && options.hideEmptyGroups !== false)
            node.children.delete(key);
        }
      };
      visit(root);
    };
    const attach = (row: TRow) => {
      const id = options.getRowId(row);
      rows.set(id, row);
      added.push([id, row]);
      insert(id, row, before);
    };
    for (const id of transaction.remove ?? []) {
      detach(id);
      rows.delete(id);
      selected.delete(id);
    }
    for (const row of transaction.update ?? []) {
      detach(options.getRowId(row));
      attach(row);
    }
    for (const row of transaction.add ?? []) attach(row);
    if (options.recalcMode === 'full') rebuild();
    else
      for (const node of before) {
        node.cache = undefined;
        for (const column of columns) {
          const state = node.states.get(column.id);
          if (state === undefined || !column.aggregate) continue;
          const resolved = resolve(column.aggregate);
          // Without `remove` (min, max, first…) the group is recomputed.
          if (!resolved?.def.remove || filter || quick) {
            node.states.delete(column.id);
            continue;
          }
          const { def, weight } = resolved;
          const apply = (
            list: [string, TRow][],
            step: 'add' | 'remove',
            current: unknown,
          ) => {
            let next = current;
            for (const [, row] of list) {
              if (
                !node.path.every((key, d) =>
                  Object.is(keyOf(row, levels[d]!), key),
                )
              )
                continue;
              const v = value(row, column.id);
              const w = weight === undefined ? undefined : value(row, weight);
              next =
                step === 'add' ? def.add(next, v, w) : def.remove!(next, v, w);
            }
            return next;
          };
          node.states.set(
            column.id,
            apply(added, 'add', apply(removed, 'remove', state)),
          );
        }
      }
    changed();
    emit('aggregatesUpdated', {
      paths: [...before].map((node) => node.path),
    });
  };

  rebuild();

  return {
    on<K extends keyof GroupingEventMap>(
      name: K,
      listener: (payload: GroupingEventMap[K]) => void,
    ): () => void {
      let set = listeners.get(name);
      if (!set) listeners.set(name, (set = new Set()));
      set.add(listener);
      return () => void set.delete(listener);
    },
    getDisplayRows,
    getGroupBy: () => levels.map(levelId),
    getLevels: (): readonly GroupLevel<TRow>[] => levels,
    setGroupBy,
    group(columnId: string) {
      if (
        columnById.get(columnId)?.groupable === false ||
        levels.some((l) => levelId(l) === columnId)
      )
        return false;
      return setGroupBy([...levels, levelsById.get(columnId) ?? columnId]);
    },
    ungroup: (columnId: string) =>
      setGroupBy(levels.filter((l) => levelId(l) !== columnId)),
    columnMenuItems(columnId: string) {
      if (columnById.get(columnId)?.groupable === false) return [];
      const grouped = levels.some((l) => levelId(l) === columnId);
      const header = columnById.get(columnId)?.header ?? columnId;
      return [
        grouped
          ? {
              id: 'ungroup',
              label: `Ungroup ${header}`,
              run: () => void this.ungroup(columnId),
            }
          : {
              id: 'groupBy',
              label: `Group by ${header}`,
              run: () => void this.group(columnId),
            },
      ];
    },
    /** Columns to draw: the hierarchy column(s) followed by the data columns. */
    getColumns() {
      const grouped = new Set(
        levels.map((l) => (typeof l === 'string' ? l : l.columnId)),
      );
      const data = columns.filter(
        (c) => !(options.hideGroupedColumns && grouped.has(c.id)),
      );
      const header = options.groupColumnDef?.header ?? 'Group';
      const width = options.groupColumnDef?.width ?? 220;
      const hierarchy: { id: string; header: string; width: number }[] =
        !levels.length || displayMode === 'fullWidthRow'
          ? []
          : displayMode === 'singleColumn'
            ? [{ id: '__group', header, width }]
            : levels.map((level, depth) => ({
                id: `__group${depth}`,
                header:
                  typeof level === 'string'
                    ? (columnById.get(level)?.header ?? level)
                    : (level.header ?? level.id),
                width,
              }));
      return [
        ...hierarchy,
        ...data.map((c) => ({
          id: c.id,
          header: c.header ?? c.id,
          width: c.width ?? 130,
        })),
      ];
    },
    /** Text of one cell of a display row. */
    cellText(row: GroupDisplayRow<TRow>, columnId: string): string {
      const hierarchy = /^__group(\d*)$/u.exec(columnId);
      if (row.kind === 'leaf') {
        if (hierarchy) return '';
        const raw = value(row.row, columnId);
        const column = columnById.get(columnId);
        return raw === undefined || raw === null
          ? ''
          : (column?.valueFormatter?.(raw) ?? str(raw));
      }
      if (row.kind === 'total') {
        if (hierarchy || columnId === columns[0]?.id) {
          if (!columnById.get(columnId)?.aggregate)
            return hierarchy?.[1] && hierarchy[1] !== '0'
              ? ''
              : (options.grandTotalLabel ?? 'Total');
        }
      } else {
        if (hierarchy) {
          if (hierarchy[1] && Number(hierarchy[1]) !== row.level) return '';
          return row.kind === 'footer'
            ? `Total ${row.label}`
            : `${row.label} (${row.count})`;
        }
        const shown =
          row.kind === 'footer'
            ? subtotal !== 'none'
            : subtotal === 'header' || subtotal === 'both';
        if (!shown) return '';
      }
      return formatAggregate(columnId, row.aggregates[columnId], {
        level: row.level,
        path: row.kind === 'total' ? [] : row.path,
        count: row.count,
      });
    },
    getDisplayMode: () => displayMode,
    setDisplayMode(mode: GroupDisplayMode) {
      displayMode = mode;
      changed();
      stateChanged();
    },
    setSubtotalPosition(position: NonNullable<typeof subtotal>) {
      subtotal = position;
      changed();
    },
    setLocale(next: string) {
      locale = next;
      changed();
    },
    setSort(sort: readonly LeafSort[]) {
      leafSort = sort;
      if (
        columns.some((c) => c.aggregate === 'first' || c.aggregate === 'last')
      )
        invalidateAll();
      changed();
    },
    setGroupSort(sort: readonly GroupSort[]) {
      groupSort = [...sort];
      changed();
      stateChanged();
    },
    getGroupSort: (): readonly GroupSort[] => groupSort,
    setFilter(next: ((row: TRow) => boolean) | undefined) {
      filter = next;
      invalidateAll();
      changed();
    },
    setQuickFilter(text: string) {
      quick = text.trim().toLowerCase();
      invalidateAll();
      changed();
    },
    expand: (path: readonly unknown[]) => setExpanded(path, true),
    collapse: (path: readonly unknown[]) => setExpanded(path, false),
    toggle(path: readonly unknown[]) {
      const node = nodeAt(path);
      if (node) setExpanded(path, !isExpanded(node));
    },
    isExpanded(path: readonly unknown[]) {
      const node = nodeAt(path);
      return node ? isExpanded(node) : false;
    },
    expandAll: () => expandAllTo(true),
    collapseAll: () => expandAllTo(false),
    expandToLevel: (depth: number) => expandAllTo(depth),
    getGroupNode(path: readonly unknown[]): GroupNodeInfo | undefined {
      const node = nodeAt(path);
      return node && node !== root ? info(node) : undefined;
    },
    /** Visits every group in display order, expanded or not. */
    forEachGroup(visit: (group: GroupNodeInfo, depth: number) => void) {
      const walk = (node: Node<TRow>) => {
        for (const child of shownChildren(node)) {
          visit(info(child), child.level);
          walk(child);
        }
      };
      walk(root);
    },
    /** Index of a group in the display rows, opening its ancestors if asked. */
    revealGroup(path: readonly unknown[], expand = true): number {
      if (expand)
        for (let i = 1; i < path.length; i++)
          setExpanded(path.slice(0, i), true);
      const id = `group:${pathId(path)}`;
      return getDisplayRows().findIndex((row) => row.id === id);
    },
    getGrandTotal: (): Readonly<Record<string, unknown>> => ({
      ...aggregates(root),
    }),
    formatAggregate,
    registerAggregator: register,
    getState,
    setState(state: GroupingState) {
      if (state.version !== 1) {
        warn('Unsupported grouping state version.');
        return;
      }
      const known = state.groupBy.flatMap((id) => {
        const level =
          levelsById.get(id) ?? (columnById.has(id) ? id : undefined);
        return level ? [level] : [];
      });
      if (known.length !== state.groupBy.length)
        warn('Grouping state names columns that no longer exist.');
      levels = known;
      groupSort = [...state.groupSort];
      displayMode = state.displayMode;
      rebuild();
      expanded.clear();
      collapsed.clear();
      const keep = (id: string) =>
        nodeAt(JSON.parse(id) as unknown[]) !== undefined;
      state.expanded.filter(keep).forEach((id) => expanded.add(id));
      state.collapsed.filter(keep).forEach((id) => collapsed.add(id));
      changed();
      stateChanged();
    },
    applyTransaction,
    getRow: (id: string) => rows.get(id),
    // ----- selection -----
    toggleRow(id: string) {
      if (!selected.delete(id)) selected.add(id);
      selectionChanged();
    },
    getGroupSelection(
      path: readonly unknown[],
      includeHidden = false,
    ): 'all' | 'some' | 'none' {
      const ids = eligible(path, includeHidden);
      const count = ids.filter((id) => selected.has(id)).length;
      return count === 0 ? 'none' : count === ids.length ? 'all' : 'some';
    },
    toggleGroupSelection(path: readonly unknown[], includeHidden = false) {
      const ids = eligible(path, includeHidden);
      const all = ids.every((id) => selected.has(id));
      for (const id of ids)
        if (all) selected.delete(id);
        else selected.add(id);
      selectionChanged();
    },
    isSelected: (id: string) => selected.has(id),
    getSelectedRows: (): TRow[] =>
      [...selected].flatMap((id) => {
        const row = rows.get(id);
        return row ? [row] : [];
      }),
    /** Tab separated text of the current view, raw or formatted. */
    toText({ formatted = true }: { formatted?: boolean } = {}): string {
      const shown = this.getColumns();
      return [
        shown.map((c) => c.header).join('\t'),
        ...getDisplayRows().map((row) =>
          shown
            .map((c) => {
              if (formatted || c.id.startsWith('__group'))
                return this.cellText(row, c.id);
              const raw =
                row.kind === 'leaf'
                  ? value(row.row, c.id)
                  : row.aggregates[c.id];
              return str(raw);
            })
            .join('\t'),
        ),
      ].join('\n');
    },
  };
}
