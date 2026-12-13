export type SortDir = 'asc' | 'desc';
export interface CoreSort {
  field: string;
  direction: SortDir;
}
export interface CoreColumn<TItem = Record<string, unknown>> {
  field: keyof TItem & string;
  header?: string;
  sortable?: boolean;
  /** Values this column renders from; unchanged deps skip a re-render. */
  deps?: (keyof TItem & string)[];
}
export interface CoreState<TItem> {
  items: TItem[];
  sort: CoreSort[];
  filter: string;
  selection: (string | number)[];
}
export type CoreAction<TItem> =
  | { type: 'setItems'; items: TItem[] }
  | { type: 'setSort'; sort: CoreSort[] }
  | { type: 'setFilter'; filter: string }
  | { type: 'toggleSelect'; id: string | number }
  | { type: 'clearSelection' };

export interface CoreTransaction<TItem> {
  add?: TItem[];
  update?: TItem[];
  remove?: (string | number)[];
}

export interface CoreStateOptions<TItem> {
  items?: TItem[];
  columns: CoreColumn<TItem>[];
  getItemId: (item: TItem) => string | number;
  initialState?: Partial<CoreState<TItem>>;
  /** Version of the serialized shape. */
  stateVersion?: number;
  migrateState?: (
    old: unknown,
    fromVersion: number,
  ) => Partial<CoreState<TItem>>;
}

export interface CoreStateStore<TItem> {
  getSnapshot(): CoreState<TItem>;
  subscribe(listener: (state: CoreState<TItem>) => void): () => void;
  select<T>(selector: (state: CoreState<TItem>) => T): T;
  dispatch(action: CoreAction<TItem>): void;
  setSort(sort: CoreSort[]): void;
  setFilter(filter: string): void;
  toggleSelect(id: string | number): void;
  applyTransaction(transaction: CoreTransaction<TItem>): {
    added: number;
    updated: number;
    removed: number;
  };
  getRowModel(): {
    id: string | number;
    item: TItem;
    selected: boolean;
    index: number;
  }[];
  getHeaderModel(): {
    field: string;
    header: string;
    sortDirection?: SortDir;
    sortable: boolean;
  }[];
  getA11yProps(
    kind: 'grid' | 'row' | 'header',
    ref?: string | number,
  ): Record<string, string>;
  serialize(): string;
  restore(text: string): boolean;
  onTransaction?: (summary: {
    added: number;
    updated: number;
    removed: number;
  }) => void;
  onRestored?: (state: CoreState<unknown>) => void;
}

const compare = (a: unknown, b: unknown): number =>
  a === b ? 0 : a == null ? 1 : b == null ? -1 : a < b ? -1 : 1;

/** Pure headless store: no DOM, usable from any framework or from a worker. */
export function createDataViewState<TItem extends Record<string, unknown>>(
  options: CoreStateOptions<TItem>,
): CoreStateStore<TItem> {
  const version = options.stateVersion ?? 1;
  let state: CoreState<TItem> = {
    items: options.items ?? [],
    sort: [],
    filter: '',
    selection: [],
    ...options.initialState,
  };
  const listeners = new Set<(s: CoreState<TItem>) => void>();
  const emit = (next: CoreState<TItem>): void => {
    state = next;
    for (const listener of listeners) listener(state);
  };
  const processed = (): TItem[] => {
    const text = state.filter.trim().toLowerCase();
    let rows = text
      ? state.items.filter((item) =>
          options.columns.some((c) =>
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
  };
  const store: CoreStateStore<TItem> = {
    getSnapshot: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    select: (selector) => selector(state),
    dispatch(action) {
      if (action.type === 'setItems') emit({ ...state, items: action.items });
      else if (action.type === 'setSort') emit({ ...state, sort: action.sort });
      else if (action.type === 'setFilter')
        emit({ ...state, filter: action.filter });
      else if (action.type === 'clearSelection')
        emit({ ...state, selection: [] });
      else if (action.type === 'toggleSelect')
        emit({
          ...state,
          selection: state.selection.includes(action.id)
            ? state.selection.filter((id) => id !== action.id)
            : [...state.selection, action.id],
        });
    },
    setSort: (sort) => store.dispatch({ type: 'setSort', sort }),
    setFilter: (filter) => store.dispatch({ type: 'setFilter', filter }),
    toggleSelect: (id) => store.dispatch({ type: 'toggleSelect', id }),
    applyTransaction(transaction) {
      const byId = new Map(
        state.items.map((item) => [options.getItemId(item), item]),
      );
      let updated = 0;
      for (const item of transaction.update ?? []) {
        const id = options.getItemId(item);
        if (byId.has(id)) {
          byId.set(id, item);
          updated++;
        }
      }
      let added = 0;
      for (const item of transaction.add ?? []) {
        const id = options.getItemId(item);
        if (!byId.has(id)) {
          byId.set(id, item);
          added++;
        }
      }
      let removed = 0;
      for (const id of transaction.remove ?? []) if (byId.delete(id)) removed++;
      const live = new Set(byId.keys());
      emit({
        ...state,
        items: [...byId.values()],
        selection: state.selection.filter((id) => live.has(id)),
      });
      const summary = { added, updated, removed };
      store.onTransaction?.(summary);
      return summary;
    },
    getRowModel: () =>
      processed().map((item, index) => {
        const id = options.getItemId(item);
        return { id, item, index, selected: state.selection.includes(id) };
      }),
    getHeaderModel: () =>
      options.columns.map((column) => ({
        field: column.field,
        header: column.header ?? column.field,
        sortable: column.sortable !== false,
        sortDirection: state.sort.find((s) => s.field === column.field)
          ?.direction,
      })),
    getA11yProps(kind, ref): Record<string, string> {
      if (kind === 'grid')
        return {
          role: 'grid',
          'aria-rowcount': String(processed().length + 1),
          'aria-colcount': String(options.columns.length),
        };
      if (kind === 'row')
        return {
          role: 'row',
          'aria-selected': String(state.selection.includes(ref as string)),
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
    },
    serialize: () =>
      JSON.stringify({
        version,
        sort: state.sort,
        filter: state.filter,
        selection: state.selection,
      }),
    restore(text) {
      try {
        const raw = JSON.parse(text) as {
          version?: number;
          [k: string]: unknown;
        };
        let data: Partial<CoreState<TItem>> = raw as never;
        if ((raw.version ?? 1) !== version) {
          if (!options.migrateState) return false;
          data = options.migrateState(raw, raw.version ?? 1);
        }
        emit({
          ...state,
          sort: Array.isArray(data.sort) ? data.sort : state.sort,
          filter: typeof data.filter === 'string' ? data.filter : state.filter,
          selection: Array.isArray(data.selection)
            ? data.selection
            : state.selection,
        });
        store.onRestored?.(state as CoreState<unknown>);
        return true;
      } catch {
        return false;
      }
    },
  };
  return store;
}
