import type { CSSResultGroup, PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { devWarn } from '../../base/dev-warn.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { paginationMessages as en } from './pagination-messages.js';
import type { WarPaginationItem } from './pagination-items.js';
import type { WarPaginationController } from './pagination-controller.js';
import { precisionWarning, type BigNumeric, type BigRange } from './pagination-bigint.js';
import { paginationStyles } from './pagination-styles.js';
import type { WarPaginationDataSource, WarPaginationResponse } from './pagination-data.js';
import { en as paginationEnglish } from '@warlockcode/warui-core/i18n/messages/pagination';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import type { WarPaginationClampPolicy, WarPaginationDisabledStrategy, WarPaginationSource, WarPaginationSizeStrategy, WarPaginationState, WarPaginationRangeInfo, WarPaginationBeforeChange, WarPaginationVariant, WarPaginationBreakpoint, WarPaginationMessages, WarPaginationBigNumeric } from './pagination-types.js';
import { catalogues, loaders, list, onByDefault } from './pagination-constants.js';

import { getPaginationHost } from './pagination-host.js';
import { getDirection, getMessage, text, loadLocale, number, noun, infoText, announce } from './pagination-locale.js';
import { onViewport, activeBreakpoint, unknownTotal, rowsPerPage, configWarningList, pageIndex, cursorHistory, getPrecisionWarning, getState, getRangeInfo, canPrevious, canNext, isEmpty, pageCount, items, pendingPage } from './pagination-state.js';
import { toIndex, fromIndex, goToIndex, resetCursorHistory, trimCursors, getBigRange, getBigPageItems, goToBig } from './pagination-cursors.js';
import { goTo, setPageSize, requestChange, apply, flush, cancelPending, navigate, focusQuickJumper, first, previous, next, last, clampPage, onKeydown, jump } from './pagination-navigation.js';
import { refresh, retry, fetchPage, load, readUrl, write, restore, clearPersistedState, bindController, pushController, loadMore, watchSentinel } from './pagination-loading.js';
import { firstUpdated } from './pagination-lifecycle.js';
import { name, pageText, isOff, renderEllipsis, slots, slotClass, slotStyle, renderContent, renderItem } from './pagination-render-items.js';
import { renderMore, renderInfo, renderSize, renderJumper, render } from './pagination-render.js';

export type { WarPaginationClampPolicy, WarPaginationDisabledStrategy, WarPaginationSource, WarPaginationSizeStrategy, WarPaginationState, WarPaginationRangeInfo, WarPaginationBeforeChange, WarPaginationVariant, WarPaginationBreakpoint, WarPaginationMessage, WarPaginationMessages, WarPaginationBigNumeric } from './pagination-types.js';

registerMessages('pagination', 'en', paginationEnglish);

/**
 * Numbered page navigation.
 *
 * @tag war-pagination
 *
 * @fires {CustomEvent<{ page: number; previousPage: number; source: WarPaginationSource }>} war-page-change - The user or a method changed the page.
 * @fires {CustomEvent<{ pageSize: number; previousPageSize: number; page: number; all: boolean }>} war-page-size-change - The page size changed.
 * @fires {CustomEvent<WarPaginationState & { reasons: string[] }>} war-change - One event per change of page, size or both.
 * @fires {CustomEvent<WarPaginationBeforeChange>} war-before-change - Cancelable; fires before a change.
 * @fires {CustomEvent<{ page: number }>} war-change-cancelled - A listener or guard stopped a change.
 * @fires {CustomEvent<{ page: number }>} war-guard-start - An asynchronous guard began.
 * @fires {CustomEvent<{ page: number; allowed: boolean }>} war-guard-end - An asynchronous guard settled.
 * @fires {CustomEvent<WarPaginationRangeInfo>} war-range-change - The visible range changed.
 * @fires {CustomEvent<{ message: string }>} war-announce - Text was sent to the live region.
 * @fires {CustomEvent<{ requested: number; page: number }>} war-jump - The quick jumper accepted a value.
 * @fires {CustomEvent<{ value: string; message: string }>} war-jump-error - The quick jumper rejected a value.
 * @fires {CustomEvent<{ page: number; pageSize: number }>} war-load - The data source was called.
 * @fires {CustomEvent<{ page: number }>} war-loaded - The data source answered; the detail carries `items`.
 * @fires {CustomEvent<{ page: number; error: unknown }>} war-load-error - The data source failed.
 * @fires {CustomEvent<{ page: number }>} war-stale-response - An outdated answer was ignored.
 * @fires {CustomEvent<{ page: number }>} war-cache-hit - A page came from the cache.
 * @fires {CustomEvent<{ page: number }>} war-prefetch - A following page is being loaded ahead.
 * @fires {CustomEvent<WarPaginationState>} war-refresh - `refresh()` was called.
 * @fires {CustomEvent<{ page: number; pageSize: number }>} war-restored - Persisted state was applied.
 * @slot info - Replaces the range summary.
 * @slot first-icon - Icon of the first-page control.
 * @slot previous-icon - Icon of the previous-page control.
 * @slot next-icon - Icon of the next-page control.
 * @slot last-icon - Icon of the last-page control.
 * @slot start-ellipsis - Content of the leading truncation mark.
 * @slot end-ellipsis - Content of the trailing truncation mark.
 * @csspart summary - The "Page X of Y" text of the compact variant.
 * @csspart more - The load-more button.
 * @fires {CustomEvent<{ page: number; attempt: number; delay: number }>} war-retry - A failed load is retried.
 * @fires {CustomEvent<{ locale: string }>} war-locale-load - Lazy messages arrived.
 * @fires {CustomEvent<{ locale: string; error: unknown }>} war-locale-error - Lazy messages failed to load.
 * @slot size-selector - Replaces the page size selector.
 * @slot jumper - Replaces the quick jumper.
 * @csspart root - The row holding summary, selector, pager and jumper.
 * @csspart info - The range summary.
 * @csspart size - The page size selector.
 * @csspart jumper - The quick jumper form.
 * @csspart error - A jumper or load error.
 * @fires {CustomEvent<{ requested: number; applied: number }>} war-page-corrected - An out-of-range page was clamped (`clamp-and-emit` only).
 * @fires {CustomEvent<{ message: string }>} war-config-warning - The totals are contradictory or invalid.
 * @csspart nav - The navigation landmark.
 * @csspart item - A page number or step control.
 * @csspart ellipsis - A truncation mark.
 */
export class WarPagination extends WarElement {
  /** Loaded when its properties are set; `full` loads all. */
  static override features = defineFeatures({
    size: {
      props: { showPageSizeSelector: false },
      load: () => import('./features/size.js'),
    },
    jumper: {
      props: { showQuickJumper: false },
      load: () => import('./features/jumper.js'),
    },
  });

  static override properties = {
    page: { type: Number, reflect: true },
    pageSize: { type: Number, attribute: 'page-size' },
    totalItems: { type: Number, attribute: 'total-items' },
    totalPages: { type: Number, attribute: 'total-pages' },
    siblingCount: { type: Number, attribute: 'sibling-count' },
    boundaryCount: { type: Number, attribute: 'boundary-count' },
    ellipsisMinGap: { type: Number, attribute: 'ellipsis-min-gap' },
    showPrevButton: { attribute: 'show-prev-button', converter: onByDefault },
    showNextButton: { attribute: 'show-next-button', converter: onByDefault },
    showFirstButton: { type: Boolean, attribute: 'show-first-button' },
    showLastButton: { type: Boolean, attribute: 'show-last-button' },
    clampPolicy: { attribute: 'clamp-policy' },
    emptyPageCount: { type: Number, attribute: 'empty-page-count' },
    hideWhenEmpty: { type: Boolean, attribute: 'hide-when-empty' },
    label: {},
    labelledby: {},
    landmark: { converter: onByDefault },
    currentValue: { attribute: 'current-value' },
    disabled: { type: Boolean, reflect: true },
    disabledStrategy: { attribute: 'disabled-strategy' },
    showInfo: { type: Boolean, attribute: 'show-info' },
    infoPreset: { attribute: 'info-preset' },
    infoTemplate: { attribute: 'info-template' },
    infoPlacement: { attribute: 'info-placement' },
    infoFormatter: { attribute: false },
    itemLabel: { attribute: 'item-label' },
    itemLabelPlural: { attribute: 'item-label-plural' },
    numberFormatOptions: { attribute: false },
    rangeSeparator: { attribute: 'range-separator' },
    numberNotation: { attribute: 'number-notation' },
    compactThreshold: { type: Number, attribute: 'compact-threshold' },
    totalMode: { attribute: 'total-mode' },
    hasMore: { type: Boolean, attribute: 'has-more' },
    unfilteredTotalItems: { type: Number, attribute: 'unfiltered-total-items' },
    selectedCount: { type: Number, attribute: 'selected-count' },
    condenseBelow: { type: Number, attribute: 'condense-below' },
    announceRangeChanges: {
      attribute: 'announce-range-changes',
      converter: onByDefault,
    },
    announcePoliteness: { attribute: 'announce-politeness' },
    announceDebounce: { type: Number, attribute: 'announce-debounce' },
    announceFormatter: { attribute: false },
    showPageSizeSelector: {
      type: Boolean,
      attribute: 'show-page-size-selector',
    },
    pageSizeOptions: { attribute: 'page-size-options', converter: list },
    maxPageSize: { type: Number, attribute: 'max-page-size' },
    showAllOption: { type: Boolean, attribute: 'show-all-option' },
    allOptionMaxItems: { type: Number, attribute: 'all-option-max-items' },
    allSelected: { type: Boolean, attribute: 'all-selected', reflect: true },
    pageSizeLabel: { attribute: 'page-size-label' },
    allOptionLabel: { attribute: 'all-option-label' },
    formatPageSizeOption: { attribute: false },
    pageSizeStrategy: { attribute: 'page-size-strategy' },
    resolveAnchor: { attribute: false },
    showQuickJumper: { type: Boolean, attribute: 'show-quick-jumper' },
    jumperLabel: { attribute: 'jumper-label' },
    jumperSubmitOn: { attribute: 'jumper-submit-on' },
    jumperOutOfRange: { attribute: 'jumper-out-of-range' },
    jumperInputMode: { attribute: 'jumper-input-mode' },
    jumperVariant: { attribute: 'jumper-variant' },
    jumperButton: { attribute: 'jumper-button' },
    jumperErrorDisplay: { attribute: 'jumper-error-display' },
    validateJump: { attribute: false },
    hideOnSinglePage: { type: Boolean, attribute: 'hide-on-single-page' },
    layout: {},
    loading: { type: Boolean, reflect: true },
    guardTimeout: { type: Number, attribute: 'guard-timeout' },
    debounce: { type: Number },
    onTotalChange: { attribute: 'on-total-change' },
    dataSource: { attribute: false },
    errorPolicy: { attribute: 'error-policy' },
    cache: { type: Boolean },
    prefetch: { type: Number },
    urlSync: { type: Boolean, attribute: 'url-sync' },
    pageParam: { attribute: 'page-param' },
    pageSizeParam: { attribute: 'page-size-param' },
    urlHistory: { attribute: 'url-history' },
    persistKey: { attribute: 'persist-key' },
    variant: {},
    size: { reflect: true },
    shape: { reflect: true },
    appearance: { reflect: true },
    align: { reflect: true },
    orientation: { reflect: true },
    sizeSelectorStyle: { attribute: 'size-selector-style' },
    edgeContent: { attribute: 'edge-content' },
    controlsPosition: { attribute: 'controls-position' },
    hideDisabledEdges: { type: Boolean, attribute: 'hide-disabled-edges' },
    ellipsisAction: { attribute: 'ellipsis-action' },
    jumpStep: { type: Number, attribute: 'jump-step' },
    formatPage: { attribute: false },
    getItemLabel: { attribute: false },
    getPageHref: { attribute: false },
    renderItemContent: { attribute: false },
    breakpoints: { type: Array },
    breakpointTarget: { attribute: 'breakpoint-target' },
    focusStrategy: { attribute: 'focus-strategy' },
    keyboardShortcuts: { type: Boolean, attribute: 'keyboard-shortcuts' },
    messages: { attribute: false },
    numberingSystem: { attribute: 'numbering-system' },
    classNames: { attribute: false },
    partStyles: { attribute: false },
    density: { reflect: true },
    unstyled: { type: Boolean, reflect: true },
    testId: { attribute: 'test-id' },
    indexBase: { type: Number, attribute: 'index-base' },
    defaultPage: { type: Number, attribute: 'default-page' },
    defaultPageSize: { type: Number, attribute: 'default-page-size' },
    resetKey: { attribute: 'reset-key' },
    minPageSize: { type: Number, attribute: 'min-page-size' },
    maxCursorHistory: { type: Number, attribute: 'max-cursor-history' },
    numericMode: { attribute: 'numeric-mode' },
    bigTotal: { attribute: 'big-total' },
    bigPage: { attribute: 'big-page' },
    bigPageSize: { attribute: 'big-page-size' },
    controller: { attribute: false },
    retries: { type: Number },
    retryDelay: { type: Number, attribute: 'retry-delay' },
    error: { state: true },
    width: { state: true },
    jumpValue: { state: true },
    jumpError: { state: true },
    announcement: { state: true },
    narrow: { state: true },
    pending: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    paginationStyles,
  ];

  /** Current page, starting at 1. */
  declare page: number;

  declare pageSize: number;

  /** Takes precedence over `totalPages`. */
  declare totalItems: number | undefined;

  declare totalPages: number | undefined;

  declare siblingCount: number;

  declare boundaryCount: number;

  declare ellipsisMinGap: number;

  declare showPrevButton: boolean;

  declare showNextButton: boolean;

  declare showFirstButton: boolean;

  declare showLastButton: boolean;

  declare clampPolicy: WarPaginationClampPolicy;

  /** Page count reported for an empty dataset: 0 or 1. */
  declare emptyPageCount: number;

  declare hideWhenEmpty: boolean;

  /** Accessible name of the landmark; localized "Pagination" by default. */
  declare label: string | undefined;

  /** Id of an element, in the same tree, whose text names the landmark. */
  declare labelledby: string | undefined;

  declare landmark: boolean;

  /** Value of `aria-current` on the current page. */
  declare currentValue: string;

  declare disabled: boolean;

  declare disabledStrategy: WarPaginationDisabledStrategy;

  /** Shows the range summary, such as "21–30 of 95". */
  declare showInfo: boolean;

  declare infoPreset: 'range' | 'page' | 'total';

  /** Tokens: {start} {end} {total} {page} {pageCount} {noun}. */
  declare infoTemplate: string | undefined;

  declare infoPlacement: 'start' | 'end' | 'above' | 'below';

  declare infoFormatter: ((info: WarPaginationRangeInfo) => string) | undefined;

  declare itemLabel: string | undefined;

  declare itemLabelPlural: string | undefined;

  declare numberFormatOptions: Intl.NumberFormatOptions | undefined;

  declare rangeSeparator: string;

  declare numberNotation: 'standard' | 'compact';

  declare compactThreshold: number;

  declare totalMode: 'exact' | 'approximate' | 'lower-bound';

  /** With no total, whether another page exists. */
  declare hasMore: boolean | undefined;

  declare unfilteredTotalItems: number | undefined;

  declare selectedCount: number;

  /** Host width in pixels under which the summary is shortened. */
  declare condenseBelow: number;

  declare announceRangeChanges: boolean;

  declare announcePoliteness: 'polite' | 'assertive';

  declare announceDebounce: number;

  declare announceFormatter:
    ((info: WarPaginationRangeInfo) => string) | undefined;

  declare showPageSizeSelector: boolean;

  declare pageSizeOptions: number[];

  declare maxPageSize: number | undefined;

  declare showAllOption: boolean;

  declare allOptionMaxItems: number | undefined;

  declare allSelected: boolean;

  declare pageSizeLabel: string | undefined;

  declare allOptionLabel: string | undefined;

  declare formatPageSizeOption: ((size: number) => string) | undefined;

  declare pageSizeStrategy: WarPaginationSizeStrategy;

  /** Item index (0-based) to keep visible when the page size changes. */
  declare resolveAnchor:
    ((state: WarPaginationState) => number | undefined) | undefined;

  declare showQuickJumper: boolean;

  declare jumperLabel: string | undefined;

  declare jumperSubmitOn: 'enter' | 'blur' | 'both';

  declare jumperOutOfRange: 'clamp' | 'reject';

  declare jumperInputMode: 'free' | 'numeric';

  declare jumperVariant: 'input' | 'stepper';

  declare jumperButton: 'always' | 'when-dirty' | 'never';

  declare jumperErrorDisplay: 'inline' | 'tooltip' | 'none';

  /** Returns an error message to reject a jump. */
  declare validateJump: ((page: number) => string | undefined) | undefined;

  declare hideOnSinglePage: boolean;

  /** Comma-separated order of `info`, `size`, `pager` and `jumper`. */
  declare layout: string;

  declare loading: boolean;

  declare guardTimeout: number;

  /** Milliseconds that user navigation waits before it is applied. */
  declare debounce: number;

  declare onTotalChange: 'clamp' | 'reset';

  declare dataSource: WarPaginationDataSource | undefined;

  declare errorPolicy: 'stay' | 'revert';

  declare cache: boolean;

  /** Pages after the current one loaded ahead of time (needs `cache`). */
  declare prefetch: number;

  declare urlSync: boolean;

  declare pageParam: string;

  declare pageSizeParam: string;

  declare urlHistory: 'push' | 'replace';

  /** `localStorage` key that keeps page and page size between visits. */
  declare persistKey: string | undefined;

  declare variant: WarPaginationVariant;

  declare size: 'xs' | 'sm' | 'md' | 'lg';

  declare shape: 'rounded' | 'pill' | 'square';

  declare appearance: 'default' | 'outlined' | 'text' | 'filled';

  declare align: 'start' | 'center' | 'end' | 'between';

  declare orientation: 'horizontal' | 'vertical';

  declare sizeSelectorStyle: 'select' | 'buttons';

  declare edgeContent: 'icon' | 'text' | 'both';

  /** Where the step controls sit relative to the page numbers. */
  declare controlsPosition: 'split' | 'start' | 'end';

  declare hideDisabledEdges: boolean;

  declare ellipsisAction: 'none' | 'jump' | 'menu';

  /** Pages skipped by a clickable ellipsis; 0 goes to the hidden middle. */
  declare jumpStep: number;

  declare formatPage: ((page: number) => string) | undefined;

  declare getItemLabel:
    ((page: number, current: boolean) => string) | undefined;

  /** Renders page items and step controls as links. */
  declare getPageHref: ((page: number) => string) | undefined;

  declare renderItemContent:
    ((item: WarPaginationItem, current: boolean) => unknown) | undefined;

  declare breakpoints: WarPaginationBreakpoint[] | undefined;

  declare breakpointTarget: 'container' | 'viewport';

  declare focusStrategy: 'sequential' | 'roving';

  /** Arrows, Home, End, PageUp and PageDown change focus or page. */
  declare keyboardShortcuts: boolean;

  /** Per-instance message overrides, keyed like the built-in catalogue. */
  declare messages: WarPaginationMessages | undefined;

  /** Unicode numbering system such as `arab`, `deva` or `thai`. */
  declare numberingSystem: string | undefined;

  /** Extra classes per slot: `item`, `current`, `ellipsis`, a control type. */
  declare classNames: Record<string, string> | undefined;

  /** Inline style per slot, with the same keys as `classNames`. */
  declare partStyles: Record<string, string> | undefined;

  declare density: 'compact' | 'comfortable' | 'spacious';

  /** Removes the built-in look of the controls. */
  declare unstyled: boolean;

  /** Prefix of the `data-testid` set on each control. */
  declare testId: string | undefined;

  /** Whether page values in events and `goToIndex` start at 0 or 1. */
  declare indexBase: 0 | 1;

  /** Seeds the page once at mount; later changes are ignored. */
  declare defaultPage: number | undefined;

  /** Seeds the page size once at mount; later changes are ignored. */
  declare defaultPageSize: number | undefined;

  /** Returns to the first page whenever this value changes. */
  declare resetKey: unknown;

  /** Smallest accepted page size; smaller values are raised. */
  declare minPageSize: number;

  /** Most cursors kept for backward navigation; older ones are dropped. */
  declare maxCursorHistory: number | undefined;

  /** `bigint` keeps totals beyond 2^53 exact through `bigTotal`. */
  declare numericMode: 'number' | 'bigint';

  declare bigTotal: WarPaginationBigNumeric | undefined;

  declare bigPage: WarPaginationBigNumeric | undefined;

  declare bigPageSize: WarPaginationBigNumeric | undefined;

  /** A shared state holder that keeps several pagers in sync. */
  declare controller: WarPaginationController | undefined;

  declare retries: number;

  declare retryDelay: number;

  declare protected width: number;

  declare protected error: unknown;

  declare protected jumpValue: string;

  declare protected jumpError: string;

  declare protected announcement: string;

  declare protected narrow: boolean;

  declare protected pending: boolean;

  private readonly localize = new LocalizeController(this);

  private warned = '';

  private rangeKey: string | undefined;

  private announceTimer: ReturnType<typeof setTimeout> | undefined;

  private debounceTimer: ReturnType<typeof setTimeout> | undefined;

  private debounced: { page: number; source: WarPaginationSource } | undefined;

  private guard = 0;

  private abort: AbortController | undefined;

  private requestId = 0;

  private loadedPage: number | undefined;

  private readonly pages = new Map<string, WarPaginationResponse>();

  private readonly cursors = new Map<number, string>();

  private unbind: (() => void) | undefined;

  private syncing = false;

  private configWarnings: string[] = [];

  private resize: ResizeObserver | undefined;

  private defaults = { page: 1, pageSize: 10 };

  private sentinel: IntersectionObserver | undefined;

  private watched: Element | undefined;

  private refocus: string | undefined;

  private readonly onViewport = (): void => onViewport(getPaginationHost(this));

  /** The narrowest breakpoint rule that currently applies. */
  get activeBreakpoint(): WarPaginationBreakpoint | undefined { return activeBreakpoint(getPaginationHost(this)); }

  constructor() {
    super();
    this.page = 1;
    this.pageSize = 10;
    this.siblingCount = 1;
    this.boundaryCount = 1;
    this.ellipsisMinGap = 2;
    this.showPrevButton = true;
    this.showNextButton = true;
    this.showFirstButton = false;
    this.showLastButton = false;
    this.clampPolicy = 'clamp';
    this.emptyPageCount = 0;
    this.hideWhenEmpty = false;
    this.landmark = true;
    this.currentValue = 'page';
    this.disabled = false;
    this.disabledStrategy = 'native';
    this.showInfo = false;
    this.infoPreset = 'range';
    this.infoPlacement = 'start';
    this.rangeSeparator = '–';
    this.numberNotation = 'standard';
    this.compactThreshold = 10000;
    this.totalMode = 'exact';
    this.selectedCount = 0;
    this.condenseBelow = 0;
    this.announceRangeChanges = true;
    this.announcePoliteness = 'polite';
    this.announceDebounce = 0;
    this.showPageSizeSelector = false;
    this.pageSizeOptions = [10, 20, 50, 100];
    this.showAllOption = false;
    this.allSelected = false;
    this.pageSizeStrategy = 'preserve-first';
    this.showQuickJumper = false;
    this.jumperSubmitOn = 'enter';
    this.jumperOutOfRange = 'clamp';
    this.jumperInputMode = 'numeric';
    this.jumperVariant = 'input';
    this.jumperButton = 'never';
    this.jumperErrorDisplay = 'inline';
    this.hideOnSinglePage = false;
    this.layout = 'info,size,pager,jumper';
    this.loading = false;
    this.guardTimeout = 0;
    this.debounce = 0;
    this.onTotalChange = 'clamp';
    this.errorPolicy = 'stay';
    this.cache = false;
    this.prefetch = 0;
    this.urlSync = false;
    this.pageParam = 'page';
    this.pageSizeParam = 'pageSize';
    this.urlHistory = 'replace';
    this.density = 'comfortable';
    this.unstyled = false;
    this.retries = 0;
    this.indexBase = 1;
    this.minPageSize = 1;
    this.numericMode = 'number';
    this.retryDelay = 500;
    this.variant = 'numeric';
    this.size = 'md';
    this.shape = 'rounded';
    this.appearance = 'default';
    this.align = 'start';
    this.orientation = 'horizontal';
    this.sizeSelectorStyle = 'select';
    this.edgeContent = 'icon';
    this.controlsPosition = 'split';
    this.hideDisabledEdges = false;
    this.ellipsisAction = 'none';
    this.jumpStep = 0;
    this.breakpointTarget = 'container';
    this.focusStrategy = 'sequential';
    this.keyboardShortcuts = false;
    this.width = 0;
    this.jumpValue = '';
    this.jumpError = '';
    this.announcement = '';
    this.narrow = false;
    this.pending = false;
  }

  /** Adds or extends the messages of a language for every instance. */
  static registerLocale(tag: string, messages: WarPaginationMessages): void {
    const key = tag.toLowerCase();
    catalogues.set(key, { ...catalogues.get(key), ...messages });
  }

  /** Loads the messages of a language the first time it is used. */
  static registerLocaleLoader(
    tag: string,
    loader: () => Promise<WarPaginationMessages>,
  ): void {
    loaders.set(tag.toLowerCase(), loader);
  }

  /** Built-in message keys that a catalogue does not translate. */
  static validateCatalogue(messages: WarPaginationMessages): string[] {
    return Object.keys(en).filter((key) => !(key in messages));
  }

  getDirection(): 'ltr' | 'rtl' { return getDirection(getPaginationHost(this)); }

  /** Instance, then full tag, then language, then built-in message. */
  getMessage(key: string, values: Record<string, string | number> = {},): string { return getMessage(getPaginationHost(this), key, values); }

  private text(key: string, values: Record<string, string | number> = {},): string { return text(getPaginationHost(this), key, values); }

  private loadLocale(): void { loadLocale(getPaginationHost(this)); }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasUpdated)
      this.defaults = {
        page: Number(this.getAttribute('page') ?? 1),
        pageSize: Number(this.getAttribute('page-size') ?? 10),
      };
    if (!this.hasUpdated) {
      if (this.defaultPageSize !== undefined)
        this.pageSize = this.defaultPageSize;
      if (this.defaultPage !== undefined) this.page = this.defaultPage;
    }
    if (typeof ResizeObserver !== 'undefined') {
      this.resize = new ResizeObserver(([entry]) => {
        const width = entry?.contentRect.width ?? 0;
        this.narrow = width > 0 && width < this.condenseBelow;
        this.width = width;
      });
      this.resize.observe(this);
    }
    window.addEventListener('resize', this.onViewport);
    window.addEventListener('popstate', this.readUrl);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.resize?.disconnect();
    window.removeEventListener('popstate', this.readUrl);
    window.removeEventListener('resize', this.onViewport);
    this.sentinel?.disconnect();
    this.unbind?.();
    this.unbind = undefined;
    clearTimeout(this.announceTimer);
    this.cancelPending();
    this.guard++;
    this.abort?.abort();
  }

  protected override firstUpdated(): void { firstUpdated(getPaginationHost(this)); }

  /** Whether no total is known and paging follows `hasMore`. */
  private get unknownTotal(): boolean { return unknownTotal(getPaginationHost(this)); }

  private get rowsPerPage(): number { return rowsPerPage(getPaginationHost(this)); }

  /** Warnings raised while normalising `page`, `pageSize` and `totalItems`. */
  get configWarningList(): readonly string[] { return configWarningList(getPaginationHost(this)); }

  /** Converts a page (1-based) to the configured `indexBase`. */
  toIndex(page: number): number { return toIndex(getPaginationHost(this), page); }

  /** Converts a value in `indexBase` to a page (1-based). */
  fromIndex(index: number): number { return fromIndex(getPaginationHost(this), index); }

  /** The current page in `indexBase`. */
  get pageIndex(): number { return pageIndex(getPaginationHost(this)); }

  /** Moves to a page given in `indexBase`. */
  goToIndex(index: number, source: WarPaginationSource = 'api'): boolean { return goToIndex(getPaginationHost(this), index, source); }

  /** Cursors kept for pages after the first, oldest first. */
  get cursorHistory(): readonly string[] { return cursorHistory(getPaginationHost(this)); }

  /** Drops every kept cursor; the next load starts from the beginning. */
  resetCursorHistory(): void { resetCursorHistory(getPaginationHost(this)); }

  private trimCursors(): void { trimCursors(getPaginationHost(this)); }

  /** The exact range in bigint mode, from `bigTotal`, `bigPage` and `bigPageSize`. */
  getBigRange(): BigRange { return getBigRange(getPaginationHost(this)); }

  /** Page numbers around the current bigint page; `null` is an ellipsis. */
  getBigPageItems(): (bigint | null)[] { return getBigPageItems(getPaginationHost(this)); }

  /** Moves to a bigint page, exact at any size. Returns whether it moved. */
  goToBig(page: BigNumeric): boolean { return goToBig(getPaginationHost(this), page); }

  /** Explains what number mode would lose for the current `bigTotal`. */
  get precisionWarning(): string | undefined { return getPrecisionWarning(getPaginationHost(this)); }

  getState(): WarPaginationState { return getState(getPaginationHost(this)); }

  getRangeInfo(): WarPaginationRangeInfo { return getRangeInfo(getPaginationHost(this)); }

  get canPrevious(): boolean { return canPrevious(getPaginationHost(this)); }

  get canNext(): boolean { return canNext(getPaginationHost(this)); }

  get isEmpty(): boolean { return isEmpty(getPaginationHost(this)); }

  get pageCount(): number { return pageCount(getPaginationHost(this)); }

  /** The page controls and page numbers, in display order. */
  get items(): WarPaginationItem[] { return items(getPaginationHost(this)); }

  /** Moves to a page, clamped to the valid range. Returns whether it moved. */
  goTo(page: number, source: WarPaginationSource = 'api'): boolean { return goTo(getPaginationHost(this), page, source); }

  /** Changes the page size; `'all'` shows every item. */
  setPageSize(size: number | 'all', strategy: WarPaginationSizeStrategy = this.pageSizeStrategy, source: WarPaginationSource = 'api',): boolean { return setPageSize(getPaginationHost(this), size, strategy, source); }

  private requestChange(page: number, pageSize: number, source: WarPaginationSource, all = this.allSelected && pageSize === this.rowsPerPage,): boolean { return requestChange(getPaginationHost(this), page, pageSize, source, all); }

  private apply(page: number, pageSize: number, all: boolean, previous: WarPaginationState, source: WarPaginationSource,): void { apply(getPaginationHost(this), page, pageSize, all, previous, source); }

  /** Applies a debounced navigation now. */
  flush(): boolean { return flush(getPaginationHost(this)); }

  cancelPending(): void { cancelPending(getPaginationHost(this)); }

  /** The page waiting for the debounce delay, if any. */
  get pendingPage(): number | undefined { return pendingPage(getPaginationHost(this)); }

  private navigate(page: number, source: WarPaginationSource): void { navigate(getPaginationHost(this), page, source); }

  /** Drops cached pages and loads the current one again. */
  refresh(): Promise<void> { return refresh(getPaginationHost(this)); }

  retry(): Promise<void> { return retry(getPaginationHost(this)); }

  private async fetchPage(page: number, signal: AbortSignal,): Promise<WarPaginationResponse> { return fetchPage(getPaginationHost(this), page, signal); }

  private async load(from: number | undefined): Promise<void> { return load(getPaginationHost(this), from); }

  private readonly readUrl = (): void => readUrl(getPaginationHost(this));

  private write(): void { write(getPaginationHost(this)); }

  private restore(): void { restore(getPaginationHost(this)); }

  clearPersistedState(): void { clearPersistedState(getPaginationHost(this)); }

  focusQuickJumper(): void { focusQuickJumper(getPaginationHost(this)); }

  first(): boolean { return first(getPaginationHost(this)); }

  previous(): boolean { return previous(getPaginationHost(this)); }

  next(): boolean { return next(getPaginationHost(this)); }

  last(): boolean { return last(getPaginationHost(this)); }

  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    if (changed.has('page') && this.hasUpdated)
      this.refocus = (this.shadowRoot?.activeElement as HTMLElement | null)
        ?.dataset.key;
    if (changed.has('controller')) this.bindController();
    if (
      this.hasUpdated &&
      changed.has('resetKey') &&
      !Object.is(changed.get('resetKey'), this.resetKey)
    ) {
      const previous = this.getState();
      if (previous.page !== 1) {
        this.page = 1;
        this.emit('page-change', {
          index: this.toIndex(1),
          reason: 'reset',
          page: 1,
          previousPage: previous.page,
          source: 'reset',
        });
        this.emit('change', {
          ...this.getState(),
          previous,
          reasons: ['page'],
          source: 'reset',
        });
        this.write();
        this.pushController(this.getState());
      }
    }
    if (
      this.onTotalChange === 'reset' &&
      changed.get('totalItems') !== undefined
    )
      this.page = 1;
  }

  private bindController(): void { bindController(getPaginationHost(this)); }

  private pushController(state: WarPaginationState): void { pushController(getPaginationHost(this), state); }

  private clampPage(page: number): number { return clampPage(getPaginationHost(this), page); }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    const { totalItems, totalPages } = this;
    let message = '';
    if (totalItems !== undefined && totalPages !== undefined)
      message = 'totalItems and totalPages are both set; totalItems is used.';
    else if (totalItems !== undefined && totalItems < 0)
      message = 'totalItems is negative; it is treated as 0.';
    else if (totalPages !== undefined && !Number.isInteger(totalPages))
      message = 'totalPages is fractional; it is rounded down.';
    if (message && message !== this.warned) {
      devWarn('war-pagination', message);
      this.emit('config-warning', { message });
    }
    this.warned = message;

    if (changed.has('dataSource')) {
      this.pages.clear();
      void this.load(undefined);
    }
    this.announce();
    this.watchSentinel();
    this.loadLocale();
    if (this.refocus) {
      // Keep keyboard focus when the activated control moved or disabled.
      const root = this.shadowRoot!;
      const same = root.querySelector<HTMLElement>(
        `[data-key="${this.refocus}"]:not(:disabled)`,
      );
      if (!root.activeElement || root.activeElement.matches(':disabled'))
        (same ?? root.querySelector<HTMLElement>('[aria-current]'))?.focus();
      this.refocus = undefined;
    }

    // Without a total the requested page cannot be judged yet.
    if (totalItems === undefined && totalPages === undefined) return;
    const requested = this.page;
    const applied = this.clampPage(requested);
    if (Object.is(applied, requested)) return;
    this.page = applied;
    if (this.clampPolicy === 'clamp-and-emit')
      this.emit('page-corrected', { requested, applied });
  }

  private name(): string { return name(getPaginationHost(this)); }

  private pageText(page: number): string { return pageText(getPaginationHost(this), page); }

  private isOff(item: WarPaginationItem): boolean { return isOff(getPaginationHost(this), item); }

  private renderEllipsis(item: WarPaginationItem) { return renderEllipsis(getPaginationHost(this), item); }

  private slots(item: WarPaginationItem, current: boolean): string[] { return slots(getPaginationHost(this), item, current); }

  private slotClass(item: WarPaginationItem, current: boolean) { return slotClass(getPaginationHost(this), item, current); }

  private slotStyle(item: WarPaginationItem, current: boolean) { return slotStyle(getPaginationHost(this), item, current); }

  private renderContent(item: WarPaginationItem, current: boolean) { return renderContent(getPaginationHost(this), item, current); }

  private renderItem(item: WarPaginationItem) { return renderItem(getPaginationHost(this), item); }

  private onKeydown(event: KeyboardEvent): void { onKeydown(getPaginationHost(this), event); }

  /** Loads the next page and keeps the ones already shown. */
  loadMore(): boolean { return loadMore(getPaginationHost(this)); }

  private watchSentinel(): void { watchSentinel(getPaginationHost(this)); }

  private renderMore(variant: WarPaginationVariant) { return renderMore(getPaginationHost(this), variant); }

  private number(value: number): string { return number(getPaginationHost(this), value); }

  private noun(count: number | undefined): string { return noun(getPaginationHost(this), count); }

  /** The summary text for the current state. */
  get infoText(): string { return infoText(getPaginationHost(this)); }

  private announce(): void { announce(getPaginationHost(this)); }

  private renderInfo() { return renderInfo(getPaginationHost(this)); }

  private renderSize() { return renderSize(getPaginationHost(this)); }

  /** Validates and applies the text typed in the quick jumper. */
  jump(value: string = this.jumpValue): boolean { return jump(getPaginationHost(this), value); }

  private renderJumper() { return renderJumper(getPaginationHost(this)); }

  override render() { return render(getPaginationHost(this)); }
}

defineWarElement('pagination', WarPagination);
