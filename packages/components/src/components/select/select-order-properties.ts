import type { PropertyDeclarations } from 'lit';
import type { WarSelectAccessor } from './select-model.js';
import type { WarSelectScorer, WarSelectTieBreaker, WarSelectBoost } from './select-rank.js';
import type { WarSelectComparator, WarSelectSortChoice, WarSelectRecentStorage, WarSelectSection } from './select-order.js';
import { SelectAvailability } from './select-availability.js';


/** Sorting, pinning, recent and ranking properties with their defaults. */
export abstract class SelectOrderProperties extends SelectAvailability {
  static override properties: PropertyDeclarations = {
    sortBy: { attribute: 'sort-by' },
    sortComparator: { attribute: false },
    sortNulls: { attribute: 'sort-nulls' },
    groupSort: { attribute: 'group-sort' },
    sortMode: { attribute: 'sort-mode' },
    disabledPosition: { attribute: 'disabled-position' },
    selectedFirst: { attribute: 'selected-first' },
    pinnedValues: { attribute: false },
    showPinnedInList: { type: Boolean, attribute: 'show-pinned-in-list' },
    allowPinning: { type: Boolean, attribute: 'allow-pinning' },
    maxPinned: { type: Number, attribute: 'max-pinned' },
    showRecent: { type: Boolean, attribute: 'show-recent' },
    recentLimit: { type: Number, attribute: 'recent-limit' },
    recentValues: { attribute: false },
    recentStorage: { attribute: false },
    recentStorageKey: { attribute: 'recent-storage-key' },
    recentClearable: { type: Boolean, attribute: 'recent-clearable' },
    sectionOrder: { attribute: false },
    repeatInSections: { type: Boolean, attribute: 'repeat-in-sections' },
    searchRanking: { attribute: 'search-ranking' },
    searchScorer: { attribute: false },
    searchMinScore: { type: Number, attribute: 'search-min-score' },
    searchTieBreaker: { attribute: 'search-tie-breaker' },
    searchBoost: { attribute: false },
    sortMenu: { attribute: false },
    activeSort: { attribute: 'active-sort' },
    reorderableValues: { type: Boolean, attribute: 'reorderable-values' },
    resetActiveOnReorder: {
      type: Boolean,
      attribute: 'reset-active-on-reorder',
    },
  };


  declare sortBy: WarSelectAccessor | undefined;

  declare sortComparator: WarSelectComparator | undefined;

  declare sortNulls: 'first' | 'last';

  declare groupSort:
    'source' | 'asc' | 'desc' | ((a: string, b: string) => number);

  /** `server` hands the sort to the loader and keeps its order. */
  declare sortMode: 'client' | 'server';

  declare disabledPosition: 'inline' | 'end';

  /** `open` takes a snapshot when the list opens; `live` follows changes. */
  declare selectedFirst: 'off' | 'open' | 'live';

  declare pinnedValues: readonly unknown[];

  declare showPinnedInList: boolean;

  declare allowPinning: boolean;

  declare maxPinned: number;

  declare showRecent: boolean;

  declare recentLimit: number;

  declare recentValues: readonly unknown[];

  declare recentStorage: 'memory' | 'local' | WarSelectRecentStorage;

  declare recentStorageKey: string;

  declare recentClearable: boolean;

  declare sectionOrder: readonly WarSelectSection[];

  declare repeatInSections: boolean;

  declare searchRanking: 'none' | 'relevance';

  declare searchScorer: WarSelectScorer | undefined;

  declare searchMinScore: number;

  declare searchTieBreaker: WarSelectTieBreaker;

  declare searchBoost: WarSelectBoost | undefined;

  declare sortMenu: readonly WarSelectSortChoice[];

  declare activeSort: string;

  declare resetActiveOnReorder: boolean;

  /** Chips can be dragged or moved with Alt and the arrow keys. */
  declare reorderableValues: boolean;


  /** Sets the ordering properties to their defaults. */
  constructor() {
    super();
    Object.assign(this, {
      sortNulls: 'last',
      groupSort: 'source',
      sortMode: 'client',
      disabledPosition: 'inline',
      selectedFirst: 'off',
      pinnedValues: [],
      showPinnedInList: false,
      allowPinning: false,
      maxPinned: 0,
      showRecent: false,
      recentLimit: 5,
      recentValues: [],
      recentStorage: 'memory',
      recentStorageKey: 'war-select-recent',
      recentClearable: false,
      sectionOrder: ['selected', 'pinned', 'recent', 'main'],
      repeatInSections: false,
      searchRanking: 'none',
      searchMinScore: 0,
      searchTieBreaker: 'source',
      sortMenu: [],
      activeSort: '',
      resetActiveOnReorder: false,
      reorderableValues: false,
    });
  }
}
