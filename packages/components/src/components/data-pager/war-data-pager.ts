import { css, html, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import {
  DEFAULT_PAGE_SIZE,
  DEFAULT_PAGE_SIZES,
  pageCountOf,
  pageKeepingItem,
  parseSizes,
  sizeOptions,
  totalOf,
  wholeOr,
} from './paging.js';

export type WarPageReason =
  'first' | 'previous' | 'next' | 'last' | 'goto' | 'size' | 'reset';
export type WarPageSource = 'ui' | 'api' | 'data';
export type WarPageBase = 0 | 1;

/** First and last item index of the visible page, in the pager's `pageBase`. */
export interface WarPageRange {
  first: number;
  last: number;
  count: number;
}

/** Snapshot returned by the imperative methods and `state`. */
export interface WarPagerState {
  page: number;
  pageSize: number;
  /** Undefined when the total is unknown (cursor mode). */
  pageCount: number | undefined;
  total: number | undefined;
  pageBase: WarPageBase;
  hasPrevious: boolean;
  hasNext: boolean;
  /** Undefined when the total is unknown. */
  range: WarPageRange | undefined;
  cursor: string | undefined;
  loading: boolean;
}

export interface WarPageChange {
  page: number;
  pageSize: number;
  previousPage: number;
  previousPageSize: number;
  cursor: string | undefined;
  reason: WarPageReason;
  source: WarPageSource;
  /** Identifies this request for `complete()` and `fail()` in server mode. */
  requestId: number;
}

export interface WarPageResult {
  total?: number;
  hasNext?: boolean;
  hasPrevious?: boolean;
  cursor?: string;
}

const bool = {
  fromAttribute: (value: string | null) => value !== 'false',
  toAttribute: (value: unknown) => (value ? '' : 'false'),
};
const sizesConverter = {
  fromAttribute: (value: string | null) =>
    value === null ? DEFAULT_PAGE_SIZES : parseSizes(value),
  toAttribute: (value: unknown) =>
    Array.isArray(value)
      ? (value as number[]).map((size) => (size === 0 ? 'all' : size)).join(',')
      : null,
};

/**
 * Pager state for any data source: page and size, known or unknown totals,
 * server or client paging, controlled mode and an imperative API.
 *
 * Page numbers use `pageBase` (1 by default). A page size of 0 means "All".
 * Without `total` and `items` the total is unknown (cursor mode): page numbers
 * are never invented, `has-next` and `has-previous` drive the buttons.
 *
 * @tag war-data-pager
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
 * @attr {string} label - Accessible name of the navigation landmark (default: localized "Pagination").
 *
 * @fires {CustomEvent<{ page: number; pageSize: number; previousPage: number; previousPageSize: number; cursor: string | undefined; reason: 'first' | 'previous' | 'next' | 'last' | 'goto' | 'size' | 'reset'; source: 'ui' | 'api' | 'data'; requestId: number }>} war-page-change - A change is requested; cancelable. In controlled mode the host applies it.
 * @fires {CustomEvent<{ page: number; pageSize: number; previousPage: number; previousPageSize: number; cursor: string | undefined; reason: 'first' | 'previous' | 'next' | 'last' | 'goto' | 'size' | 'reset'; source: 'ui' | 'api' | 'data'; requestId: number }>} war-page-changed - The pager applied a change (uncontrolled mode).
 * @fires {CustomEvent<{ from: number; to: number; reason: 'range' | 'invalid' | 'failed' }>} war-page-correct - The page was corrected to a valid one.
 *
 * @csspart base - The navigation landmark.
 * @csspart previous - The previous button.
 * @csspart next - The next button.
 * @csspart status - The page text.
 * @csspart current - The current page marker (aria-current="page").
 * @csspart size - The page size label and select.
 *
 * @cssprop --war-data-pager-gap - Space between controls.
 */
export class WarDataPager extends WarElement {
  static override properties = {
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
  declare resetOn: 'change' | 'never';
  declare resetKey: string | undefined;
  declare clamp: boolean;
  declare pageBase: 0 | 1;
  declare label: string;
  /** Local data to slice (client-side paging). Set it already filtered and sorted. */
  declare items: readonly unknown[] | undefined;

  private readonly i18n = new LocalizeController(this);
  private requests = 0;
  private pending: number | undefined;
  private confirmed:
    { page: number; pageSize: number; cursor: string | undefined } | undefined;
  private announcement = '';
  private announced: string | undefined;
  private lastCorrection = '';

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
  }

  // --- model ---------------------------------------------------------------

  private get base(): 0 | 1 {
    return Number(this.pageBase) === 0 ? 0 : 1;
  }

  private get size(): number {
    return wholeOr(this.pageSize, DEFAULT_PAGE_SIZE);
  }

  private get knownTotal(): number | undefined {
    return this.items ? this.items.length : totalOf(this.total);
  }

  /** Zero-based page as the host set it, before clamping. */
  private get rawIndex(): number {
    return Math.max(0, wholeOr(Number(this.page) - this.base, 0));
  }

  private get index(): number {
    const count = pageCountOf(this.knownTotal, this.size);
    return this.clamp && count !== undefined
      ? Math.min(this.rawIndex, Math.max(0, count - 1))
      : this.rawIndex;
  }

  /** The current, clamped state. Safe to read before the element is connected. */
  get state(): WarPagerState {
    const total = this.knownTotal;
    const size = this.size;
    const count = pageCountOf(total, size);
    const index = this.index;
    const base = this.base;
    const firstItem = size === 0 ? 0 : index * size;
    const shown =
      total === undefined
        ? 0
        : size === 0
          ? total
          : Math.max(0, Math.min(size, total - firstItem));
    return {
      page: index + base,
      pageSize: size,
      pageCount: count,
      total,
      pageBase: base,
      hasPrevious:
        count === undefined ? (this.hasPrevious ?? index > 0) : index > 0,
      hasNext: count === undefined ? this.hasNext === true : index < count - 1,
      range:
        total === undefined
          ? undefined
          : {
              first: firstItem + base,
              last: firstItem + shown - 1 + base,
              count: shown,
            },
      cursor: this.cursor,
      loading: this.loading,
    };
  }

  /** The slice of `items` on the current page (empty without `items`). */
  get pageItems(): readonly unknown[] {
    if (!this.items) return [];
    const size = this.size;
    return size === 0
      ? this.items
      : this.items.slice(this.index * size, (this.index + 1) * size);
  }

  // --- imperative API ------------------------------------------------------

  first(): WarPagerState {
    return this.change('first', 0, this.size, 'api');
  }

  previous(): WarPagerState {
    return this.change('previous', this.index - 1, this.size, 'api');
  }

  next(): WarPagerState {
    return this.change('next', this.index + 1, this.size, 'api');
  }

  last(): WarPagerState {
    const count = pageCountOf(this.knownTotal, this.size);
    return count === undefined
      ? this.state
      : this.change('last', Math.max(0, count - 1), this.size, 'api');
  }

  /** Goes to a page in `pageBase` units; invalid numbers are ignored and the rest clamped. */
  goTo(page: number): WarPagerState {
    const number = Number(page);
    if (!Number.isFinite(number)) return this.state;
    return this.change(
      'goto',
      Math.max(0, Math.floor(number) - this.base),
      this.size,
      'api',
    );
  }

  /** Changes the page size using the `keep-position` rule; 0 means All. */
  setPageSize(size: number): WarPagerState {
    const next = wholeOr(size, -1);
    if (next < 0) return this.state;
    return this.change('size', this.pageFor(next), next, 'api');
  }

  /** Server mode: the reply for `requestId` arrived. Stale replies return false and are ignored. */
  complete(requestId: number, result: WarPageResult = {}): boolean {
    if (this.pending !== requestId) return false;
    this.pending = undefined;
    this.loading = false;
    if (result.total !== undefined) this.total = result.total;
    if (result.hasNext !== undefined) this.hasNext = result.hasNext;
    if (result.hasPrevious !== undefined) this.hasPrevious = result.hasPrevious;
    if (result.cursor !== undefined) this.cursor = result.cursor;
    this.confirmed = {
      page: this.index,
      pageSize: this.size,
      cursor: this.cursor,
    };
    return true;
  }

  /** Server mode: the request failed. Returns to the last confirmed page; stale failures return false. */
  fail(requestId: number): boolean {
    if (this.pending !== requestId) return false;
    this.pending = undefined;
    this.loading = false;
    const back = this.confirmed;
    if (back && !this.controlled) {
      this.emit('page-correct', {
        from: this.index + this.base,
        to: back.page + this.base,
        reason: 'failed' as const,
      });
      this.page = back.page + this.base;
      this.pageSize = back.pageSize;
      this.cursor = back.cursor;
    }
    return true;
  }

  private pageFor(newSize: number): number {
    return this.keepPosition === 'start'
      ? 0
      : pageKeepingItem(this.size === 0 ? 0 : this.index * this.size, newSize);
  }

  private change(
    reason: WarPageReason,
    wanted: number,
    size: number,
    source: WarPageSource,
  ): WarPagerState {
    const count = pageCountOf(this.knownTotal, size);
    let index = Math.max(0, wanted);
    if (count !== undefined) index = Math.min(index, Math.max(0, count - 1));
    const current = this.state;
    if (index === this.index && size === this.size) return current;
    if (count === undefined && reason === 'next' && !current.hasNext)
      return current;
    if (count === undefined && reason === 'previous' && !current.hasPrevious)
      return current;
    if (count === undefined && (reason === 'goto' || reason === 'last'))
      return current;
    const detail: WarPageChange = {
      page: index + this.base,
      pageSize: size,
      previousPage: current.page,
      previousPageSize: current.pageSize,
      cursor: this.cursor,
      reason,
      source,
      requestId: ++this.requests,
    };
    if (!this.emit('page-change', detail, { cancelable: true }))
      return this.state;
    if (this.controlled) return this.state;
    if (this.server) {
      this.confirmed ??= {
        page: this.index,
        pageSize: this.size,
        cursor: this.cursor,
      };
      this.pending = detail.requestId;
      this.loading = true;
    }
    this.page = detail.page;
    this.pageSize = size;
    this.emit('page-changed', detail);
    return this.state;
  }

  // --- lifecycle -----------------------------------------------------------

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (
      changed.has('resetKey') &&
      changed.get('resetKey') !== undefined &&
      this.resetOn !== 'never' &&
      this.index > 0
    )
      this.change('reset', 0, this.size, 'data');
    const index = this.index;
    if (this.rawIndex === index && Number(this.page) === index + this.base) {
      this.lastCorrection = '';
    } else {
      const from = Number(this.page);
      const key = `${from}>${index + this.base}`;
      if (key !== this.lastCorrection) {
        this.lastCorrection = key;
        this.emit('page-correct', {
          from,
          to: index + this.base,
          reason:
            Number.isFinite(from) && from >= this.base
              ? ('range' as const)
              : ('invalid' as const),
        });
      }
      if (!this.controlled) this.page = index + this.base;
    }

    const state = this.state;
    const text = this.pageText(state);
    if (this.announced !== undefined && this.announced !== text)
      this.announcement = this.loading ? this.i18n.message('loading') : text;
    this.announced = text;
  }

  private pageText(state: WarPagerState): string {
    if (state.pageCount === 0) return this.i18n.message('pagerEmpty');
    return state.pageCount === undefined
      ? this.i18n.message('pagerPageOnly', { page: state.page })
      : this.i18n.message('pagerPage', {
          page: state.page,
          count: state.pageCount,
        });
  }

  private onSize(event: Event): void {
    const size = Number((event.target as HTMLSelectElement).value);
    this.change('size', this.pageFor(size), size, 'ui');
    // A refused change must not leave the select on the refused value.
    (event.target as HTMLSelectElement).value = String(this.size);
  }

  protected override render() {
    const state = this.state;
    const options = sizeOptions(this.pageSizes, state.pageSize);
    const empty = state.pageCount === 0;
    return html`<nav
      part="base"
      aria-label=${this.label.trim() || this.i18n.message('pagerLabel')}
      aria-busy=${this.loading ? 'true' : 'false'}
    >
      <button
        type="button"
        part="previous"
        aria-label=${this.i18n.message('pagerPrevious')}
        ?disabled=${!state.hasPrevious}
        @click=${() => this.change('previous', this.index - 1, this.size, 'ui')}
      >
        <span aria-hidden="true">&lsaquo;</span>
      </button>
      <span part="status">
        ${
          empty
            ? this.i18n.message('pagerEmpty')
            : html`<span part="current" aria-current="page">${state.page}</span
                >${
                  state.pageCount === undefined
                    ? ''
                    : html` / ${state.pageCount}`
                }`
        }
      </span>
      <button
        type="button"
        part="next"
        aria-label=${this.i18n.message('pagerNext')}
        ?disabled=${!state.hasNext}
        @click=${() => this.change('next', this.index + 1, this.size, 'ui')}
      >
        <span aria-hidden="true">&rsaquo;</span>
      </button>
      <label part="size">
        ${this.i18n.message('pagerRowsPerPage')}
        <select @change=${(event: Event) => this.onSize(event)}>
          ${options.map(
            (size) =>
              html`<option value=${size} ?selected=${size === state.pageSize}>
                ${size === 0 ? this.i18n.message('pagerAll') : size}
              </option>`,
          )}
        </select>
      </label>
      <span role="status" aria-live="polite" class="live"
        >${this.announcement}</span
      >
    </nav>`;
  }

  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: block;
      }
      nav {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-data-pager-gap, var(--war-space-sm, 0.5rem));
        font-size: var(--war-font-size-sm);
      }
      button {
        min-inline-size: var(--war-control-block-size, 2rem);
        min-block-size: var(--war-control-block-size, 2rem);
        border: var(--war-border-width, 1px) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        color: inherit;
        cursor: pointer;
      }
      button:disabled {
        color: var(--war-color-on-disabled);
        cursor: not-allowed;
      }
      [aria-current='page'] {
        font-weight: var(--war-font-weight-semibold);
      }
      .live {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
    `,
  ];
}

defineWarElement('data-pager', WarDataPager);

declare global {
  interface HTMLElementTagNameMap {
    'war-data-pager': WarDataPager;
  }
}
