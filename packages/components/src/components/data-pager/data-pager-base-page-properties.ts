import { sizesConverter, bool } from './data-pager-converters.js';
import { DEFAULT_PAGE_SIZE, DEFAULT_PAGE_SIZES } from './paging.js';
import type { PropertyDeclarations } from 'lit';
import { DataPagerBaseLayoutProperties } from './data-pager-base-layout-properties.js';

/** Page, size, total, cursor and reset properties of the data pager.
 *
 * @attr {number} page - Current page in `page-base` units (default 1). Clamped to the existing pages.
 * @attr {number} page-size - Items per page; 0 means All (default 10).
 * @attr {number} total - Total items; leave unset when unknown.
 * @attr {string} page-sizes - Offered sizes, for example "10,25,50,all".
 * @attr {string} cursor - Opaque cursor of the current page, passed through to events.
 * @attr {boolean} has-next - Cursor mode: another page exists.
 * @attr {boolean} has-previous - Cursor mode: a previous page exists (default: page is not the first).
 * @attr {boolean} server - Requests are fetched by the host: loading state and stale-reply protection.
 * @attr {boolean} loading - A page is being fetched (reflected; set by the pager in server mode).
 * @attr {boolean} controlled - The host owns page and size; the pager only requests changes.
 * @attr {string} keep-position - On size change: "first-item" keeps the first visible item, "start" goes to page one.
 * @attr {string} reset-on - "change" returns to the first page when reset-key changes; "never" does not.
 * @attr {string} reset-key - Signature of the active filters and sort; a change triggers the reset rule.
 * @attr {boolean} clamp - Move to the last valid page when data shrinks (default true; "false" disables).
 * @attr {number} page-base - 0 or 1: first page and first item index (default 1).
 * @attr {boolean} show-edges - Show first and last page buttons.
 * @attr {string} label - Accessible name of the navigation landmark (default: localized "Pagination").
 */
export abstract class DataPagerBasePageProperties extends DataPagerBaseLayoutProperties {
  static override properties: PropertyDeclarations = {
    page: { type: Number, reflect: true },

    pageSize: { type: Number, attribute: 'page-size', reflect: true },

    total: { type: Number },

    pageSizes: {
      attribute: 'page-sizes',
      converter: sizesConverter,
    },

    cursor: { reflect: true },

    hasNext: { type: Boolean, attribute: 'has-next', reflect: true },

    hasPrevious: { type: Boolean, attribute: 'has-previous' },

    server: { type: Boolean, reflect: true },

    loading: { type: Boolean, reflect: true },

    controlled: { type: Boolean, reflect: true },

    keepPosition: { attribute: 'keep-position', reflect: true },

    resetOn: { attribute: 'reset-on', reflect: true },

    resetKey: { attribute: 'reset-key' },

    clamp: { converter: bool, reflect: true },

    pageBase: { type: Number, attribute: 'page-base', reflect: true },

    label: { reflect: true },

    items: { attribute: false },

    showEdges: { type: Boolean, attribute: 'show-edges', reflect: true },
  };



  declare page: number;

  declare pageSize: number;

  declare total: number | undefined;

  declare pageSizes: number[];

  declare cursor: string | undefined;

  declare hasNext: boolean;

  declare hasPrevious: boolean | undefined;

  declare server: boolean;

  declare loading: boolean;

  declare controlled: boolean;

  declare keepPosition: 'first-item' | 'start';

  declare resetOn: 'change' | 'never' | 'filter' | 'sort';

  declare resetKey: string | undefined;

  declare clamp: boolean;

  declare pageBase: 0 | 1;

  declare label: string;

  /** Local data to slice (client-side paging). Set it already filtered and sorted. */
  declare items: readonly unknown[] | undefined;

  declare showEdges: boolean;

  /** Sets the paging properties to their defaults. */
  constructor() {
    super();
    this.page = 1;
    this.pageSize = DEFAULT_PAGE_SIZE;
    this.total = undefined;
    this.pageSizes = [...DEFAULT_PAGE_SIZES];
    this.cursor = undefined;
    this.hasNext = false;
    this.hasPrevious = undefined;
    this.server = false;
    this.loading = false;
    this.controlled = false;
    this.keepPosition = 'first-item';
    this.resetOn = 'change';
    this.resetKey = undefined;
    this.clamp = true;
    this.pageBase = 1;
    this.label = '';
    this.items = undefined;
    this.showEdges = false;
  }

}
