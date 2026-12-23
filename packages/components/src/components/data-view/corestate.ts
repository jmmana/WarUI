import {
  a11yPropsFor,
  buildHeaderModel,
  buildRowModel,
  initialState,
  mergeTransaction,
  restoreState,
  serializeState,
  reduceAction,
} from './corestate-reducers.js';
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

/** Pure headless store: no DOM, usable from any framework or from a worker. */
export function createDataViewState<TItem extends Record<string, unknown>>(
  options: CoreStateOptions<TItem>,
): CoreStateStore<TItem> {
  const version = options.stateVersion ?? 1;
  let state = initialState(options);
  const listeners = new Set<(s: CoreState<TItem>) => void>();
  const emit = (next: CoreState<TItem>): void => {
    state = next;
    for (const listener of listeners) listener(state);
  };
  const store: CoreStateStore<TItem> = {
    getSnapshot: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    select: (selector) => selector(state),
    dispatch(action) {
      const next = reduceAction(state, action);
      if (next) emit(next);
    },
    setSort: (sort) => store.dispatch({ type: 'setSort', sort }),
    setFilter: (filter) => store.dispatch({ type: 'setFilter', filter }),
    toggleSelect: (id) => store.dispatch({ type: 'toggleSelect', id }),
    applyTransaction(transaction) {
      const { items, selection, summary } = mergeTransaction(state, options.getItemId, transaction);
      emit({ ...state, items, selection });
      store.onTransaction?.(summary);
      return summary;
    },
    getRowModel: () => buildRowModel(state, options),
    getHeaderModel: () => buildHeaderModel(state, options.columns),
    getA11yProps: (kind, ref) => a11yPropsFor(state, options.columns, kind, ref),
    serialize: () => serializeState(state, version),
    restore(text) {
      const next = restoreState(state, text, version, options.migrateState);
      if (!next) return false;
      try {
        emit(next);
        store.onRestored?.(state);
        return true;
      } catch {
        return false;
      }
    },
  };
  return store;
}
