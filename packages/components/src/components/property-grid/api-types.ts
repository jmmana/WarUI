/** Options and state of `createPropertyGridApi`. */
import type { WarPropertyGridState } from './view-state-types.js';

export type WarPropertyStatePart =
  'expandedCategories' | 'splitterWidth' | 'sortMode' | 'searchText' | 'scroll';

export interface WarPropertyApiState extends Omit<
  WarPropertyGridState,
  'sortMode' | 'scroll'
> {
  /** A sort mode of the grid, or the name of a registered comparator. */
  readonly sortMode?: string;
  readonly splitterUnit?: 'ratio' | 'px';
  readonly searchOptions?: {
    readonly caseSensitive?: boolean;
    readonly descriptions?: boolean;
  };
  readonly scroll?: {
    readonly top: number;
    /** The first property in view, and how far above the edge it starts. */
    readonly anchor?: string;
    readonly offset?: number;
    /** Where to go when the anchor is gone. */
    readonly near?: readonly string[];
  };
}

/** Each may answer at once or with a promise; `localStorage` fits as is. */
export interface WarStateStorageAdapter {
  get(
    key: string,
  ): string | null | undefined | Promise<string | null | undefined>;
  set(key: string, value: string): void | Promise<void>;
  remove(key: string): void | Promise<void>;
}

export interface WarPropertyPartFilter {
  readonly include?: readonly WarPropertyStatePart[];
  /** Wins over `include`. */
  readonly exclude?: readonly WarPropertyStatePart[];
}

export interface WarPropertyGridApiOptions {
  /** Restores on creation and saves what changes. Off by default. */
  readonly persistState?: boolean;
  readonly stateKey?: string;
  readonly stateStorage?:
    'localStorage' | 'sessionStorage' | 'memory' | WarStateStorageAdapter;
  readonly autoSaveState?: boolean;
  /** In milliseconds; 500 when not given. */
  readonly stateSaveDelay?: number;
  /** An empty list persists nothing. */
  readonly stateInclude?: readonly WarPropertyStatePart[];
  readonly stateExclude?: readonly WarPropertyStatePart[];
  /** The search text is stored only when this is on (at most 500 characters). */
  readonly persistSearch?: boolean;
  readonly splitterUnit?: 'ratio' | 'px';
  /** In `splitterUnit`. */
  readonly minSplitterWidth?: number;
  readonly maxSplitterWidth?: number;
  readonly scrollMode?: 'anchor' | 'pixel';
  /** What `resetState` puts on top of the configuration of the grid. */
  readonly defaultState?: WarPropertyApiState;
  readonly sortComparators?: Readonly<
    Record<string, import('./sort-types.js').WarPropertySorting['comparator']>
  >;
}
