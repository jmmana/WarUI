import type { PropertyDeclarations } from 'lit';

import { html } from 'lit';

import { WarElement } from '../../base/war-element.js';

import { type WarAccordionMatchMode } from './accordion-search.js';
import { WarAccordionItem } from './war-accordion-item.js';

import type {
  WarAccordionSearchScope,
  WarAccordionAutoExpand,
  WarAccordionFilterCombine,
  WarAccordionFilterPredicate,
} from './accordion-list-types.js';

/** Hash, persistence, loading and search properties. */
export abstract class WarAccordionSearchProps extends WarElement {
  static override properties: PropertyDeclarations = {
    hashLinking: { type: Boolean, attribute: 'hash-linking' },
    collapseDescendants: { type: Boolean, attribute: 'collapse-descendants' },
    closeChildrenOnCollapse: {
      type: Boolean,
      attribute: 'close-children-on-collapse',
    },
    staggerDelay: { type: Number, attribute: 'stagger-delay' },
    maxStaggerTotal: { type: Number, attribute: 'max-stagger-total' },
    hashSync: { type: Boolean, attribute: 'hash-sync' },
    persistKey: { type: String, attribute: 'persist-key' },
    persistStorage: { type: String, attribute: 'persist-storage' },
    loading: { type: Boolean, reflect: true },
    skeletonCount: { type: Number, attribute: 'skeleton-count' },
    count: { state: true },
    searchable: { type: Boolean },
    searchQuery: { type: String, attribute: 'search-query' },
    searchPlaceholder: { type: String, attribute: 'search-placeholder' },
    searchScope: { type: String, attribute: 'search-scope' },
    searchContentSelector: {
      type: String,
      attribute: 'search-content-selector',
    },
    searchTextExtractor: { attribute: false },
    highlightMatches: { type: Boolean, attribute: 'highlight-matches' },
    highlightClass: { type: String, attribute: 'highlight-class' },
    highlightTag: { type: String, attribute: 'highlight-tag' },
    activeHighlightClass: { type: String, attribute: 'active-highlight-class' },
    autoExpandMatches: { type: String, attribute: 'auto-expand-matches' },
    restoreExpandedOnClear: {
      type: Boolean,
      attribute: 'restore-expanded-on-clear',
    },
    maxAutoExpanded: { type: Number, attribute: 'max-auto-expanded' },
    caseSensitive: { type: Boolean, attribute: 'case-sensitive' },
    ignoreDiacritics: { type: Boolean, attribute: 'ignore-diacritics' },
    wholeWord: { type: Boolean, attribute: 'whole-word' },
    matchMode: { type: String, attribute: 'match-mode' },
    searchDebounce: { type: Number, attribute: 'search-debounce' },
    minSearchLength: { type: Number, attribute: 'min-search-length' },
    locale: { type: String },
    announceResults: { type: Boolean, attribute: 'announce-results' },
    noResultsText: { type: String, attribute: 'no-results-text' },
    resultSummaryTemplate: { attribute: false },
    matchNavigation: { type: Boolean, attribute: 'match-navigation' },
    wrapMatches: { type: Boolean, attribute: 'wrap-matches' },
    activeMatchIndex: { type: Number, attribute: 'active-match-index' },
    filterPredicate: { attribute: false },
    filterCombine: { type: String, attribute: 'filter-combine' },
    matchCount: { state: true },
    visibleCount: { state: true },
    announcement: { state: true },
  };

  declare collapseDescendants: boolean;
  /** Keeps the open values in `location.hash` and follows hash changes. */
  declare hashSync: boolean;
  declare hashLinking: boolean;
  declare closeChildrenOnCollapse: boolean;
  declare staggerDelay: number;
  declare maxStaggerTotal: number;
  /** Storage key; open values are saved there and restored on load. */
  declare persistKey: string;
  declare persistStorage: 'local' | 'session';
  /** Shows placeholder rows while data is on its way. */
  declare loading: boolean;
  declare skeletonCount: number;
  declare protected count: number;
  /** Shows a search field above the items. */
  declare searchable: boolean;
  declare searchQuery: string;
  declare searchPlaceholder: string;
  declare searchScope: WarAccordionSearchScope;
  /** Limits the content search to descendants matching this selector. */
  declare searchContentSelector: string;
  /** Returns the text searched for an item and a scope, instead of the DOM text. */
  declare searchTextExtractor?: (
    item: WarAccordionItem,
    scope: 'header' | 'content',
  ) => string;
  declare highlightMatches: boolean;
  declare highlightClass: string;
  declare highlightTag: string;
  declare activeHighlightClass: string;
  declare autoExpandMatches: WarAccordionAutoExpand;
  declare restoreExpandedOnClear: boolean;
  /** Maximum number of items opened by a search; 0 means no limit. */
  declare maxAutoExpanded: number;
  declare caseSensitive: boolean;
  declare ignoreDiacritics: boolean;
  declare wholeWord: boolean;
  declare matchMode: WarAccordionMatchMode;
  /** Milliseconds between the last keystroke and the filter pass. */
  declare searchDebounce: number;
  declare minSearchLength: number;
  declare locale: string;
  declare announceResults: boolean;
  declare noResultsText: string;
  /** Builds the result summary from the counts. */
  declare resultSummaryTemplate?: (counts: {
    visible: number;
    total: number;
    matches: number;
  }) => string;
  declare matchNavigation: boolean;
  /** Wraps next and previous around the ends of the match list. */
  declare wrapMatches: boolean;
  declare activeMatchIndex: number;
  declare filterPredicate?: WarAccordionFilterPredicate;
  declare filterCombine: WarAccordionFilterCombine;
  /** Highlighted occurrences, read only. */
  declare matchCount: number;
  /** Items shown after filtering, read only. */
  declare visibleCount: number;
  declare protected announcement: string;

  constructor() {
    super();
    this.hashLinking = false;
    this.closeChildrenOnCollapse = false;
    this.collapseDescendants = false;
    this.staggerDelay = 0;
    this.maxStaggerTotal = 1000;
    this.hashSync = false;
    this.persistKey = '';
    this.persistStorage = 'local';
    this.loading = false;
    this.skeletonCount = 3;
    this.count = 0;
    this.searchable = false;
    this.searchQuery = '';
    this.searchPlaceholder = 'Search';
    this.searchScope = 'header';
    this.searchContentSelector = '';
    this.highlightMatches = false;
    this.highlightClass = 'war-accordion-match';
    this.highlightTag = 'mark';
    this.activeHighlightClass = 'war-accordion-match-active';
    this.autoExpandMatches = 'none';
    this.restoreExpandedOnClear = false;
    this.maxAutoExpanded = 0;
    this.caseSensitive = false;
    this.ignoreDiacritics = false;
    this.wholeWord = false;
    this.matchMode = 'contains';
    this.searchDebounce = 0;
    this.minSearchLength = 1;
    this.locale = '';
    this.announceResults = false;
    this.noResultsText = 'No results';
    this.matchNavigation = false;
    this.wrapMatches = true;
    this.activeMatchIndex = 0;
    this.filterCombine = 'and';
    this.matchCount = 0;
    this.visibleCount = 0;
    this.announcement = '';
  }
}
