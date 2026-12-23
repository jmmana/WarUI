import type { PropertyDeclarations } from 'lit';
import { DataListPropsGroupsSelectionOptions } from './data-list-props-groups-selection-options.js';
import { type WarDataListFacetDefinition,type WarDataListQueryCollation,type WarDataListQueryCondition,type WarDataListQueryFilterField,type WarDataListQueryFilterModel,type WarDataListQueryFuzzy,type WarDataListQueryNormalize,type WarDataListQuerySortEntry,type WarDataListQuerySortField } from './query.js';
import type { WarDataListAccessor,WarDataListItemTemplate,WarDataListKey,WarDataListLayoutName,WarDataListTemplateResult } from './types.js';

export class DataListPropsSearchFilterLayout extends DataListPropsGroupsSelectionOptions {
  static override properties: PropertyDeclarations = {
    itemKey: { attribute: false },
    itemTemplate: { attribute: false },
    keyboardNavigation: { type: Boolean, attribute: 'keyboard-navigation' },
    sortFields: { attribute: false },
    sortModel: { attribute: false },
    defaultSort: { attribute: false },
    showSortSelector: { type: Boolean, attribute: 'show-sort-selector' },
    sortSelectorLabel: { attribute: 'sort-selector-label' },
    allowUnsorted: { type: Boolean, attribute: 'allow-unsorted' },
    sortDirectionToggle: { type: Boolean, attribute: 'sort-direction-toggle' },
    sortCycle: { attribute: false },
    multiSort: { type: Boolean, attribute: 'multi-sort' },
    maxSortFields: { type: Number, attribute: 'max-sort-fields' },
    collation: { attribute: false },
    searchable: { type: Boolean },
    searchFields: { attribute: false },
    searchTerm: { attribute: 'search-term' },
    searchPlaceholder: { attribute: 'search-placeholder' },
    searchDebounceMs: { type: Number, attribute: 'search-debounce-ms' },
    searchMinLength: { type: Number, attribute: 'search-min-length' },
    searchOnEnter: { type: Boolean, attribute: 'search-on-enter' },
    searchNormalize: { attribute: false },
    highlightMatches: { type: Boolean, attribute: 'highlight-matches' },
    highlightFields: { attribute: false },
    highlightClass: { attribute: 'highlight-class' },
    highlightTag: { attribute: 'highlight-tag' },
    renderHighlight: { attribute: false },
    filterFields: { attribute: false },
    filterModel: { attribute: false },
    facets: { attribute: false },
    hideZeroCountFacets: { type: Boolean, attribute: 'hide-zero-count-facets' },
    showActiveFilters: { type: Boolean, attribute: 'show-active-filters' },
    activeFilterFormatter: { attribute: false },
    maxVisibleChips: { type: Number, attribute: 'max-visible-chips' },
    filterBuilder: { attribute: false },
    fuzzy: { attribute: false },
    noResultsTemplate: { attribute: false },
    noDataTemplate: { attribute: false },
    emptyStateActions: { attribute: false },
    suggestRelaxation: { type: Boolean, attribute: 'suggest-relaxation' },
    persistState: { attribute: false },
    urlSync: { attribute: false },
    executionMode: { attribute: 'execution-mode' },
    staleResponsePolicy: { attribute: 'stale-response-policy' },
    renderSelectionBar: { attribute: false },
    announceSelectionChanges: {
      type: Boolean,
      attribute: 'announce-selection-changes',
    },
    selectionAnnouncementFormatter: { attribute: false },
    leadingSwipeActions: { attribute: false },
    trailingSwipeActions: { attribute: false },
    swipeThreshold: { type: Number, attribute: 'swipe-threshold' },
    fullSwipeAction: { type: Boolean, attribute: 'full-swipe-action' },
    multipleSwipeOpen: { type: Boolean, attribute: 'multiple-swipe-open' },
    swipeMouse: { type: Boolean, attribute: 'swipe-mouse' },
    swipeEnabled: { type: Boolean, attribute: 'swipe-enabled' },
    wrapNavigation: { type: Boolean, attribute: 'wrap-navigation' },
  };

  declare renderSelectionBar?: (context: {
    count: number;
    total: number;
    keys: WarDataListKey[];
    clear: () => void;
  }) => WarDataListTemplateResult | string;

  declare announceSelectionChanges: boolean;

  declare selectionAnnouncementFormatter?: (context: {
    count: number;
    total: number;
    locale: string;
  }) => string;

  declare leadingSwipeActions?: { id: string; label: string }[];

  declare trailingSwipeActions?: { id: string; label: string }[];

  declare swipeThreshold: number;

  declare fullSwipeAction: boolean;

  declare multipleSwipeOpen: boolean;

  declare swipeMouse: boolean;

  declare swipeEnabled: boolean;

  declare sortFields?: WarDataListQuerySortField[];

  declare sortModel?: WarDataListQuerySortEntry[];

  declare defaultSort?: WarDataListQuerySortEntry[];

  declare showSortSelector: boolean;

  declare sortSelectorLabel: string;

  declare allowUnsorted: boolean;

  declare sortDirectionToggle: boolean;

  declare sortCycle?: ('asc' | 'desc' | 'none')[];

  declare multiSort: boolean;

  declare maxSortFields: number;

  declare collation?: WarDataListQueryCollation;

  declare searchable: boolean;

  declare searchFields?: string[];

  declare searchTerm: string;

  declare searchPlaceholder: string;

  declare searchDebounceMs: number;

  declare searchMinLength: number;

  declare searchOnEnter: boolean;

  declare searchNormalize?: WarDataListQueryNormalize;

  declare highlightMatches: boolean;

  declare highlightFields?: string[];

  declare highlightClass: string;

  declare highlightTag: string;

  declare renderHighlight?: (
    text: string,
  ) => WarDataListTemplateResult | string;

  declare filterFields?: WarDataListQueryFilterField[];

  declare filterModel?: WarDataListQueryFilterModel;

  declare facets?: WarDataListFacetDefinition[];

  declare hideZeroCountFacets: boolean;

  declare showActiveFilters: boolean;

  declare activeFilterFormatter?: (
    condition: WarDataListQueryCondition,
  ) => string;

  declare maxVisibleChips: number;

  declare filterBuilder?: { maxDepth?: number; allowNot?: boolean };

  declare fuzzy?: WarDataListQueryFuzzy;

  declare noResultsTemplate?:
    | WarDataListTemplateResult
    | string
    | ((context: {
        query: unknown;
        reset: () => void;
      }) => WarDataListTemplateResult | string);

  declare noDataTemplate?: WarDataListTemplateResult | string;

  declare emptyStateActions?: { id: string; label: string }[];

  declare suggestRelaxation: boolean;

  declare persistState?: {
    key: string;
    storage?: 'local' | 'session';
    include?: string[];
    version?: number;
    adapter?: {
      getItem(key: string): string | null;
      setItem(key: string, value: string): void;
      removeItem?(key: string): void;
    };
  };

  declare urlSync?: {
    paramPrefix?: string;
    historyMode?: 'replace' | 'push';
    serialize?: (query: unknown) => string;
    deserialize?: (search: string) => Record<string, unknown>;
    include?: string[];
  };

  declare executionMode: 'client' | 'server';

  declare staleResponsePolicy: 'ignore' | 'accept';

  declare keyboardNavigation: boolean;

  declare wrapNavigation: boolean;

  focusedKey?: WarDataListKey;

  private hostWidth = 0;

  private userLayout?: WarDataListLayoutName;

  private appliedLayout?: WarDataListLayoutName;

  private appliedDirection?: 'ltr' | 'rtl';

  private lastColumns = 0;

  private sizes = new Map<WarDataListKey, number>();

  private resizer?: ResizeObserver;

  declare itemKey?: WarDataListAccessor;

  declare itemTemplate?: WarDataListItemTemplate;

  constructor() {
    super();
    this.announceSelectionChanges = false;
    this.swipeThreshold = 72;
    this.fullSwipeAction = false;
    this.multipleSwipeOpen = false;
    this.swipeMouse = false;
    this.swipeEnabled = true;
    this.showSortSelector = false;
    this.sortSelectorLabel = 'Sort by';
    this.allowUnsorted = false;
    this.sortDirectionToggle = true;
    this.multiSort = false;
    this.maxSortFields = 0;
    this.searchable = false;
    this.searchTerm = '';
    this.searchPlaceholder = 'Search';
    this.searchDebounceMs = 0;
    this.searchMinLength = 0;
    this.searchOnEnter = false;
    this.highlightMatches = false;
    this.highlightClass = 'match';
    this.highlightTag = 'mark';
    this.hideZeroCountFacets = false;
    this.showActiveFilters = false;
    this.maxVisibleChips = 0;
    this.suggestRelaxation = false;
    this.executionMode = 'client';
    this.staleResponsePolicy = 'ignore';
    this.keyboardNavigation = true;
    this.wrapNavigation = false;
  }
}
