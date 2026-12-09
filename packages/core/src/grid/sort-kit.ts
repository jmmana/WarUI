import type { GridApi } from './create-grid.js';
import type { GridSort } from './state.js';

/** Data type that selects a default comparator. */
export type SortDataType = 'number' | 'date' | 'boolean' | 'string';
/** Where blank-like values go. `value` compares them like any other value. */
export type SortPlacement = 'first' | 'last' | 'value';

export interface SortComparatorParams<TRow extends object> {
  readonly valueA: unknown;
  readonly valueB: unknown;
  readonly nodeA: TRow;
  readonly nodeB: TRow;
  readonly isDescending: boolean;
}

export interface SortRule<TRow extends object> {
  readonly type?: SortDataType;
  /** Returns the ascending order of two values; the direction is applied afterwards. */
  readonly comparator?: (params: SortComparatorParams<TRow>) => number;
  /** Value to sort by when it differs from the displayed one. */
  readonly sortValueGetter?: (row: TRow) => unknown;
  readonly naturalSort?: boolean;
  readonly sortLocale?: string;
  readonly collatorOptions?: Intl.CollatorOptions;
  readonly nullsPosition?: SortPlacement;
}

export interface SortEngineOptions<TRow extends object> {
  readonly rules?: Readonly<Record<string, SortRule<TRow>>>;
  readonly sortLocale?: string;
  readonly collatorOptions?: Intl.CollatorOptions;
  /** Placement of null and undefined. Defaults to 'last'. */
  readonly nullsPosition?: SortPlacement;
  readonly emptyStringPosition?: SortPlacement;
  readonly nanPosition?: SortPlacement;
  /** Reverse blank placement on descending sorts. Defaults to false. */
  readonly placementFollowsDirection?: boolean;
  /** Final order for rows that compare equal on every key. */
  readonly sortTieBreaker?: (a: TRow, b: TRow) => number;
}

const collators = new Map<string, Intl.Collator>();

/** One cached `Intl.Collator` per locale and options. */
export function getSortCollator(
  locale?: string,
  options?: Intl.CollatorOptions,
): Intl.Collator {
  const key = `${locale ?? ''}|${JSON.stringify(options ?? {})}`;
  let found = collators.get(key);
  if (!found) {
    found = new Intl.Collator(locale, options);
    collators.set(key, found);
  }
  return found;
}

/** Picks a data type from the first non-blank value. */
export function inferSortType(values: Iterable<unknown>): SortDataType {
  for (const value of values) {
    if (value === null || value === undefined || value === '') continue;
    if (typeof value === 'number') return 'number';
    if (typeof value === 'boolean') return 'boolean';
    if (value instanceof Date) return 'date';
    return 'string';
  }
  return 'string';
}

const num = (a: number, b: number) => (a < b ? -1 : a > b ? 1 : 0);

export const builtInSortComparators: Readonly<
  Record<
    SortDataType,
    (a: unknown, b: unknown, collator?: Intl.Collator) => number
  >
> = {
  number: (a, b) => num(Number(a), Number(b)),
  date: (a, b) =>
    num(
      new Date(a as string | number | Date).getTime(),
      new Date(b as string | number | Date).getTime(),
    ),
  boolean: (a, b) => num(Number(Boolean(a)), Number(Boolean(b))),
  string: (a, b, collator = getSortCollator()) =>
    collator.compare(String(a), String(b)),
};

/** Compares two rows by an ordered sort model, computing each sort key once. */
export function createRowSorter<TRow extends object>(
  value: (row: TRow, columnId: string) => unknown,
  options: SortEngineOptions<TRow> = {},
): (rows: readonly TRow[], sort: readonly GridSort[]) => readonly TRow[] {
  const placement = (
    key: unknown,
    rule: SortRule<TRow>,
  ): SortPlacement | undefined => {
    if (key === null || key === undefined)
      return rule.nullsPosition ?? options.nullsPosition ?? 'last';
    if (key === '') return options.emptyStringPosition ?? 'value';
    if (typeof key === 'number' && Number.isNaN(key))
      return options.nanPosition ?? 'last';
    return undefined;
  };
  return (rows, sort) => {
    if (!sort.length) return rows;
    const keys = sort.map(({ columnId }) => {
      const rule = options.rules?.[columnId] ?? {};
      const read = (row: TRow) =>
        rule.sortValueGetter ? rule.sortValueGetter(row) : value(row, columnId);
      const values = new Map(rows.map((row) => [row, read(row)]));
      return {
        rule,
        values,
        type: rule.type ?? inferSortType(values.values()),
        collator: getSortCollator(rule.sortLocale ?? options.sortLocale, {
          ...options.collatorOptions,
          ...rule.collatorOptions,
          ...(rule.naturalSort ? { numeric: true } : {}),
        }),
      };
    });
    return [...rows].sort((a, b) => {
      for (const [index, clause] of sort.entries()) {
        const key = keys[index];
        if (!key) continue;
        const left = key.values.get(a);
        const right = key.values.get(b);
        const sign = clause.direction === 'asc' ? 1 : -1;
        let pl = placement(left, key.rule);
        let pr = placement(right, key.rule);
        if (pl === 'value') pl = undefined;
        if (pr === 'value') pr = undefined;
        if (pl || pr) {
          if (pl && pr) continue;
          const first = (pl ?? pr) === 'first' ? -1 : 1;
          const order = pl ? first : -first;
          return options.placementFollowsDirection ? order * sign : order;
        }
        const order = key.rule.comparator
          ? key.rule.comparator({
              valueA: left,
              valueB: right,
              nodeA: a,
              nodeB: b,
              isDescending: sign < 0,
            })
          : builtInSortComparators[key.type](left, right, key.collator);
        if (order) return order * sign;
      }
      return options.sortTieBreaker?.(a, b) ?? 0;
    });
  };
}

/** Initial model from per-column `initialSort` and `initialSortIndex`. */
export function initialSortModel(
  columns: readonly {
    readonly id: string;
    readonly initialSort?: 'asc' | 'desc';
    readonly initialSortIndex?: number;
  }[],
): GridSort[] {
  return columns
    .filter((column) => column.initialSort)
    .sort((a, b) => (a.initialSortIndex ?? 1e9) - (b.initialSortIndex ?? 1e9))
    .map((column) => ({
      columnId: column.id,
      direction: column.initialSort ?? 'asc',
    }));
}

/** `price:desc,name:asc` */
export function sortModelToQuery(sort: readonly GridSort[]): string {
  return sort
    .map((key) => `${encodeURIComponent(key.columnId)}:${key.direction}`)
    .join(',');
}

/** Parses a query, dropping and reporting unknown columns, bad directions and duplicates. */
export function queryToSortModel(
  query: string,
  columnIds: readonly string[],
): { readonly sort: GridSort[]; readonly rejected: string[] } {
  const sort: GridSort[] = [];
  const rejected: string[] = [];
  for (const part of query.split(',').filter(Boolean)) {
    const [raw = '', direction] = part.split(':');
    let columnId = raw;
    try {
      columnId = decodeURIComponent(raw);
    } catch {
      /* keep the raw text */
    }
    if (
      columnIds.includes(columnId) &&
      (direction === 'asc' || direction === 'desc') &&
      !sort.some((key) => key.columnId === columnId)
    )
      sort.push({ columnId, direction });
    else rejected.push(part);
  }
  return { sort, rejected };
}

/** Sorts leaf rows inside each group and orders groups by key or by an aggregate. */
export function sortGroupedRows<TRow extends object>(
  rows: readonly TRow[],
  groupBy: (row: TRow) => string,
  options: {
    readonly sortLeaves?: (rows: readonly TRow[]) => readonly TRow[];
    readonly aggregate?: (rows: readonly TRow[]) => number;
    readonly direction?: 'asc' | 'desc';
  } = {},
): { key: string; value: number; rows: readonly TRow[] }[] {
  const groups = new Map<string, TRow[]>();
  for (const row of rows) {
    const key = groupBy(row);
    const group = groups.get(key);
    if (group) group.push(row);
    else groups.set(key, [row]);
  }
  const sign = options.direction === 'desc' ? -1 : 1;
  return [...groups]
    .map(([key, leaves]) => ({
      key,
      value: options.aggregate?.(leaves) ?? 0,
      rows: options.sortLeaves?.(leaves) ?? leaves,
    }))
    .sort(
      (a, b) =>
        sign *
        (options.aggregate
          ? a.value - b.value
          : getSortCollator().compare(a.key, b.key)),
    );
}

/** Sorts siblings under each parent and returns the depth-first order. */
export function sortTreeRows<TRow extends object>(
  rows: readonly TRow[],
  options: {
    readonly getId: (row: TRow) => string | number;
    readonly getParentId: (row: TRow) => string | number | null | undefined;
    readonly sortSiblings: (rows: readonly TRow[]) => readonly TRow[];
    readonly foldersFirst?: boolean;
    /** Levels (0-based) that are sorted. All by default. */
    readonly treeSortLevels?: readonly number[];
  },
): { row: TRow; level: number }[] {
  const children = new Map<string, TRow[]>();
  const ids = new Set(rows.map((row) => String(options.getId(row))));
  for (const row of rows) {
    const parent = String(options.getParentId(row) ?? '');
    const key = ids.has(parent) ? parent : '';
    const list = children.get(key);
    if (list) list.push(row);
    else children.set(key, [row]);
  }
  const out: { row: TRow; level: number }[] = [];
  const walk = (parent: string, level: number) => {
    let list: readonly TRow[] = children.get(parent) ?? [];
    if (options.treeSortLevels?.includes(level) !== false)
      list = options.sortSiblings(list);
    if (options.foldersFirst) {
      const folder = (row: TRow) => children.has(String(options.getId(row)));
      list = [...list].sort((a, b) => Number(folder(b)) - Number(folder(a)));
    }
    for (const row of list) {
      out.push({ row, level });
      walk(String(options.getId(row)), level + 1);
    }
  };
  walk('', 0);
  return out;
}

/**
 * Sorts in chunks and yields between them, so a large sort keeps the page
 * responsive. Rejects with an AbortError when the signal aborts.
 */
export async function sortRowsInChunks<TRow>(
  rows: readonly TRow[],
  compare: (a: TRow, b: TRow) => number,
  options: {
    readonly chunkSize?: number;
    readonly onSortProgress?: (fraction: number) => void;
    readonly signal?: AbortSignal;
    readonly pause?: () => Promise<void>;
  } = {},
): Promise<TRow[]> {
  const size = Math.max(1, options.chunkSize ?? 10000);
  const pause =
    options.pause ??
    (() => new Promise<void>((resolve) => setTimeout(resolve, 0)));
  const check = () => {
    if (options.signal?.aborted)
      throw new DOMException('Sort aborted', 'AbortError');
  };
  let runs: TRow[][] = [];
  const passes = Math.ceil(Math.log2(Math.ceil(rows.length / size) || 1));
  const chunks = Math.ceil(rows.length / size);
  const total = chunks + passes;
  let done = 0;
  const step = async () => {
    options.onSortProgress?.(++done / total);
    await pause();
    check();
  };
  check();
  for (let at = 0; at < rows.length; at += size) {
    runs.push(rows.slice(at, at + size).sort(compare));
    await step();
  }
  while (runs.length > 1) {
    const next: TRow[][] = [];
    for (let i = 0; i < runs.length; i += 2) {
      const a = runs[i] ?? [];
      const b = runs[i + 1] ?? [];
      const merged: TRow[] = [];
      let x = 0;
      let y = 0;
      while (x < a.length && y < b.length)
        merged.push(
          compare(a[x] as TRow, b[y] as TRow) <= 0
            ? (a[x++] as TRow)
            : (b[y++] as TRow),
        );
      next.push(merged.concat(a.slice(x), b.slice(y)));
    }
    runs = next;
    await step();
  }
  return runs[0] ?? [];
}

export interface SortChange {
  readonly previousModel: readonly GridSort[];
  readonly nextModel: readonly GridSort[];
  preventDefault(): void;
  setModel(model: readonly GridSort[]): void;
}

export interface SortControllerOptions<
  TRow extends object,
> extends SortEngineOptions<TRow> {
  /** Every header click adds to the sort instead of replacing it. */
  readonly alwaysMultiSort?: boolean;
  readonly maxSortColumns?: number;
  /** Sorts that stay first and cannot be removed. */
  readonly lockedSortModel?: readonly GridSort[];
  readonly onSortChanging?: (event: SortChange) => void;
  readonly onSortChanged?: (model: readonly GridSort[]) => void;
  /** `server` never reorders rows: it asks `getRows` for them. */
  readonly sortMode?: 'client' | 'server';
  readonly getRows?: (
    sort: readonly GridSort[],
    signal: AbortSignal,
  ) => Promise<readonly TRow[]>;
  readonly onLoading?: (loading: boolean) => void;
  /** When changed data is re-sorted. Defaults to 'immediate'. */
  readonly resortOnChange?: 'immediate' | 'defer' | 'never';
  readonly announce?: (message: string) => void;
}

export interface SortController<TRow extends object> {
  /** Rows in display order. */
  rows(): readonly TRow[];
  getSortModel(): readonly GridSort[];
  setSortModel(model: readonly GridSort[]): void;
  /** Header activation: cycles asc, desc, unsorted. `add` keeps the other keys. */
  sortColumn(columnId: string, add?: boolean): void;
  addSort(columnId: string, direction: 'asc' | 'desc'): void;
  clearSort(columnId?: string): void;
  isLocked(columnId: string): boolean;
  /** One-based position in the sort, or 0. */
  priority(columnId: string): number;
  /** Rows whose position may be out of date under `defer` or `never`. */
  getStaleRows(): ReadonlySet<TRow>;
  /** Re-sorts now. */
  refreshSort(): void;
  /** Resolves when the pending server request settles. */
  whenLoaded(): Promise<void>;
  dispose(): void;
}

/**
 * Sort behaviour on top of a grid created with `manualSorting: true`: the grid
 * keeps the model and headers, this decides the row order.
 */
export function createSortController<TRow extends object>(
  api: GridApi<TRow>,
  options: SortControllerOptions<TRow> = {},
): SortController<TRow> {
  const value = (row: TRow, columnId: string) => {
    const column = api.getColumns().find((c) => c.id === columnId);
    if (column?.valueGetter) return column.valueGetter(row);
    return String(column?.field ?? columnId)
      .split('.')
      .reduce<unknown>(
        (node, key) => (node as Record<string, unknown> | undefined)?.[key],
        row,
      );
  };
  const sorter = createRowSorter(value, options);
  const locked = options.lockedSortModel ?? [];
  const normalize = (model: readonly GridSort[]) => {
    const rest = model.filter(
      (key) => !locked.some((l) => l.columnId === key.columnId),
    );
    const all = [...locked, ...rest];
    return all.slice(0, options.maxSortColumns ?? all.length);
  };
  let current: readonly GridSort[] = [];
  let server: readonly TRow[] | undefined;
  let order: readonly TRow[] | undefined;
  let source: readonly TRow[] = [];
  const stale = new Set<TRow>();
  let abort: AbortController | undefined;
  let loading: Promise<void> = Promise.resolve();
  let applying = false;

  const same = (a: readonly GridSort[], b: readonly GridSort[]) =>
    sortModelToQuery(a) === sortModelToQuery(b);

  const request = () => {
    if (options.sortMode !== 'server' || !options.getRows) return;
    abort?.abort();
    const controller = (abort = new AbortController());
    options.onLoading?.(true);
    loading = options.getRows(current, controller.signal).then(
      (rows) => {
        if (controller.signal.aborted) return;
        server = rows;
        options.onLoading?.(false);
      },
      () => {
        if (!controller.signal.aborted) options.onLoading?.(false);
      },
    );
  };

  const describe = () =>
    current.length
      ? `Sorted by ${current
          .map((key) => {
            const column = api.getColumns().find((c) => c.id === key.columnId);
            return `${column?.header ?? key.columnId}, ${key.direction === 'asc' ? 'ascending' : 'descending'}`;
          })
          .join(', then ')}`
      : 'Sorting removed';

  const apply = (proposed: readonly GridSort[]) => {
    let next = normalize(proposed);
    let cancelled = false;
    if (!same(current, next))
      options.onSortChanging?.({
        previousModel: current,
        nextModel: next,
        preventDefault: () => (cancelled = true),
        setModel: (model) => (next = normalize(model)),
      });
    const target = cancelled ? current : next;
    const changed = !same(current, target);
    current = target;
    if (!same(api.getSortModel(), target)) {
      applying = true;
      api.setSort(target);
      applying = false;
    }
    if (!changed) return;
    order = undefined;
    stale.clear();
    request();
    options.announce?.(describe());
    options.onSortChanged?.(current);
  };

  const off = api.on('sortChanged', ({ sort }) => {
    if (applying) return;
    const added = options.alwaysMultiSort && sort.length === 1;
    const key = sort[0];
    apply(
      added && key
        ? [...current.filter((k) => k.columnId !== key.columnId), key]
        : sort,
    );
  });
  apply(api.getSortModel());
  if (!current.length) request();

  return {
    rows() {
      const rows = api.getVisibleRows();
      if (options.sortMode === 'server') return server ?? [];
      const policy = options.resortOnChange ?? 'immediate';
      if (order && rows !== source && policy !== 'immediate') {
        const before = new Set(source);
        const now = new Set(rows);
        const kept = order.filter((row) => now.has(row));
        const added = rows.filter((row) => !before.has(row));
        const replaced = new Map<string, TRow>();
        const idOf = (row: TRow) => String((row as { id?: unknown }).id);
        for (const row of added) replaced.set(idOf(row), row);
        const next: TRow[] = [];
        for (const row of order) {
          if (now.has(row)) continue;
          const update = replaced.get(idOf(row));
          if (!update) continue;
          kept.splice(Math.min(order.indexOf(row), kept.length), 0, update);
          replaced.delete(idOf(row));
          stale.delete(row);
          stale.add(update);
        }
        next.push(...kept, ...replaced.values());
        order = next;
        source = rows;
      } else if (!order || rows !== source) {
        order = sorter(rows, current);
        source = rows;
      }
      return order;
    },
    getSortModel: () => current,
    setSortModel: apply,
    sortColumn(columnId, add = false) {
      if (!api.isSortable(columnId)) return;
      const existing = current.find((key) => key.columnId === columnId);
      const direction = !existing
        ? 'asc'
        : existing.direction === 'asc'
          ? 'desc'
          : null;
      const key = direction ? [{ columnId, direction } as GridSort] : [];
      if (!add && !options.alwaysMultiSort) apply(key);
      else if (existing)
        apply(current.flatMap((k) => (k.columnId === columnId ? key : [k])));
      else apply([...current, ...key]);
    },
    addSort(columnId, direction) {
      apply([
        ...current.filter((key) => key.columnId !== columnId),
        { columnId, direction },
      ]);
    },
    clearSort(columnId) {
      apply(columnId ? current.filter((key) => key.columnId !== columnId) : []);
    },
    isLocked: (columnId) => locked.some((key) => key.columnId === columnId),
    priority: (columnId) =>
      current.findIndex((key) => key.columnId === columnId) + 1,
    getStaleRows: () => stale,
    refreshSort() {
      order = undefined;
      stale.clear();
      request();
    },
    whenLoaded: () => loading,
    dispose() {
      abort?.abort();
      off();
    },
  };
}
