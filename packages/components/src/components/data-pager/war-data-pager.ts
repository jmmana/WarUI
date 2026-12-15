import { css, html, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { devWarn } from '../../base/dev-warn.js';
import { formatMessage, type MessageValues } from '@warlockcode/warui-core';
import {
  dataPagerMessage,
  formatDataPagerDate,
  formatDataPagerNumber,
  onDataPagerMessages,
  pseudoLocalizeDataPager,
} from './data-pager-i18n.js';
import { observeDataPagerSize, windowDataPages } from './data-pager-perf.js';
import {
  DEFAULT_PAGE_SIZE,
  CONFIG_KEYS,
  DEFAULT_PAGE_SIZES,
  PageCache,
  visibleRows,
  gapTarget,
  pageCountOf,
  pageTokens,
  parseShortcuts,
  pageKeepingItem,
  parseSizes,
  sizeOptions,
  totalOf,
  wholeOr,
} from './paging.js';
import { en as dataPagerEnglish } from '@warlockcode/warui-core/i18n/messages/data-pager';
import { registerMessages } from '../../base/messages.js';

registerMessages('data-pager', 'en', dataPagerEnglish);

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

const groups = new Map<string, Set<WarDataPager>>();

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
 * @attr {boolean} show-edges - Show first and last page buttons.
 * @attr {boolean} numbered - Show numbered page buttons with ellipses.
 * @attr {number} sibling-count - Numbered pages shown each side of the current one (default 1).
 * @attr {number} boundary-count - Numbered pages always shown at each end (default 1).
 * @attr {boolean} jumper - Show an input to type a page number.
 * @attr {string} variant - "default", "select", "simple", "loadMore" or "infinite".
 * @attr {boolean} compact - Show only arrows and the current page.
 * @attr {number} compact-below - Width in px under which compact mode applies.
 * @attr {string} appearance - "outlined", "ghost" or "segmented".
 * @attr {string} layout - Order of "nav", "size" and "summary" (default "nav size").
 * @attr {string} shortcuts - Keyboard shortcuts, for example "alt+ArrowLeft:previous"; empty uses the defaults.
 * @attr {boolean} summary - Show the range summary text, such as "11-20 of 243".
 * @attr {string} total-label - Show the total with this unit, for example "rows".
 * @attr {string} page-label - "text" for Page 3 of 25, "compact" for 3 / 25.
 * @attr {boolean} busy-indicator - Reserve space for the loading spinner so width does not jump.
 * @attr {boolean} loading-disables - Disable the buttons while loading.
 * @attr {string} error - Failure message; shows it with a Retry button.
 * @attr {boolean} empty-content - When empty, hide the controls and show the "empty" slot.
 * @attr {boolean} progress - Show a position bar that jumps on change.
 * @attr {string} announce - Announcement template with {page}, {count}, {first}, {last}, {total}.
 * @attr {number} selected-count - Items selected across pages, from the host.
 * @attr {string} updated-at - ISO date or milliseconds when the data was loaded.
 * @attr {number} max-recommended - Page size above which a warning shows.
 * @attr {number} filtered-total - Filtered result count, shown against the total.
 * @fires {CustomEvent<{ requestId: number; page: number; message: string }>} war-page-error - A server request failed.
 * @fires {CustomEvent<{ page: number }>} war-page-retry - Retry was pressed.
 * @fires {CustomEvent<Record<string, never>>} war-page-refresh - Refresh was pressed.
 * @fires {CustomEvent<Record<string, never>>} war-selection-clear - Clear selection was pressed.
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
 * @fires {CustomEvent<{ page: number; pageSize: number; previousPage: number; previousPageSize: number; reason: string; source: string; total: number | undefined; range: { first: number; last: number; count: number } | undefined }>} war-pagechange - The page number changed (after war-page-changed).
 * @fires {CustomEvent<{ page: number; pageSize: number; previousPage: number; previousPageSize: number; reason: string; source: string; total: number | undefined; range: { first: number; last: number; count: number } | undefined }>} war-sizechange - The page size changed (after war-pagechange).
 * @fires {CustomEvent<{ kind: string; control: string; page: number; pageSize: number }>} war-interaction - A control was used; plain data for the host's own analytics.
 * @fires {CustomEvent<{ scope: 'page' | 'all'; page: number; pageSize: number; total: number | undefined }>} war-export - Export requested; the host does the work.
 * @fires {CustomEvent<{ page: number; pageSize: number; cursor: string | undefined }>} war-page-prefetch - The next page may be fetched ahead of time.
 * @fires {CustomEvent<Record<string, never>>} war-page-prefetch-cancel - A pending prefetch is stale.
 * @fires {CustomEvent<{ rows: number }>} war-page-rows - Row count of the page (virtual).
 * @fires {CustomEvent<{ keys: string[] }>} war-config-error - `config` had unknown keys.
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
 * @csspart first - The first page button (show-edges).
 * @csspart last - The last page button (show-edges).
 * @csspart page - A numbered page button.
 * @csspart gap - The ellipsis button that jumps a block of pages.
 * @csspart jumper - The jump-to-page group.
 * @csspart summary - The range summary text (layout token summary).
 * @csspart total - The total count text (total-label).
 * @csspart page-label - The "Page x of y" text (page-label).
 * @csspart filtered - The filtered against full count (filtered-total).
 * @csspart spinner - The loading indicator.
 * @csspart progress - The position bar.
 * @csspart selected - The selected-across-pages text.
 * @csspart clear-selection - The clear selection button.
 * @csspart updated - The last updated text.
 * @csspart refresh - The refresh button.
 * @csspart hint - The large page size warning.
 * @csspart error - The error message.
 * @csspart retry - The retry button.
 * @csspart export - The export buttons group.
 * @csspart export-page - Export the current page.
 * @csspart export-all - Export the whole set.
 * @csspart load-more - The load more button.
 *
 * @attr {string} announce-level - "off", "polite" or "verbose" (adds the range); fires war-announce.
 * @attr {boolean} text-alternative - Show describe() as visible text.
 * @attr {boolean} tooltip - Show range details on hover and focus (slot "tooltip" replaces the text).
 * @attr {boolean} show-on-focus - Show the tooltip on focus too (default true; "false" disables).
 * @attr {string} motion - "auto" (follow the system), "reduce" or "full".
 * @attr {boolean} touch-targets - Controls of at least 44px.
 * @attr {string} size - "sm", "md" or "lg".
 * @attr {string} density - "compact", "comfortable" or "spacious".
 * @attr {string} theme - "light", "dark", "auto" or "high-contrast".
 * @attr {string} palette - "default", "sequential", "diverging" or "categorical".
 * @attr {number} font-scale - Multiplies the text size.
 * @attr {string} locale - BCP 47 tag; sets lang and fires war-localechange.
 * @attr {string} numbering-system - Digits, for example "arab".
 * @attr {string} calendar - Calendar of updated-at, for example "buddhist".
 * @attr {string} time-zone - Time zone of updated-at.
 * @attr {string} date-format - "short", "medium" or "long".
 * @attr {string} currency - Format the total as this currency.
 * @attr {string} unit - Format the total with this Intl unit.
 * @attr {boolean} abbreviate - Compact numbers such as 1.2K.
 * @attr {string} bidi - "isolate" or "plaintext" for mixed-direction labels.
 * @attr {boolean} pseudo-locale - Expand and accent every text to test layouts.
 * @attr {string} writing-mode - "horizontal-tb", "vertical-rl" or "vertical-lr".
 * @attr {number} max-options - Window the page select to this many options.
 * @attr {number} render-budget - Frame budget in milliseconds used by diagnostics (default 16).
 * @attr {boolean} lazy-parts - Skip rendering work while off screen.
 * @attr {string} resize-mode - "auto" reacts to the container; "none" does not.
 * @attr {number} min-size - Smallest width in px.
 * @fires {CustomEvent<{ message: string }>} war-announce - A message was sent to screen readers.
 * @fires {CustomEvent<{ locale: string }>} war-localechange - The locale changed.
 * @csspart list - The list of numbered pages.
 * @csspart tooltip - The details popup.
 * @csspart description - The visible text alternative.
 * @csspart invalid - The invalid data message.
 *
 * @cssprop --war-data-pager-gap - Space between controls.
 * @cssprop --war-data-pager-background - Button background.
 * @cssprop --war-data-pager-color - Text colour.
 * @cssprop --war-data-pager-border - Button border colour.
 * @cssprop --war-data-pager-radius - Button corner radius.
 * @cssprop --war-data-pager-current-background - Current page background.
 * @cssprop --war-data-pager-current-color - Current page text.
 * @cssprop --war-data-pager-font-family - Font family.
 * @cssprop --war-data-pager-font-scale - Text size multiplier.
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
    showEdges: { type: Boolean, attribute: 'show-edges', reflect: true },
    numbered: { type: Boolean, reflect: true },
    siblingCount: { type: Number, attribute: 'sibling-count' },
    boundaryCount: { type: Number, attribute: 'boundary-count' },
    jumper: { type: Boolean, reflect: true },
    variant: { reflect: true },
    compact: { type: Boolean, reflect: true },
    compactBelow: { type: Number, attribute: 'compact-below' },
    appearance: { reflect: true },
    layout: { reflect: true },
    shortcuts: { reflect: true },
    summary: { type: Boolean, reflect: true },
    totalLabel: { attribute: 'total-label' },
    pageLabel: { attribute: 'page-label', reflect: true },
    busyIndicator: { type: Boolean, attribute: 'busy-indicator' },
    loadingDisables: { type: Boolean, attribute: 'loading-disables' },
    error: { reflect: true },
    emptyContent: { type: Boolean, attribute: 'empty-content' },
    progress: { type: Boolean, reflect: true },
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
    ariaLabelText: { attribute: 'aria-label' },
    labelledBy: { attribute: 'aria-labelledby' },
    describedBy: { attribute: 'aria-describedby' },
    announceLevel: { attribute: 'announce-level' },
    textAlternative: { type: Boolean, attribute: 'text-alternative' },
    tooltip: { type: Boolean },
    showOnFocus: { attribute: 'show-on-focus', converter: bool },
    motion: { reflect: true },
    touchTargets: {
      type: Boolean,
      attribute: 'touch-targets',
      reflect: true,
    },
    size: { reflect: true },
    density: { reflect: true },
    theme: { reflect: true },
    palette: { reflect: true },
    fontScale: { type: Number, attribute: 'font-scale' },
    locale: {},
    messages: { attribute: false },
    numberingSystem: { attribute: 'numbering-system' },
    calendar: {},
    timeZone: { attribute: 'time-zone' },
    dateFormat: { attribute: 'date-format' },
    currency: {},
    unit: {},
    abbreviate: { type: Boolean },
    bidi: {},
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    writingMode: { attribute: 'writing-mode', reflect: true },
    maxOptions: { type: Number, attribute: 'max-options' },
    renderBudget: { type: Number, attribute: 'render-budget' },
    lazyParts: { type: Boolean, attribute: 'lazy-parts', reflect: true },
    resizeMode: { attribute: 'resize-mode' },
    minSize: { type: Number, attribute: 'min-size' },
    clock: { attribute: false },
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
  declare numbered: boolean;
  declare siblingCount: number;
  declare boundaryCount: number;
  declare jumper: boolean;
  declare variant: 'default' | 'select' | 'simple' | 'loadMore' | 'infinite';
  declare compact: boolean;
  declare compactBelow: number;
  declare appearance: 'outlined' | 'ghost' | 'segmented';
  declare layout: string;
  declare shortcuts: string | undefined;
  declare summary: boolean;
  declare totalLabel: string | undefined;
  declare pageLabel: 'text' | 'compact' | undefined;
  declare busyIndicator: boolean;
  declare loadingDisables: boolean;
  declare error: string | undefined;
  declare emptyContent: boolean;
  declare progress: boolean;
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
  /** Host `aria-label`; names the landmark when `label` is empty. */
  declare ariaLabelText: string | undefined;
  /** Ids of elements that name the landmark. */
  declare labelledBy: string | undefined;
  /** Ids of elements added to the description. */
  declare describedBy: string | undefined;
  declare announceLevel: 'off' | 'polite' | 'verbose';
  declare textAlternative: boolean;
  declare tooltip: boolean;
  declare showOnFocus: boolean;
  declare motion: 'auto' | 'reduce' | 'full';
  declare touchTargets: boolean;
  declare size: 'sm' | 'md' | 'lg' | undefined;
  declare density: 'compact' | 'comfortable' | 'spacious' | undefined;
  declare theme: 'light' | 'dark' | 'auto' | 'high-contrast' | undefined;
  declare palette:
    'default' | 'sequential' | 'diverging' | 'categorical' | undefined;
  declare fontScale: number | undefined;
  declare locale: string | undefined;
  /** Text overrides for this pager, keyed like the message catalog. */
  declare messages: Record<string, string> | undefined;
  declare numberingSystem: string | undefined;
  declare calendar: string | undefined;
  declare timeZone: string | undefined;
  declare dateFormat: 'short' | 'medium' | 'long' | undefined;
  declare currency: string | undefined;
  declare unit: string | undefined;
  declare abbreviate: boolean;
  declare bidi: 'isolate' | 'plaintext' | undefined;
  declare pseudoLocale: boolean;
  declare writingMode:
    'horizontal-tb' | 'vertical-rl' | 'vertical-lr' | undefined;
  declare maxOptions: number;
  declare renderBudget: number;
  declare lazyParts: boolean;
  declare resizeMode: 'auto' | 'none';
  declare minSize: number | undefined;
  /** Time source; replace it to get deterministic output. */
  declare clock: (() => number) | undefined;
  /** The last 50 `war-*` events, oldest first. */
  readonly eventLog: { type: string; detail: unknown }[] = [];
  private paused = false;
  private renders = 0;
  private renderStart = 0;
  private lastRenderMs = 0;
  private tipOpen = false;
  private refocus = false;
  private changes: { from: number; to: number } | undefined;
  private unwatchSize: (() => void) | undefined;
  private unwatchMessages: (() => void) | undefined;
  private internals: ElementInternals | undefined;
  private pageCache = new PageCache<unknown>();
  private registeredGroup: string | undefined;
  private prefetchKey = '';
  private prefetchTimer: ReturnType<typeof setTimeout> | undefined;
  private prefetchOpen = false;
  private failed: { page: number; pageSize: number } | undefined;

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
    this.showEdges = false;
    this.numbered = false;
    this.siblingCount = 1;
    this.boundaryCount = 1;
    this.jumper = false;
    this.variant = 'default';
    this.compact = false;
    this.compactBelow = 0;
    this.appearance = 'outlined';
    this.layout = 'nav size';
    this.shortcuts = undefined;
    this.summary = false;
    this.totalLabel = undefined;
    this.pageLabel = undefined;
    this.busyIndicator = false;
    this.loadingDisables = false;
    this.error = undefined;
    this.emptyContent = false;
    this.progress = false;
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
    this.ariaLabelText = undefined;
    this.labelledBy = undefined;
    this.describedBy = undefined;
    this.announceLevel = 'polite';
    this.textAlternative = false;
    this.tooltip = false;
    this.showOnFocus = true;
    this.motion = 'auto';
    this.touchTargets = false;
    this.size = undefined;
    this.density = undefined;
    this.theme = undefined;
    this.palette = undefined;
    this.fontScale = undefined;
    this.locale = undefined;
    this.messages = undefined;
    this.numberingSystem = undefined;
    this.calendar = undefined;
    this.timeZone = undefined;
    this.dateFormat = undefined;
    this.currency = undefined;
    this.unit = undefined;
    this.abbreviate = false;
    this.bidi = undefined;
    this.pseudoLocale = false;
    this.writingMode = undefined;
    this.maxOptions = 0;
    this.renderBudget = 16;
    this.lazyParts = false;
    this.resizeMode = 'auto';
    this.minSize = undefined;
    this.clock = undefined;
    try {
      this.internals = this.attachInternals?.();
    } catch {
      /* custom states are optional */
    }
  }

  // --- accessibility ---------------------------------------------------------

  private referenced(ids: string | undefined): string {
    const root = this.getRootNode() as Document | ShadowRoot;
    return (ids ?? '')
      .split(/\s+/)
      .filter(Boolean)
      .map((id) => root.getElementById?.(id)?.textContent?.trim() ?? '')
      .filter(Boolean)
      .join(' ');
  }

  /** Name of the navigation landmark. */
  get accessibleName(): string {
    return (
      this.referenced(this.labelledBy) ||
      this.ariaLabelText?.trim() ||
      this.label.trim() ||
      this.text('pagerLabel')
    );
  }

  /** Pages and page size, plus any `aria-describedby` text. */
  get accessibleDescription(): string {
    const state = this.state;
    const base =
      state.pageCount === undefined
        ? this.text('pagerTotalUnknown')
        : this.text('pagerDescription', {
            count: this.num(state.pageCount),
            size:
              state.pageSize === 0
                ? this.text('pagerAll')
                : this.num(state.pageSize),
          });
    return [base, this.referenced(this.describedBy)].filter(Boolean).join('. ');
  }

  /** Text alternative of what the pager shows. */
  describe(): string {
    const state = this.state;
    const parts = [this.pageText(state), this.accessibleDescription];
    if (state.range && state.total)
      parts.push(
        this.text('pagerSummary', {
          first: this.num(state.range.first),
          last: this.num(state.range.last),
          total: this.num(state.total),
        }),
      );
    return parts.join('. ');
  }

  /** What the last page change did; empty before any change. */
  get changeSummary(): string {
    return this.changes
      ? this.text('pagerChanged', {
          from: this.num(this.changes.from),
          to: this.num(this.changes.to),
        })
      : '';
  }

  describeChanges(): string {
    return this.changeSummary;
  }

  /** Keys that act on the pager: native keys plus the configured shortcuts. */
  get keymap(): { key: string; action: string }[] {
    const native = [
      { key: 'Tab', action: 'move' },
      { key: 'Enter', action: 'activate' },
      { key: 'Space', action: 'activate' },
    ];
    if (this.shortcuts === undefined) return native;
    return [
      ...native,
      ...parseShortcuts(this.shortcuts).map((k) => ({
        key: [
          k.ctrl && 'Ctrl',
          k.alt && 'Alt',
          k.shift && 'Shift',
          k.meta && 'Meta',
          k.key,
        ]
          .filter(Boolean)
          .join('+'),
        action: k.action,
      })),
    ];
  }

  /** Every pointer action and its keyboard path. */
  get keyboardAlternatives(): { control: string; keys: string }[] {
    return Array.from(
      this.shadowRoot?.querySelectorAll('button, select, input') ?? [],
      (el) => ({
        control: el.getAttribute('part') ?? el.localName,
        keys:
          el.localName === 'button' ? 'Tab, Enter or Space' : 'Tab, arrow keys',
      }),
    );
  }

  /** Focuses the current page button, or the first enabled control. */
  override focus(options?: FocusOptions): void {
    const root = this.shadowRoot;
    const target =
      root?.querySelector<HTMLElement>('button[aria-current="page"]') ??
      root?.querySelector<HTMLElement>('button:not([disabled]), select, input');
    if (target) target.focus(options);
    else super.focus(options);
  }

  // --- text and formats ----------------------------------------------------

  private text(key: string, values?: MessageValues): string {
    const locale = this.i18n.locale;
    const custom = this.messages?.[key] ?? dataPagerMessage(locale, key);
    const out =
      custom === undefined
        ? this.i18n.message(key, values)
        : formatMessage(custom, locale, values);
    return this.pseudoLocale ? pseudoLocalizeDataPager(out) : out;
  }

  setMessages(messages: Record<string, string>): void {
    this.messages = { ...this.messages, ...messages };
  }

  private totalText(total: number): string {
    return formatDataPagerNumber(total, this.i18n.locale, {
      numberingSystem: this.numberingSystem,
      currency: this.currency,
      unit: this.unit,
      abbreviate: this.abbreviate,
    });
  }

  // --- reliability ---------------------------------------------------------

  /** True when `total` is set but is not a whole number of items. */
  get invalid(): boolean {
    const total: unknown = this.total;
    return (
      !this.items &&
      total !== undefined &&
      total !== null &&
      totalOf(total) === undefined
    );
  }

  get errorState(): { message: string; page: number } | undefined {
    return this.error
      ? { message: this.error, page: this.failed?.page ?? this.state.page }
      : undefined;
  }

  getState(): WarPagerState {
    return this.state;
  }

  diagnostics(): {
    renders: number;
    lastRenderMs: number;
    withinBudget: boolean;
    parts: number;
  } {
    return {
      renders: this.renders,
      lastRenderMs: this.lastRenderMs,
      withinBudget: this.lastRenderMs <= this.renderBudget,
      parts: this.shadowRoot?.querySelectorAll('[part]').length ?? 0,
    };
  }

  /** Applies several properties in one render. */
  patch(values: Partial<WarDataPager>): Promise<boolean> {
    Object.assign(this, values);
    return this.updateComplete;
  }

  /** Stops repainting until `resume()`; state keeps changing. */
  pause(): void {
    this.paused = true;
  }

  resume(): void {
    this.paused = false;
    this.requestUpdate();
  }

  destroy(): void {
    this.cancelPrefetch();
    this.clearCache();
    this.eventLog.length = 0;
    this.remove();
  }

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    this.eventLog?.push({ type: `war-${name}`, detail });
    if (this.eventLog?.length > 50) this.eventLog.shift();
    return super.emit(name, detail, options);
  }

  protected override shouldUpdate(): boolean {
    return !this.paused;
  }

  // --- integration ---------------------------------------------------------

  /** Cached value of a page (page-base units), or undefined when absent or expired. */
  cacheGet(page: number, key = ''): unknown {
    this.syncCache();
    return this.pageCache.get(`${key}|${this.perPage}|${page}`);
  }

  cachePut(page: number, value: unknown, key = ''): void {
    this.syncCache();
    this.pageCache.set(`${key}|${this.perPage}|${page}`, value);
  }

  clearCache(): void {
    this.pageCache.clear();
  }

  private syncCache(): void {
    this.pageCache.limit = wholeOr(this.cache, 0);
    this.pageCache.ttl = wholeOr(this.cacheTtl, 0);
  }

  /** Rows to render for a virtual list inside the current page. */
  visibleRows(scrollTop: number, rowHeight: number, viewport: number) {
    return visibleRows(
      this.state.range?.count ?? 0,
      scrollTop,
      rowHeight,
      viewport,
    );
  }

  /** Asks the host to export; nothing is sent anywhere by the library. */
  requestExport(scope: 'page' | 'all'): boolean {
    const state = this.state;
    return this.emit(
      'export',
      {
        scope,
        page: state.page,
        pageSize: state.pageSize,
        total: state.total,
        range: state.range,
      },
      { cancelable: true },
    );
  }

  private applyConfig(): void {
    const unknown: string[] = [];
    const target = this as unknown as Record<string, unknown>;
    for (const [key, value] of Object.entries(this.config ?? {})) {
      if ((CONFIG_KEYS as readonly string[]).includes(key)) target[key] = value;
      else unknown.push(key);
    }
    if (unknown.length) this.emit('config-error', { keys: unknown });
  }

  private storageKey(): string | undefined {
    return this.persistKey?.trim()
      ? `war-data-pager:${this.persistKey}`
      : undefined;
  }

  private restoreSize(): void {
    const key = this.storageKey();
    if (!key) return;
    try {
      const raw = localStorage.getItem(key);
      const size = raw === null ? -1 : wholeOr(raw, -1);
      if (size >= 0) this.pageSize = size;
    } catch {
      /* storage is optional */
    }
  }

  private restoreUrl(): void {
    const params = new URLSearchParams(window.location.search);
    const page = params.get('page');
    const size = params.get('size');
    if (size !== null && wholeOr(size, -1) >= 0 && size.trim() !== '')
      this.pageSize = wholeOr(size, this.perPage);
    if (page !== null && page.trim() !== '' && wholeOr(page, -1) >= this.base)
      this.page = wholeOr(page, this.base);
  }

  private afterApplied(detail: WarPageChange): void {
    const state = this.state;
    const pageMoved = detail.page !== detail.previousPage;
    const sizeMoved = detail.pageSize !== detail.previousPageSize;
    const extra = { ...detail, range: state.range, total: state.total };
    if (pageMoved) this.emit('pagechange', extra);
    if (sizeMoved) this.emit('sizechange', extra);
    if (this.virtual)
      this.emit('page-rows', {
        rows: state.range?.count ?? 0,
        range: state.range,
      });
    const key = this.storageKey();
    if (key && sizeMoved) {
      try {
        localStorage.setItem(key, String(state.pageSize));
      } catch {
        /* storage is optional */
      }
    }
    if (this.syncUrl) {
      const url = new URL(window.location.href);
      url.searchParams.set('page', String(state.page));
      url.searchParams.set('size', String(state.pageSize));
      window.history.replaceState(window.history.state, '', url);
    }
    if (this.group) {
      for (const other of groups.get(this.group) ?? []) {
        if (other === this) continue;
        other.page = state.page;
        other.pageSize = state.pageSize;
      }
    }
  }

  private bindTarget(): void {
    const id = this.forId?.trim();
    if (!id || !this.items) return;
    const root = this.getRootNode() as Document | ShadowRoot;
    const target = root.getElementById?.(id) as
      (HTMLElement & { items?: unknown }) | null | undefined;
    if (!target) return;
    const state = this.state;
    target.dataset.page = String(state.page);
    target.dataset.pageSize = String(state.pageSize);
    if ('items' in target) target.items = this.pageItems;
    else if (['UL', 'OL', 'TBODY'].includes(target.tagName)) {
      const tag = target.tagName === 'TBODY' ? 'tr' : 'li';
      target.replaceChildren(
        ...this.pageItems.map((item) => {
          const row = target.ownerDocument.createElement(tag);
          row.textContent = String(item);
          return row;
        }),
      );
    }
  }

  private schedulePrefetch(): void {
    clearTimeout(this.prefetchTimer);
    if (!this.prefetch || this.loading) return;
    const state = this.state;
    if (!state.hasNext) return;
    const next = state.page + 1;
    const key = `${next}|${state.pageSize}|${this.resetKey}|${this.filterKey}|${this.sortKey}`;
    if (key === this.prefetchKey) return;
    this.prefetchTimer = setTimeout(() => {
      this.prefetchKey = key;
      this.prefetchOpen = true;
      this.emit('page-prefetch', {
        page: next,
        pageSize: state.pageSize,
        cursor: this.cursor,
      });
    }, 0);
  }

  private cancelPrefetch(): void {
    clearTimeout(this.prefetchTimer);
    if (this.prefetchOpen) this.emit('page-prefetch-cancel', {});
    this.prefetchOpen = false;
    this.prefetchKey = '';
  }

  private interact(event: Event): void {
    const path = event.composedPath() as HTMLElement[];
    const hit = path.find((n) => n.getAttribute?.('part'));
    const state = this.state;
    this.emit('interaction', {
      kind: event.type,
      control: hit?.getAttribute('part')?.split(' ')[0] ?? 'base',
      page: state.page,
      pageSize: state.pageSize,
    });
  }

  private narrow = false;
  private sentinel: IntersectionObserver | undefined;
  private jumpInvalid = false;
  private filter = '';

  override connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener('keydown', this.onKey);
    if (this.group) this.joinGroup();
    this.unwatchSize = observeDataPagerSize(this, () => {
      const narrow =
        this.resizeMode !== 'none' &&
        wholeOr(this.compactBelow, 0) > 0 &&
        this.clientWidth < wholeOr(this.compactBelow, 0);
      if (narrow !== this.narrow) {
        this.narrow = narrow;
        this.requestUpdate();
      }
    });
    this.unwatchMessages = onDataPagerMessages(() => this.requestUpdate());
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener('keydown', this.onKey);
    this.leaveGroup();
    clearTimeout(this.prefetchTimer);
    this.unwatchSize?.();
    this.unwatchMessages?.();
    this.sentinel?.disconnect();
    this.sentinel = undefined;
  }

  private readonly onKey = (event: KeyboardEvent): void => {
    if (this.shortcuts === undefined || event.defaultPrevented) return;
    const path = event.composedPath();
    const target = path[0] as HTMLElement | undefined;
    if (
      target?.isContentEditable ||
      ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName ?? '')
    )
      return;
    const hit = parseShortcuts(this.shortcuts).find(
      (k) =>
        k.key.toLowerCase() === event.key.toLowerCase() &&
        k.alt === event.altKey &&
        k.ctrl === event.ctrlKey &&
        k.shift === event.shiftKey &&
        k.meta === event.metaKey,
    );
    if (!hit) return;
    event.preventDefault();
    this[hit.action]();
  };

  private joinGroup(): void {
    this.leaveGroup();
    if (!this.group) return;
    const set = groups.get(this.group) ?? new Set<WarDataPager>();
    const peer = [...set][0];
    set.add(this);
    groups.set(this.group, set);
    this.registeredGroup = this.group;
    if (peer) {
      this.page = peer.page;
      this.pageSize = peer.pageSize;
    }
  }

  private leaveGroup(): void {
    if (!this.registeredGroup) return;
    groups.get(this.registeredGroup)?.delete(this);
    this.registeredGroup = undefined;
  }

  private get isCompact(): boolean {
    return this.compact || this.narrow;
  }

  private loadMore(): void {
    if (this.loading || !this.state.hasNext) return;
    this.change('next', this.index + 1, this.perPage, 'ui');
  }

  private jump(input: HTMLInputElement): void {
    const state = this.state;
    const max = state.pageCount ?? 0;
    const value = Number(input.value);
    const ok =
      input.value.trim() !== '' &&
      Number.isInteger(value) &&
      value >= state.pageBase &&
      value <= max - 1 + state.pageBase;
    this.jumpInvalid = !ok;
    if (ok) {
      this.change('goto', value - this.base, this.perPage, 'ui');
      input.value = '';
    }
    this.requestUpdate();
  }

  private syncDom(): void {
    const facts: [string, boolean][] = [
      ['loading', this.loading],
      ['error', Boolean(this.error)],
      ['empty', this.state.pageCount === 0],
      ['invalid', this.invalid],
      ['compact', this.isCompact],
    ];
    const names = facts.filter(([, on]) => on).map(([name]) => name);
    this.dataset.state = names.join(' ') || 'ready';
    for (const [name, on] of facts) {
      try {
        if (on) this.internals?.states?.add(name);
        else this.internals?.states?.delete(name);
      } catch {
        /* older engines reject plain state names */
      }
    }
    const testid = this.dataset.testid;
    if (testid)
      for (const el of this.renderRoot.querySelectorAll<HTMLElement>('[part]'))
        el.dataset.testid = `${testid}-${el.getAttribute('part')!.split(' ')[0]}`;
    this.style.setProperty(
      'min-inline-size',
      this.minSize ? `${wholeOr(this.minSize, 0)}px` : '',
    );
    if (this.fontScale && this.fontScale > 0)
      this.style.setProperty(
        '--war-data-pager-font-scale',
        String(this.fontScale),
      );
  }

  protected override updated(): void {
    this.renders++;
    this.lastRenderMs =
      (this.clock?.() ?? performance.now()) - this.renderStart;
    this.syncDom();
    if (this.labelledBy && !this.referenced(this.labelledBy))
      devWarn('war-data-pager', 'aria-labelledby points to no text.');
    if (this.refocus) {
      this.refocus = false;
      const active = this.shadowRoot?.activeElement as
        HTMLButtonElement | null | undefined;
      if (!active || active.disabled) this.focus();
    }
    this.bindTarget();
    this.schedulePrefetch();
    this.sentinel?.disconnect();
    this.sentinel = undefined;
    const mark = this.renderRoot.querySelector('.sentinel');
    if (
      this.variant === 'infinite' &&
      mark &&
      typeof IntersectionObserver !== 'undefined'
    ) {
      this.sentinel = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) this.loadMore();
      });
      this.sentinel.observe(mark);
    }
  }

  // --- model ---------------------------------------------------------------

  private get base(): 0 | 1 {
    return Number(this.pageBase) === 0 ? 0 : 1;
  }

  private get perPage(): number {
    return wholeOr(this.pageSize, DEFAULT_PAGE_SIZE);
  }

  private get knownTotal(): number | undefined {
    if (this.items) return this.items.length;
    const filtered = totalOf(this.filteredTotal);
    return filtered ?? totalOf(this.total);
  }

  /** Zero-based page as the host set it, before clamping. */
  private get rawIndex(): number {
    return Math.max(0, wholeOr(Number(this.page) - this.base, 0));
  }

  private get index(): number {
    const count = pageCountOf(this.knownTotal, this.perPage);
    return this.clamp && count !== undefined
      ? Math.min(this.rawIndex, Math.max(0, count - 1))
      : this.rawIndex;
  }

  /** The current, clamped state. Safe to read before the element is connected. */
  get state(): WarPagerState {
    const total = this.knownTotal;
    const size = this.perPage;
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
    const size = this.perPage;
    return size === 0
      ? this.items
      : this.items.slice(this.index * size, (this.index + 1) * size);
  }

  // --- imperative API ------------------------------------------------------

  first(): WarPagerState {
    return this.change('first', 0, this.perPage, 'api');
  }

  previous(): WarPagerState {
    return this.change('previous', this.index - 1, this.perPage, 'api');
  }

  next(): WarPagerState {
    return this.change('next', this.index + 1, this.perPage, 'api');
  }

  last(): WarPagerState {
    const count = pageCountOf(this.knownTotal, this.perPage);
    return count === undefined
      ? this.state
      : this.change('last', Math.max(0, count - 1), this.perPage, 'api');
  }

  /** Goes to a page in `pageBase` units; invalid numbers are ignored and the rest clamped. */
  goTo(page: number): WarPagerState {
    const number = Number(page);
    if (!Number.isFinite(number)) return this.state;
    return this.change(
      'goto',
      Math.max(0, Math.floor(number) - this.base),
      this.perPage,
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
      pageSize: this.perPage,
      cursor: this.cursor,
    };
    return true;
  }

  /** Server mode: the request failed. Returns to the last confirmed page; stale failures return false. */
  fail(requestId: number, message = ''): boolean {
    if (this.pending !== requestId) return false;
    this.pending = undefined;
    this.loading = false;
    this.failed = { page: this.index + this.base, pageSize: this.perPage };
    this.error = message || this.text('pagerError');
    this.emit('page-error', {
      requestId,
      page: this.failed.page,
      message: this.error,
    });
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
      : pageKeepingItem(
          this.perPage === 0 ? 0 : this.index * this.perPage,
          newSize,
        );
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
    if (index === this.index && size === this.perPage) return current;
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
        pageSize: this.perPage,
        cursor: this.cursor,
      };
      this.pending = detail.requestId;
      this.loading = true;
    }
    this.changes = { from: detail.previousPage, to: detail.page };
    this.refocus = source === 'ui' && Boolean(this.shadowRoot?.activeElement);
    this.page = detail.page;
    this.pageSize = size;
    this.emit('page-changed', detail);
    this.afterApplied(detail);
    return this.state;
  }

  // --- lifecycle -----------------------------------------------------------

  protected override willUpdate(changed: PropertyValues<this>): void {
    this.renderStart = this.clock?.() ?? performance.now();
    if (changed.has('locale') && this.locale) {
      this.lang = this.locale;
      this.i18n.refresh();
      this.emit('localechange', { locale: this.locale });
    }
    if (changed.has('config')) this.applyConfig();
    if (changed.has('persistKey')) this.restoreSize();
    if (changed.has('syncUrl') && this.syncUrl) this.restoreUrl();
    if (changed.has('group') && this.isConnected) this.joinGroup();
    const reset = (name: 'resetKey' | 'filterKey' | 'sortKey') =>
      changed.has(name) && changed.get(name) !== undefined;
    const wants =
      (reset('resetKey') && this.resetOn !== 'never') ||
      (reset('filterKey') && ['change', 'filter'].includes(this.resetOn)) ||
      (reset('sortKey') && ['change', 'sort'].includes(this.resetOn));
    if (reset('resetKey') || reset('filterKey') || reset('sortKey')) {
      this.clearCache();
      this.cancelPrefetch();
    }
    if (wants && this.index > 0) this.change('reset', 0, this.perPage, 'data');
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
    if (
      this.announced !== undefined &&
      this.announced !== text &&
      this.announceLevel !== 'off'
    ) {
      this.announcement = this.loading
        ? this.text('loading')
        : this.announceLevel === 'verbose'
          ? this.describe()
          : text;
      this.emit('announce', { message: this.announcement });
    }
    this.announced = text;
  }

  private num(value: number): string {
    return formatDataPagerNumber(value, this.i18n.locale, {
      numberingSystem: this.numberingSystem,
    });
  }

  private pageText(state: WarPagerState): string {
    if (this.announce && state.pageCount !== 0)
      return this.announce.replace(/\{(\w+)\}/g, (_, key: string) => {
        const values: Record<string, number | undefined> = {
          page: state.page,
          count: state.pageCount,
          total: state.total,
          first: state.range?.first,
          last: state.range?.last,
        };
        const v = values[key];
        return v === undefined ? '' : this.num(v);
      });
    if (state.pageCount === 0) return this.text('pagerEmpty');
    return state.pageCount === undefined
      ? this.text('pagerPageOnly', { page: state.page })
      : this.text('pagerPage', {
          page: state.page,
          count: state.pageCount,
        });
  }

  private onSize(event: Event): void {
    const size = Number((event.target as HTMLSelectElement).value);
    this.change('size', this.pageFor(size), size, 'ui');
    // A refused change must not leave the select on the refused value.
    (event.target as HTMLSelectElement).value = String(this.perPage);
  }

  private button(
    part: string,
    label: string,
    glyph: string,
    disabled: boolean,
    action: () => void,
  ) {
    return html`<button
      type="button"
      part=${part}
      aria-label=${label}
      ?disabled=${disabled || (this.loading && this.loadingDisables)}
      @click=${action}
    >
      <span aria-hidden="true">${glyph}</span>
    </button>`;
  }

  private renderNav(state: WarPagerState, empty: boolean) {
    const ui = (reason: WarPageReason, to: number) => () =>
      this.change(reason, to, this.perPage, 'ui');
    const count = state.pageCount;
    const edges = this.showEdges && count !== undefined;
    const prev = this.button(
      'previous',
      this.text('pagerPrevious'),
      '\u2039',
      !state.hasPrevious,
      ui('previous', this.index - 1),
    );
    const next = this.button(
      'next',
      this.text('pagerNext'),
      '\u203a',
      !state.hasNext,
      ui('next', this.index + 1),
    );
    const first = edges
      ? this.button(
          'first',
          this.text('pagerFirst'),
          '\u00ab',
          !state.hasPrevious,
          ui('first', 0),
        )
      : '';
    const last = edges
      ? this.button(
          'last',
          this.text('pagerLast'),
          '\u00bb',
          !state.hasNext,
          ui('last', Math.max(0, (count ?? 1) - 1)),
        )
      : '';
    if (this.variant === 'simple') {
      return html`<span part="nav" class="group"
        >${prev}<span part="status"
          >${this.text('pagerPageOnly', { page: state.page })}</span
        >${next}</span
      >`;
    }
    if (this.variant === 'select' && count !== undefined && count > 0) {
      const needle = this.filter.trim();
      const max = wholeOr(this.maxOptions, 0);
      const pages = needle
        ? Array.from({ length: count }, (_, i) => i + this.base)
        : windowDataPages(count, state.page, max, this.base).pages;
      const shown = pages.filter(
        (n) => !needle || String(n).includes(needle) || n === state.page,
      );
      return html`<span part="nav" class="group"
        >${prev}${
          count > 50
            ? html`<input
                type="search"
                part="filter"
                aria-label=${this.text('pagerFilterPages')}
                .value=${this.filter}
                @input=${(e: Event) => {
                  this.filter = (e.target as HTMLInputElement).value;
                  this.requestUpdate();
                }}
              />`
            : ''
        }<select
          part="page-select"
          aria-label=${this.text('pagerSelectLabel')}
          @change=${(e: Event) => {
            const sel = e.target as HTMLSelectElement;
            this.change(
              'goto',
              Number(sel.value) - this.base,
              this.perPage,
              'ui',
            );
            sel.value = String(this.state.page);
          }}
        >
          ${shown.map(
            (n) =>
              html`<option value=${n} ?selected=${n === state.page}>
                ${n}
              </option>`,
          )}</select
        >${next}</span
      >`;
    }
    if (this.variant === 'loadMore' || this.variant === 'infinite') {
      const loaded =
        this.perPage === 0
          ? (state.total ?? 0)
          : Math.min(state.total ?? Infinity, (this.index + 1) * this.perPage);
      const remaining =
        state.total === undefined
          ? undefined
          : Math.max(0, state.total - loaded);
      const label =
        remaining === undefined
          ? this.text('pagerLoadMore')
          : this.text('pagerLoadMoreRemaining', { count: remaining });
      return html`<span part="nav" class="group"
        ><button
          type="button"
          part="load-more"
          ?disabled=${!state.hasNext || this.loading}
          aria-busy=${this.loading ? 'true' : 'false'}
          @click=${() => this.loadMore()}
        >
          ${this.loading ? this.text('loading') : label}</button
        >${
          this.variant === 'infinite'
            ? html`<span class="sentinel" aria-hidden="true"></span>`
            : ''
        }</span
      >`;
    }
    let middle;
    if (this.isCompact) {
      middle = html`<span part="status"
        ><span part="current" aria-current="page">${state.page}</span
        >${count === undefined ? '' : html` / ${count}`}</span
      >`;
    } else if (this.numbered && count !== undefined && count > 0) {
      const sib = wholeOr(this.siblingCount, 1);
      const bnd = wholeOr(this.boundaryCount, 1);
      middle = html`<span part="pages list" class="pages"
        >${pageTokens(this.index, count, sib, bnd).map((t) =>
          typeof t === 'string'
            ? html`<button
                type="button"
                part="gap"
                aria-label=${this.text('pagerMorePages', {
                  page: gapTarget(t, this.index, count, sib) + this.base,
                })}
                @click=${ui('goto', gapTarget(t, this.index, count, sib))}
              >
                <span aria-hidden="true">&hellip;</span>
              </button>`
            : html`<button
                type="button"
                part=${t === this.index ? 'page current' : 'page'}
                aria-current=${t === this.index ? 'page' : 'false'}
                aria-posinset=${t + 1}
                aria-setsize=${count}
                aria-label=${this.text('pagerGoToPage', {
                  page: t + this.base,
                })}
                @click=${ui('goto', t)}
              >
                ${t + this.base}
              </button>`,
        )}</span
      >`;
    } else {
      middle = html`<span part="status">
        ${
          empty
            ? this.text('pagerEmpty')
            : html`<span part="current" aria-current="page">${state.page}</span
                >${count === undefined ? '' : html` / ${count}`}`
        }
      </span>`;
    }
    return html`<span part="nav" class="group"
      >${first}${prev}${middle}${next}${last}</span
    >`;
  }

  private renderJumper(state: WarPagerState) {
    const max = (state.pageCount ?? 1) - 1 + state.pageBase;
    return html`<span part="jumper" class="group"
      ><label
        >${this.text('pagerJumpLabel')}
        <input
          type="number"
          part="jump-input"
          min=${state.pageBase}
          max=${max}
          aria-invalid=${this.jumpInvalid ? 'true' : 'false'}
          @keydown=${(e: KeyboardEvent) => {
            if (e.key === 'Enter') this.jump(e.target as HTMLInputElement);
          }}
        /> </label
      ><button
        type="button"
        part="jump-go"
        @click=${(e: Event) =>
          this.jump(
            (e.target as HTMLElement)
              .closest('[part~="jumper"]')!
              .querySelector('input')!,
          )}
      >
        ${this.text('pagerJumpGo')}
      </button>
      ${
        this.jumpInvalid
          ? html`<span part="jump-error" role="alert"
              >${this.text('pagerJumpInvalid', {
                min: state.pageBase,
                max,
              })}</span
            >`
          : ''
      }</span
    >`;
  }

  private updatedText(): string {
    const date = new Date(
      this.updatedAt === 'now'
        ? (this.clock?.() ?? Date.now())
        : /^\d+$/.test(String(this.updatedAt))
          ? Number(this.updatedAt)
          : String(this.updatedAt),
    );
    return Number.isNaN(date.getTime())
      ? ''
      : formatDataPagerDate(date, this.i18n.locale, {
          calendar: this.calendar,
          timeZone: this.timeZone,
          dateStyle: this.dateFormat,
        });
  }

  private renderExtras(state: WarPagerState) {
    const bits = [];
    if (this.totalLabel !== undefined)
      bits.push(
        html`<span part="total"
          >${
            state.total === undefined
              ? this.text('pagerTotalUnknown')
              : `${this.totalText(state.total)} ${this.totalLabel}`.trim()
          }</span
        >`,
      );
    if (this.pageLabel && state.pageCount) {
      bits.push(
        html`<span part="page-label"
          >${
            this.pageLabel === 'compact'
              ? this.text('pagerCompactPage', {
                  page: state.page,
                  count: state.pageCount,
                })
              : this.text('pagerPage', {
                  page: state.page,
                  count: state.pageCount,
                })
          }</span
        >`,
      );
    }
    const full = totalOf(this.total);
    if (this.filteredTotal !== undefined && full !== undefined)
      bits.push(
        html`<span part="filtered"
          >${this.text('pagerFiltered', {
            filtered: this.num(this.filteredTotal),
            total: this.num(full),
          })}</span
        >`,
      );
    if (this.busyIndicator || this.loading)
      bits.push(
        html`<span
          part="spinner"
          class="spinner"
          aria-hidden="true"
          ?data-idle=${!this.loading}
        ></span>`,
      );
    if (this.progress && state.pageCount)
      bits.push(
        html`<input
          type="range"
          part="progress"
          aria-label=${this.text('pagerProgress')}
          min=${state.pageBase}
          max=${state.pageCount - 1 + state.pageBase}
          .value=${String(state.page)}
          @change=${(e: Event) =>
            this.change(
              'goto',
              Number((e.target as HTMLInputElement).value) - this.base,
              this.perPage,
              'ui',
            )}
        />`,
      );
    if (this.selectedCount > 0)
      bits.push(
        html`<span part="selected"
          >${this.text('pagerSelected', {
            count: this.num(this.selectedCount),
          })}
          <button
            type="button"
            part="clear-selection"
            @click=${() => this.emit('selection-clear', {})}
          >
            ${this.text('pagerClearSelection')}
          </button></span
        >`,
      );
    if (this.updatedAt !== undefined && this.updatedText())
      bits.push(
        html`<span part="updated"
          >${this.text('pagerUpdated', { time: this.updatedText() })}
          <button
            type="button"
            part="refresh"
            @click=${() => this.emit('page-refresh', {})}
          >
            ${this.text('pagerRefresh')}
          </button></span
        >`,
      );
    if (
      wholeOr(this.maxRecommended, 0) > 0 &&
      (this.perPage > this.maxRecommended ||
        (this.perPage === 0 && (state.total ?? 0) > this.maxRecommended))
    )
      bits.push(
        html`<span part="hint" role="note"
          >${this.text('pagerLargeSize', {
            size: this.perPage === 0 ? this.text('pagerAll') : this.perPage,
            max: this.maxRecommended,
          })}</span
        >`,
      );
    if (this.exportOptions !== undefined) {
      const scopes = this.exportOptions.trim().toLowerCase();
      const page = scopes !== 'all';
      const all = scopes !== 'page';
      bits.push(
        html`<span part="export"
          >${
            page
              ? html`<button
                  type="button"
                  part="export-page"
                  @click=${() => this.requestExport('page')}
                >
                  ${this.text('pagerExportPage')}
                </button>`
              : ''
          }${
            all
              ? html`<button
                  type="button"
                  part="export-all"
                  @click=${() => this.requestExport('all')}
                >
                  ${this.text('pagerExportAll')}
                </button>`
              : ''
          }</span
        >`,
      );
    }
    if (this.error)
      bits.push(
        html`<span part="error" role="alert"
          >${this.error}
          <button type="button" part="retry" @click=${() => this.retry()}>
            ${this.text('pagerRetry')}
          </button></span
        >`,
      );
    return bits;
  }

  /** Retries the failed request. */
  retry(): void {
    const target = this.failed;
    this.error = undefined;
    this.emit('page-retry', { page: target?.page ?? this.state.page });
    if (target)
      this.change('goto', target.page - this.base, target.pageSize, 'ui');
  }

  private showTip(open: boolean): void {
    if (!this.tooltip || this.tipOpen === open) return;
    this.tipOpen = open;
    this.requestUpdate();
  }

  protected override render() {
    const state = this.state;
    const options = sizeOptions(this.pageSizes, state.pageSize);
    const empty = state.pageCount === 0;
    const known = ['nav', 'size', 'summary'];
    const tokens = (this.layout || 'nav size')
      .split(/\s+/)
      .filter((t) => known.includes(t));
    if (this.summary && !tokens.includes('summary')) tokens.unshift('summary');
    if (this.invalid)
      return html`<nav part="base" aria-label=${this.accessibleName}>
        <span part="invalid" role="alert">${this.text('pagerInvalid')}</span>
      </nav>`;
    if (empty && this.emptyContent)
      return html`<nav part="base" aria-label=${this.accessibleName}>
        <slot name="empty"
          ><span part="status">${this.text('pagerEmpty')}</span></slot
        >
        <span role="status" aria-live="polite" class="live"
          >${this.announcement}</span
        >
      </nav>`;
    const section = (token: string) => {
      if (token === 'nav')
        return html`${this.renderNav(state, empty)}${
          this.jumper && state.pageCount !== undefined
            ? this.renderJumper(state)
            : ''
        }`;
      if (token === 'summary')
        return state.range && state.total
          ? html`<span part="summary"
              >${this.text('pagerSummary', {
                first: this.num(state.range.first),
                last: this.num(state.range.last),
                total: this.num(state.total),
              })}</span
            >`
          : '';
      return html`<label part="size">
        ${this.text('pagerRowsPerPage')}
        <select @change=${(event: Event) => this.onSize(event)}>
          ${options.map(
            (size) =>
              html`<option value=${size} ?selected=${size === state.pageSize}>
                ${size === 0 ? this.text('pagerAll') : size}
              </option>`,
          )}
        </select>
      </label>`;
    };
    return html`<nav
      part="base"
      aria-label=${this.accessibleName}
      aria-busy=${this.loading ? 'true' : 'false'}
      aria-description=${this.accessibleDescription}
      dir=${this.i18n.direction}
      data-appearance=${this.appearance}
      data-bidi=${this.bidi ?? ''}
      @mouseenter=${() => this.showTip(true)}
      @mouseleave=${() => this.showTip(false)}
      @focusin=${() => this.showTip(this.showOnFocus)}
      @focusout=${() => this.showTip(false)}
      @keydown=${(e: KeyboardEvent) => {
        if (e.key === 'Escape') this.showTip(false);
      }}
      @click=${(e: Event) => this.interact(e)}
      @change=${(e: Event) => this.interact(e)}
    >
      ${tokens.map(section)}${this.renderExtras(state)}${
        this.textAlternative
          ? html`<span part="description">${this.describe()}</span>`
          : ''
      }${
        this.tooltip && this.tipOpen
          ? html`<span part="tooltip" role="tooltip"
              ><slot name="tooltip">${this.describe()}</slot></span
            >`
          : ''
      }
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
      nav {
        color: var(--war-data-pager-color, inherit);
        font-family: var(--war-data-pager-font-family, inherit);
        font-size: calc(
          var(--war-font-size-sm, 0.875rem) *
            var(--war-data-pager-font-scale, 1)
        );
      }
      button {
        min-inline-size: var(--war-control-block-size, 2rem);
        min-block-size: var(--war-control-block-size, 2rem);
        border: var(--war-border-width, 1px) solid
          var(--war-data-pager-border, var(--war-color-border));
        border-radius: var(--war-data-pager-radius, var(--war-radius-md));
        background: var(--war-data-pager-background, var(--war-color-surface));
        color: inherit;
        cursor: pointer;
      }
      button:disabled {
        color: var(--war-color-on-disabled);
        cursor: not-allowed;
      }
      .group,
      .pages {
        display: inline-flex;
        align-items: center;
        gap: var(--war-data-pager-gap, var(--war-space-sm, 0.5rem));
      }
      [data-appearance='ghost'] button {
        border-color: transparent;
        background: transparent;
      }
      [data-appearance='segmented'] .group,
      [data-appearance='segmented'] .pages {
        gap: 0;
      }
      [data-appearance='segmented'] button {
        border-radius: 0;
        margin-inline-start: calc(var(--war-border-width, 1px) * -1);
      }
      button[aria-current='page'] {
        background: var(
          --war-data-pager-current-background,
          var(--war-color-primary)
        );
        color: var(--war-data-pager-current-color, var(--war-color-on-primary));
      }
      [aria-invalid='true'] {
        border-color: var(--war-color-danger);
      }
      .spinner {
        inline-size: 1em;
        block-size: 1em;
        border: 2px solid currentColor;
        border-inline-end-color: transparent;
        border-radius: 50%;
        animation: war-pager-spin 0.8s linear infinite;
      }
      .spinner[data-idle] {
        visibility: hidden;
      }
      @media (prefers-reduced-motion: reduce) {
        .spinner {
          animation-duration: 3s;
        }
      }
      @keyframes war-pager-spin {
        to {
          transform: rotate(360deg);
        }
      }
      [part='error'] {
        color: var(--war-color-danger);
      }
      .sentinel {
        inline-size: 1px;
        block-size: 1px;
      }
      [aria-current='page'] {
        font-weight: var(--war-font-weight-semibold);
      }
      :host([size='sm']) button {
        min-inline-size: 1.5rem;
        min-block-size: 1.5rem;
      }
      :host([size='lg']) button {
        min-inline-size: 2.5rem;
        min-block-size: 2.5rem;
      }
      :host([density='compact']) nav,
      :host([density='compact']) .group {
        gap: var(--war-data-pager-gap, 0.125rem);
      }
      :host([density='spacious']) nav,
      :host([density='spacious']) .group {
        gap: var(--war-data-pager-gap, 1rem);
      }
      :host([touch-targets]) :is(button, select, input) {
        min-inline-size: 2.75rem;
        min-block-size: 2.75rem;
      }
      :host([theme='light']) {
        color-scheme: light;
      }
      :host([theme='dark']) {
        color-scheme: dark;
      }
      :host([theme='auto']) {
        color-scheme: light dark;
      }
      :host([theme='dark']) nav {
        background: Canvas;
        color: CanvasText;
      }
      :host([theme='dark']) button:not([aria-current='page']) {
        background: Canvas;
        color: CanvasText;
      }
      :host([theme='high-contrast']) button {
        border: 3px solid CanvasText;
        background: Canvas;
        color: CanvasText;
      }
      :host([theme='high-contrast']) button[aria-current='page'] {
        background: Highlight;
        color: HighlightText;
        text-decoration: underline;
      }
      :host([theme='high-contrast']) :focus-visible {
        outline: 4px solid Highlight;
        outline-offset: 3px;
      }
      :host([palette='sequential']) {
        --war-data-pager-current-background: color-mix(
          in srgb,
          var(--war-color-primary) 70%,
          CanvasText
        );
      }
      :host([palette='diverging']) {
        --war-data-pager-current-background: var(--war-color-info);
        --war-data-pager-border: var(--war-color-warning);
      }
      :host([palette='categorical']) {
        --war-data-pager-current-background: var(--war-color-success);
        --war-data-pager-border: var(--war-color-success);
      }
      :host([motion='reduce']) .spinner {
        animation: none;
      }
      :host([motion='full']) .spinner {
        animation-duration: 0.8s;
      }
      @media (forced-colors: active) {
        button {
          border-color: ButtonText;
        }
        button[aria-current='page'] {
          forced-color-adjust: none;
          background: Highlight;
          color: HighlightText;
        }
        button:disabled {
          border-color: GrayText;
          color: GrayText;
        }
      }
      [data-bidi='isolate'] span {
        unicode-bidi: isolate;
      }
      [data-bidi='plaintext'] span {
        unicode-bidi: plaintext;
      }
      :host([writing-mode='vertical-rl']) nav {
        writing-mode: vertical-rl;
      }
      :host([writing-mode='vertical-lr']) nav {
        writing-mode: vertical-lr;
      }
      :host([lazy-parts]) {
        content-visibility: auto;
        contain-intrinsic-block-size: auto 3rem;
      }
      [part='tooltip'] {
        padding: var(--war-space-xs, 0.25rem);
        border: var(--war-border-width, 1px) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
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
