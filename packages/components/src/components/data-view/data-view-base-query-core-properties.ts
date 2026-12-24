import type { PropertyDeclarations } from 'lit';
import type { WarDataViewSearchField, WarDataViewSearchChange, WarDataViewServerSource, WarDataViewServerFacet, WarDataViewActiveFilter } from './types.js';
import type { WarDataViewFuzzy } from './fuzzy.js';
import type { WarDataViewFacet, WarDataViewFacetValue, WarDataViewFilterChange } from './facets.js';
import type { WarDataViewPreset, WarDataViewPresetStorage, WarDataViewPresetScope, WarDataViewPresetChange } from './presets.js';
import type { WarDataViewUrlSync, WarDataViewQueryState } from './querystate.js';

import type { WarDataViewPagedSource } from './paged-source.js';
import { DataViewLayoutPropertiesBase } from './data-view-base-layout-properties.js';

/** Declares the first group of properties of the data component: DataViewQueryCorePropertiesBase. */
export class DataViewQueryCorePropertiesBase extends DataViewLayoutPropertiesBase {
  static override properties: PropertyDeclarations = {
    searchFields: { attribute: false },
    searchScopeSelector: { type: Boolean, attribute: 'search-scope-selector' },
    searchScope: { attribute: 'search-scope' },
    onSearchInput: { attribute: false },
    onSearchChange: { attribute: false },
    onSearchScopeChange: { attribute: false },
    fuzzy: { attribute: false },
    highlightMatches: { type: Boolean, attribute: 'highlight-matches' },
    facets: { attribute: false },
    facetState: { attribute: false },
    now: { attribute: false },
    onFilterChange: { attribute: false },
    facetTick: { state: true },
    mode: { attribute: 'mode' },
    dataSource: { attribute: false },
    serverCapabilities: { attribute: false },
    onQueryError: { attribute: false },
    requestFacetCounts: { type: Boolean, attribute: 'request-facet-counts' },
    onFacetCountsChange: { attribute: false },
    serverFacets: { state: true },
    facetCountsLoading: { state: true },
    presets: { attribute: false },
    presetStorage: { attribute: false },
    presetScope: { attribute: false },
    defaultPresetId: { attribute: 'default-preset-id' },
    onPresetChange: { attribute: false },
    activePresetId: { state: true },
    presetError: { state: true },
    presetSaving: { state: true },
    urlSync: { attribute: false },
    onQueryStateChange: { attribute: false },
    showFilterChips: { type: Boolean, attribute: 'show-filter-chips' },
    chipGrouping: { attribute: 'chip-grouping' },
    chipFormatter: { attribute: false },
    onChipRemove: { attribute: false },
  };
  /** Searchable fields; unset searches every primitive value, an empty list disables search. */
  declare searchFields: (string | WarDataViewSearchField)[] | undefined;

  declare searchScopeSelector: boolean;

  /** Field the search is narrowed to; empty means all searchable fields. */
  declare searchScope: string;

  declare onSearchInput?: (detail: { query: string }) => void;

  declare onSearchChange?: (detail: WarDataViewSearchChange) => void;

  declare onSearchScopeChange?: (detail: {
    scope: string;
    previousScope: string;
  }) => void;

  /** Typo-tolerant search with ranking; see WarDataViewFuzzy. */
  declare fuzzy: WarDataViewFuzzy | undefined;

  /** Marks the fuzzy matched words in the default item template. */
  declare highlightMatches: boolean;

  /** Facet definitions shown in the filter panel. */
  declare facets: WarDataViewFacet[];

  /** Selected facet values by facet id; use setFacetValue to change them. */
  declare facetState: Record<string, WarDataViewFacetValue>;

  /** Injectable clock for date facets. */
  declare now: () => Date;

  declare onFilterChange?: (detail: WarDataViewFilterChange) => void;

  /** @internal */ declare facetTick: number;

  /** server: no local sorting, searching or filtering; the query goes to dataSource. */
  declare mode: 'client' | 'server';

  /** @internal */ declare rawSource?: WarDataViewServerSource | WarDataViewPagedSource;

  /**
   * Answers server queries with `query`. An object with `load`, `loadCursor` or
   * `resolveKey` and no `query` is taken as those `paging` loaders; reading the
   * property then gives undefined.
   */
  get dataSource(): WarDataViewServerSource | undefined {
    const source = this.rawSource as Partial<WarDataViewServerSource> | undefined;
    return source?.query ? (source as WarDataViewServerSource) : undefined;
  }

  set dataSource(value: WarDataViewServerSource | WarDataViewPagedSource | undefined) {
    this.rawSource = value;
    this.requestUpdate();
  }

  /** Server features by name; a false entry disables that control with an explanation. */
  declare serverCapabilities: Record<string, boolean>;

  declare onQueryError?: (error: unknown) => void;

  declare requestFacetCounts: boolean;

  declare onFacetCountsChange?: (
    facets: Record<string, WarDataViewServerFacet>,
  ) => void;

  /** @internal */ declare serverFacets: Record<string, WarDataViewServerFacet>;

  declare facetCountsLoading: boolean;

  /** Built-in (read-only) presets listed ahead of the stored ones. */
  declare presets: WarDataViewPreset[];

  /** Storage adapter; defaults to localStorage. */
  declare presetStorage: WarDataViewPresetStorage | undefined;

  declare presetScope: WarDataViewPresetScope[];

  declare defaultPresetId: string;

  declare onPresetChange?: (detail: WarDataViewPresetChange) => void;

  /** @internal */ declare activePresetId: string;

  /** @internal */ declare presetError: string;

  /** @internal */ declare presetSaving: boolean;

  /** Mirrors the query state into the URL query string. */
  declare urlSync: WarDataViewUrlSync | undefined;

  declare onQueryStateChange?: (state: WarDataViewQueryState) => void;

  declare showFilterChips: boolean;

  declare chipGrouping: 'facet' | 'value';

  declare chipFormatter?: (filter: WarDataViewActiveFilter) => string;

  declare onChipRemove?: (filter: WarDataViewActiveFilter) => void;
  constructor() {
    super();
    this.searchFields = undefined;
    this.searchScopeSelector = false;
    this.searchScope = '';
    this.fuzzy = undefined;
    this.facets = [];
    this.mode = 'client';
    this.serverCapabilities = {};
    this.requestFacetCounts = false;
    this.serverFacets = {};
    this.facetCountsLoading = false;
    this.presets = [];
    this.presetStorage = undefined;
    this.presetScope = ['sort', 'search', 'facets', 'expression'];
    this.defaultPresetId = '';
    this.activePresetId = '';
    this.presetError = '';
    this.presetSaving = false;
    this.showFilterChips = false;
    this.chipGrouping = 'facet';
    this.facetState = {};
    this.now = () => new Date();
    this.facetTick = 0;
    this.highlightMatches = false;
  }
}
