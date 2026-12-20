import { type TransferSearchOptions, type TransferSortKey, type TransferRange } from './transfer-search.js';
import { type TransferSortField, type TransferFilterContext, type TransferChip, type TransferFilterState, type TransferProvider } from './transfer-list-data-types.js';
import { type TransferEntry } from './transfer-model.js';
import { type WarTransferListTemplateResult } from './transfer-list-api-types.js';
import { type PropertyDeclarations } from 'lit';
import { TransferListActionProperties } from './transfer-list-props-actions.js';

/** Declares the search, sort and filter properties of the transfer list. */
export class TransferListSearchProperties extends TransferListActionProperties {
  static override properties: PropertyDeclarations = {
    pageSize: { type: Number, attribute: 'page-size' },
    sourceSearch: { attribute: false },
    targetSearch: { attribute: false },
    searchOptions: { attribute: false },
    searchable: { type: Boolean },
    searchDebounce: { type: Number, attribute: 'search-debounce' },
    clearOnEscape: { type: Boolean, attribute: 'clear-on-escape' },
    showCounts: { type: Boolean, attribute: 'show-counts' },
    countFormat: { attribute: false },
    sortable: { type: Boolean },
    sortFields: { attribute: false },
    sortBy: { attribute: 'sort-by' },
    sortDirection: { attribute: 'sort-direction' },
    sortKeys: { attribute: false },
    sortComparator: { attribute: false },
    nullsPosition: { attribute: 'nulls-position' },
    sortLocale: { attribute: 'sort-locale' },
    sortCollation: { attribute: false },
    keepSourceOrder: { type: Boolean, attribute: 'keep-source-order' },
    orderKey: { attribute: false },
    filterPredicate: { attribute: false },
    filterPredicateMode: { attribute: 'filter-predicate-mode' },
    filterChips: { attribute: false },
    highlightMatches: { type: Boolean, attribute: 'highlight-matches' },
    highlightClass: { attribute: 'highlight-class' },
    renderHighlight: { attribute: false },
    preserveHiddenSelection: {
      type: Boolean,
      attribute: 'preserve-hidden-selection',
    },
    transferScope: { attribute: 'transfer-scope' },
    hiddenSelectionNotice: {
      type: Boolean,
      attribute: 'hidden-selection-notice',
    },
    onTransferIntoFiltered: { attribute: 'on-transfer-into-filtered' },
    pinnedDuration: { type: Number, attribute: 'pinned-duration' },
    filterState: { attribute: false },
    defaultFilterState: { attribute: false },
    filterMode: { attribute: 'filter-mode' },
    dataProvider: { attribute: false },
    noResultsTemplate: { attribute: false },
    emptyTemplate: { attribute: false },
    noResultsActions: { attribute: false },
    onSearchChange: { attribute: false },
    onSearchInput: { attribute: false },
    onSearchClear: { attribute: false },
    onCountChange: { attribute: false },
    onSortChange: { attribute: false },
    onChipFilterChange: { attribute: false },
    onFilterStateChange: { attribute: false },
    onTransferFeedback: { attribute: false },
  };

  declare sourceSearch: TransferSearchOptions | undefined;

  declare targetSearch: TransferSearchOptions | undefined;

  declare searchOptions: TransferSearchOptions | undefined;

  declare searchable: boolean;

  declare searchDebounce: number;

  declare clearOnEscape: boolean;

  declare showCounts: boolean;

  declare countFormat:
    | string
    | ((counts: Record<string, number | boolean | string>) => string)
    | undefined;

  declare sortable: boolean;

  declare sortFields: readonly TransferSortField[] | undefined;

  declare sortBy: string | undefined;

  declare sortDirection: 'asc' | 'desc';

  declare sortKeys: readonly TransferSortKey[] | undefined;

  declare sortComparator:
    ((a: TransferEntry, b: TransferEntry) => number) | undefined;

  declare nullsPosition: 'first' | 'last';

  declare sortLocale: string | undefined;

  declare sortCollation: Intl.CollatorOptions | undefined;

  declare keepSourceOrder: boolean;

  declare orderKey: string | ((item: unknown) => unknown) | undefined;

  declare filterPredicate:
    | ((item: unknown, query: string, ctx: TransferFilterContext) => boolean)
    | undefined;

  declare filterPredicateMode: 'replace' | 'and' | 'or';

  declare filterChips: readonly TransferChip[] | undefined;

  declare highlightMatches: boolean;

  declare highlightClass: string;

  declare renderHighlight:
    | ((text: string, ranges: TransferRange[]) => WarTransferListTemplateResult | string)
    | undefined;

  declare preserveHiddenSelection: boolean | undefined;

  declare transferScope: 'visibleSelected' | 'allSelected' | undefined;

  declare hiddenSelectionNotice: boolean | undefined;

  declare onTransferIntoFiltered: 'hide' | 'pinVisible' | 'clearFilter';

  declare pinnedDuration: number;

  declare filterState: TransferFilterState | undefined;

  declare defaultFilterState: TransferFilterState | undefined;

  declare filterMode: 'client' | 'server';

  declare dataProvider: TransferProvider | undefined;

  declare pageSize: number;

  declare noResultsTemplate:
    ((ctx: Record<string, unknown>) => WarTransferListTemplateResult | string) | undefined;

  declare emptyTemplate:
    ((ctx: Record<string, unknown>) => WarTransferListTemplateResult | string) | undefined;

  declare noResultsActions: readonly string[] | undefined;

  declare onSearchChange:
    ((detail: Record<string, unknown>) => void) | undefined;

  declare onSearchInput:
    ((detail: Record<string, unknown>) => void) | undefined;

  declare onSearchClear:
    ((detail: Record<string, unknown>) => void) | undefined;

  declare onCountChange:
    ((detail: Record<string, unknown>) => void) | undefined;

  declare onSortChange: ((detail: Record<string, unknown>) => void) | undefined;

  declare onChipFilterChange:
    ((detail: Record<string, unknown>) => void) | undefined;

  declare onFilterStateChange:
    ((state: TransferFilterState) => void) | undefined;

  declare onTransferFeedback:
    ((detail: Record<string, unknown>) => void) | undefined;

  constructor() {
    super();
    this.pageSize = 50;
    this.searchDebounce = 0;
    this.sortDirection = 'asc';
    this.nullsPosition = 'last';
    this.filterPredicateMode = 'replace';
    this.highlightClass = 'highlight';
    this.onTransferIntoFiltered = 'hide';
    this.pinnedDuration = 0;
    this.filterMode = 'client';
  }
}
