import type { PropertyDeclarations } from 'lit';
import { DataPagerBaseAccessibilityProperties } from './data-pager-base-accessibility-properties.js';

/** Announcement, filter, cache, prefetch and persistence properties of the data pager.
 *
 * @attr {string} announce - Announcement template with {page}, {count}, {first}, {last}, {total}.
 * @attr {number} selected-count - Items selected across pages, from the host.
 * @attr {string} updated-at - ISO date or milliseconds when the data was loaded.
 * @attr {number} max-recommended - Page size above which a warning shows.
 * @attr {number} filtered-total - Filtered result count, shown against the total.
 * @attr {string} for - Id of a list, table body or grid in the same tree that receives the current slice of `items`.
 * @attr {boolean} sync-url - Reflect page and size in the URL ("page", "size") and restore them on load.
 * @attr {string} group - Pagers with the same group share page and size.
 * @attr {string} sort-key - Signature of the sort; with reset-on "change" or "sort" a change returns to page one.
 * @attr {string} filter-key - Signature of the filters; with reset-on "change" or "filter" a change returns to page one.
 * @attr {number} cache - Maximum cached pages (0 disables); see cacheGet and cachePut.
 * @attr {number} cache-ttl - Cache expiry in milliseconds (0 never expires).
 * @attr {boolean} prefetch - Emit war-page-prefetch for the next page when idle.
 * @attr {boolean} virtual - Emit war-page-rows with the row count of every page.
 * @attr {string} export - "page", "all" or empty for both: shows export buttons that fire war-export.
 * @attr {string} persist-key - Remember the page size in localStorage under this key.
 */
export abstract class DataPagerBaseDataProperties extends DataPagerBaseAccessibilityProperties {
  static override properties: PropertyDeclarations = {
    announce: {},

    selectedCount: { type: Number, attribute: 'selected-count' },

    updatedAt: { attribute: 'updated-at' },

    maxRecommended: { type: Number, attribute: 'max-recommended' },

    filteredTotal: { type: Number, attribute: 'filtered-total' },

    forId: { attribute: 'for' },

    syncUrl: { type: Boolean, attribute: 'sync-url' },

    group: { reflect: true },

    sortKey: { attribute: 'sort-key' },

    filterKey: { attribute: 'filter-key' },

    cache: { type: Number },

    cacheTtl: { type: Number, attribute: 'cache-ttl' },

    prefetch: { type: Boolean },

    virtual: { type: Boolean },

    exportOptions: { attribute: 'export' },

    persistKey: { attribute: 'persist-key' },

    config: { attribute: false },
  };


  declare announce: string | undefined;

  declare selectedCount: number;

  declare updatedAt: string | number | undefined;

  declare maxRecommended: number;

  declare filteredTotal: number | undefined;

  declare forId: string | undefined;

  declare syncUrl: boolean;

  declare group: string | undefined;

  declare sortKey: string | undefined;

  declare filterKey: string | undefined;

  declare cache: number;

  declare cacheTtl: number;

  declare prefetch: boolean;

  declare virtual: boolean;

  declare exportOptions: string | undefined;

  declare persistKey: string | undefined;

  /** One options object for sizes, labels and layout; unknown keys fire `war-config-error`. */
  declare config: Record<string, unknown> | undefined;

  constructor() {
    super();
    this.announce = undefined;
    this.selectedCount = 0;
    this.updatedAt = undefined;
    this.maxRecommended = 0;
    this.filteredTotal = undefined;
    this.forId = undefined;
    this.syncUrl = false;
    this.group = undefined;
    this.sortKey = undefined;
    this.filterKey = undefined;
    this.cache = 0;
    this.cacheTtl = 0;
    this.prefetch = false;
    this.virtual = false;
    this.exportOptions = undefined;
    this.persistKey = undefined;
    this.config = undefined;
  }

}
