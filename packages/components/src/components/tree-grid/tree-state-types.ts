export type TreeStatePart =
  | 'columns'
  | 'sort'
  | 'filters'
  | 'expansion'
  | 'selection'
  | 'scroll'
  | 'focus';

/** Slice names accepted by api.getState and setState (filter is an alias of filters). */
export type GridStateSlice = TreeStatePart | 'filter';

export const TREE_STATE_PARTS: readonly TreeStatePart[] = [
  'columns',
  'sort',
  'filters',
  'expansion',
  'selection',
  'scroll',
];

export const DEFAULT_SLICES: readonly TreeStatePart[] = TREE_STATE_PARTS;

export const slicePart = (n: GridStateSlice): TreeStatePart =>
  n === 'filter' ? 'filters' : n;


export interface TreeGridState {
  version: number;
  schemaVersion?: number;
  plugins?: Record<string, unknown>;
  focus?: { key: string; columnId?: string } | null;
  columns?: unknown;
  sort?: unknown;
  filters?: unknown;
  expansion?: {
    mode: 'expanded' | 'collapsed-exceptions';
    ids: string[];
    routes?: string[][];
  };
  selection?: unknown;
  scroll?: { top: number };
}


export interface TreeStateStorage {
  getItem(key: string): string | null | Promise<string | null>;
  setItem(key: string, value: string): void | Promise<void>;
  removeItem?(key: string): void | Promise<void>;
}

/** Storage adapter of the persistence option: sync or async get/set/remove. */
export interface StorageAdapter {
  get(
    key: string,
  ): string | null | undefined | Promise<string | null | undefined>;
  set(key: string, value: string): void | Promise<void>;
  remove(key: string): void | Promise<void>;
}

export interface TreePersistence {
  key: string;
  storage?: 'local' | 'session' | 'memory' | StorageAdapter | TreeStateStorage;
  slices?: readonly GridStateSlice[];
  debounceMs?: number;
  version?: number;
  migrate?: (state: unknown, from: number) => unknown;
  /** Apply the stored state as early as possible (before the first data render). */
  restoreBeforeRender?: boolean;
  /** Re-read the state when another tab writes the same key. */
  syncTabs?: boolean;
}

export interface TreePersistState {
  storage?: 'local' | 'session' | TreeStateStorage;
  key: string;
  parts?: readonly TreeStatePart[];
  debounceMs?: number;
  /** Read the stored state when the grid first has data. Default true. */
  restore?: boolean;
}

export interface TreeSetStateOptions {
  parts?: readonly TreeStatePart[];
}

export interface TreeSetStateResult {
  applied: TreeStatePart[];
  ignoredColumns: string[];
  pending: boolean;
  warnings: string[];
}


export interface TreeStateProps {
  persistState?: TreePersistState;
  persistence?: TreePersistence;
  initialState?: Partial<TreeGridState>;
  stateSlices?: readonly GridStateSlice[];
  onStateChange?: (state: TreeGridState) => void;
  onStateRestored?: (detail: {
    state: TreeGridState;
    source: 'storage' | 'initial';
  }) => void;
  onPersistenceError?: (error: unknown) => void;
  expansionStateMode?: 'expanded' | 'collapsed-exceptions' | 'auto';
  migrateState?: (state: unknown, from: number) => unknown;
}


export const WATCH = [
  'war-column-state-change',
  'war-sort-changed',
  'war-filter-changed',
  'war-expansion-state-change',
  'war-selection-changed',
];
