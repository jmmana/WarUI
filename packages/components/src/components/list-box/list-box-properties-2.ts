import { defaultTrueConverter } from '../../base/converters.js';
import { type WarListBoxItemTemplate, type WarListBoxFilter, type WarListBoxRank, type WarListBoxLoader, type WarListBoxComparer, type WarListBoxFacet } from './list-box-types.js';
import { type WarListBoxFilterMode, type WarListBoxItem } from './list-box-model.js';
import { type PropertyDeclarations } from 'lit';
import { ListBoxProperties1 } from './list-box-properties-1.js';

/** Reactive properties group 2 of the list-box. */
export class ListBoxProperties2 extends ListBoxProperties1 {
  static override properties: PropertyDeclarations = {
    previewTemplate: { attribute: false },
    searchable: { type: Boolean },
    placeholder: {},
    query: {},
    filterMode: { attribute: 'filter-mode' },
    searchFields: { type: Array, attribute: 'search-fields' },
    filter: { attribute: false },
    rank: { attribute: false },
    loadItems: { attribute: false },
    debounce: { type: Number },
    sortBy: { attribute: 'sort-by' },
    sortDirection: { attribute: 'sort-direction' },
    comparer: { attribute: false },
    showCount: { type: Boolean, attribute: 'show-count' },
    noResults: { attribute: 'no-results' },
    facets: { type: Array },
    pinned: { type: Array },
    recent: { type: Boolean },
    recentLimit: { type: Number, attribute: 'recent-limit' },
    searchGroups: { type: Boolean, attribute: 'search-groups' },
    ignoreAccents: {
      attribute: 'ignore-accents',
      converter: defaultTrueConverter,
    },
    caseSensitive: { type: Boolean, attribute: 'case-sensitive' },
    searchHistory: { type: Boolean, attribute: 'search-history' },
    historyLimit: { type: Number, attribute: 'history-limit' },
    findMode: { type: Boolean, attribute: 'find-mode' },
    reorderable: { type: Boolean },
    dragHandle: { type: Boolean, attribute: 'drag-handle' },
    dragGroup: { attribute: 'drag-group' },
    dropRule: { attribute: false },
    copyOnDrop: { type: Boolean, attribute: 'copy-on-drop' },
    transferTo: { attribute: 'transfer-to' },
    editable: { type: Boolean },
    editOnDoubleClick: { type: Boolean, attribute: 'edit-on-double-click' },
    expandedKeys: { type: Array },
  };

  declare previewTemplate: WarListBoxItemTemplate | null;

  declare searchable: boolean;

  declare placeholder: string;

  declare query: string;

  declare filterMode: WarListBoxFilterMode;

  declare searchFields: readonly string[] | null;

  declare filter: WarListBoxFilter | null;

  declare rank: WarListBoxRank | null;

  declare loadItems: WarListBoxLoader | null;

  declare debounce: number;

  declare sortBy: string;

  declare sortDirection: 'asc' | 'desc';

  declare comparer: WarListBoxComparer | null;

  declare showCount: boolean;

  declare noResults: string;

  declare facets: readonly WarListBoxFacet[] | null;

  declare pinned: readonly string[] | null;

  declare recent: boolean;

  declare recentLimit: number;

  declare searchGroups: boolean;

  declare ignoreAccents: boolean;

  declare caseSensitive: boolean;

  declare searchHistory: boolean;

  declare historyLimit: number;

  declare findMode: boolean;

  declare reorderable: boolean;

  declare dragHandle: boolean;

  declare dragGroup: string;

  declare dropRule: ((item: WarListBoxItem) => boolean) | null;

  declare copyOnDrop: boolean;

  declare transferTo: string;

  declare editable: boolean;

  declare editOnDoubleClick: boolean;

  declare expandedKeys: readonly string[] | null;

  constructor() {
    super();
    this.previewTemplate = null;
    this.searchable = false;
    this.placeholder = this.query = '';
    this.filterMode = 'contains';
    this.searchFields = null;
    this.filter = this.rank = null;
    this.loadItems = null;
    this.debounce = 150;
    this.sortBy = '';
    this.sortDirection = 'asc';
    this.comparer = null;
    this.showCount = false;
    this.noResults = '';
    this.facets = this.pinned = null;
    this.recent = false;
    this.recentLimit = 3;
    this.searchGroups = this.caseSensitive = this.searchHistory = false;
    this.ignoreAccents = true;
    this.historyLimit = 5;
    this.findMode = this.reorderable = this.dragHandle = false;
    this.dragGroup = this.transferTo = '';
    this.dropRule = null;
    this.copyOnDrop = this.editable = this.editOnDoubleClick = false;
    this.expandedKeys = null;
  }
}
