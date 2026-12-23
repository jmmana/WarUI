import type {
  CoreAction,
  CoreColumn,
  CoreState,
  CoreStateOptions,
  CoreTransaction,
} from './corestate.js';

const compare = (a: unknown, b: unknown): number =>
  a === b ? 0 : a == null ? 1 : b == null ? -1 : a < b ? -1 : 1;

/** Filters by text over the columns, then applies the sort levels. */
export function processRows<TItem extends Record<string, unknown>>(
  state: CoreState<TItem>,
  columns: CoreColumn<TItem>[],
): TItem[] {
  const text = state.filter.trim().toLowerCase();
  let rows = text
    ? state.items.filter((item) =>
        columns.some((c) =>
          String(item[c.field] ?? '')
            .toLowerCase()
            .includes(text),
        ),
      )
    : [...state.items];
  for (const { field, direction } of [...state.sort].reverse())
    rows = rows.sort(
      (a, b) => compare(a[field], b[field]) * (direction === 'desc' ? -1 : 1),
    );
  return rows;
}

/** Next state for an action, or undefined when the action changes nothing. */
export function reduceAction<TItem>(
  state: CoreState<TItem>,
  action: CoreAction<TItem>,
): CoreState<TItem> | undefined {
  if (action.type === 'setItems') return { ...state, items: action.items };
  if (action.type === 'setSort') return { ...state, sort: action.sort };
  if (action.type === 'setFilter') return { ...state, filter: action.filter };
  if (action.type === 'clearSelection') return { ...state, selection: [] };
  if (action.type === 'toggleSelect')
    return {
      ...state,
      selection: state.selection.includes(action.id)
        ? state.selection.filter((id) => id !== action.id)
        : [...state.selection, action.id],
    };
  return undefined;
}

/** Applies update/add/remove to the items; returns items, kept selection and counts. */
export function mergeTransaction<TItem extends Record<string, unknown>>(
  state: CoreState<TItem>,
  getItemId: (item: TItem) => string | number,
  transaction: CoreTransaction<TItem>,
) {
  const byId = new Map(state.items.map((item) => [getItemId(item), item]));
  let updated = 0;
  for (const item of transaction.update ?? []) {
    const id = getItemId(item);
    if (byId.has(id)) {
      byId.set(id, item);
      updated++;
    }
  }
  let added = 0;
  for (const item of transaction.add ?? []) {
    const id = getItemId(item);
    if (!byId.has(id)) {
      byId.set(id, item);
      added++;
    }
  }
  let removed = 0;
  for (const id of transaction.remove ?? []) if (byId.delete(id)) removed++;
  const live = new Set(byId.keys());
  return {
    items: [...byId.values()],
    selection: state.selection.filter((id) => live.has(id)),
    summary: { added, updated, removed },
  };
}

/** ARIA attributes for the grid, a row or a column header. */
export function a11yPropsFor<TItem extends Record<string, unknown>>(
  state: CoreState<TItem>,
  columns: CoreColumn<TItem>[],
  kind: 'grid' | 'row' | 'header',
  ref?: unknown,
): Record<string, string> {
  if (kind === 'grid') {
    const rowCount = processRows(state, columns).length;
    const columnCount = columns.length;
    return {
      role: 'grid',
      'aria-rowcount': String(rowCount + 1),
      'aria-colcount': String(columnCount),
    };
  }
  if (kind === 'row')
    return {
      role: 'row',
      'aria-selected': String(state.selection.includes(ref as never)),
    };
  const direction = state.sort.find((s) => s.field === ref)?.direction;
  return {
    role: 'columnheader',
    'aria-sort':
      direction === 'asc'
        ? 'ascending'
        : direction === 'desc'
          ? 'descending'
          : 'none',
  };
}

/** Parses saved state text, migrating older versions; undefined when it cannot be used. */
export function parseRestored<TItem>(
  text: string,
  version: number,
  migrate: CoreStateOptions<TItem>['migrateState'],
): Partial<CoreState<TItem>> | undefined {
  const raw = JSON.parse(text) as { version?: number; [k: string]: unknown };
  if ((raw.version ?? 1) === version) return raw as never;
  if (!migrate) return undefined;
  return migrate(raw, raw.version ?? 1);
}

/** Rows after filter and sort, with their id, index and selected flag. */
export function buildRowModel<TItem extends Record<string, unknown>>(
  state: CoreState<TItem>,
  options: CoreStateOptions<TItem>,
) {
  return processRows(state, options.columns).map((item, index) => {
    const id = options.getItemId(item);
    return { id, item, index, selected: state.selection.includes(id) };
  });
}

/** Column header descriptors with the current sort direction. */
export function buildHeaderModel<TItem extends Record<string, unknown>>(
  state: CoreState<TItem>,
  columns: CoreColumn<TItem>[],
) {
  return columns.map((column) => ({
    field: column.field,
    header: column.header ?? column.field,
    sortable: column.sortable !== false,
    sortDirection: state.sort.find((s) => s.field === column.field)?.direction,
  }));
}

/** Saves the sort, filter and selection with the state version. */
export function serializeState<TItem>(state: CoreState<TItem>, version: number): string {
  return JSON.stringify({
    version,
    sort: state.sort,
    filter: state.filter,
    selection: state.selection,
  });
}

/** State with saved sort, filter and selection applied; undefined when the text cannot be used. */
export function restoreState<TItem>(
  state: CoreState<TItem>,
  text: string,
  version: number,
  migrate: CoreStateOptions<TItem>['migrateState'],
): CoreState<TItem> | undefined {
  try {
    const data = parseRestored(text, version, migrate);
    if (!data) return undefined;
    return {
      ...state,
      sort: Array.isArray(data.sort) ? data.sort : state.sort,
      filter: typeof data.filter === 'string' ? data.filter : state.filter,
      selection: Array.isArray(data.selection) ? data.selection : state.selection,
    };
  } catch {
    return undefined;
  }
}

/** Starting state: items plus empty sort, filter and selection, then any initial overrides. */
export function initialState<TItem extends Record<string, unknown>>(
  options: CoreStateOptions<TItem>,
): CoreState<TItem> {
  return {
    items: options.items ?? [],
    sort: [],
    filter: '',
    selection: [],
    ...options.initialState,
  };
}
