import { html, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { devWarn } from '../../base/dev-warn.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';
import { paginationMessages as en } from './pagination-messages.js';
import { paginationRange, type WarPaginationItem } from './pagination-items.js';
import {
  type WarPaginationController,
  type WarPaginationControllerState,
} from './pagination-controller.js';
import {
  bigPageItems,
  bigRange,
  precisionWarning,
  toBig,
  type BigNumeric,
  type BigRange,
} from './pagination-bigint.js';
import { paginationStyles } from './pagination-styles.js';
import {
  getPageRange,
  parseUrlState,
  serializeUrlState,
  type WarPaginationDataSource,
  type WarPaginationResponse,
} from './pagination-data.js';
import { en as paginationEnglish } from '@warlockcode/warui-core/i18n/messages/pagination';
import { registerMessages } from '../../base/messages.js';

registerMessages('pagination', 'en', paginationEnglish);

export type WarPaginationClampPolicy = 'clamp' | 'clamp-and-emit';
export type WarPaginationDisabledStrategy = 'native' | 'aria';
/** What caused a change. */
export type WarPaginationSource =
  | 'click'
  | 'api'
  | 'jumper'
  | 'size-selector'
  | 'history'
  | 'reset'
  | 'controller';
export type WarPaginationSizeStrategy =
  'reset' | 'preserve-first' | 'keep-page';

export interface WarPaginationState {
  page: number;
  pageSize: number;
  pageCount: number;
  totalItems: number | undefined;
}

export interface WarPaginationRangeInfo extends WarPaginationState {
  start: number;
  end: number;
  isEmpty: boolean;
}

export interface WarPaginationBeforeChange {
  page: number;
  pageSize: number;
  previous: WarPaginationState;
  source: WarPaginationSource;
  /** Delays the change; resolving `false` or rejecting cancels it. */
  waitUntil(guard: Promise<unknown>): void;
  /** Sends the change to another page. */
  redirect(page: number): void;
}

export type WarPaginationVariant =
  'numeric' | 'simple' | 'compact' | 'mini' | 'dots' | 'load-more' | 'infinite';

export interface WarPaginationBreakpoint {
  /** The rule applies up to this width in pixels. */
  maxWidth: number;
  variant?: WarPaginationVariant;
  siblingCount?: number;
  boundaryCount?: number;
  /** Parts to show, as in `layout`. */
  layout?: string;
}

type ControlType = 'first' | 'previous' | 'next' | 'last';

/** A message: a template, or one template per plural category. */
export type WarPaginationMessage =
  string | Partial<Record<Intl.LDMLPluralRule, string>>;
export type WarPaginationMessages = Record<string, WarPaginationMessage>;

const catalogues = new Map<string, WarPaginationMessages>();
const loaders = new Map<string, () => Promise<WarPaginationMessages>>();

const list = {
  fromAttribute: (value: string | null) =>
    value ? value.split(',').map(Number) : [],
};

/** Boolean that defaults to true and is turned off with `="false"`. */
const onByDefault = {
  fromAttribute: (value: string | null) => value !== 'false',
};

const GLYPHS = { first: '«', previous: '‹', next: '›', last: '»' } as const;
const SHORT = {
  first: 'paginationFirstShort',
  previous: 'paginationPreviousShort',
  next: 'paginationNextShort',
  last: 'paginationLastShort',
} as const;
const NAMES = {
  first: 'paginationFirst',
  previous: 'paginationPrevious',
  next: 'paginationNext',
  last: 'paginationLast',
} as const;

export type WarPaginationBigNumeric = BigNumeric;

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
  /** Automatic retries of a failed load, doubling `retryDelay` each time. */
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

  private readonly onViewport = (): void => {
    if (this.breakpointTarget === 'viewport' && this.breakpoints)
      this.requestUpdate();
  };

  /** The narrowest breakpoint rule that currently applies. */
  get activeBreakpoint(): WarPaginationBreakpoint | undefined {
    const width =
      this.breakpointTarget === 'viewport' ? window.innerWidth : this.width;
    if (!(width > 0)) return undefined;
    return [...(this.breakpoints ?? [])]
      .sort((a, b) => a.maxWidth - b.maxWidth)
      .find((rule) => width <= rule.maxWidth);
  }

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

  getDirection(): 'ltr' | 'rtl' {
    return this.localize.direction;
  }

  /** Instance, then full tag, then language, then built-in message. */
  getMessage(
    key: string,
    values: Record<string, string | number> = {},
  ): string {
    return this.text(key, values);
  }

  private text(
    key: string,
    values: Record<string, string | number> = {},
  ): string {
    const tag = (this.lang || this.localize.locale).toLowerCase();
    const language = tag.split('-')[0]!;
    const message =
      this.messages?.[key] ??
      catalogues.get(tag)?.[key] ??
      catalogues.get(language)?.[key];
    if (message === undefined) return this.localize.message(key, values);
    const template =
      typeof message === 'string'
        ? message
        : (message[
            new Intl.PluralRules(tag).select(Number(values.count ?? 0))
          ] ??
          message.other ??
          '');
    return template.replace(/\{(\w+)\}/g, (token, name: string) =>
      String(values[name] ?? token),
    );
  }

  private loadLocale(): void {
    const tag = (this.lang || this.localize.locale).toLowerCase();
    const loader = loaders.get(tag);
    if (!loader) return;
    loaders.delete(tag);
    void loader().then(
      (messages) => {
        WarPagination.registerLocale(tag, messages);
        this.requestUpdate();
        this.emit('locale-load', { locale: tag });
      },
      (error: unknown) => {
        loaders.set(tag, loader);
        this.emit('locale-error', { locale: tag, error });
      },
    );
  }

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

  protected override firstUpdated(): void {
    this.restore();
    this.readUrl();
  }

  /** Whether no total is known and paging follows `hasMore`. */
  private get unknownTotal(): boolean {
    return (
      this.totalItems === undefined &&
      this.totalPages === undefined &&
      (this.hasMore !== undefined || this.dataSource !== undefined)
    );
  }

  private get rowsPerPage(): number {
    if (this.allSelected && this.totalItems) return this.totalItems;
    const raw = Math.floor(Number(this.pageSize));
    const size = Number.isFinite(raw) && raw >= 1 ? raw : 10;
    const floor = Math.max(1, Math.floor(this.minPageSize) || 1);
    const ceiling = this.maxPageSize ?? Infinity;
    return Math.min(ceiling, Math.max(floor, size));
  }

  /** Warnings raised while normalising `page`, `pageSize` and `totalItems`. */
  get configWarningList(): readonly string[] {
    const out: string[] = [];
    for (const [name, value] of [
      ['pageSize', this.pageSize],
      ['totalItems', this.totalItems],
      ['page', this.page],
    ] as const) {
      if (value === undefined) continue;
      if (typeof value === 'number' && Number.isNaN(value))
        out.push(`${name} is not a number; the default is used.`);
    }
    if (this.pageSize < this.minPageSize)
      out.push(
        `pageSize is below minPageSize; it is raised to ${this.rowsPerPage}.`,
      );
    if (this.maxPageSize !== undefined && this.pageSize > this.maxPageSize)
      out.push(
        `pageSize is above maxPageSize; it is capped at ${this.rowsPerPage}.`,
      );
    return out;
  }

  /** Converts a page (1-based) to the configured `indexBase`. */
  toIndex(page: number): number {
    return page - 1 + this.indexBase;
  }

  /** Converts a value in `indexBase` to a page (1-based). */
  fromIndex(index: number): number {
    return index - this.indexBase + 1;
  }

  /** The current page in `indexBase`. */
  get pageIndex(): number {
    return this.toIndex(this.clampPage(this.page));
  }

  /** Moves to a page given in `indexBase`. */
  goToIndex(index: number, source: WarPaginationSource = 'api'): boolean {
    return this.goTo(this.fromIndex(index), source);
  }

  /** Cursors kept for pages after the first, oldest first. */
  get cursorHistory(): readonly string[] {
    return [...this.cursors.entries()]
      .sort(([a], [b]) => a - b)
      .map(([, cursor]) => cursor);
  }

  /** Drops every kept cursor; the next load starts from the beginning. */
  resetCursorHistory(): void {
    this.cursors.clear();
    this.emit('cursor-change', { history: [], reason: 'reset' });
  }

  private trimCursors(): void {
    const max = this.maxCursorHistory;
    if (max === undefined || max < 0) return;
    const pages = [...this.cursors.keys()].sort((a, b) => a - b);
    for (const page of pages.slice(0, Math.max(0, pages.length - max)))
      this.cursors.delete(page);
  }

  /** The exact range in bigint mode, from `bigTotal`, `bigPage` and `bigPageSize`. */
  getBigRange(): BigRange {
    return bigRange(
      this.bigPage ?? 1n,
      this.bigPageSize ?? this.rowsPerPage,
      this.bigTotal ?? 0n,
    );
  }

  /** Page numbers around the current bigint page; `null` is an ellipsis. */
  getBigPageItems(): (bigint | null)[] {
    const { page, pageCount } = this.getBigRange();
    return bigPageItems(page, pageCount, BigInt(this.siblingCount));
  }

  /** Moves to a bigint page, exact at any size. Returns whether it moved. */
  goToBig(page: BigNumeric): boolean {
    const before = this.getBigRange();
    const after = bigRange(page, before.pageSize, before.totalItems);
    if (after.page === before.page) return false;
    this.bigPage = after.page;
    this.emit('big-page-change', {
      page: after.page,
      previousPage: before.page,
      pageCount: after.pageCount,
    });
    return true;
  }

  /** Explains what number mode would lose for the current `bigTotal`. */
  get precisionWarning(): string | undefined {
    return this.bigTotal === undefined
      ? undefined
      : precisionWarning(toBig(this.bigTotal));
  }

  getState(): WarPaginationState {
    return {
      page: this.clampPage(this.page),
      pageSize: this.rowsPerPage,
      pageCount: this.pageCount,
      totalItems: this.totalItems,
    };
  }

  getRangeInfo(): WarPaginationRangeInfo {
    const state = this.getState();
    const total =
      this.totalItems ??
      (this.totalPages === undefined && !this.unknownTotal ? 0 : undefined);
    const range = getPageRange(state.page, state.pageSize, total);
    return { ...state, ...range, isEmpty: this.isEmpty };
  }

  get canPrevious(): boolean {
    return !this.disabled && this.clampPage(this.page) > 1;
  }

  get canNext(): boolean {
    return !this.disabled && this.clampPage(this.page) < this.pageCount;
  }

  get isEmpty(): boolean {
    return this.totalItems !== undefined && !(this.totalItems > 0);
  }

  get pageCount(): number {
    if (this.isEmpty) return this.emptyPageCount === 1 ? 1 : 0;
    if (this.unknownTotal) {
      const page = Math.max(1, Math.floor(this.page) || 1);
      return this.hasMore ? page + 1 : page;
    }
    const count =
      this.totalItems !== undefined
        ? Math.ceil(this.totalItems / this.rowsPerPage)
        : Math.floor(this.totalPages ?? 0);
    return count > 0 ? count : 0;
  }

  /** The page controls and page numbers, in display order. */
  get items(): WarPaginationItem[] {
    const count = this.pageCount;
    const page = this.clampPage(this.page);
    const items: WarPaginationItem[] = [];
    const rule = this.activeBreakpoint;
    const variant = rule?.variant ?? this.variant;
    const before: WarPaginationItem[] = [];
    const after: WarPaginationItem[] = [];
    const edges = this.hideDisabledEdges;
    if (this.showFirstButton && !(edges && page <= 1))
      before.push({ type: 'first', page: 1 });
    if (this.showPrevButton && !(edges && page <= 1))
      before.push({ type: 'previous', page: Math.max(1, page - 1) });
    if (variant === 'numeric')
      items.push(
        ...paginationRange(
          page,
          count,
          rule?.siblingCount ?? this.siblingCount,
          rule?.boundaryCount ?? this.boundaryCount,
          this.ellipsisMinGap,
        ),
      );
    else if (variant === 'dots')
      for (let n = 1; n <= Math.min(count, 50); n++)
        items.push({ type: 'page', page: n });
    if (this.showNextButton && !(edges && page >= count))
      after.push({ type: 'next', page: Math.min(count, page + 1) });
    if (this.showLastButton && !this.unknownTotal && !(edges && page >= count))
      after.push({ type: 'last', page: count });
    if (this.controlsPosition === 'start')
      return [...before, ...after, ...items];
    if (this.controlsPosition === 'end') return [...items, ...before, ...after];
    return [...before, ...items, ...after];
  }

  /** Moves to a page, clamped to the valid range. Returns whether it moved. */
  goTo(page: number, source: WarPaginationSource = 'api'): boolean {
    if (this.disabled || this.isEmpty || this.pageCount === 0) return false;
    const next = this.clampPage(page);
    if (next === this.clampPage(this.page)) return false;
    if (
      this.dataSource &&
      this.maxCursorHistory !== undefined &&
      next > 1 &&
      next !== this.page + 1 &&
      this.cursors.size > 0 &&
      !this.cursors.has(next)
    )
      return false;
    return this.requestChange(next, this.rowsPerPage, source);
  }

  /** Changes the page size; `'all'` shows every item. */
  setPageSize(
    size: number | 'all',
    strategy: WarPaginationSizeStrategy = this.pageSizeStrategy,
    source: WarPaginationSource = 'api',
  ): boolean {
    const all = size === 'all';
    const next = all ? this.totalItems : Math.floor(size);
    if (this.disabled || !next || next < 1) return false;
    if (next === this.rowsPerPage && all === this.allSelected) return false;
    const state = this.getState();
    const anchor =
      this.resolveAnchor?.(state) ?? (state.page - 1) * state.pageSize;
    const page =
      all || strategy === 'reset'
        ? 1
        : strategy === 'keep-page'
          ? state.page
          : Math.floor(anchor / next) + 1;
    return this.requestChange(page, next, source, all);
  }

  private requestChange(
    page: number,
    pageSize: number,
    source: WarPaginationSource,
    all = this.allSelected && pageSize === this.rowsPerPage,
  ): boolean {
    const previous = this.getState();
    const guards: Promise<unknown>[] = [];
    let target = page;
    const detail: WarPaginationBeforeChange = {
      page,
      pageSize,
      previous,
      source,
      waitUntil: (guard) => void guards.push(guard),
      redirect: (to) => {
        target = to;
      },
    };
    const ticket = ++this.guard;
    const cancelled = () => {
      this.emit('change-cancelled', { page: target, pageSize, source });
    };
    if (!this.emit('before-change', detail, { cancelable: true })) {
      cancelled();
      return false;
    }
    const apply = () => this.apply(target, pageSize, all, previous, source);
    if (!guards.length) {
      apply();
      return true;
    }
    this.pending = true;
    this.emit('guard-start', { page: target });
    const settled = Promise.all(guards);
    const timeout = new Promise<never>((_, reject) => {
      if (this.guardTimeout > 0)
        setTimeout(() => reject(new Error('timeout')), this.guardTimeout);
    });
    void Promise.race([settled, timeout])
      .then((results) => !results.includes(false))
      .catch(() => false)
      .then((allowed) => {
        if (ticket !== this.guard) return;
        this.pending = false;
        this.emit('guard-end', { page: target, allowed });
        if (allowed) apply();
        else cancelled();
      });
    return true;
  }

  private apply(
    page: number,
    pageSize: number,
    all: boolean,
    previous: WarPaginationState,
    source: WarPaginationSource,
  ): void {
    const sizeChanged =
      pageSize !== previous.pageSize || all !== this.allSelected;
    this.allSelected = all;
    if (!all) this.pageSize = pageSize;
    if (sizeChanged) {
      this.cursors.clear();
      this.emit('cursor-change', { history: [], reason: 'page-size' });
    }
    this.page = this.unknownTotal ? Math.max(1, page) : this.clampPage(page);
    const state = this.getState();
    const reasons: ('page' | 'page-size')[] = [];
    if (state.page !== previous.page) {
      reasons.push('page');
      this.emit('page-change', {
        index: this.toIndex(state.page),
        reason: source === 'reset' ? 'reset' : undefined,
        page: state.page,
        previousPage: previous.page,
        source,
      });
    }
    if (sizeChanged) {
      reasons.push('page-size');
      this.emit('page-size-change', {
        pageSize: state.pageSize,
        previousPageSize: previous.pageSize,
        page: state.page,
        all,
        source,
      });
    }
    this.emit('change', { ...state, previous, reasons, source });
    this.write();
    this.pushController(state);
    void this.load(previous.page);
  }

  /** Applies a debounced navigation now. */
  flush(): boolean {
    const waiting = this.debounced;
    this.cancelPending();
    return waiting ? this.goTo(waiting.page, waiting.source) : false;
  }

  cancelPending(): void {
    clearTimeout(this.debounceTimer);
    this.debounced = undefined;
  }

  /** The page waiting for the debounce delay, if any. */
  get pendingPage(): number | undefined {
    return this.debounced?.page;
  }

  private navigate(page: number, source: WarPaginationSource): void {
    if (!(this.debounce > 0)) {
      this.goTo(page, source);
      return;
    }
    clearTimeout(this.debounceTimer);
    this.debounced = { page, source };
    this.debounceTimer = setTimeout(() => this.flush(), this.debounce);
  }

  /** Drops cached pages and loads the current one again. */
  refresh(): Promise<void> {
    this.pages.clear();
    this.emit('refresh', this.getState());
    return this.load(this.loadedPage);
  }

  retry(): Promise<void> {
    return this.load(this.loadedPage);
  }

  private async fetchPage(
    page: number,
    signal: AbortSignal,
  ): Promise<WarPaginationResponse> {
    const key = `${page}/${this.rowsPerPage}`;
    const hit = this.cache ? this.pages.get(key) : undefined;
    if (hit) {
      this.emit('cache-hit', { page });
      return hit;
    }
    const response = await this.dataSource!({
      page,
      pageSize: this.rowsPerPage,
      cursor: this.cursors.get(page),
      signal,
    });
    if (this.cache) this.pages.set(key, response);
    if (response.nextCursor !== undefined) {
      this.cursors.set(page + 1, response.nextCursor);
      this.trimCursors();
      this.emit('cursor-change', {
        history: this.cursorHistory,
        reason: 'forward',
      });
    }
    return response;
  }

  private async load(from: number | undefined): Promise<void> {
    if (!this.dataSource) return;
    this.abort?.abort();
    const abort = (this.abort = new AbortController());
    const id = ++this.requestId;
    const page = Math.max(1, this.page);
    this.error = undefined;
    this.loading = true;
    this.emit('load', { page, pageSize: this.rowsPerPage });
    try {
      let response: WarPaginationResponse;
      for (let attempt = 0; ; attempt++) {
        try {
          response = await this.fetchPage(page, abort.signal);
          break;
        } catch (error) {
          if (attempt >= this.retries || id !== this.requestId) throw error;
          const delay = this.retryDelay * 2 ** attempt;
          this.emit('retry', { page, attempt: attempt + 1, delay });
          await new Promise((done) => setTimeout(done, delay));
          if (id !== this.requestId) return;
        }
      }
      if (id !== this.requestId) {
        this.emit('stale-response', { page });
        return;
      }
      this.loading = false;
      this.loadedPage = page;
      if (response.total !== undefined) this.totalItems = response.total;
      if (response.hasMore !== undefined) this.hasMore = response.hasMore;
      this.emit('loaded', { page, ...response });
      for (let n = page + 1; this.cache && n <= page + this.prefetch; n++) {
        if (this.pageCount < n || this.pages.has(`${n}/${this.rowsPerPage}`))
          break;
        this.emit('prefetch', { page: n });
        await this.fetchPage(n, abort.signal);
      }
    } catch (error) {
      if (id !== this.requestId) return;
      this.loading = false;
      this.error = error;
      this.emit('load-error', { page, error });
      if (this.errorPolicy === 'revert' && from !== undefined) this.page = from;
    }
  }

  private readonly readUrl = (): void => {
    if (!this.urlSync) return;
    const { page, pageSize } = parseUrlState(
      location.search,
      this.pageParam,
      this.pageSizeParam,
    );
    const previous = this.getState();
    const next = page ?? this.defaults.page;
    const size = pageSize ?? this.defaults.pageSize;
    if (next === previous.page && size === previous.pageSize) return;
    this.page = next;
    this.pageSize = size;
    this.emit('change', {
      ...this.getState(),
      previous,
      reasons: ['page'],
      source: 'history',
    });
  };

  private write(): void {
    const { page, pageSize } = this.getState();
    if (this.urlSync) {
      const search = serializeUrlState(
        location.search,
        { page, pageSize },
        this.defaults,
        this.pageParam,
        this.pageSizeParam,
      );
      const url = `${location.pathname}${search}${location.hash}`;
      if (this.urlHistory === 'push') history.pushState(history.state, '', url);
      else history.replaceState(history.state, '', url);
    }
    if (this.persistKey)
      try {
        localStorage.setItem(
          this.persistKey,
          JSON.stringify({ page, pageSize }),
        );
      } catch {
        // Storage can be blocked or full; paging still works.
      }
  }

  private restore(): void {
    if (!this.persistKey) return;
    try {
      const saved = JSON.parse(
        localStorage.getItem(this.persistKey) ?? 'null',
      ) as { page?: unknown; pageSize?: unknown } | null;
      if (!saved) return;
      if (typeof saved.pageSize === 'number') this.pageSize = saved.pageSize;
      if (typeof saved.page === 'number') this.page = saved.page;
      this.emit('restored', { page: this.page, pageSize: this.pageSize });
    } catch {
      // Unreadable state is ignored.
    }
  }

  clearPersistedState(): void {
    if (this.persistKey) localStorage.removeItem(this.persistKey);
  }

  focusQuickJumper(): void {
    this.shadowRoot?.querySelector<HTMLInputElement>('input')?.focus();
  }

  first(): boolean {
    return this.goTo(1);
  }

  previous(): boolean {
    return this.goTo(this.page - 1);
  }

  next(): boolean {
    return this.goTo(this.page + 1);
  }

  last(): boolean {
    return this.goTo(this.pageCount);
  }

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

  private bindController(): void {
    this.unbind?.();
    this.unbind = undefined;
    const controller = this.controller;
    if (!controller) return;
    const pull = (state: WarPaginationControllerState) => {
      if (this.syncing) return;
      this.syncing = true;
      this.pageSize = state.pageSize;
      this.totalItems = state.totalItems;
      if (state.page !== this.page) {
        const previous = this.getState();
        this.page = state.page;
        this.emit('page-change', {
          index: this.toIndex(state.page),
          page: state.page,
          previousPage: previous.page,
          source: 'controller',
        });
      }
      this.syncing = false;
    };
    pull(controller.getState());
    this.unbind = controller.subscribe(pull);
  }

  private pushController(state: WarPaginationState): void {
    if (!this.controller || this.syncing) return;
    this.syncing = true;
    this.controller.setPageSize(state.pageSize);
    this.controller.setPage(state.page);
    this.syncing = false;
  }

  private clampPage(page: number): number {
    if (Number.isNaN(page)) return 1;
    const count = this.unknownTotal
      ? Infinity
      : this.pageCount || (this.isEmpty ? 1 : Infinity);
    const applied = Math.max(1, Math.min(count, Math.floor(page)));
    return Number.isFinite(applied) ? applied : 1;
  }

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

  private name(): string {
    if (this.labelledby) {
      const root = this.getRootNode() as Document | ShadowRoot;
      const text = root.getElementById?.(this.labelledby)?.textContent?.trim();
      if (text) return text;
      devWarn('war-pagination', `No element with id "${this.labelledby}".`);
    }
    return this.label || this.text('paginationLabel');
  }

  private pageText(page: number): string {
    if (this.formatPage) return this.formatPage(page);
    if (!this.numberingSystem) return String(page);
    return new Intl.NumberFormat(this.localize.locale, {
      numberingSystem: this.numberingSystem,
      useGrouping: false,
    }).format(page);
  }

  private isOff(item: WarPaginationItem): boolean {
    if (this.disabled || this.loading) return true;
    if (item.type === 'page') return false;
    const page = this.clampPage(this.page);
    const count = this.pageCount;
    const back = item.type === 'first' || item.type === 'previous';
    return count < 2 || (back ? page <= 1 : page >= count);
  }

  private renderEllipsis(item: WarPaginationItem) {
    const from = item.fromPage ?? 1;
    const to = item.toPage ?? from;
    const label = this.text('paginationOmitted', { from, to });
    const mark = html`<slot name=${item.type}>…</slot>`;
    if (this.ellipsisAction === 'menu') {
      const pages = Array.from(
        { length: Math.min(to - from + 1, 200) },
        (_, index) => from + index,
      );
      return html`<li>
        <span part="ellipsis"
          ><select
            aria-label=${label}
            ?disabled=${this.disabled || this.loading}
            @change=${(event: Event) => {
              const select = event.target as HTMLSelectElement;
              this.navigate(Number(select.value), 'click');
              select.value = '';
            }}
          >
            <option value="" selected>…</option>
            ${pages.map(
              (page) =>
                html`<option value=${page}>${this.pageText(page)}</option>`,
            )}
          </select></span
        >
      </li>`;
    }
    if (this.ellipsisAction === 'jump') {
      const page = this.clampPage(this.page);
      const target = this.jumpStep
        ? page + (to < page ? -this.jumpStep : this.jumpStep)
        : Math.floor((from + to) / 2);
      return html`<li>
        <button
          type="button"
          part="ellipsis"
          data-type=${item.type}
          aria-label=${label}
          title=${label}
          ?disabled=${this.disabled || this.loading}
          @click=${() => this.navigate(target, 'click')}
        >
          <span aria-hidden="true">${mark}</span>
        </button>
      </li>`;
    }
    return html`<li>
      <span part="ellipsis" aria-hidden="true">${mark}</span
      ><span class="sr">${label}</span>
    </li>`;
  }

  private slots(item: WarPaginationItem, current: boolean): string[] {
    return ['item', item.type, ...(current ? ['current'] : [])];
  }

  private slotClass(item: WarPaginationItem, current: boolean) {
    const names = this.slots(item, current)
      .map((slot) => this.classNames?.[slot])
      .filter(Boolean)
      .join(' ');
    return names || nothing;
  }

  private slotStyle(item: WarPaginationItem, current: boolean) {
    const style = this.slots(item, current)
      .map((slot) => this.partStyles?.[slot])
      .filter(Boolean)
      .join(';');
    return style || nothing;
  }

  private renderContent(item: WarPaginationItem, current: boolean) {
    if (this.renderItemContent) return this.renderItemContent(item, current);
    if (item.type === 'page')
      return this.variant === 'dots'
        ? html`<span class="dot" aria-hidden="true"></span>`
        : this.pageText(item.page ?? 1);
    const type = item.type as ControlType;
    const icon = html`<span class="glyph" aria-hidden="true"
      ><slot name="${type}-icon">${GLYPHS[type]}</slot></span
    >`;
    const text = this.text(SHORT[type]);
    if (this.edgeContent === 'text') return text;
    if (this.edgeContent === 'both')
      return type === 'next' || type === 'last'
        ? html`${text} ${icon}`
        : html`${icon} ${text}`;
    return icon;
  }

  private renderItem(item: WarPaginationItem) {
    if (item.type === 'start-ellipsis' || item.type === 'end-ellipsis')
      return this.renderEllipsis(item);
    const target = item.page ?? 1;
    const page = this.clampPage(this.page);
    const count = this.pageCount;
    const current = item.type === 'page' && target === page;
    const off = this.isOff(item);
    const aria = this.disabledStrategy === 'aria';
    const label =
      item.type === 'page'
        ? (this.getItemLabel?.(target, current) ??
          this.text(
            this.variant === 'dots'
              ? 'paginationDot'
              : target === count && !this.unknownTotal
                ? 'paginationLastPage'
                : 'paginationPage',
            { page: target, count },
          ))
        : this.text(NAMES[item.type as ControlType]);
    const roving = this.focusStrategy === 'roving';
    const tab = roving ? (current ? '0' : '-1') : nothing;
    const name = item.type === 'page' ? `page-${target}` : item.type;
    const content = this.renderContent(item, current);
    if (this.getPageHref)
      return html`<li>
        <a
          part="item"
          data-part=${`item-${item.type}`}
          data-testid=${this.testId ? `${this.testId}-${name}` : nothing}
          data-type=${item.type}
          data-key=${name}
          class=${this.slotClass(item, current)}
          style=${this.slotStyle(item, current)}
          href=${off ? nothing : this.getPageHref(target)}
          role=${off ? 'link' : nothing}
          aria-disabled=${off ? 'true' : nothing}
          aria-label=${label}
          aria-current=${current ? this.currentValue : nothing}
          tabindex=${tab}
          @click=${(event: MouseEvent) => {
            // Modified clicks keep their browser meaning (new tab).
            if (event.metaKey || event.ctrlKey || event.shiftKey) return;
            event.preventDefault();
            if (!off) this.navigate(target, 'click');
          }}
          >${content}</a
        >
      </li>`;
    return html`<li>
      <button
        type="button"
        part="item"
        data-part=${`item-${item.type}`}
        data-testid=${this.testId ? `${this.testId}-${name}` : nothing}
        data-type=${item.type}
        data-key=${name}
        class=${this.slotClass(item, current)}
        style=${this.slotStyle(item, current)}
        aria-label=${label}
        aria-current=${current ? this.currentValue : nothing}
        tabindex=${tab}
        ?disabled=${off && !aria}
        aria-disabled=${off && aria ? 'true' : nothing}
        @click=${() => {
          if (!off) this.navigate(target, 'click');
        }}
      >
        ${content}
      </button>
    </li>`;
  }

  private onKeydown(event: KeyboardEvent): void {
    const roving = this.focusStrategy === 'roving';
    if (!roving && !this.keyboardShortcuts) return;
    const controls = [
      ...this.shadowRoot!.querySelectorAll<HTMLElement>('[data-type]'),
    ].filter((element) => !element.hasAttribute('disabled'));
    const index = controls.indexOf(
      this.shadowRoot!.activeElement as HTMLElement,
    );
    if (index < 0) return;
    const rtl = this.localize.direction === 'rtl';
    const vertical = this.orientation === 'vertical';
    const forward = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
    if (event.key === forward || event.key === back) {
      const step = event.key === forward ? 1 : -1;
      const next =
        controls[(index + step + controls.length) % controls.length]!;
      if (roving)
        for (const control of controls)
          control.tabIndex = control === next ? 0 : -1;
      next.focus();
    } else if (this.keyboardShortcuts && event.key === 'Home') this.first();
    else if (this.keyboardShortcuts && event.key === 'End') this.last();
    else if (this.keyboardShortcuts && event.key === 'PageUp') this.previous();
    else if (this.keyboardShortcuts && event.key === 'PageDown') this.next();
    else return;
    event.preventDefault();
  }

  /** Loads the next page and keeps the ones already shown. */
  loadMore(): boolean {
    return this.loading ? false : this.goTo(this.page + 1, 'click');
  }

  private watchSentinel(): void {
    const target = this.shadowRoot?.querySelector('.sentinel') ?? undefined;
    if (target === this.watched) return;
    this.sentinel?.disconnect();
    this.watched = target;
    if (!target || typeof IntersectionObserver === 'undefined') return;
    this.sentinel = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) this.loadMore();
    });
    this.sentinel.observe(target);
  }

  private renderMore(variant: WarPaginationVariant) {
    const done = this.clampPage(this.page) >= this.pageCount;
    return html`${
        variant === 'infinite' && !done && !this.loading && !this.error
          ? html`<span class="sentinel">&nbsp;</span>`
          : nothing
      }<button
        type="button"
        part="more"
        ?disabled=${done || this.disabled || this.loading}
        @click=${() => this.loadMore()}
      >
        ${this.text(this.loading ? 'paginationLoading' : 'paginationLoadMore')}
      </button>`;
  }

  private number(value: number): string {
    const compact =
      this.numberNotation === 'compact' &&
      Math.abs(value) >= this.compactThreshold;
    return new Intl.NumberFormat(this.localize.locale, {
      numberingSystem: this.numberingSystem,
      ...this.numberFormatOptions,
      ...(compact ? { notation: 'compact' } : {}),
    }).format(value);
  }

  private noun(count: number | undefined): string {
    const one =
      new Intl.PluralRules(this.localize.locale).select(count ?? 2) === 'one';
    return one
      ? (this.itemLabel ?? this.text('paginationItem'))
      : (this.itemLabelPlural ??
          (this.itemLabel
            ? `${this.itemLabel}s`
            : this.text('paginationItems')));
  }

  /** The summary text for the current state. */
  get infoText(): string {
    const info = this.getRangeInfo();
    const message = (key: string, values?: Record<string, string | number>) =>
      this.text(key, values);
    if (this.loading) return message('paginationLoading');
    if (this.infoFormatter) return this.infoFormatter(info);
    const total = info.totalItems;
    const noun = this.noun(total);
    // Isolates keep the numbers in order inside right-to-left text.
    const isolate = (text: string) => `\u2068${text}\u2069`;
    const values: Record<string, string> = {
      start: this.number(info.start),
      end: this.number(info.end),
      total: total === undefined ? '' : this.number(total),
      page: this.number(info.page),
      pageCount: this.number(info.pageCount),
      noun,
    };
    if (this.infoTemplate)
      return this.infoTemplate.replace(
        /\{(\w+)\}/g,
        (token, key: string) => values[key] ?? token,
      );
    if (info.isEmpty) return message('paginationRangeEmpty', { noun });
    const range = isolate(
      info.start === info.end
        ? values.start!
        : `${values.start}${this.rangeSeparator}${values.end}`,
    );
    const pageOf = () =>
      message('paginationPageOf', {
        page: values.page!,
        count: values.pageCount!,
      });
    let text: string;
    if (this.unknownTotal) text = message('paginationRangeUnknown', { range });
    else if (this.infoPreset === 'page' || total === undefined) text = pageOf();
    else if (this.infoPreset === 'total')
      text = message('paginationTotal', {
        total: values.total!,
        noun,
        count: total ?? 0,
      });
    else if (this.narrow) text = `${values.page} / ${values.pageCount}`;
    else if (total === 1) text = message('paginationRangeSingle', { noun });
    else
      text = message(
        this.totalMode === 'approximate'
          ? 'paginationRangeApproximate'
          : this.totalMode === 'lower-bound'
            ? 'paginationRangeLowerBound'
            : 'paginationRange',
        { range, total: isolate(values.total!) },
      );
    if (
      this.unfilteredTotalItems !== undefined &&
      this.unfilteredTotalItems !== total
    )
      text += ` ${message('paginationFiltered', {
        total: this.number(this.unfilteredTotalItems),
      })}`;
    if (this.selectedCount > 0)
      text += `, ${message('paginationSelected', {
        selected: this.number(this.selectedCount),
      })}`;
    return text;
  }

  private announce(): void {
    if (this.loading) return;
    const info = this.getRangeInfo();
    const key = [info.start, info.end, info.totalItems, info.page].join();
    if (key === this.rangeKey) return;
    const first = this.rangeKey === undefined;
    this.rangeKey = key;
    if (first) return;
    this.emit('range-change', info);
    if (!this.showInfo || !this.announceRangeChanges) return;
    clearTimeout(this.announceTimer);
    const say = () => {
      this.announcement =
        this.announceFormatter?.(this.getRangeInfo()) ?? this.infoText;
      this.emit('announce', { message: this.announcement });
    };
    if (this.announceDebounce > 0)
      this.announceTimer = setTimeout(say, this.announceDebounce);
    else queueMicrotask(say);
  }

  private renderInfo() {
    const total = this.totalItems;
    const exact =
      this.numberNotation === 'compact' && total !== undefined
        ? new Intl.NumberFormat(this.localize.locale).format(total)
        : nothing;
    return html`<span
        part="info"
        data-placement=${this.infoPlacement}
        title=${exact}
        ><slot name="info">${this.infoText}</slot></span
      ><span class="live" role="status" aria-live=${this.announcePoliteness}
        >${this.announcement}</span
      >`;
  }

  private renderSize() {
    const options = [...new Set([...this.pageSizeOptions, this.pageSize])]
      .filter(
        (size) =>
          Number.isInteger(size) &&
          size > 0 &&
          size <= (this.maxPageSize ?? Infinity),
      )
      .sort((a, b) => a - b);
    const all =
      this.showAllOption &&
      (this.totalItems ?? 0) > 0 &&
      this.totalItems! <= (this.allOptionMaxItems ?? Infinity);
    if (this.sizeSelectorStyle === 'buttons')
      return html`<slot name="size-selector"
        ><span
          part="size"
          role="group"
          aria-label=${this.pageSizeLabel ?? this.text('paginationPageSize')}
          >${options.map(
            (size) =>
              html`<button
                type="button"
                aria-pressed=${String(
                  !this.allSelected && size === this.pageSize,
                )}
                ?disabled=${this.disabled || this.loading}
                @click=${() =>
                  this.setPageSize(
                    size,
                    this.pageSizeStrategy,
                    'size-selector',
                  )}
              >
                ${this.formatPageSizeOption?.(size) ?? this.number(size)}
              </button>`,
          )}</span
        ></slot
      >`;
    return html`<slot name="size-selector"
      ><label part="size"
        ><span>${this.pageSizeLabel ?? this.text('paginationPageSize')}</span
        ><select
          ?disabled=${this.disabled || this.loading}
          @change=${(event: Event) => {
            const select = event.target as HTMLSelectElement;
            const value = select.value;
            this.setPageSize(
              value === 'all' ? 'all' : Number(value),
              this.pageSizeStrategy,
              'size-selector',
            );
            // A cancelled change must not stay selected.
            select.value = this.allSelected ? 'all' : String(this.pageSize);
          }}
        >
          ${options.map(
            (size) =>
              html`<option
                value=${size}
                .selected=${!this.allSelected && size === this.pageSize}
              >
                ${this.formatPageSizeOption?.(size) ?? this.number(size)}
              </option>`,
          )}
          ${
            all
              ? html`<option value="all" .selected=${this.allSelected}>
                  ${this.allOptionLabel ?? this.text('paginationAll')}
                </option>`
              : nothing
          }
        </select></label
      ></slot
    >`;
  }

  /** Validates and applies the text typed in the quick jumper. */
  jump(value: string = this.jumpValue): boolean {
    const text = value.trim();
    if (!text) return false;
    const requested = Number(normalizeDigits(text));
    const count = this.unknownTotal ? Infinity : this.pageCount;
    let error = '';
    if (!Number.isInteger(requested))
      error = this.text('paginationJumpInvalid');
    else if (
      this.jumperOutOfRange === 'reject' &&
      (requested < 1 || requested > count)
    )
      error = this.text('paginationJumpRange', {
        min: 1,
        max: count,
      });
    else error = this.validateJump?.(requested) ?? '';
    this.jumpError = error;
    if (error) {
      this.emit('jump-error', { value: text, message: error });
      return false;
    }
    this.jumpValue = '';
    const page = this.clampPage(requested);
    this.emit('jump', { requested, page });
    this.navigate(page, 'jumper');
    return true;
  }

  private renderJumper() {
    const stepper = this.jumperVariant === 'stepper';
    const showButton =
      this.jumperButton === 'always' ||
      (this.jumperButton === 'when-dirty' && this.jumpValue !== '');
    const off = this.disabled || this.loading;
    return html`<slot name="jumper"
      ><form
        part="jumper"
        novalidate
        @submit=${(event: Event) => {
          event.preventDefault();
          if (this.jumperSubmitOn !== 'blur') this.jump();
        }}
      >
        <label
          ><span>${this.jumperLabel ?? this.text('paginationJump')}</span
          ><input
            type=${stepper ? 'number' : 'text'}
            min="1"
            max=${this.unknownTotal ? nothing : this.pageCount}
            inputmode="numeric"
            .value=${this.jumpValue}
            ?disabled=${off}
            aria-invalid=${this.jumpError ? 'true' : 'false'}
            aria-describedby=${this.jumpError ? 'jump-error' : nothing}
            title=${
              this.jumperErrorDisplay === 'tooltip' && this.jumpError
                ? this.jumpError
                : nothing
            }
            @input=${(event: Event) => {
              const input = event.target as HTMLInputElement;
              if (this.jumperInputMode === 'numeric' && !stepper)
                input.value = input.value.replace(/\P{Nd}/gu, '');
              this.jumpValue = input.value;
              this.jumpError = '';
            }}
            @keydown=${(event: KeyboardEvent) => {
              if (event.key !== 'Enter') return;
              event.preventDefault();
              if (this.jumperSubmitOn !== 'blur') this.jump();
            }}
            @blur=${() => {
              if (this.jumperSubmitOn !== 'enter') this.jump();
            }}
        /></label>
        ${
          showButton
            ? html`<button type="submit" ?disabled=${off}>
                ${this.text('paginationGo')}
              </button>`
            : nothing
        }
        ${
          this.jumpError && this.jumperErrorDisplay === 'inline'
            ? html`<span id="jump-error" part="error" role="alert"
                >${this.jumpError}</span
              >`
            : nothing
        }
      </form></slot
    >`;
  }

  override render() {
    if (this.isEmpty && this.hideWhenEmpty) return nothing;
    if (this.hideOnSinglePage && this.pageCount <= 1) return nothing;
    const rule = this.activeBreakpoint;
    const variant = rule?.variant ?? this.variant;
    const more = variant === 'load-more' || variant === 'infinite';
    const items = this.items;
    if (variant === 'compact')
      items.splice(items.findIndex((item) => item.type === 'previous') + 1, 0, {
        type: 'summary',
      });
    const list = more
      ? this.renderMore(variant)
      : html`<ul @keydown=${(event: KeyboardEvent) => this.onKeydown(event)}>
          ${repeat(
            items,
            (item) => `${item.type}-${item.page ?? ''}`,
            (item) =>
              item.type === 'summary'
                ? html`<li part="summary">
                    ${this.text('paginationPageOf', {
                      page: this.pageText(this.clampPage(this.page)),
                      count: this.pageText(this.pageCount),
                    })}
                  </li>`
                : this.renderItem(item),
          )}
        </ul>`;
    const busy = this.loading || this.pending ? 'true' : nothing;
    const pager = this.landmark
      ? html`<nav part="nav" aria-label=${this.name()} aria-busy=${busy}>
          ${list}
        </nav>`
      : html`<div part="nav" aria-busy=${busy}>${list}</div>`;
    const error = this.error
      ? html`<span part="error" role="alert"
          >${this.text('paginationLoadError')}
          <button type="button" @click=${() => void this.retry()}>
            ${this.text('paginationRetry')}
          </button></span
        >`
      : nothing;
    const layout = rule?.layout ?? this.layout;
    if (
      !this.showInfo &&
      !this.showPageSizeSelector &&
      !this.showQuickJumper &&
      !this.error
    )
      return pager;
    const parts: Record<string, () => unknown> = {
      info: () => (this.showInfo ? this.renderInfo() : nothing),
      size: () => (this.showPageSizeSelector ? this.renderSize() : nothing),
      pager: () => pager,
      jumper: () => (this.showQuickJumper ? this.renderJumper() : nothing),
    };
    return html`<div class="root" part="root">
      ${layout.split(',').map((name) => parts[name.trim()]?.())}${error}
    </div>`;
  }
}

defineWarElement('pagination', WarPagination);
