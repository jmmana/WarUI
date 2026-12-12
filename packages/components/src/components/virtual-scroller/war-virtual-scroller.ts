import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { VirtualAxis } from '@warlockcode/warui-core';
import { virtualScrollerStyles } from './virtual-scroller-styles.js';
import {
  virtualScrollerAxis,
  VirtualScrollerPrefixAxis,
  VirtualScrollerMasonryAxis,
  VirtualScrollerFlowAxis,
  VirtualScrollerWrapAxis,
  virtualScrollerBreakpoint,
  virtualScrollerColumns,
  virtualScrollerPackRows,
  type VirtualScrollerAxis,
  type WarVirtualScrollerAlign,
  type WarVirtualScrollerCache,
} from './virtual-scroller-model.js';
import {
  virtualScrollerEase,
  virtualScrollerDuration,
  virtualScrollerMemoryStore,
  virtualScrollerStorageStore,
  virtualScrollerHistoryStore,
  virtualScrollerPaddedTarget,
  type WarVirtualScrollerEasing,
  type WarVirtualScrollerResult,
  type WarVirtualScrollerScrollOptions,
  type WarVirtualScrollerStatus,
  type WarVirtualScrollerStore,
} from './virtual-scroller-scroll.js';
import {
  VirtualScrollerSource,
  type VirtualScrollerSourceOptions,
  type WarVirtualScrollerFetchRange,
} from './virtual-scroller-source.js';
import {
  virtualScrollerBuildGroups,
  virtualScrollerFlattenTree,
  virtualScrollerGroupId,
  type WarVirtualScrollerGroup,
  type WarVirtualScrollerGroupBy,
  type WarVirtualScrollerRow,
} from './virtual-scroller-groups.js';

/** The mounted and visible index ranges, end exclusive. */
export interface WarVirtualScrollerRange {
  start: number;
  end: number;
  visibleStart: number;
  visibleEnd: number;
}

/** A saved scroll position that survives remounts and data changes. */
export interface WarVirtualScrollerState {
  offset: number;
  index: number;
  key: unknown;
  within: number;
}

export type WarVirtualScrollerSizes = number[] | ((index: number) => number);

/** A saved position; plain data that survives JSON. */
export interface WarVirtualScrollerSnapshot {
  version: 1;
  anchorKey: unknown;
  anchorOffset: number;
  offset: number;
  sizes?: [unknown, number][];
}

/** A scroll target: where to go, and for a grid the cross offset too. */
interface ScrollTarget {
  index: number;
  offset: number;
  cross?: number;
  physical?: boolean;
  /** A pixel target: nothing to correct afterwards. */
  fixed?: boolean;
}

const defaultStore = virtualScrollerMemoryStore(50);
let nextId = 0;

/**
 * Renders only the items of a long list that are in view.
 *
 * @tag war-virtual-scroller
 * @fires war-rangechange - The mounted range changed.
 * @fires war-scroll - The list scrolled.
 * @fires war-measure - An item size was measured.
 * @slot - Not used; items come from `items` and `renderItem`.
 * @csspart viewport - The scrolling box.
 * @csspart sizer - The box that holds the full scroll size.
 * @csspart item - One mounted item.
 * @csspart debug - The debug overlay.
 */
export class WarVirtualScroller extends WarKitElement {
  static readonly suffix = 'virtual-scroller';

  /** Places a saved position can go: memory, a Storage or the history entry. */
  static readonly stores = {
    memory: virtualScrollerMemoryStore,
    storage: virtualScrollerStorageStore,
    history: virtualScrollerHistoryStore,
  };

  static override styles = [
    WarKitElement.styles as never,
    virtualScrollerStyles,
  ];

  static override properties = {
    ...WarKitElement.properties,
    items: { attribute: false },
    itemCount: { type: Number, attribute: 'item-count' },
    itemSize: { type: Number, attribute: 'item-size' },
    estimatedItemSize: { type: Number, attribute: 'estimated-item-size' },
    itemSizes: { attribute: false },
    overscan: { type: Number },
    orientation: { reflect: true },
    height: { type: Number },
    width: { type: Number },
    padding: { type: Number },
    paddingStart: { type: Number, attribute: 'padding-start' },
    paddingEnd: { type: Number, attribute: 'padding-end' },
    gap: { type: Number },
    cache: {},
    measureItems: { type: Boolean, attribute: 'measure-items' },
    recycle: { type: Boolean },
    getItemKey: { attribute: false },
    renderItem: { attribute: false },
    renderPlaceholder: { attribute: false },
    scrollParent: { attribute: 'scroll-parent' },
    maxScrollSize: { type: Number, attribute: 'max-scroll-size' },
    velocityOverscan: { type: Boolean, attribute: 'velocity-overscan' },
    fastScrollThreshold: { type: Number, attribute: 'fast-scroll-threshold' },
    placeholders: { type: Boolean },
    itemRole: { attribute: 'item-role' },
    role: { reflect: true },
    debug: { type: Boolean, reflect: true },
    activeIndex: { type: Number, attribute: 'active-index' },
    keepMounted: { attribute: false },
    layout: { reflect: true },
    columns: { type: Number },
    minItemWidth: { type: Number, attribute: 'min-item-width' },
    breakpoints: { attribute: false },
    itemWidths: { attribute: false },
    stretch: { type: Boolean },
    inverted: { type: Boolean, reflect: true },
    stickThreshold: { type: Number, attribute: 'stick-threshold' },
    firstItemIndex: { type: Number, attribute: 'first-item-index' },
    loadingStart: { type: Boolean, attribute: 'loading-start' },
    maxItems: { type: Number, attribute: 'max-items' },
    maxInnerStates: { type: Number, attribute: 'max-inner-states' },
    wheelToHorizontal: { type: Boolean, attribute: 'wheel-to-horizontal' },
    columnCount: { type: Number, attribute: 'column-count' },
    columnWidth: { attribute: false },
    headerRows: { type: Number, attribute: 'header-rows' },
    footerRows: { type: Number, attribute: 'footer-rows' },
    pinnedStartColumns: { type: Number, attribute: 'pinned-start-columns' },
    pinnedEndColumns: { type: Number, attribute: 'pinned-end-columns' },
    renderCell: { attribute: false },
    anchorStrategy: { attribute: 'anchor-strategy' },
    maxCacheEntries: { type: Number, attribute: 'max-cache-entries' },
    deferCorrections: { type: Boolean, attribute: 'defer-corrections' },
    scrolling: { type: Boolean, reflect: true },
    defaultAlign: { attribute: 'default-align' },
    defaultBehavior: { attribute: 'default-behavior' },
    smoothScrollMaxDistance: {
      type: Number,
      attribute: 'smooth-scroll-max-distance',
    },
    scrollPaddingStart: { type: Number, attribute: 'scroll-padding-start' },
    scrollPaddingEnd: { type: Number, attribute: 'scroll-padding-end' },
    scrollMarginStart: { type: Number, attribute: 'scroll-margin-start' },
    scrollPaddingInline: { type: Number, attribute: 'scroll-padding-inline' },
    respectReducedMotion: {
      type: Boolean,
      attribute: 'respect-reduced-motion',
    },
    reducedMotion: { attribute: false },
    scrollDuration: { type: Number, attribute: 'scroll-duration' },
    scrollEasing: { attribute: false },
    interruptOnUserInput: {
      type: Boolean,
      attribute: 'interrupt-on-user-input',
    },
    maxCorrectionPasses: { type: Number, attribute: 'max-correction-passes' },
    requestPolicy: { attribute: 'request-policy' },
    initialScrollIndex: { type: Number, attribute: 'initial-scroll-index' },
    initialScrollOffset: { type: Number, attribute: 'initial-scroll-offset' },
    initialScrollKey: { attribute: 'initial-scroll-key' },
    initialAlign: { attribute: 'initial-align' },
    jumpTop: { type: Boolean, attribute: 'jump-top' },
    jumpBottom: { type: Boolean, attribute: 'jump-bottom' },
    jumpThreshold: { type: Number, attribute: 'jump-threshold' },
    jumpBehavior: { attribute: 'jump-behavior' },
    renderJumpControl: { attribute: false },
    keyboardNavigation: { type: Boolean, attribute: 'keyboard-navigation' },
    pageStep: { attribute: false },
    focusOnArrive: { type: Boolean, attribute: 'focus-on-arrive' },
    followOutput: { attribute: 'follow-output' },
    unreadFilter: { attribute: false },
    restoreKey: { attribute: 'restore-key' },
    scrollStore: { attribute: false },
    fetchRange: { attribute: false },
    blockSize: { type: Number, attribute: 'block-size' },
    totalCount: { type: Number, attribute: 'total-count' },
    estimatedTotal: { type: Number, attribute: 'estimated-total' },
    overshootBlocks: { type: Number, attribute: 'overshoot-blocks' },
    maxCachedBlocks: { type: Number, attribute: 'max-cached-blocks' },
    evictionPolicy: { attribute: 'eviction-policy' },
    maxConcurrentRequests: {
      type: Number,
      attribute: 'max-concurrent-requests',
    },
    prefetchBlocks: { type: Number, attribute: 'prefetch-blocks' },
    fetchDebounce: { type: Number, attribute: 'fetch-debounce' },
    fetchDebounceMode: { attribute: 'fetch-debounce-mode' },
    scrollVelocityThreshold: {
      type: Number,
      attribute: 'scroll-velocity-threshold',
    },
    retryAttempts: { type: Number, attribute: 'retry-attempts' },
    retryBase: { type: Number, attribute: 'retry-base' },
    retryMax: { type: Number, attribute: 'retry-max' },
    paused: { type: Boolean },
    pauseWhenOffline: { type: Boolean, attribute: 'pause-when-offline' },
    cursorMode: { type: Boolean, attribute: 'cursor-mode' },
    itemIterator: { attribute: false },
    iteratorPullSize: { type: Number, attribute: 'iterator-pull-size' },
    infinite: { type: Boolean },
    hasMore: { type: Boolean, attribute: 'has-more' },
    hasMoreBefore: { type: Boolean, attribute: 'has-more-before' },
    loading: { type: Boolean },
    loadThreshold: { type: Number, attribute: 'load-threshold' },
    loadThresholdUnit: { attribute: 'load-threshold-unit' },
    initialScrollPosition: { attribute: 'initial-scroll-position' },
    renderEnd: { attribute: false },
    renderLoading: { attribute: false },
    renderEmpty: { attribute: false },
    renderError: { attribute: false },
    filtered: { type: Boolean },
    skeleton: { type: Boolean },
    skeletonCount: { type: Number, attribute: 'skeleton-count' },
    paginationMode: { attribute: 'pagination-mode' },
    pageSize: { type: Number, attribute: 'page-size' },
    currentPage: { type: Number, attribute: 'current-page' },
    groupBy: { attribute: false },
    groupSort: { attribute: 'group-sort' },
    itemSort: { attribute: false },
    groupHeaderSize: { type: Number, attribute: 'group-header-size' },
    groupFooterSize: { type: Number, attribute: 'group-footer-size' },
    showGroupFooters: { type: Boolean, attribute: 'show-group-footers' },
    groupAggregate: { attribute: false },
    renderGroupHeader: { attribute: false },
    renderGroupFooter: { attribute: false },
    collapsible: { type: Boolean },
    collapsedGroups: { attribute: false },
    controlledGroups: { type: Boolean, attribute: 'controlled-groups' },
    stickyHeaders: { type: Boolean, attribute: 'sticky-headers' },
    stickyOffsetTop: { type: Number, attribute: 'sticky-offset-top' },
    stickyOffsetBottom: { type: Number, attribute: 'sticky-offset-bottom' },
    stickyLevels: { type: Number, attribute: 'sticky-levels' },
    stackMode: { attribute: 'stack-mode' },
    stickyTransition: { attribute: 'sticky-transition' },
    headerSize: { type: Number, attribute: 'header-size' },
    footerSize: { type: Number, attribute: 'footer-size' },
    pinnedItems: { type: Number, attribute: 'pinned-items' },
    pinLast: { type: Boolean, attribute: 'pin-last' },
    pinLastMode: { attribute: 'pin-last-mode' },
    indexRail: { type: Boolean, attribute: 'index-rail' },
    indexLabels: { attribute: false },
    indexPosition: { attribute: 'index-position', reflect: true },
    emptyIndexBehavior: { attribute: 'empty-index-behavior' },
    railMapping: { attribute: 'rail-mapping' },
    railBubble: { type: Boolean, attribute: 'rail-bubble' },
    railAutoHide: { type: Number, attribute: 'rail-auto-hide' },
    tree: { type: Boolean },
    getChildren: { attribute: false },
    hasChildren: { attribute: false },
    expandedNodes: { attribute: false },
    indentSize: { type: Number, attribute: 'indent-size' },
    loadChildren: { attribute: false },
    cacheChildren: { type: Boolean, attribute: 'cache-children' },
    persistKey: { attribute: 'persist-key' },
    trackBy: { attribute: false },
  };

  declare items: unknown[] | null;
  declare itemCount: number | null;
  declare itemSize: number;
  declare estimatedItemSize: number | null;
  declare itemSizes: WarVirtualScrollerSizes | null;
  declare overscan: number;
  declare orientation: 'vertical' | 'horizontal';
  declare height: number;
  declare width: number;
  declare padding: number;
  declare paddingStart: number | null;
  declare paddingEnd: number | null;
  declare gap: number;
  declare cache: WarVirtualScrollerCache;
  declare measureItems: boolean;
  declare recycle: boolean;
  declare getItemKey: ((item: unknown, index: number) => unknown) | null;
  declare renderItem:
    ((item: unknown, index: number) => TemplateResult | string) | null;
  declare renderPlaceholder:
    ((context: { index: number }) => TemplateResult | string) | null;
  declare scrollParent: string;
  declare maxScrollSize: number;
  declare velocityOverscan: boolean;
  declare fastScrollThreshold: number;
  declare placeholders: boolean;
  declare itemRole: string;
  declare role: string;
  declare debug: boolean;
  declare activeIndex: number;
  declare layout: 'list' | 'masonry' | 'wrap' | 'grid';
  declare columns: number;
  declare minItemWidth: number;
  declare breakpoints: Record<number, number> | null;
  declare itemWidths: ((index: number) => number) | null;
  declare stretch: boolean;
  declare inverted: boolean;
  declare stickThreshold: number;
  declare firstItemIndex: number;
  declare loadingStart: boolean;
  declare maxItems: number;
  declare maxInnerStates: number;
  declare wheelToHorizontal: boolean;
  declare columnCount: number;
  declare columnWidth: number | ((column: number) => number);
  declare headerRows: number;
  declare footerRows: number;
  declare pinnedStartColumns: number;
  declare pinnedEndColumns: number;
  declare renderCell:
    ((row: number, column: number) => TemplateResult | string) | null;
  declare keepMounted: ((index: number) => boolean) | null;
  declare anchorStrategy: 'first' | 'focused' | 'center';
  declare maxCacheEntries: number;
  declare deferCorrections: boolean;
  declare scrolling: boolean;
  declare defaultAlign: 'start' | 'center' | 'end' | 'auto';
  declare defaultBehavior: 'instant' | 'smooth';
  declare smoothScrollMaxDistance: number;
  declare scrollPaddingStart: number;
  declare scrollPaddingEnd: number;
  declare scrollMarginStart: number;
  declare scrollPaddingInline: number | null;
  declare respectReducedMotion: boolean;
  declare reducedMotion: boolean | null;
  declare scrollDuration: number;
  declare scrollEasing: WarVirtualScrollerEasing;
  declare interruptOnUserInput: boolean;
  declare maxCorrectionPasses: number;
  declare requestPolicy: 'last-wins' | 'queue';
  declare initialScrollIndex: number | null;
  declare initialScrollOffset: number | null;
  declare initialScrollKey: unknown;
  declare initialAlign: 'start' | 'center' | 'end' | 'auto';
  declare jumpTop: boolean;
  declare jumpBottom: boolean;
  declare jumpThreshold: number;
  declare jumpBehavior: 'instant' | 'smooth';
  declare renderJumpControl:
    | ((control: {
        direction: 'top' | 'bottom';
        visible: boolean;
        activate: () => void;
      }) => TemplateResult | string)
    | null;
  declare keyboardNavigation: boolean;
  declare pageStep: 'viewport' | number;
  declare focusOnArrive: boolean;
  declare followOutput: 'off' | 'instant' | 'smooth';
  declare unreadFilter: ((item: unknown) => boolean) | null;
  declare restoreKey: string;
  declare scrollStore: WarVirtualScrollerStore | null;
  declare fetchRange: WarVirtualScrollerFetchRange | null;
  declare blockSize: number;
  declare totalCount: number | null;
  declare estimatedTotal: number | null;
  declare overshootBlocks: number;
  declare maxCachedBlocks: number;
  declare evictionPolicy: 'lru' | 'distance';
  declare maxConcurrentRequests: number;
  declare prefetchBlocks: number;
  declare fetchDebounce: number;
  declare fetchDebounceMode: 'time' | 'velocity';
  declare scrollVelocityThreshold: number;
  declare retryAttempts: number;
  declare retryBase: number;
  declare retryMax: number;
  declare paused: boolean;
  declare pauseWhenOffline: boolean;
  declare cursorMode: boolean;
  declare itemIterator:
    | Iterator<unknown>
    | AsyncIterator<unknown>
    | Iterable<unknown>
    | AsyncIterable<unknown>
    | null;
  declare iteratorPullSize: number;
  declare infinite: boolean;
  declare hasMore: boolean;
  declare hasMoreBefore: boolean;
  declare loading: boolean;
  declare loadThreshold: number;
  declare loadThresholdUnit: 'items' | 'px' | 'viewports';
  declare initialScrollPosition: 'start' | 'end';
  declare renderEnd: (() => TemplateResult | string) | null;
  declare renderLoading: (() => TemplateResult | string) | null;
  declare renderEmpty:
    | ((context: { reason: 'no-data' | 'filtered' }) => TemplateResult | string)
    | null;
  declare renderError:
    | ((context: {
        index: number;
        retry: () => void;
      }) => TemplateResult | string)
    | null;
  declare filtered: boolean;
  declare skeleton: boolean;
  declare skeletonCount: number;
  declare paginationMode: 'infinite' | 'paged';
  declare pageSize: number;
  declare currentPage: number;
  declare groupBy:
    WarVirtualScrollerGroupBy | WarVirtualScrollerGroupBy[] | null;
  declare groupSort: 'asc' | 'desc' | 'none';
  declare itemSort: ((a: unknown, b: unknown) => number) | null;
  declare groupHeaderSize: number;
  declare groupFooterSize: number;
  declare showGroupFooters: boolean;
  declare groupAggregate: ((items: unknown[]) => unknown) | null;
  declare renderGroupHeader:
    | ((group: {
        key: unknown;
        path: unknown[];
        level: number;
        count: number;
        expanded: boolean;
        sticky: boolean;
      }) => TemplateResult | string)
    | null;
  declare renderGroupFooter:
    | ((group: {
        key: unknown;
        count: number;
        items: unknown[];
        aggregate: unknown;
      }) => TemplateResult | string)
    | null;
  declare collapsible: boolean;
  declare collapsedGroups: unknown[];
  declare controlledGroups: boolean;
  declare stickyHeaders: boolean;
  declare stickyOffsetTop: number;
  declare stickyOffsetBottom: number;
  declare stickyLevels: number;
  declare stackMode: 'stack' | 'replace-deepest-only';
  declare stickyTransition: 'instant' | 'push';
  declare headerSize: number;
  declare footerSize: number;
  declare pinnedItems: number;
  declare pinLast: boolean;
  declare pinLastMode: 'always' | 'until-natural';
  declare indexRail: boolean;
  declare indexLabels: string[] | null;
  declare indexPosition: 'start' | 'end';
  declare emptyIndexBehavior: 'dim' | 'hide' | 'snap-to-next';
  declare railMapping: 'pixel' | 'group';
  declare railBubble: boolean;
  declare railAutoHide: number;
  declare tree: boolean;
  declare getChildren: ((node: unknown) => unknown[] | null | undefined) | null;
  declare hasChildren: ((node: unknown) => boolean) | null;
  declare expandedNodes: unknown[];
  declare indentSize: number;
  declare loadChildren: ((node: unknown) => Promise<unknown[]>) | null;
  declare cacheChildren: boolean;
  declare persistKey: string;
  declare trackBy: ((item: unknown, index: number) => unknown) | null;

  private readonly uid = `war-vs-${nextId++}`;
  private axis: VirtualScrollerAxis | null = null;
  private axisKey = '';
  private scrollOffset = 0;
  private lastScroll = 0;
  private lastTime = 0;
  private boost = 1;
  private settleTimer: ReturnType<typeof setTimeout> | undefined;
  private measured = new Map<unknown, number>();
  private observer: ResizeObserver | null = null;
  private keysByIndex: unknown[] = [];
  private anchor: { key: unknown; within: number } | null = null;
  private lastRange = '';
  private created = 0;
  private recycled = 0;
  private slots = new Map<number, number>();
  private pendingScroll: number | null = null;
  private focusIndex = -1;
  private hits = 0;
  private misses = 0;
  private deferred = 0;
  private lastAnchorKey: unknown = undefined;
  private lastTotal = -1;
  private corrections: { cause: string; key: unknown; delta: number }[] = [];
  private scrollCross = 0;
  private gridKey = '';
  private gridRows: VirtualAxis | null = null;
  private gridCols: VirtualAxis | null = null;
  private lastLayout = '';
  private lastFirst = 0;
  private didInitial = false;
  private lastLanes = 0;
  private inner = new Map<unknown, WarVirtualScrollerState>();
  private updates = 0;
  private lastInvalidate = -1;
  private warned = new Set<string>();

  constructor() {
    super();
    this.items = null;
    this.itemCount = null;
    this.itemSize = 32;
    this.estimatedItemSize = null;
    this.itemSizes = null;
    this.overscan = 3;
    this.orientation = 'vertical';
    this.height = 400;
    this.width = 0;
    this.padding = 0;
    this.paddingStart = null;
    this.paddingEnd = null;
    this.gap = 0;
    this.cache = 'fenwick';
    this.measureItems = false;
    this.recycle = false;
    this.getItemKey = null;
    this.renderItem = null;
    this.renderPlaceholder = null;
    this.scrollParent = 'self';
    this.maxScrollSize = 16_000_000;
    this.velocityOverscan = false;
    this.fastScrollThreshold = 2;
    this.placeholders = false;
    this.itemRole = 'listitem';
    this.role = 'list';
    this.debug = false;
    this.activeIndex = -1;
    this.keepMounted = null;
    this.layout = 'list';
    this.columns = 1;
    this.minItemWidth = 0;
    this.breakpoints = null;
    this.itemWidths = null;
    this.stretch = false;
    this.inverted = false;
    this.stickThreshold = 10;
    this.firstItemIndex = 0;
    this.loadingStart = false;
    this.maxItems = 0;
    this.maxInnerStates = 50;
    this.wheelToHorizontal = false;
    this.columnCount = 0;
    this.columnWidth = 120;
    this.headerRows = 0;
    this.footerRows = 0;
    this.pinnedStartColumns = 0;
    this.pinnedEndColumns = 0;
    this.renderCell = null;
    this.anchorStrategy = 'first';
    this.maxCacheEntries = 0;
    this.deferCorrections = false;
    this.scrolling = false;
    this.defaultAlign = 'auto';
    this.defaultBehavior = 'instant';
    this.smoothScrollMaxDistance = 4000;
    this.scrollPaddingStart = 0;
    this.scrollPaddingEnd = 0;
    this.scrollMarginStart = 0;
    this.scrollPaddingInline = null;
    this.respectReducedMotion = true;
    this.reducedMotion = null;
    this.scrollDuration = 0;
    this.scrollEasing = 'ease-out';
    this.interruptOnUserInput = true;
    this.maxCorrectionPasses = 3;
    this.requestPolicy = 'last-wins';
    this.initialScrollIndex = null;
    this.initialScrollOffset = null;
    this.initialScrollKey = undefined;
    this.initialAlign = 'start';
    this.jumpTop = false;
    this.jumpBottom = false;
    this.jumpThreshold = 2;
    this.jumpBehavior = 'instant';
    this.renderJumpControl = null;
    this.keyboardNavigation = true;
    this.pageStep = 'viewport';
    this.focusOnArrive = false;
    this.followOutput = 'off';
    this.unreadFilter = null;
    this.restoreKey = '';
    this.scrollStore = null;
    this.fetchRange = null;
    this.blockSize = 100;
    this.totalCount = null;
    this.estimatedTotal = null;
    this.overshootBlocks = 1;
    this.maxCachedBlocks = 0;
    this.evictionPolicy = 'lru';
    this.maxConcurrentRequests = 4;
    this.prefetchBlocks = 0;
    this.fetchDebounce = 0;
    this.fetchDebounceMode = 'time';
    this.scrollVelocityThreshold = 2;
    this.retryAttempts = 0;
    this.retryBase = 500;
    this.retryMax = 8000;
    this.paused = false;
    this.pauseWhenOffline = false;
    this.cursorMode = false;
    this.itemIterator = null;
    this.iteratorPullSize = 50;
    this.infinite = false;
    this.hasMore = true;
    this.hasMoreBefore = false;
    this.loading = false;
    this.loadThreshold = 5;
    this.loadThresholdUnit = 'items';
    this.initialScrollPosition = 'start';
    this.renderEnd = null;
    this.renderLoading = null;
    this.renderEmpty = null;
    this.renderError = null;
    this.filtered = false;
    this.skeleton = false;
    this.skeletonCount = 8;
    this.paginationMode = 'infinite';
    this.pageSize = 100;
    this.currentPage = 0;
    this.groupBy = null;
    this.groupSort = 'asc';
    this.itemSort = null;
    this.groupHeaderSize = 0;
    this.groupFooterSize = 0;
    this.showGroupFooters = false;
    this.groupAggregate = null;
    this.renderGroupHeader = null;
    this.renderGroupFooter = null;
    this.collapsible = false;
    this.collapsedGroups = [];
    this.controlledGroups = false;
    this.stickyHeaders = false;
    this.stickyOffsetTop = 0;
    this.stickyOffsetBottom = 0;
    this.stickyLevels = 1;
    this.stackMode = 'stack';
    this.stickyTransition = 'instant';
    this.headerSize = 0;
    this.footerSize = 0;
    this.pinnedItems = 0;
    this.pinLast = false;
    this.pinLastMode = 'always';
    this.indexRail = false;
    this.indexLabels = null;
    this.indexPosition = 'end';
    this.emptyIndexBehavior = 'dim';
    this.railMapping = 'pixel';
    this.railBubble = true;
    this.railAutoHide = 1500;
    this.tree = false;
    this.getChildren = null;
    this.hasChildren = null;
    this.expandedNodes = [];
    this.indentSize = 20;
    this.loadChildren = null;
    this.cacheChildren = true;
    this.persistKey = '';
    this.trackBy = null;
  }

  /** The number of items in the list. */
  get totalItems(): number {
    if (this.fetchRange) {
      const known = this.knownTotal();
      if (known !== null) return known;
      const size = Math.max(1, this.blockSize);
      return Math.max(
        this.estimatedTotal ?? 0,
        this.src.extent +
          (this.hasMore ? Math.max(0, this.overshootBlocks) * size : 0),
      );
    }
    if (this.rows) return this.rows.length;
    return Math.max(0, this.itemCount ?? this.list?.length ?? 0);
  }

  private get paged(): boolean {
    return this.paginationMode === 'paged' && !!this.fetchRange;
  }

  private get pageBase(): number {
    return this.paged
      ? Math.max(0, this.currentPage) * Math.max(1, this.pageSize)
      : 0;
  }

  private knownTotal(): number | null {
    const all = this.totalCount ?? (this.paged ? null : this.src.total);
    if (!this.paged) return all;
    const rest =
      this.totalCount === null ? null : this.totalCount - this.pageBase;
    const page = Math.max(1, this.pageSize);
    return rest === null
      ? (this.src.total ?? null)
      : Math.max(0, Math.min(page, rest));
  }

  /** Whether the number of items is known. */
  get totalKnown(): boolean {
    return !this.fetchRange || this.knownTotal() !== null;
  }

  /** The item at an index, from the array, the iterator or the loaded blocks. */
  itemAt(index: number): unknown {
    if (this.fetchRange) return this.src.row(index);
    return this.rows ? this.rows[index]?.item : this.items?.[index];
  }

  private readonly src: VirtualScrollerSource = new VirtualScrollerSource(
    () => this.sourceOptions(),
    (name, detail) => {
      this.send(name, detail);
      if (name === 'rangefailed' && !this.src.done)
        this.send('sourceerror', detail);
    },
    () => this.requestUpdate(),
  );
  private offline = false;
  private pulling = false;
  private iterDone = false;
  private iterRef: unknown = null;
  private pendingEnd = false;
  private pendingStart = false;
  private reached = false;
  private needKey = '';
  private lastBlock: number | undefined;
  private lastMode: string | undefined;
  private lastBase = 0;
  private lastSpeed = 0;

  private sourceOptions(): VirtualScrollerSourceOptions {
    const base = this.pageBase;
    const user = this.fetchRange;
    return {
      fetchRange: (request) =>
        user
          ? user({
              ...request,
              start: request.start + base,
              end: request.end + base,
            })
          : Promise.resolve([]),
      blockSize: this.blockSize,
      maxCachedBlocks: this.maxCachedBlocks,
      policy: this.evictionPolicy,
      maxConcurrent: this.maxConcurrentRequests,
      prefetch: this.prefetchBlocks,
      debounce: this.fetchDebounce,
      debounceMode: this.fetchDebounceMode,
      velocityThreshold: this.scrollVelocityThreshold,
      retryAttempts: this.retryAttempts,
      retryBase: this.retryBase,
      retryMax: this.retryMax,
      paused: this.paused || (this.pauseWhenOffline && this.offline),
      cursor: this.cursorMode,
    };
  }

  /** Every block with its status and when it was last used. */
  getCacheState(): ReturnType<VirtualScrollerSource['getCacheState']> {
    return this.src.getCacheState();
  }

  /** Forgets every loaded block and cancels the requests in flight. */
  purgeCache(): void {
    this.src.purge('manual');
    this.needKey = '';
    this.requestUpdate();
  }

  /** Marks blocks as stale; their rows stay until fresh ones arrive. */
  invalidateBlocks(blocks: number[]): void {
    this.src.invalidate(blocks);
  }

  /** Reloads in place: stale rows show until the new ones arrive. */
  refreshData(): void {
    this.src.refresh();
  }

  /** Asks again for every block that failed. */
  retryFailed(): void {
    this.src.retryFailed();
  }

  /** Cancels what is in flight. */
  cancelRequests(): void {
    this.src.cancelAll('manual');
  }

  /** Whether anything is loading. */
  get isLoading(): boolean {
    return this.loading || this.pulling || this.src.inFlight > 0;
  }

  /** Whether the list is empty, and why. */
  get emptyReason(): 'no-data' | 'filtered' | null {
    const settled = this.fetchRange
      ? this.src.done
      : this.items !== null || this.itemCount !== null;
    if (!settled || this.isLoading || this.totalItems > 0) return null;
    return this.filtered ? 'filtered' : 'no-data';
  }

  /** Switches to a page and starts at its top. */
  goToPage(page: number): void {
    const from = this.currentPage;
    this.currentPage = Math.max(0, Math.floor(page));
    if (from !== this.currentPage)
      this.send('pagechanged', { from, to: this.currentPage });
  }

  /** Tells the list that a load it asked for has finished. */
  loadMoreDone(): void {
    this.pendingEnd = false;
    this.pendingStart = false;
    this.requestUpdate();
  }

  private get vertical(): boolean {
    return this.orientation !== 'horizontal';
  }

  private get viewportSize(): number {
    return this.vertical ? this.height : this.width || 400;
  }

  private get padStart(): number {
    return (this.paddingStart ?? this.padding) + this.headerSize;
  }

  private get padEnd(): number {
    return (this.paddingEnd ?? this.padding) + this.footerSize;
  }

  private get viewportEl(): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>('.viewport') ?? null;
  }

  private crossExtent(): number {
    return this.vertical
      ? this.width || this.viewportEl?.clientWidth || 400
      : this.height || 400;
  }

  /** The number of columns in use. */
  get laneCount(): number {
    const extent = this.crossExtent();
    if (this.minItemWidth > 0)
      return virtualScrollerColumns(extent, this.gap, this.minItemWidth);
    if (this.breakpoints)
      return virtualScrollerBreakpoint(extent, this.breakpoints, this.columns);
    return Math.max(1, Math.trunc(this.columns));
  }

  /** Whether the list reads right to left. */
  get rtl(): boolean {
    return (
      this.closest('[dir]')?.getAttribute('dir') === 'rtl' ||
      getComputedStyle(this).direction === 'rtl'
    );
  }

  private keyOf(index: number): unknown {
    if (this.rows) return this.rows[index]?.key ?? index;
    return this.getItemKey && this.items && index < this.items.length
      ? this.getItemKey(this.items[index], index)
      : index + this.firstItemIndex;
  }

  private slotOf(index: number): number {
    const row = this.rows?.[index];
    if (row?.kind === 'header')
      return (this.groupHeaderSize || this.itemSize) + this.gap;
    if (row?.kind === 'footer')
      return (this.groupFooterSize || this.itemSize) + this.gap;
    const sizes = this.itemSizes;
    const size = !sizes
      ? this.itemSize
      : typeof sizes === 'function'
        ? sizes(index)
        : (sizes[index] ?? this.itemSize);
    return Math.max(1, size) + this.gap;
  }

  private estimate(): number {
    return (
      (this.itemSizes
        ? (this.estimatedItemSize ?? this.itemSize)
        : this.itemSize) + this.gap
    );
  }

  /** Rebuilds the position cache when its inputs change. */
  private rebuild(): void {
    const sizes = this.itemSizes ?? (this.rows ? this.rowSizes : null);
    const identity =
      typeof sizes === 'function' ? 'fn' : sizes ? sizes.length : 0;
    const key = [
      this.totalItems,
      this.estimate(),
      this.cache,
      this.maxScrollSize,
      identity,
      this.gap,
      this.layout,
      this.laneCount,
      this.layout === 'wrap' ? this.crossExtent() : 0,
      this.stretch,
      this.firstItemIndex,
    ].join('|');
    const sizesChanged =
      this.sizesRef !== sizes || this.keyFnRef !== this.getItemKey;
    const itemsChanged = this.itemsRef !== this.list;
    if (this.axis && key === this.axisKey && !sizesChanged && !itemsChanged)
      return;
    const old = this.axis;
    const stuck =
      (this.inverted || this.followOutput !== 'off') &&
      old !== null &&
      itemsChanged &&
      old.scrollSize(this.viewportSize) +
        this.padStart +
        this.padEnd -
        this.viewportSize -
        this.scrollOffset <=
        this.stickThreshold;
    if (old && itemsChanged && this.keysByIndex.length) {
      const first = this.rangeOf().visibleStart;
      const anchorKey = this.keysByIndex[first];
      if (anchorKey !== undefined)
        this.anchor = {
          key: anchorKey,
          within: this.scrollOffset - this.padStart - old.offset(first),
        };
    }
    this.sizesRef = sizes;
    this.keyFnRef = this.getItemKey;
    this.itemsRef = this.list;
    this.axisKey = key;
    const count = this.totalItems;
    const lanes = this.laneCount;
    const made = (n: number) =>
      virtualScrollerAxis(
        this.cache,
        n,
        this.estimate(),
        0,
        this.maxScrollSize,
      );
    let axis: VirtualScrollerAxis;
    if (this.layout === 'masonry')
      axis = new VirtualScrollerMasonryAxis(
        count,
        this.estimate(),
        lanes,
        this.gap,
      );
    else if (this.layout === 'wrap') {
      const pack = virtualScrollerPackRows(
        count,
        (i) => this.itemWidths?.(i) ?? this.itemSize,
        this.crossExtent(),
        this.gap,
        this.stretch,
      );
      axis = new VirtualScrollerWrapAxis(
        made(pack.rows.length),
        pack.rows,
        pack.cross,
        count,
      );
    } else if (lanes > 1)
      axis = new VirtualScrollerFlowAxis(
        made(Math.ceil(count / lanes)),
        count,
        lanes,
        this.estimate(),
      );
    else axis = made(count);
    this.axis = axis;
    if (this.list) {
      this.keysByIndex = this.rows
        ? this.rows.map((row) => row.key)
        : (this.items ?? []).map((item, i) =>
            this.getItemKey
              ? this.getItemKey(item, i)
              : i + this.firstItemIndex,
          );
      if (new Set(this.keysByIndex).size !== this.keysByIndex.length)
        this.warn('duplicate-key', 'duplicate item keys');
    } else {
      this.keysByIndex = [];
    }
    const estimate = this.estimate();
    for (let i = 0; i < count; i++) {
      const known = this.measured.get(this.keyOf(i));
      const slot = known ?? (sizes ? this.slotOf(i) : estimate);
      if (slot !== estimate) axis.measure(i, slot, 0, 1);
    }
    if (this.anchor) {
      const index = this.keysByIndex.indexOf(this.anchor.key);
      if (index >= 0)
        this.pendingScroll =
          this.padStart + axis.offset(index) + this.anchor.within;
      this.anchor = null;
    }
    if (itemsChanged) this.countUnread();
    if (stuck && this.followOutput === 'smooth' && !this.inverted)
      this.followSmooth = true;
    else if (stuck) {
      this.pendingScroll = Number.MAX_SAFE_INTEGER;
      this.followAdjusts++;
    }
  }

  private countUnread(): void {
    const length = this.items?.length ?? 0;
    const added =
      length > this.lastLength ? (this.items ?? []).slice(this.lastLength) : [];
    this.lastLength = length;
    if (this.followOutput === 'off' || !this.detached || !added.length) return;
    const fresh = added.filter((item) => this.unreadFilter?.(item) ?? true);
    if (!fresh.length) return;
    this.firstUnread ??= this.keyOf(this.items!.indexOf(fresh[0]));
    this.unread += fresh.length;
    this.send('unreadchange', { count: this.unread });
  }

  private attach(): void {
    if (!this.detached) return;
    this.detached = false;
    this.unread = 0;
    this.firstUnread = undefined;
    this.send('followchange', { following: true });
    this.send('unreadchange', { count: 0 });
    this.requestUpdate();
  }

  private detach(): void {
    if (this.detached) return;
    this.detached = true;
    this.send('followchange', { following: false });
  }

  /** Whether the view follows new items, or was scrolled away. */
  get following(): boolean {
    return this.followOutput !== 'off' && !this.detached;
  }

  /** How many wanted items arrived since the view was scrolled away. */
  get unreadCount(): number {
    return this.unread;
  }

  /** Goes back to the end and follows the output again. */
  async resumeFollow(
    options: WarVirtualScrollerScrollOptions = {},
  ): Promise<WarVirtualScrollerResult> {
    const result = await this.scrollToEnd(options);
    if (result.status === 'completed' || result.status === 'noop')
      this.attach();
    return result;
  }

  /** Scrolls to the first wanted item that arrived while scrolled away. */
  jumpToFirstUnread(
    options: WarVirtualScrollerScrollOptions = {},
  ): Promise<WarVirtualScrollerResult> {
    return this.scrollToKey(this.firstUnread, options);
  }

  /** How many times following moved the view; appends in a burst count once. */
  getFollowStats(): { adjustments: number } {
    return { adjustments: this.followAdjusts };
  }

  private sizesRef: WarVirtualScrollerSizes | null = null;
  private keyFnRef: unknown = null;
  private itemsRef: unknown[] | null = null;
  private rows: WarVirtualScrollerRow[] | null = null;
  private groupList: WarVirtualScrollerGroup[] = [];
  private readonly rowSizes = (index: number): number =>
    this.slotOf(index) - this.gap;
  private get list(): unknown[] | null {
    return this.rows ?? this.items;
  }

  /** The mounted range and the visible range of the current scroll position. */
  private rangeOf(): WarVirtualScrollerRange {
    const axis = this.axis;
    if (!axis || !this.totalItems)
      return { start: 0, end: 0, visibleStart: 0, visibleEnd: 0 };
    const viewport = this.viewportSize;
    const scroll = Math.max(0, this.scrollOffset - this.padStart);
    const { visible } = axis.visibleRange(scroll, viewport);
    const extra = Math.ceil(Math.max(0, this.overscan) * this.boost);
    return {
      start: Math.max(0, visible.start - extra),
      end: Math.min(this.totalItems, visible.end + extra),
      visibleStart: visible.start,
      visibleEnd: visible.end,
    };
  }

  /** The mounted and visible ranges. */
  getVisibleRange(): WarVirtualScrollerRange {
    this.rebuild();
    return this.rangeOf();
  }

  /** The full scrollable size of the list, in pixels. */
  getTotalSize(): number {
    this.rebuild();
    const axis = this.axis;
    if (!axis) return 0;
    const gaps = this.totalItems ? this.gap : 0;
    return (
      axis.scrollSize(this.viewportSize) - gaps + this.padStart + this.padEnd
    );
  }

  /** The start of an item along the scroll axis. */
  offsetOf(index: number): number {
    this.rebuild();
    return this.padStart + (this.axis?.offset(index) ?? 0);
  }

  /** The size of an item along the scroll axis, without the gap. */
  sizeOf(index: number): number {
    this.rebuild();
    const axis = this.axis;
    if (!axis) return 0;
    if (axis.sizeAt) return axis.sizeAt(index) - this.gap;
    return axis.offset(index + 1) - axis.offset(index) - this.gap;
  }

  /** Offsets of the items from `from` up to `to`, from the position cache. */
  getPrefixSums(from = 0, to = this.totalItems): number[] {
    this.rebuild();
    const result: number[] = [];
    for (let i = Math.max(0, from); i <= Math.min(this.totalItems, to); i++)
      result.push(this.axis?.offset(i) ?? 0);
    return result;
  }

  /** Counts that show how much work the scroller has done. */
  getStats(): {
    mounted: number;
    total: number;
    created: number;
    recycled: number;
    measured: number;
  } {
    const range = this.getVisibleRange();
    return {
      mounted: range.end - range.start,
      total: this.getTotalSize(),
      created: this.created,
      recycled: this.recycled,
      measured: this.measured.size,
    };
  }

  /** Records the real size of an item and keeps the visible items in place. */
  measure(index: number, size: number): void {
    this.rebuild();
    const axis = this.axis;
    if (!axis || index < 0 || index >= this.totalItems || !(size > 0)) return;
    const slot = size + this.gap;
    const key = this.keyOf(index);
    if (this.measured.get(key) === slot) {
      this.hits++;
      return;
    }
    this.misses++;
    const range = this.rangeOf();
    const focused =
      this.anchorStrategy === 'focused' &&
      this.focusIndex >= range.visibleStart &&
      this.focusIndex < range.visibleEnd;
    const first = focused ? this.focusIndex : range.visibleStart;
    const before = axis.offset(first);
    const stuck =
      (this.inverted || this.followOutput !== 'off') && this.atBottom;
    this.measured.delete(key);
    this.measured.set(key, slot);
    const limit = this.maxCacheEntries;
    while (limit > 0 && this.measured.size > limit)
      this.measured.delete(this.measured.keys().next().value);
    this.updates++;
    this.lastInvalidate = index;
    axis.measure(index, slot, this.scrollOffset, this.viewportSize);
    if (index < first) {
      const delta = axis.offset(first) - before;
      if (delta) this.correct(delta, 'size-change', key);
    }
    if (stuck) {
      this.setScroll(Number.MAX_SAFE_INTEGER);
      this.followAdjusts++;
    }
    this.send('measure', { index, size });
    this.requestUpdate();
  }

  /** Applies a scroll correction now, or after scrolling settles. */
  private correct(delta: number, cause: string, key: unknown): void {
    this.corrections.push({ cause, key, delta });
    if (this.deferCorrections && this.scrolling) {
      this.deferred += delta;
      return;
    }
    this.setScroll(this.scrollOffset + delta);
    this.send('anchoradjust', { delta, cause, key });
  }

  /** Measures many items at once; one event reports the batch. */
  measureBatch(entries: [number, number][]): void {
    const started = performance.now();
    const keys: unknown[] = [];
    for (const [index, size] of entries) {
      this.measure(index, size);
      keys.push(this.keyOf(index));
    }
    this.send('measurebatch', { keys, ms: performance.now() - started });
  }

  /** True only after the item was really measured. */
  isMeasured(key: unknown): boolean {
    return this.measured.has(key);
  }

  /** Hits, misses and entries of the size cache. */
  getMeasureStats(): { hits: number; misses: number; entries: number } {
    return {
      hits: this.hits,
      misses: this.misses,
      entries: this.measured.size,
    };
  }

  /** The anchor item: its key, index and offset inside the viewport. */
  getAnchor(): { key: unknown; index: number; offset: number } {
    this.rebuild();
    const range = this.rangeOf();
    const focused =
      this.anchorStrategy === 'focused' &&
      this.focusIndex >= range.visibleStart &&
      this.focusIndex < range.visibleEnd;
    const index = focused
      ? this.focusIndex
      : this.anchorStrategy === 'center'
        ? Math.floor((range.visibleStart + range.visibleEnd - 1) / 2)
        : range.visibleStart;
    const anchor = {
      key: this.keyOf(index),
      index,
      offset: this.offsetOf(index) - this.scrollOffset,
    };
    if (anchor.key !== this.lastAnchorKey) {
      if (this.lastAnchorKey !== undefined)
        this.send('anchorchange', { key: anchor.key });
      this.lastAnchorKey = anchor.key;
    }
    return anchor;
  }

  /** Re-applies the scroll so the anchor keeps its place after a rebuild. */
  private keepAnchor(action: () => void): void {
    const anchor = this.getAnchor();
    action();
    this.axisKey = '';
    this.rebuild();
    const index = this.keysByIndex.length
      ? this.keysByIndex.indexOf(anchor.key)
      : anchor.index;
    if (index >= 0) this.setScroll(this.offsetOf(index) - anchor.offset);
    this.requestUpdate();
  }

  /** Forgets one measured item; unknown keys only warn. */
  invalidateKey(key: unknown): void {
    if (!this.measured.has(key)) {
      this.warn('unknown-key', `invalidate: unknown key ${String(key)}`);
      return;
    }
    this.keepAnchor(() => this.measured.delete(key));
    this.send('invalidate', { scope: 'key', count: 1 });
  }

  /** Forgets a range of items, inclusive, by index. */
  invalidateRange(from: number, to: number): void {
    let count = 0;
    this.keepAnchor(() => {
      for (let i = from; i <= to; i++)
        if (this.measured.delete(this.keyOf(i))) count++;
    });
    this.send('invalidate', { scope: 'range', count });
  }

  /** Forgets every measured size and keeps the anchor in place. */
  invalidateAll(): void {
    const count = this.measured.size;
    this.keepAnchor(() => this.measured.clear());
    this.send('invalidate', { scope: 'all', count });
  }

  /** Empties the size cache. */
  clearCache(): void {
    this.invalidateAll();
  }

  /** The measured sizes as plain data. */
  getMeasureSnapshot(): {
    version: number;
    anchorKey: unknown;
    anchorOffset: number;
    sizes: [unknown, number][];
  } {
    const anchor = this.getAnchor();
    return {
      version: 1,
      anchorKey: anchor.key,
      anchorOffset: anchor.offset,
      sizes: [...this.measured],
    };
  }

  /** Restores sizes and the anchor; an unknown version is rejected. */
  restoreMeasureSnapshot(snapshot: {
    version: number;
    anchorKey: unknown;
    anchorOffset: number;
    sizes: [unknown, number][];
  }): boolean {
    if (!snapshot || snapshot.version !== 1 || !Array.isArray(snapshot.sizes)) {
      this.send('restore', { status: 'rejected' });
      return false;
    }
    this.rebuild();
    const live = new Set(this.keysByIndex.length ? this.keysByIndex : []);
    for (const [key, size] of snapshot.sizes)
      if (!live.size || live.has(key)) this.measured.set(key, size);
    this.axisKey = '';
    this.rebuild();
    const index = this.keysByIndex.indexOf(snapshot.anchorKey);
    if (index >= 0)
      this.setScroll(this.offsetOf(index) - snapshot.anchorOffset);
    this.send('restore', { status: 'restored' });
    this.requestUpdate();
    return true;
  }

  /** Every scroll correction so far, with its cause and key. */
  getCorrectionLog(): { cause: string; key: unknown; delta: number }[] {
    return [...this.corrections];
  }

  /** Whether the view follows the end of the list. */
  get followingEnd(): boolean {
    return this.inverted && this.atBottom;
  }

  /** Forgets measured sizes so items are measured again. */
  invalidate(index?: number): void {
    if (index === undefined) this.measured.clear();
    else this.measured.delete(this.keyOf(index));
    this.axisKey = '';
    this.requestUpdate();
  }

  private setScroll(offset: number): void {
    const el = this.viewportEl;
    const max = Math.max(0, this.getTotalSize() - this.viewportSize);
    const value = Math.max(0, Math.min(max, offset));
    this.scrollOffset = value;
    if (this.scrollParent === 'window') window.scrollTo?.(0, value);
    else if (el) {
      if (this.vertical) el.scrollTop = value;
      else el.scrollLeft = this.rtl ? -value : value;
    }
    this.requestUpdate();
  }

  /** The item that covers a scroll offset. */
  findIndexAtOffset(offset: number): number {
    this.rebuild();
    if (!this.totalItems) return -1;
    const at = Math.max(0, offset - this.padStart);
    return this.axis?.visibleRange(at, 1).visible.start ?? 0;
  }

  /** Read-only facts about the position cache. */
  getCacheStats(): {
    strategy: WarVirtualScrollerCache;
    validUpTo: number;
    recomputeCount: number;
    lastInvalidateIndex: number;
    updates: number;
  } {
    this.rebuild();
    const axis = this.axis;
    const prefix = axis instanceof VirtualScrollerPrefixAxis ? axis : null;
    return {
      strategy: this.cache,
      validUpTo: prefix ? prefix.validUpTo : this.totalItems,
      recomputeCount: prefix ? prefix.recomputeCount : 0,
      lastInvalidateIndex: prefix
        ? prefix.lastInvalidateIndex
        : this.lastInvalidate,
      updates: this.updates,
    };
  }

  /** Everything the debug overlay shows, as plain data. */
  getDebugSnapshot(): Record<string, unknown> {
    return {
      range: this.getVisibleRange(),
      stats: this.getStats(),
      cache: this.getCacheStats(),
      scroll: this.scrollOffset,
      total: this.getTotalSize(),
    };
  }

  private warn(code: string, message: string): void {
    if (this.warned.has(code)) return;
    this.warned.add(code);
    this.send('warning', { code, message });
    console.warn(`war-virtual-scroller: ${message}`);
  }

  private logicalOffset(): number {
    const axis = this.axis;
    const scroll = Math.max(0, this.scrollOffset - this.padStart);
    return (
      this.padStart +
      (axis ? axis.toLogical(scroll, this.viewportSize) : scroll)
    );
  }

  private toPhysicalOffset(logical: number): number {
    const axis = this.axis;
    const at = Math.max(0, logical - this.padStart);
    return this.padStart + (axis ? axis.toPhysical(at, this.viewportSize) : at);
  }

  private active: {
    id: number;
    finish: (status: WarVirtualScrollerStatus) => void;
    interrupt: boolean;
  } | null = null;
  private chain: Promise<unknown> = Promise.resolve();
  private requestId = 0;
  private keyMap = new Map<unknown, number>();
  private keyMapFor: unknown[] | null = null;
  private didReady = false;
  private followSmooth = false;
  private followAdjusts = 0;
  private detached = false;
  private unread = 0;
  private firstUnread: unknown = undefined;
  private lastLength = 0;
  private jump = { top: false, bottom: false };
  private saveTimer: ReturnType<typeof setTimeout> | undefined;

  private now(): number {
    return this.clock ? this.clock() : performance.now();
  }

  private frame(step: () => void): void {
    if (typeof requestAnimationFrame === 'function')
      requestAnimationFrame(step);
    else setTimeout(step, 16);
  }

  private reduced(): boolean {
    if (!this.respectReducedMotion) return false;
    return (
      this.reducedMotion ??
      (typeof matchMedia === 'function' &&
        matchMedia('(prefers-reduced-motion: reduce)').matches)
    );
  }

  /** True between the start and the end of a programmatic scroll. */
  isProgrammaticScrolling(): boolean {
    return this.active !== null;
  }

  /** Stops a running programmatic scroll where it is. */
  cancelScroll(): void {
    this.active?.finish('cancelled');
  }

  private interrupt(): void {
    if (this.active?.interrupt) this.active.finish('cancelled');
  }

  private applyScroll(offset: number, cross?: number): void {
    if (cross === undefined) this.setScroll(offset);
    else {
      const el = this.viewportEl;
      this.scrollOffset = offset;
      this.scrollCross = cross;
      if (el) {
        el.scrollTop = offset;
        el.scrollLeft = this.rtl ? -cross : cross;
      }
      this.requestUpdate();
    }
    this.edges();
  }

  private physical(target: ScrollTarget): number {
    if (target.cross !== undefined) return target.offset;
    const max = Math.max(0, this.getTotalSize() - this.viewportSize);
    const value = target.physical
      ? target.offset
      : this.toPhysicalOffset(target.offset);
    return Math.max(0, Math.min(max, value));
  }

  private request(
    resolve: () => ScrollTarget | null,
    options: WarVirtualScrollerScrollOptions,
  ): Promise<WarVirtualScrollerResult> {
    if (this.requestPolicy === 'queue') {
      const next = this.chain.then(() => this.run(resolve, options));
      this.chain = next.catch(() => undefined);
      return next;
    }
    this.active?.finish('superseded');
    const next = this.run(resolve, options);
    this.chain = next;
    return next;
  }

  private run(
    resolve: () => ScrollTarget | null,
    options: WarVirtualScrollerScrollOptions,
  ): Promise<WarVirtualScrollerResult> {
    return new Promise((done) => {
      const id = ++this.requestId;
      const wanted = options.behavior ?? this.defaultBehavior;
      const behavior =
        wanted === 'smooth' && this.reduced() ? 'instant' : wanted;
      let index = 0;
      let corrections = 0;
      let ended = false;
      const abort = () => end('cancelled');
      const end = (status: WarVirtualScrollerStatus) => {
        if (ended) return;
        ended = true;
        options.signal?.removeEventListener('abort', abort);
        if (this.active?.id === id) this.active = null;
        const result = {
          status,
          index,
          offset: this.scrollOffset,
          effectiveBehavior: behavior,
          corrections,
        };
        this.send('scrollrequestend', result);
        done(result);
      };
      if (options.signal?.aborted) return end('cancelled');
      const first = resolve();
      if (!first) return end('not-found');
      index = first.index;
      const dest = this.physical(first);
      const crossGap = (first.cross ?? this.scrollCross) - this.scrollCross;
      if (Math.abs(dest - this.scrollOffset) < 1 && Math.abs(crossGap) < 1) {
        this.send('scrollcomplete', { index, cancelled: false });
        return end('noop');
      }
      this.active = {
        id,
        finish: end,
        interrupt: options.interruptOnUserInput ?? this.interruptOnUserInput,
      };
      options.signal?.addEventListener('abort', abort);
      this.send('scrollrequeststart', { index, behavior });
      const arrive = async () => {
        this.send('scrollcomplete', { index, cancelled: false });
        const passes = first.fixed ? 0 : Math.max(0, this.maxCorrectionPasses);
        for (let pass = 1; pass <= passes; pass++) {
          await this.updateComplete;
          await new Promise((wait) => setTimeout(wait, 0));
          if (ended) return;
          const again = resolve();
          if (!again) return end('not-found');
          index = again.index;
          const delta = this.physical(again) - this.scrollOffset;
          if (Math.abs(delta) <= 1) break;
          this.applyScroll(this.physical(again), again.cross);
          corrections++;
          this.send('scrollcorrection', { pass, delta });
        }
        end('completed');
      };
      if (behavior === 'instant') {
        this.applyScroll(dest, first.cross);
        void arrive();
        return;
      }
      let begin = this.scrollOffset;
      const beginCross = this.scrollCross;
      const limit = Math.max(1, this.smoothScrollMaxDistance);
      if (first.cross === undefined && Math.abs(dest - begin) > limit) {
        begin = dest - Math.sign(dest - begin) * limit;
        this.setScroll(begin);
      }
      const length =
        options.duration ??
        (this.scrollDuration > 0
          ? this.scrollDuration
          : virtualScrollerDuration(dest - begin));
      const ease = virtualScrollerEase(options.easing ?? this.scrollEasing);
      const started = this.now();
      const step = () => {
        if (ended) return;
        const target = resolve();
        if (!target) return end('not-found');
        index = target.index;
        const to = this.physical(target);
        const progress =
          length <= 0 ? 1 : Math.min(1, (this.now() - started) / length);
        if (progress >= 1) {
          this.applyScroll(to, target.cross);
          void arrive();
          return;
        }
        const eased = ease(progress);
        this.applyScroll(
          begin + (to - begin) * eased,
          target.cross === undefined
            ? undefined
            : beginCross + (target.cross - beginCross) * eased,
        );
        this.frame(step);
      };
      this.frame(step);
    });
  }

  private indexTarget(
    raw: number,
    options: WarVirtualScrollerScrollOptions,
  ): ScrollTarget {
    this.rebuild();
    const last = this.totalItems - 1;
    const wanted = Number.isNaN(raw) ? 0 : Math.floor(raw);
    const index = Math.max(0, Math.min(last, wanted));
    const start = this.offsetOf(index) + this.scrollMarginStart;
    return {
      index,
      offset:
        virtualScrollerPaddedTarget(
          start,
          this.sizeOf(index),
          this.viewportSize,
          this.logicalOffset(),
          options.align ?? this.defaultAlign,
          this.scrollPaddingStart + (this.rows ? this.insetFor(index) : 0),
          this.scrollPaddingEnd,
        ) + (options.offset ?? 0),
    };
  }

  private settled(
    status: WarVirtualScrollerStatus,
    index = 0,
  ): Promise<WarVirtualScrollerResult> {
    return Promise.resolve({
      status,
      index,
      offset: this.scrollOffset,
      effectiveBehavior: this.defaultBehavior,
      corrections: 0,
    });
  }

  /** Scrolls so that an item is in view; the promise says how it ended. */
  scrollToIndex(
    index: number,
    options: WarVirtualScrollerAlign | WarVirtualScrollerScrollOptions = {},
  ): Promise<WarVirtualScrollerResult> {
    const o = typeof options === 'string' ? { align: options } : options;
    this.rebuild();
    if (!this.totalItems) return this.settled('noop');
    if (!Number.isInteger(index) || index < 0 || index >= this.totalItems)
      this.warn('index-range', `index ${index} is out of range or not whole`);
    const wanted = index === Infinity ? this.totalItems - 1 : index;
    return this.request(() => this.indexTarget(wanted, o), o);
  }

  /** Scrolls so that the item with this key is in view. */
  scrollToKey(
    key: unknown,
    options: WarVirtualScrollerAlign | WarVirtualScrollerScrollOptions = {},
  ): Promise<WarVirtualScrollerResult> {
    const o = typeof options === 'string' ? { align: options } : options;
    if (this.getIndexForKey(key) < 0) {
      this.send('keynotfound', { key });
      if (this.infinite) this.send('reset', { key });
      return this.settled('not-found');
    }
    return this.request(() => {
      const found = this.getIndexForKey(key);
      if (found < 0) {
        this.send('keynotfound', { key });
        return null;
      }
      return this.indexTarget(found, o);
    }, o);
  }

  /** The index of a key, or -1; the key index is built once per data. */
  getIndexForKey(key: unknown): number {
    this.rebuild();
    if (!this.list) {
      const at = Number(key) - this.firstItemIndex;
      return Number.isInteger(at) && at >= 0 && at < this.totalItems ? at : -1;
    }
    if (this.keyMapFor !== this.keysByIndex) {
      this.keyMapFor = this.keysByIndex;
      this.keyMap = new Map(this.keysByIndex.map((k, i) => [k, i]));
    }
    return this.keyMap.get(key) ?? -1;
  }

  /** Scrolls to an offset in pixels; it is kept within the list. */
  scrollToOffset(
    offset: number,
    options: WarVirtualScrollerScrollOptions = {},
  ): Promise<WarVirtualScrollerResult> {
    this.rebuild();
    const wanted = Number.isFinite(offset) ? offset : 0;
    return this.request(
      () => ({
        index: this.findIndexAtOffset(wanted),
        offset: wanted,
        fixed: true,
      }),
      options,
    );
  }

  /** Scrolls by pixels, items or pages, forwards or backwards. */
  scrollDelta(
    delta: number,
    options: WarVirtualScrollerScrollOptions & {
      unit?: 'px' | 'item' | 'page';
    } = {},
  ): Promise<WarVirtualScrollerResult> {
    this.rebuild();
    const here = this.logicalOffset();
    const first = this.rangeOf().visibleStart;
    let target = here + delta;
    if (options.unit === 'item') {
      const into = here - this.offsetOf(first) > 0.5 ? 1 : 0;
      const at = delta < 0 ? first + delta + into : first + delta;
      target = this.offsetOf(Math.max(0, Math.min(this.totalItems - 1, at)));
    } else if (options.unit === 'page')
      target =
        here + delta * Math.max(1, this.viewportSize - this.sizeOf(first));
    return this.scrollToOffset(target, options);
  }

  /** The current scroll offset in pixels. */
  getScrollOffset(): number {
    this.rebuild();
    return this.logicalOffset();
  }

  /** Scrolls to the start of the list. */
  scrollToStart(
    options: WarVirtualScrollerScrollOptions = {},
  ): Promise<WarVirtualScrollerResult> {
    return this.request(
      () => ({ index: 0, offset: 0, physical: true, fixed: true }),
      options,
    );
  }

  /** Scrolls to the end and follows it again. */
  scrollToEnd(
    options: WarVirtualScrollerScrollOptions = {},
  ): Promise<WarVirtualScrollerResult> {
    return this.request(
      () => ({
        index: Math.max(0, this.totalItems - 1),
        offset: Math.max(0, this.getTotalSize() - this.viewportSize),
        physical: true,
      }),
      options,
    );
  }

  private applyInitial(): void {
    if (this.initialScrollIndex !== null && this.initialScrollOffset !== null)
      this.warn(
        'initial-both',
        'initialScrollIndex and initialScrollOffset are both set; the index wins',
      );
    this.rebuild();
    const stored = this.viewStore()?.get(this.persistKey);
    if (stored)
      this.restoreViewState(
        stored as ReturnType<WarVirtualScroller['getViewState']>,
      );
    const key = this.initialScrollKey;
    const wanted = key === undefined ? -1 : this.getIndexForKey(key);
    const saved = this.restoreKey
      ? (this.scrollStore ?? defaultStore).get(this.restoreKey)
      : undefined;
    if (wanted >= 0) this.jumpTo(wanted);
    else if (saved) {
      const result = this.restoreScroll(saved as WarVirtualScrollerSnapshot);
      if (result.strategy !== 'failed') return;
    }
    if (wanted >= 0) return;
    if (this.initialScrollPosition === 'end')
      this.setScroll(Number.MAX_SAFE_INTEGER);
    else if (this.initialScrollIndex !== null && this.totalItems)
      this.setScroll(
        this.toPhysicalOffset(
          this.indexTarget(this.initialScrollIndex, {
            align: this.initialAlign,
          }).offset,
        ),
      );
    else if (this.initialScrollOffset !== null)
      this.setScroll(this.toPhysicalOffset(this.initialScrollOffset));
  }

  private jumpTo(index: number): void {
    this.setScroll(
      this.toPhysicalOffset(
        this.indexTarget(index, { align: this.initialAlign }).offset,
      ),
    );
  }

  private jumpEdges(): void {
    const limit = Math.max(0, this.jumpThreshold) * this.viewportSize;
    const toEnd = this.getTotalSize() - this.viewportSize - this.scrollOffset;
    const show = (now: boolean, distance: number, wanted: boolean) =>
      wanted && distance > (now ? limit - 8 : limit);
    const next = {
      top: show(this.jump.top, this.scrollOffset, this.jumpTop),
      bottom: show(this.jump.bottom, toEnd, this.jumpBottom),
    };
    for (const direction of ['top', 'bottom'] as const)
      if (next[direction] !== this.jump[direction]) {
        this.jump[direction] = next[direction];
        this.send('jumpcontrolchange', { direction, visible: next[direction] });
        this.requestUpdate();
      }
  }

  private activateJump(direction: 'top' | 'bottom'): void {
    const options = { behavior: this.jumpBehavior };
    if (direction === 'top') void this.scrollToStart(options);
    else void this.scrollToEnd(options);
  }

  private renderJump(
    direction: 'top' | 'bottom',
  ): TemplateResult | typeof nothing {
    const visible = this.jump[direction];
    const activate = () => this.activateJump(direction);
    if (this.renderJumpControl)
      return (direction === 'top' ? this.jumpTop : this.jumpBottom)
        ? html`<div
            class="jump"
            part=${`jump-${direction}`}
            data-direction=${direction}
            ?hidden=${!visible}
          >
            ${this.renderJumpControl({ direction, visible, activate })}
          </div>`
        : nothing;
    return visible
      ? html`<button
          type="button"
          class="jump"
          part=${`jump-${direction}`}
          data-direction=${direction}
          aria-label=${
            this.messages?.[`jump-${direction}`] ??
            (direction === 'top' ? 'Jump to top' : 'Jump to bottom')
          }
          @click=${activate}
        >
          ${direction === 'top' ? '↑' : '↓'}
        </button>`
      : nothing;
  }

  /** A position that can be saved as JSON; keys must be plain values. */
  captureScroll(
    options: { includeMeasurements?: boolean } = {},
  ): WarVirtualScrollerSnapshot {
    const anchor = this.getAnchor();
    return {
      version: 1,
      anchorKey: anchor.key,
      anchorOffset: anchor.offset,
      offset: this.scrollOffset,
      ...(options.includeMeasurements ? { sizes: [...this.measured] } : {}),
    };
  }

  /** Goes back to a captured position; the anchor wins over the offset. */
  restoreScroll(snapshot: WarVirtualScrollerSnapshot): {
    strategy: 'anchor' | 'offset' | 'failed';
  } {
    let strategy: 'anchor' | 'offset' | 'failed' = 'failed';
    if (snapshot && snapshot.version === 1) {
      this.rebuild();
      if (Array.isArray(snapshot.sizes)) {
        for (const [key, size] of snapshot.sizes)
          if (this.getIndexForKey(key) >= 0) this.measured.set(key, size);
        this.axisKey = '';
        this.rebuild();
      }
      const at = this.getIndexForKey(snapshot.anchorKey);
      if (at >= 0) {
        this.setScroll(this.offsetOf(at) - snapshot.anchorOffset);
        strategy = 'anchor';
      } else if (typeof snapshot.offset === 'number' && this.totalItems) {
        this.setScroll(snapshot.offset);
        strategy = 'offset';
      }
    }
    this.send('restore', { strategy, restored: strategy !== 'failed' });
    return { strategy };
  }

  /** Saves the position under `restoreKey` now. */
  saveScroll(): void {
    if (!this.restoreKey || !this.totalItems) return;
    (this.scrollStore ?? defaultStore).set(
      this.restoreKey,
      this.captureScroll(),
    );
  }

  /** Forgets the saved position of this list. */
  clearSavedScroll(): void {
    if (this.restoreKey)
      (this.scrollStore ?? defaultStore).delete(this.restoreKey);
  }

  /** The current scroll offset in pixels. */
  get scrollPosition(): number {
    return this.scrollOffset;
  }

  /** A position that can be restored after a remount or data change. */
  getScrollState(): WarVirtualScrollerState {
    this.rebuild();
    const index = this.rangeOf().visibleStart;
    return {
      offset: this.scrollOffset,
      index,
      key: this.keyOf(index),
      within: this.scrollOffset - this.offsetOf(index),
    };
  }

  /** Goes back to a saved position, finding the item by key when it moved. */
  restoreScrollState(state: WarVirtualScrollerState): void {
    this.rebuild();
    let index = state.index;
    if (this.getItemKey && this.items) {
      const found = this.keysByIndex.indexOf(state.key);
      index = found >= 0 ? found : state.index;
    }
    this.setScroll(
      this.offsetOf(Math.min(index, Math.max(0, this.totalItems - 1))) +
        state.within,
    );
  }

  override asText(): string[] {
    return [`${this.label || 'List'}: ${this.totalItems} items`];
  }

  /** Remembers the state of a nested scroller; the oldest is dropped first. */
  rememberInner(key: unknown, state: WarVirtualScrollerState): void {
    this.inner.delete(key);
    this.inner.set(key, state);
    while (this.inner.size > Math.max(1, this.maxInnerStates)) {
      const oldest = this.inner.keys().next().value;
      this.inner.delete(oldest);
      this.send('innerevict', { key: oldest });
    }
  }

  /** The remembered state of a nested scroller. */
  recallInner(key: unknown): WarVirtualScrollerState | undefined {
    const state = this.inner.get(key);
    if (state) {
      this.inner.delete(key);
      this.inner.set(key, state);
    }
    return state;
  }

  /** Adds items at the end and trims the oldest beyond `maxItems`. */
  appendItems(added: unknown[]): void {
    let next = [...(this.items ?? []), ...added];
    if (this.maxItems > 0 && next.length > this.maxItems) {
      const cut = next.length - this.maxItems;
      next = next.slice(cut);
      this.firstItemIndex += cut;
    }
    this.items = next;
  }

  /** Adds items at the start; keys stay the same through `firstItemIndex`. */
  prependItems(added: unknown[]): void {
    this.firstItemIndex -= added.length;
    this.items = [...added, ...(this.items ?? [])];
  }

  /** Whether the list is scrolling fast enough to show placeholders. */
  get isScrolling(): boolean {
    return this.scrolling;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.scrollParent === 'window')
      window.addEventListener('scroll', this.onWindowScroll, { passive: true });
    window.addEventListener('online', this.onNet);
    window.addEventListener('offline', this.onNet);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener('scroll', this.onWindowScroll);
    window.removeEventListener('online', this.onNet);
    window.removeEventListener('offline', this.onNet);
    this.src.cancelAll('unmount');
    this.active?.finish('cancelled');
    if (this.restoreKey && this.didReady) this.saveScroll();
    if (this.persistKey && this.didReady) this.saveView();
    clearTimeout(this.saveTimer);
    clearTimeout(this.settleTimer);
    this.observer?.disconnect();
    this.observer = null;
  }

  private readonly onNet = (): void => {
    this.offline =
      typeof navigator !== 'undefined' && navigator.onLine === false;
    if (!this.offline) this.src.resume();
    this.requestUpdate();
  };

  private readonly onWindowScroll = (): void => {
    const top = this.getBoundingClientRect();
    this.track(this.vertical ? -top.top : -top.left);
  };

  private readonly onScroll = (event: Event): void => {
    const el = event.currentTarget as HTMLElement;
    if (this.layout === 'grid') this.scrollCross = Math.abs(el.scrollLeft);
    this.track(
      this.vertical || this.layout === 'grid'
        ? el.scrollTop
        : Math.abs(el.scrollLeft),
    );
  };

  private bottomState = true;
  private startState = false;

  /** Whether the list is at the end, within the stick threshold. */
  get atBottom(): boolean {
    return (
      this.getTotalSize() - this.viewportSize - this.scrollOffset <=
      this.stickThreshold
    );
  }

  private edges(): void {
    const bottom = this.atBottom;
    if (this.followOutput !== 'off') {
      if (bottom) this.attach();
      else if (!this.active) this.detach();
    }
    this.jumpEdges();
    this.trackSticky();
    if (bottom !== this.bottomState) {
      this.bottomState = bottom;
      this.send('bottomchange', { atBottom: bottom });
      this.send('stickchange', { pinned: bottom });
    }
    const atStart = this.scrollOffset <= this.stickThreshold;
    if (atStart && !this.startState && !this.loadingStart && this.totalItems)
      this.send('startreached', { firstItemIndex: this.firstItemIndex });
    if (
      atStart &&
      this.infinite &&
      this.hasMoreBefore &&
      !this.pendingStart &&
      this.totalItems
    ) {
      this.pendingStart = true;
      this.send('loadmorebefore', { firstItemIndex: this.firstItemIndex });
    }
    this.startState = atStart;
  }

  private track(offset: number): void {
    const now = this.clock ? this.clock() : Date.now();
    const elapsed = Math.max(1, now - this.lastTime);
    const speed = Math.abs(offset - this.lastScroll) / elapsed;
    this.lastSpeed = speed;
    this.lastScroll = offset;
    this.lastTime = now;
    this.scrollOffset = offset;
    if (this.deferCorrections) {
      this.scrolling = true;
      clearTimeout(this.settleTimer);
      this.settleTimer = setTimeout(() => {
        this.scrolling = false;
        if (this.deferred) {
          const delta = this.deferred;
          this.deferred = 0;
          this.setScroll(this.scrollOffset + delta);
          this.send('anchoradjust', { delta, cause: 'deferred' });
        }
      }, 60);
    }
    if (this.velocityOverscan && speed > this.fastScrollThreshold) {
      this.boost = Math.min(4, 1 + speed / this.fastScrollThreshold);
      this.scrolling = true;
      clearTimeout(this.settleTimer);
      this.settleTimer = setTimeout(() => {
        this.boost = 1;
        this.scrolling = false;
      }, 120);
    }
    this.send('scroll', { offset });
    this.edges();
    if (this.restoreKey) {
      clearTimeout(this.saveTimer);
      this.saveTimer = setTimeout(() => this.saveScroll(), 150);
    }
    this.requestUpdate();
  }

  private readonly onInput = (): void => this.interrupt();

  private readonly onWheel = (event: WheelEvent): void => {
    this.interrupt();
    if (
      !this.wheelToHorizontal ||
      this.vertical ||
      event.shiftKey ||
      Math.abs(event.deltaX) >= Math.abs(event.deltaY)
    )
      return;
    event.preventDefault();
    this.setScroll(this.scrollOffset + event.deltaY);
  };

  private readonly onFocusIn = (event: FocusEvent): void => {
    const item = (event.target as HTMLElement).closest<HTMLElement>('.item');
    this.focusIndex = item ? Number(item.dataset.index) : -1;
  };

  private readonly onFocusOut = (): void => {
    this.focusIndex = -1;
  };

  private readonly onKey = (event: KeyboardEvent): void => {
    this.interrupt();
    const last = this.totalItems - 1;
    if (last < 0 || !this.keyboardNavigation) return;
    const vertical = this.vertical;
    const page =
      this.pageStep === 'viewport'
        ? Math.max(1, Math.floor(this.viewportSize / this.itemSize) - 1)
        : Math.max(1, this.pageStep);
    const here =
      this.activeIndex < 0 ? this.rangeOf().visibleStart : this.activeIndex;
    const lanes = this.laneCount;
    const forward = this.rtl && !vertical ? 'ArrowLeft' : 'ArrowRight';
    const back = this.rtl && !vertical ? 'ArrowRight' : 'ArrowLeft';
    const moves: Record<string, number> =
      lanes > 1
        ? {
            [vertical ? 'ArrowDown' : forward]: here + lanes,
            [vertical ? 'ArrowUp' : back]: here - lanes,
            [vertical ? forward : 'ArrowDown']: here + 1,
            [vertical ? back : 'ArrowUp']: here - 1,
          }
        : {
            [vertical ? 'ArrowDown' : forward]: here + 1,
            [vertical ? 'ArrowUp' : back]: here - 1,
          };
    Object.assign(moves, {
      PageDown: here + page,
      PageUp: here - page,
      Home: 0,
      End: last,
    });
    if (this.rows) {
      const row = this.rows[here];
      const headers = this.rows
        .map((r, i) => (r.kind === 'header' ? i : -1))
        .filter((i) => i >= 0);
      let jump: number | undefined;
      if (event.ctrlKey && event.key === 'ArrowDown')
        jump = headers.find((i) => i > here);
      else if (event.ctrlKey && event.key === 'ArrowUp')
        jump = [...headers].reverse().find((i) => i < here);
      else if (
        this.tree &&
        row?.hasChildren &&
        event.key === 'ArrowRight' &&
        !row.expanded
      ) {
        event.preventDefault();
        return this.toggleNode(row.key, true);
      } else if (this.tree && event.key === 'ArrowLeft' && row) {
        event.preventDefault();
        if (row.expanded) return this.toggleNode(row.key, false);
        const parent = row.path.at(-1);
        const at = this.rows.findIndex((r) => r.key === parent);
        if (at >= 0) jump = at;
      } else if (
        (event.key === 'Enter' || event.key === ' ') &&
        row?.kind === 'header' &&
        this.collapsible
      ) {
        event.preventDefault();
        return this.toggleGroup(virtualScrollerGroupId(row.path));
      }
      if (jump !== undefined) {
        event.preventDefault();
        this.activeIndex = jump;
        void this.scrollToIndex(jump, 'auto');
        return;
      }
    }
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    this.activeIndex = Math.max(0, Math.min(last, next));
    const arrived = this.scrollToIndex(this.activeIndex, 'auto');
    if (this.focusOnArrive) {
      this.focusIndex = this.activeIndex;
      this.requestUpdate();
      void arrived
        .then(() => this.updateComplete)
        .then(() =>
          this.renderRoot
            .querySelector<HTMLElement>(`[data-index="${this.activeIndex}"]`)
            ?.focus({ preventScroll: true }),
        );
    }
    this.speak(
      this.messages?.position
        ? this.messages.position
            .replace('{index}', String(this.activeIndex + 1))
            .replace('{count}', String(this.totalItems))
        : `Item ${this.activeIndex + 1} of ${this.totalItems}`,
      'verbose',
    );
  };

  private layoutKey(): string {
    return `${this.layout}-${this.orientation}`;
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (
      this.lastBlock !== undefined &&
      (changed.has('fetchRange') ||
        changed.has('blockSize') ||
        changed.has('currentPage') ||
        changed.has('paginationMode'))
    ) {
      this.src.purge('reset');
      this.needKey = '';
      if (this.paged && changed.has('currentPage')) this.pendingScroll = 0;
      if (this.paged && this.totalCount !== null)
        this.src.total = this.knownTotal();
    }
    if (this.lastMode !== undefined && changed.has('paginationMode')) {
      const global = this.lastBase + this.lastFirst;
      if (this.paged)
        this.currentPage = Math.floor(global / Math.max(1, this.pageSize));
      this.pendingScroll =
        Math.max(0, global - this.pageBase) * this.estimate();
    }
    this.lastMode = this.paginationMode;
    this.lastBlock = this.blockSize;
    if (
      changed.has('headerSize') &&
      this.scrollOffset >
        this.padStart -
          (this.headerSize - ((changed.get('headerSize') as number) ?? 0))
    )
      this.pendingScroll =
        this.scrollOffset +
        (this.headerSize -
          ((changed.get('headerSize') as number | undefined) ?? 0));
    if (
      [
        'items',
        'groupBy',
        'groupSort',
        'itemSort',
        'showGroupFooters',
        'tree',
        'getChildren',
        'hasChildren',
        'collapsedGroups',
        'expandedNodes',
        'trackBy',
      ].some((name) => changed.has(name))
    )
      this.rowsDirty = true;
    this.syncRows();
    if (changed.has('paused') && !this.paused) this.src.resume();
    if (
      changed.has('items') ||
      changed.has('hasMore') ||
      changed.has('itemCount') ||
      changed.has('loading')
    )
      this.pendingEnd = false;
    if (changed.has('items')) this.pendingStart = false;
    if (changed.has('itemIterator') && this.iterRef !== this.itemIterator) {
      (this.iterRef as { return?: () => unknown } | null)?.return?.();
      this.iterRef = this.itemIterator;
      this.iterDone = false;
      this.pulling = false;
      this.hasMore = true;
    }
    if (
      this.lastLayout &&
      (changed.has('orientation') || changed.has('layout')) &&
      this.lastLayout !== this.layoutKey()
    ) {
      const previous = this.lastLayout;
      this.lastLayout = this.layoutKey();
      this.axisKey = '';
      this.rebuild();
      this.pendingScroll = this.offsetOf(this.lastFirst);
      this.send('layoutchange', { previous, next: this.lastLayout });
    }
    this.rebuild();
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    const el = this.viewportEl;
    if (el && this.pendingScroll !== null) {
      const target = this.pendingScroll;
      this.pendingScroll = null;
      this.setScroll(target);
    }
    if (el && !this.didReady) {
      this.didReady = true;
      this.applyInitial();
      this.send('ready', { offset: this.scrollOffset });
    }
    this.jumpEdges();
    this.trackSticky();
    if (this.followSmooth) {
      this.followSmooth = false;
      this.followAdjusts++;
      void this.scrollToEnd({ behavior: 'smooth' });
    }
    if (this.inverted && !this.didInitial && this.totalItems && el) {
      this.didInitial = true;
      this.setScroll(Number.MAX_SAFE_INTEGER);
    }
    if (el && this.layout !== 'grid') {
      const max = Math.max(0, this.getTotalSize() - this.viewportSize);
      if (this.scrollOffset > max) this.setScroll(max);
    }
    if (el) {
      if (this.layout === 'grid') this.placeGrid(el);
      else this.place(el);
    }
    const total = this.getTotalSize();
    if (total !== this.lastTotal) {
      if (this.lastTotal >= 0) this.send('totalsizechange', { total });
      this.lastTotal = total;
    }
    if (this.lastLanes !== this.laneCount) {
      const previous = this.lastLanes;
      this.lastLanes = this.laneCount;
      if (previous) this.send('columnschange', { columns: this.lastLanes });
    }
    this.lastLayout ||= this.layoutKey();
    const range = this.rangeOf();
    this.lastFirst = range.visibleStart;
    this.lastBase = this.pageBase;
    const key = `${range.start}:${range.end}:${range.visibleStart}:${range.visibleEnd}`;
    if (key !== this.lastRange) {
      this.lastRange = key;
      this.send('rangechange', range);
    }
    if (this.measureItems && typeof ResizeObserver !== 'undefined')
      this.observeItems(el);
    this.feed(range);
  }

  /** Asks the data source for what is in view and checks the load thresholds. */
  private feed(range: WarVirtualScrollerRange): void {
    if (this.fetchRange && this.totalItems) {
      const key = `${range.visibleStart}:${range.visibleEnd}:${this.currentPage}`;
      if (key !== this.needKey) {
        const first = this.needKey === '';
        this.needKey = key;
        this.src.need(
          range.visibleStart,
          range.visibleEnd,
          this.lastSpeed,
          first,
        );
      }
    } else if (this.fetchRange && !this.src.inFlight && !this.src.done)
      this.src.need(0, 1, 0, true);
    if (
      this.itemIterator &&
      this.hasMore &&
      range.visibleEnd + 1 >= (this.items?.length ?? 0)
    )
      void this.pull();
    const unit = this.loadThresholdUnit;
    let limit = this.loadThreshold;
    if (limit < 0) {
      this.warn('invalid-threshold', 'loadThreshold must not be negative');
      limit = 0;
    }
    const left = this.getTotalSize() - this.viewportSize - this.scrollOffset;
    const remaining =
      unit === 'px'
        ? left
        : unit === 'viewports'
          ? left / Math.max(1, this.viewportSize)
          : this.totalItems - range.visibleEnd;
    const reached = this.totalItems > 0 && remaining <= limit;
    if (reached && !this.reached)
      this.send('thresholdreached', { remaining, unit });
    this.reached = reached;
    if (
      reached &&
      this.infinite &&
      this.hasMore &&
      !this.pendingEnd &&
      !this.loading &&
      !this.itemIterator
    ) {
      this.pendingEnd = true;
      this.send('loadmore', { remaining });
    }
  }

  private async pull(): Promise<void> {
    const source = this.itemIterator as unknown as {
      next?: () => IteratorResult<unknown> | Promise<IteratorResult<unknown>>;
      [Symbol.iterator]?: () => Iterator<unknown>;
      [Symbol.asyncIterator]?: () => AsyncIterator<unknown>;
    } | null;
    if (!source || this.pulling || this.iterDone) return;
    if (typeof source.next !== 'function')
      this.iterRef = this.itemIterator = (source[Symbol.asyncIterator]?.() ??
        source[Symbol.iterator]?.() ??
        null) as typeof this.itemIterator;
    const it = this.itemIterator as unknown as {
      next: () => IteratorResult<unknown> | Promise<IteratorResult<unknown>>;
    } | null;
    if (!it) return;
    this.pulling = true;
    const batch: unknown[] = [];
    try {
      for (let i = 0; i < Math.max(1, this.iteratorPullSize); i++) {
        const step = it.next();
        const result = step instanceof Promise ? await step : step;
        if (result.done) {
          this.iterDone = true;
          this.hasMore = false;
          this.send('iteratordone', {
            count: (this.items?.length ?? 0) + batch.length,
          });
          break;
        }
        batch.push(result.value);
      }
    } finally {
      this.pulling = false;
    }
    if (batch.length) this.items = [...(this.items ?? []), ...batch];
    else this.requestUpdate();
  }

  private observeItems(el: HTMLElement | null): void {
    this.observer ??= new ResizeObserver((entries) => {
      for (const entry of entries) {
        const index = Number((entry.target as HTMLElement).dataset.index);
        const box = entry.borderBoxSize?.[0];
        const size = box
          ? this.vertical
            ? box.blockSize
            : box.inlineSize
          : this.vertical
            ? entry.contentRect.height
            : entry.contentRect.width;
        this.measure(index, size);
      }
    });
    for (const node of el?.querySelectorAll<HTMLElement>('.item') ?? [])
      this.observer.observe(node);
  }

  /** Writes positions into the items without inline style attributes. */
  private place(el: HTMLElement): void {
    const axis = this.axis;
    if (!axis) return;
    const viewport = this.viewportSize;
    const scroll = Math.max(0, this.scrollOffset - this.padStart);
    const shift = scroll - axis.toLogical(scroll, viewport);
    const sizer = el.querySelector<HTMLElement>('.sizer');
    const total = this.getTotalSize();
    const vertical = this.vertical;
    const rtl = this.rtl;
    const lift = this.inverted && total < viewport ? viewport - total : 0;
    if (vertical) {
      el.style.setProperty('height', `${this.height}px`);
      if (this.width) el.style.setProperty('width', `${this.width}px`);
    } else {
      el.style.setProperty('width', `${viewport}px`);
      el.style.setProperty('height', `${this.height}px`);
    }
    sizer?.style.setProperty(vertical ? 'height' : 'width', `${total}px`);
    const sticky = el.querySelector<HTMLElement>('.sticky');
    sticky?.style.setProperty('--war-vs-pad', `${this.padStart}px`);
    sticky?.style.setProperty('--war-vs-top', `${this.stickyOffsetTop}px`);
    el.querySelector<HTMLElement>('.stack[data-last]')?.style.setProperty(
      'transform',
      this.pushPx ? `translateY(${-this.pushPx}px)` : 'none',
    );
    el.querySelector<HTMLElement>('.stickybottom')?.style.setProperty(
      '--war-vs-bottom',
      `${this.stickyOffsetBottom}px`,
    );
    el.querySelector<HTMLElement>('.slot-header')?.style.setProperty(
      'block-size',
      `${this.headerSize}px`,
    );
    el.querySelector<HTMLElement>('.slot-footer')?.style.setProperty(
      'block-size',
      `${this.footerSize}px`,
    );
    const lanes = this.laneCount;
    const extent = this.crossExtent();
    const laneSize = (extent - this.gap * (lanes - 1)) / lanes;
    const mainStart = vertical ? 'top' : rtl ? 'right' : 'left';
    const mainOther = vertical ? 'bottom' : rtl ? 'left' : 'right';
    const crossStart = vertical ? (rtl ? 'right' : 'left') : 'top';
    const crossOther = vertical ? (rtl ? 'left' : 'right') : 'bottom';
    for (const node of el.querySelectorAll<HTMLElement>('.item')) {
      const index = Number(node.dataset.index);
      const start = this.padStart + shift + lift + axis.offset(index);
      node.style.setProperty(mainStart, `${start}px`);
      if (this.tree)
        node.style.setProperty(
          'padding-inline-start',
          `${Math.max(0, Number(node.dataset.level ?? 1) - 1) * this.indentSize}px`,
        );
      node.style.setProperty(mainOther, 'auto');
      if (!this.measureItems)
        node.style.setProperty(
          vertical ? 'height' : 'width',
          `${this.sizeOf(index)}px`,
        );
      const box = axis.crossOf
        ? axis.crossOf(index)
        : lanes > 1
          ? {
              start:
                (axis.lane?.(index) ?? index % lanes) * (laneSize + this.gap),
              size: laneSize,
            }
          : null;
      if (box) {
        node.style.setProperty(crossStart, `${box.start}px`);
        node.style.setProperty(crossOther, 'auto');
        node.style.setProperty(vertical ? 'width' : 'height', `${box.size}px`);
      }
    }
  }

  private slotFor(index: number, range: WarVirtualScrollerRange): unknown {
    if (!this.recycle) return this.keyOf(index);
    const pool = range.end - range.start + 1;
    const slot = index % pool;
    const previous = this.slots.get(slot);
    if (previous === undefined) this.created++;
    else if (previous !== index) this.recycled++;
    this.slots.set(slot, index);
    return slot;
  }

  private defaultText(index: number): string {
    const item = this.itemAt(index);
    if (item === undefined || item === null) return `Item ${index + 1}`;
    return typeof item === 'object'
      ? JSON.stringify(item)
      : `${item as string}`;
  }

  private pinned(range: WarVirtualScrollerRange): number[] {
    const result: number[] = [];
    const outside = (i: number) =>
      i >= 0 && i < this.totalItems && (i < range.start || i >= range.end);
    if (outside(this.focusIndex)) result.push(this.focusIndex);
    if (this.keepMounted)
      for (let i = 0; i < this.totalItems && result.length < 50; i++)
        if (outside(i) && i !== this.focusIndex && this.keepMounted(i))
          result.push(i);
    return result;
  }

  private columnSize(column: number): number {
    const w = this.columnWidth;
    return Math.max(1, typeof w === 'function' ? w(column) : w);
  }

  private grid(): { rows: VirtualAxis; cols: VirtualAxis } {
    const rowCount = this.totalItems;
    const key = [
      rowCount,
      this.columnCount,
      this.itemSize,
      this.headerRows,
      this.footerRows,
      this.pinnedStartColumns,
      this.pinnedEndColumns,
      typeof this.columnWidth === 'function' ? 'fn' : this.columnWidth,
      this.itemSizes ? 'sizes' : '',
    ].join('|');
    if (key !== this.gridKey || !this.gridRows || !this.gridCols) {
      this.gridKey = key;
      const head = Math.min(this.headerRows, rowCount);
      const foot = Math.min(this.footerRows, rowCount - head);
      const rows = new VirtualAxis({
        count: rowCount,
        estimate: this.itemSize,
        pinnedStart: head,
        pinnedEnd: foot,
      });
      const base =
        typeof this.columnWidth === 'function' ? 120 : this.columnWidth;
      const cols = new VirtualAxis({
        count: this.columnCount,
        estimate: Math.max(1, base),
        pinnedStart: Math.min(this.pinnedStartColumns, this.columnCount),
        pinnedEnd: Math.min(this.pinnedEndColumns, this.columnCount),
      });
      for (let c = 0; c < this.columnCount; c++)
        if (this.columnSize(c) !== Math.max(1, base))
          cols.measure(c, this.columnSize(c), 0, 1);
      if (this.itemSizes)
        for (let r = 0; r < rowCount; r++) {
          const size = this.slotOf(r) - this.gap;
          if (size !== this.itemSize) rows.measure(r, size, 0, 1);
        }
      this.gridRows = rows;
      this.gridCols = cols;
    }
    return { rows: this.gridRows, cols: this.gridCols };
  }

  /** The rows and columns that are mounted, and the pinned ones. */
  getVisibleCells(): {
    rowStart: number;
    rowEnd: number;
    colStart: number;
    colEnd: number;
    pinnedRows: number[];
    pinnedColumns: number[];
  } {
    const { rows, cols } = this.grid();
    const r = rows.visibleRange(this.scrollOffset, this.height);
    const c = cols.visibleRange(this.scrollCross, this.width || 400);
    const extra = Math.max(0, this.overscan);
    const list = (
      a: { start: number; end: number },
      b: { start: number; end: number },
    ) => [
      ...Array.from({ length: a.end - a.start }, (_, i) => a.start + i),
      ...Array.from({ length: b.end - b.start }, (_, i) => b.start + i),
    ];
    return {
      rowStart: Math.max(r.pinnedStart.end, r.visible.start - extra),
      rowEnd: Math.min(r.pinnedEnd.start, r.visible.end + extra),
      colStart: Math.max(c.pinnedStart.end, c.visible.start - extra),
      colEnd: Math.min(c.pinnedEnd.start, c.visible.end + extra),
      pinnedRows: list(r.pinnedStart, r.pinnedEnd),
      pinnedColumns: list(c.pinnedStart, c.pinnedEnd),
    };
  }

  /** The size of the grid in pixels. */
  getGridSize(): { width: number; height: number } {
    const { rows, cols } = this.grid();
    return { width: cols.totalSize, height: rows.totalSize };
  }

  /** Scrolls to a cell; `auto` moves only along the axes that need it. */
  scrollToCell(
    row: number,
    column: number,
    options:
      | WarVirtualScrollerAlign
      | (WarVirtualScrollerScrollOptions & {
          rowAlign?: WarVirtualScrollerAlign;
          columnAlign?: WarVirtualScrollerAlign;
        }) = 'auto',
  ): Promise<WarVirtualScrollerResult> {
    const o = typeof options === 'string' ? { align: options } : options;
    const body = (
      axis: VirtualAxis,
      index: number,
      view: number,
      now: number,
      align: WarVirtualScrollerAlign,
    ) =>
      axis.scrollToIndex(
        index,
        align === 'auto' ? 'nearest' : align === 'start' ? 'start' : align,
        now,
        view,
      );
    return this.request(() => {
      const { rows, cols } = this.grid();
      const r = Math.max(0, Math.min(this.totalItems - 1, Math.floor(row)));
      const c = Math.max(0, Math.min(this.columnCount - 1, Math.floor(column)));
      const inline =
        this.scrollPaddingInline ??
        cols.offset(Math.min(this.pinnedStartColumns, this.columnCount));
      const left = body(
        cols,
        c,
        this.width || 400,
        this.scrollCross,
        o.columnAlign ?? o.align ?? 'auto',
      );
      return {
        index: r,
        offset: body(
          rows,
          r,
          this.height,
          this.scrollOffset,
          o.rowAlign ?? o.align ?? 'auto',
        ),
        cross:
          left === this.scrollCross || c < this.pinnedStartColumns
            ? left
            : Math.max(0, left - inline),
      };
    }, o);
  }

  private renderGrid(): TemplateResult {
    const cells = this.getVisibleCells();
    const rowIndices = [
      ...cells.pinnedRows,
      ...Array.from(
        { length: Math.max(0, cells.rowEnd - cells.rowStart) },
        (_, i) => cells.rowStart + i,
      ),
    ];
    const colIndices = [
      ...cells.pinnedColumns,
      ...Array.from(
        { length: Math.max(0, cells.colEnd - cells.colStart) },
        (_, i) => cells.colStart + i,
      ),
    ];
    const total = this.totalItems;
    return html`<div
      class="viewport"
      part="viewport"
      tabindex="0"
      role="grid"
      aria-label=${this.label || nothing}
      aria-rowcount=${total}
      aria-colcount=${this.columnCount}
      @scroll=${this.onScroll}
      @keydown=${this.onGridKey}
    >
      <div class="sizer" part="sizer">
        ${rowIndices.flatMap((r) =>
          colIndices.map(
            (c) =>
              html`<div
                class="item cell"
                part="item"
                role="gridcell"
                data-index=${r}
                data-row=${r}
                data-col=${c}
                aria-rowindex=${r + 1}
                aria-colindex=${c + 1}
              >
                ${this.renderCell ? this.renderCell(r, c) : `${r},${c}`}
              </div>`,
          ),
        )}
      </div>
    </div>`;
  }

  private placeGrid(el: HTMLElement): void {
    const { rows, cols } = this.grid();
    const sizer = el.querySelector<HTMLElement>('.sizer');
    el.style.setProperty('height', `${this.height}px`);
    el.style.setProperty('width', `${this.width || 400}px`);
    sizer?.style.setProperty('height', `${rows.totalSize}px`);
    sizer?.style.setProperty('width', `${cols.totalSize}px`);
    const head = Math.min(this.headerRows, this.totalItems);
    const foot = Math.min(this.footerRows, this.totalItems - head);
    const rtl = this.rtl;
    for (const node of el.querySelectorAll<HTMLElement>('.cell')) {
      const r = Number(node.dataset.row);
      const c = Number(node.dataset.col);
      let top = rows.offset(r);
      if (r < head) top += this.scrollOffset;
      else if (r >= this.totalItems - foot)
        top += this.scrollOffset + this.height - rows.totalSize;
      let left = cols.offset(c);
      if (c < this.pinnedStartColumns) left += this.scrollCross;
      else if (c >= this.columnCount - this.pinnedEndColumns)
        left += this.scrollCross + (this.width || 400) - cols.totalSize;
      node.style.setProperty('top', `${top}px`);
      node.style.setProperty(rtl ? 'right' : 'left', `${left}px`);
      node.style.setProperty(rtl ? 'left' : 'right', 'auto');
      node.style.setProperty(
        'height',
        `${rows.offset(r + 1) - rows.offset(r)}px`,
      );
      node.style.setProperty(
        'width',
        `${cols.offset(c + 1) - cols.offset(c)}px`,
      );
      if (r < head || c < this.pinnedStartColumns)
        node.setAttribute('data-pinned', '');
    }
  }

  private readonly onGridKey = (event: KeyboardEvent): void => {
    const rowLast = this.totalItems - 1;
    const colLast = this.columnCount - 1;
    const [row, col] = this.activeCell;
    const forward = this.rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = this.rtl ? 'ArrowRight' : 'ArrowLeft';
    const page = Math.max(1, Math.floor(this.height / this.itemSize) - 1);
    let next: [number, number] | null = null;
    if (event.key === 'ArrowDown') next = [row + 1, col];
    else if (event.key === 'ArrowUp') next = [row - 1, col];
    else if (event.key === forward) next = [row, col + 1];
    else if (event.key === back) next = [row, col - 1];
    else if (event.key === 'PageDown') next = [row + page, col];
    else if (event.key === 'PageUp') next = [row - page, col];
    else if (event.key === 'Home') next = event.ctrlKey ? [0, 0] : [row, 0];
    else if (event.key === 'End')
      next = event.ctrlKey ? [rowLast, colLast] : [row, colLast];
    if (!next) return;
    event.preventDefault();
    this.activeCell = [
      Math.max(0, Math.min(rowLast, next[0])),
      Math.max(0, Math.min(colLast, next[1])),
    ];
    void this.scrollToCell(this.activeCell[0], this.activeCell[1], 'auto');
  };

  /** The cell that has keyboard focus in a grid. */
  activeCell: [number, number] = [0, 0];

  private collapsed = new Set<unknown>();
  private expanded = new Set<unknown>();
  private loadedKids = new Map<unknown, unknown[]>();
  private loadingNodes = new Set<unknown>();
  private failedNodes = new Set<unknown>();
  private rowsDirty = true;
  private recomputes = 0;
  private activePath: unknown[] = [];
  private pushPx = 0;
  private lastInset = -1;
  private lastProgress = 0;
  private railLabel = '';
  private railTimer: ReturnType<typeof setTimeout> | undefined;
  private railDrag = false;
  private pinTop = 0;

  private get grouped(): boolean {
    return this.groupBy !== null || this.tree;
  }

  private nodeKey(node: unknown): unknown {
    if (this.getItemKey) return this.getItemKey(node, 0);
    return (node as { id?: unknown } | null)?.id ?? node;
  }

  /** Builds the flat rows again from the items, groups, tree and collapse state. */
  private recompute(): void {
    this.recomputes++;
    if (!this.grouped || !this.items) {
      this.rows = null;
      this.groupList = [];
      return;
    }
    const before = this.groupList
      .map((g) => `${String(g.key)}:${g.count}`)
      .join();
    if (this.tree) {
      this.rows = virtualScrollerFlattenTree(this.items, {
        children: (n) =>
          this.getChildren?.(n) ??
          this.loadedKids.get(this.nodeKey(n)) ??
          (n as { children?: unknown[] } | null)?.children,
        hasChildren: (n) =>
          this.hasChildren?.(n) ??
          (!!(n as { hasChildren?: boolean } | null)?.hasChildren ||
            !!(n as { children?: unknown[] } | null)?.children?.length),
        key: (n) => this.nodeKey(n),
        expanded: this.expanded,
      });
      this.groupList = [];
    } else {
      const levels = Array.isArray(this.groupBy)
        ? this.groupBy
        : [this.groupBy!];
      const built = virtualScrollerBuildGroups(this.items, {
        levels,
        order: this.groupSort,
        itemSort: this.itemSort,
        collapsed: this.collapsed,
        footers: this.showGroupFooters,
      });
      const keyFn = this.trackBy ?? this.getItemKey;
      for (const row of built.rows)
        if (row.kind === 'item' && keyFn && row.source !== undefined)
          row.key = keyFn(row.item, row.source);
      this.rows = built.rows;
      this.groupList = built.groups;
    }
    const after = this.groupList
      .map((g) => `${String(g.key)}:${g.count}`)
      .join();
    if (before !== after && !this.tree)
      this.send('groupschange', {
        groups: this.groupList.map((g) => ({ key: g.key, count: g.count })),
      });
  }

  /** Counts how often the flat rows were rebuilt. */
  getGroupStats(): { recomputes: number; groups: number; rows: number } {
    return {
      recomputes: this.recomputes,
      groups: this.groupList.length,
      rows: this.rows?.length ?? 0,
    };
  }

  /** The groups, in order, with their sizes and whether they are collapsed. */
  getGroups(): { key: unknown; count: number; collapsed: boolean }[] {
    this.syncRows();
    return this.groupList.map((g) => ({
      key: g.key,
      count: g.count,
      collapsed: g.collapsed,
    }));
  }

  private sigs: unknown[] = [];

  private syncRows(): void {
    const now = [
      this.items,
      this.groupBy,
      this.groupSort,
      this.itemSort,
      this.showGroupFooters,
      this.tree,
      this.getChildren,
      this.hasChildren,
      this.expandedNodes,
      this.collapsedGroups,
      this.trackBy,
    ];
    if (now.some((v, i) => v !== this.sigs[i])) {
      if (now[8] !== this.sigs[8]) this.expanded = new Set(this.expandedNodes);
      if (now[9] !== this.sigs[9])
        this.collapsed = new Set(this.collapsedGroups);
      this.sigs = now;
      this.rowsDirty = true;
    }
    if (this.rowsDirty) {
      this.rowsDirty = false;
      this.recompute();
    }
  }

  /** The flat rows: headers, items and footers, or tree nodes. */
  getRows(): WarVirtualScrollerRow[] {
    this.syncRows();
    return this.rows ?? [];
  }

  private reflow(action: () => void, anchorKey?: unknown): void {
    this.syncRows();
    const at =
      anchorKey === undefined ? -1 : this.keysByIndex.indexOf(anchorKey);
    const before = at >= 0 ? this.offsetOf(at) - this.scrollOffset : 0;
    action();
    this.rowsDirty = false;
    this.recompute();
    this.axisKey = '';
    this.rebuild();
    if (anchorKey !== undefined) {
      const now = this.keysByIndex.indexOf(anchorKey);
      if (now >= 0) this.setScroll(this.offsetOf(now) - before);
    }
    this.requestUpdate();
  }

  private emitCollapsed(): void {
    this.send('collapsedgroupschange', { collapsed: [...this.collapsed] });
    this.saveView();
  }

  /** Opens or closes a group; the header keeps its place on screen. */
  toggleGroup(key: unknown, expanded?: boolean): void {
    this.syncRows();
    const open = expanded ?? this.collapsed.has(key);
    this.send('grouptoggle', { key, expanded: open });
    if (this.controlledGroups) {
      const next = new Set(this.collapsed);
      if (open) next.delete(key);
      else next.add(key);
      return void this.send('collapsedgroupschange', { collapsed: [...next] });
    }
    this.reflow(
      () => {
        if (open) this.collapsed.delete(key);
        else this.collapsed.add(key);
      },
      `h:${String(key)}`,
    );
    this.emitCollapsed();
  }

  /** Sets which groups are collapsed; one layout pass. */
  setCollapsedGroups(keys: unknown[]): void {
    this.syncRows();
    const first = this.rows?.[this.rangeOf().visibleStart];
    this.reflow(
      () => {
        this.collapsed = new Set(keys);
      },
      first?.kind === 'header' ? first.key : undefined,
    );
    this.emitCollapsed();
  }

  /** Opens every group. */
  expandAll(): void {
    if (this.controlledGroups)
      return void this.send('collapsedgroupschange', { collapsed: [] });
    this.setCollapsedGroups([]);
  }

  /** Closes every group, nested ones too. */
  collapseAll(): void {
    this.syncRows();
    const all = new Set<unknown>();
    if (this.items && this.groupBy) {
      const levels = Array.isArray(this.groupBy)
        ? this.groupBy
        : [this.groupBy];
      for (const g of virtualScrollerBuildGroups(this.items, {
        levels,
        order: this.groupSort,
        itemSort: null,
        collapsed: new Set(),
        footers: false,
      }).groups)
        all.add(g.key);
    }
    if (this.controlledGroups)
      return void this.send('collapsedgroupschange', { collapsed: [...all] });
    this.setCollapsedGroups([...all]);
  }

  /** Opens or closes a tree node; a node with unloaded children is loaded once. */
  toggleNode(key: unknown, open?: boolean): void {
    this.syncRows();
    const want = open ?? !this.expanded.has(key);
    this.reflow(() => {
      if (want) this.expanded.add(key);
      else this.expanded.delete(key);
    }, key);
    this.send('nodetoggle', { key, expanded: want });
    if (want) void this.loadNode(key);
    this.saveView();
  }

  /** Opens every node down to a level; the roots are level 1. */
  expandToLevel(level: number): void {
    const open = new Set<unknown>();
    const visit = (nodes: unknown[], depth: number) => {
      if (depth >= level) return;
      for (const node of nodes) {
        const kids =
          this.getChildren?.(node) ??
          (node as { children?: unknown[] } | null)?.children;
        if (kids?.length) {
          open.add(this.nodeKey(node));
          visit(kids, depth + 1);
        }
      }
    };
    this.reflow(() => {
      visit(this.items ?? [], 1);
      this.expanded = open;
    });
  }

  private async loadNode(key: unknown, force = false): Promise<void> {
    const node = this.items && this.rows?.find((r) => r.key === key)?.item;
    if (!node || !this.loadChildren) return;
    if (this.loadingNodes.has(key)) return;
    if (!force && this.loadedKids.has(key) && this.cacheChildren) return;
    if (
      (node as { children?: unknown[] }).children?.length ||
      !(
        (node as { hasChildren?: boolean }).hasChildren ??
        this.hasChildren?.(node)
      )
    )
      return;
    this.loadingNodes.add(key);
    this.failedNodes.delete(key);
    this.requestUpdate();
    try {
      const kids = await this.loadChildren(node);
      this.loadedKids.set(key, kids);
      this.loadingNodes.delete(key);
      if (this.expanded.has(key)) this.reflow(() => undefined, key);
    } catch {
      this.loadingNodes.delete(key);
      this.failedNodes.add(key);
      this.send('childrenfailed', { key });
      this.requestUpdate();
    }
  }

  /** Loads the children of a node again after a failure. */
  retryLoad(key: unknown): void {
    void this.loadNode(key, true);
  }

  /** The height that sticky chrome takes at the top of the viewport. */
  getStickyInset(): number {
    if (!this.rows || !this.stickyVisible()) return this.stickyOffsetTop;
    let inset = this.stickyOffsetTop;
    for (let i = 0; i < this.pinnedItems && i < this.rows.length; i++)
      inset += this.sizeOf(i);
    if (this.stickyHeaders)
      inset += this.stackHeaders().reduce(
        (n, g) => n + this.sizeOf(g.start),
        0,
      );
    return inset;
  }

  /** The sticky chrome that will cover the top once a row is scrolled to. */
  private insetFor(index: number): number {
    const row = this.rows?.[index];
    if (!row || this.tree) return this.stickyOffsetTop;
    const path = row.kind === 'header' ? row.path.slice(0, -1) : row.path;
    let inset = this.stickyOffsetTop;
    for (let i = 0; i < this.pinnedItems && i < this.rows!.length; i++)
      inset += this.sizeOf(i);
    if (this.stickyHeaders)
      inset += this.stackHeaders(path).reduce(
        (n, g) => n + this.sizeOf(g.start),
        0,
      );
    return inset;
  }

  private stickyVisible(): boolean {
    return this.scrollOffset >= this.padStart;
  }

  private stackHeaders(
    path: unknown[] = this.activePath,
  ): WarVirtualScrollerGroup[] {
    if (!path.length || this.tree) return [];
    const levels = Math.max(1, this.stickyLevels);
    const shown = Math.min(levels, path.length);
    const picks: WarVirtualScrollerGroup[] = [];
    const from = this.stackMode === 'replace-deepest-only' ? shown - 1 : 0;
    for (let l = from; l < shown; l++) {
      const g = this.groupList.find(
        (x) => x.key === virtualScrollerGroupId(path.slice(0, l + 1)),
      );
      if (g) picks.push(g);
    }
    return picks;
  }

  /** The group of the topmost visible row, and the push of the next header. */
  private trackSticky(): void {
    if (!this.rows || this.tree) return;
    const top =
      this.rows[
        Math.min(
          this.rows.length - 1,
          this.rangeOf().visibleStart + this.pinnedItems,
        )
      ];
    const path = top?.path ?? [];
    if (path.join('\u0001') !== this.activePath.join('\u0001')) {
      this.activePath = path;
      this.send('activegroupchange', {
        key: path.length ? virtualScrollerGroupId(path) : undefined,
        path,
      });
      this.requestUpdate();
    }
    let push = 0;
    const stack = this.stackHeaders();
    const last = stack.at(-1);
    const inset = this.getStickyInset();
    if (inset !== this.lastInset) {
      this.lastInset = inset;
      this.send('stickystackchange', { height: inset });
    }
    if (this.stickyTransition === 'push' && last && !this.reduced()) {
      const height = this.sizeOf(last.start);
      const bottom = this.scrollOffset + inset;
      const range = this.rangeOf();
      for (
        let i = Math.max(last.start + 1, range.visibleStart);
        i < Math.min(this.rows.length, range.visibleEnd + 1);
        i++
      ) {
        const row = this.rows[i]!;
        if (row.kind === 'header' && row.level <= last.path.length - 1) {
          const overlap = bottom - this.offsetOf(i);
          if (overlap > 0) push = Math.min(height, overlap);
          break;
        }
      }
    }
    if (push !== this.pushPx) {
      this.pushPx = push;
      const height = last ? this.sizeOf(last.start) : 1;
      const progress = height ? push / height : 0;
      if (progress !== this.lastProgress) {
        this.lastProgress = progress;
        this.send('stickyprogress', { progress });
      }
      this.requestUpdate();
    }
  }

  /** Scrolls to a group header, below sticky chrome. */
  scrollToGroup(
    key: unknown,
    options: WarVirtualScrollerScrollOptions = {},
  ): Promise<WarVirtualScrollerResult> {
    this.syncRows();
    const found = this.groupList.find((g) => g.key === key);
    if (!found) {
      this.send('keynotfound', { key });
      return this.settled('not-found');
    }
    return this.scrollToIndex(found.start, { align: 'start', ...options });
  }

  /** Scrolls to an item by key, opening its group first when asked. */
  async scrollToItem(
    key: unknown,
    options: WarVirtualScrollerScrollOptions & {
      expandIfCollapsed?: boolean;
    } = {},
  ): Promise<WarVirtualScrollerResult> {
    this.syncRows();
    if (options.expandIfCollapsed && this.items && this.groupBy) {
      const at = this.items.findIndex(
        (item, i) =>
          (this.trackBy ?? this.getItemKey ?? ((_, n) => n))(item, i) === key,
      );
      const levels = Array.isArray(this.groupBy)
        ? this.groupBy
        : [this.groupBy];
      if (at >= 0) {
        const path = levels.map((f) => f(this.items![at], at));
        const hidden = path
          .map((_, l) => virtualScrollerGroupId(path.slice(0, l + 1)))
          .filter((id) => this.collapsed.has(id));
        if (hidden.length)
          this.reflow(() => hidden.forEach((id) => this.collapsed.delete(id)));
      }
    }
    return this.scrollToKey(key, { align: 'start', ...options });
  }

  /** Where a scroll lands so that the group `fraction` through the rail shows. */
  dragRail(fraction: number): void {
    this.syncRows();
    const f = Math.max(0, Math.min(1, fraction));
    this.railDrag = true;
    clearTimeout(this.railTimer);
    if (this.railMapping === 'group' && this.groupList.length) {
      const tops = this.groupList.filter((g) => g.path.length === 1);
      const g = tops[Math.min(tops.length - 1, Math.floor(f * tops.length))]!;
      this.railLabel = String(g.key);
      void this.scrollToIndex(g.start, { align: 'start' });
    } else {
      void this.scrollToOffset(
        f * Math.max(0, this.getTotalSize() - this.viewportSize),
      );
      const row = this.rows?.[this.findIndexAtOffset(this.scrollOffset)];
      this.railLabel = `${(row?.path[0] as string | number | undefined) ?? ''}`;
    }
    this.requestUpdate();
  }

  /** Ends a rail drag; the bubble hides after its delay. */
  endRailDrag(): void {
    this.railDrag = false;
    clearTimeout(this.railTimer);
    this.railTimer = setTimeout(
      () => {
        this.railLabel = '';
        this.requestUpdate();
      },
      Math.max(0, this.railAutoHide),
    );
  }

  /** The label of the bubble while the rail is dragged. */
  get railBubbleLabel(): string {
    return this.railLabel;
  }

  private viewStore(): WarVirtualScrollerStore | null {
    if (!this.persistKey || typeof sessionStorage === 'undefined') return null;
    return virtualScrollerStorageStore(sessionStorage);
  }

  /** What is needed to come back to this view: collapse state and position. */
  getViewState(): {
    version: 1;
    collapsed: unknown[];
    expanded: unknown[];
    scroll: WarVirtualScrollerSnapshot;
  } {
    return {
      version: 1,
      collapsed: [...this.collapsed],
      expanded: [...this.expanded],
      scroll: this.captureScroll(),
    };
  }

  /** Goes back to a saved view. */
  restoreViewState(
    state: ReturnType<WarVirtualScroller['getViewState']>,
  ): void {
    if (!state || state.version !== 1) return;
    this.collapsed = new Set(state.collapsed);
    this.expanded = new Set(state.expanded);
    this.rowsDirty = true;
    this.syncRows();
    this.axisKey = '';
    this.rebuild();
    this.restoreScroll(state.scroll);
    this.requestUpdate();
  }

  private saveView(): void {
    this.viewStore()?.set(this.persistKey, this.getViewState());
  }

  private indexLabelList(): { label: string; key: unknown; empty: boolean }[] {
    const have = new Map(
      this.groupList
        .filter((g) => g.path.length === 1)
        .map((g) => [String(g.key), g]),
    );
    const labels = this.indexLabels ?? [...have.keys()];
    return labels.map((label) => ({
      label,
      key: have.get(label)?.key ?? label,
      empty: !have.has(label),
    }));
  }

  private railClick(entry: {
    label: string;
    key: unknown;
    empty: boolean;
  }): void {
    let target = entry;
    if (entry.empty && this.emptyIndexBehavior === 'snap-to-next') {
      const list = this.indexLabelList();
      const from = list.findIndex((e) => e.label === entry.label);
      target = list.slice(from).find((e) => !e.empty) ?? entry;
    }
    if (target.empty) return;
    this.send('indexselect', { label: target.label });
    void this.scrollToGroup(target.key);
  }

  private renderSticky(): TemplateResult | typeof nothing {
    if (!this.rows || this.tree || !this.stickyVisible()) return nothing;
    const pins = Array.from(
      { length: Math.min(this.pinnedItems, this.rows.length) },
      (_, i) => i,
    );
    const stack = this.stickyHeaders ? this.stackHeaders() : [];
    if (!pins.length && !stack.length) return nothing;
    return html`<div class="sticky" part="sticky">
      ${pins.map(
        (i) =>
          html`<div class="pin" data-index=${i} data-pinned>
            ${this.content(i, false)}
          </div>`,
      )}
      ${stack.map(
        (g, n) =>
          html`<div
            class="stack"
            part="sticky-header"
            data-level=${g.path.length - 1}
            ?data-last=${n === stack.length - 1}
          >
            ${this.headerContent(this.rows![g.start]!, true)}
          </div>`,
      )}
    </div>`;
  }

  private headerContent(
    row: WarVirtualScrollerRow,
    sticky: boolean,
  ): TemplateResult | string {
    const id = virtualScrollerGroupId(row.path);
    const info = {
      key: id,
      path: row.path,
      level: row.level,
      count: row.count ?? 0,
      expanded: row.expanded ?? true,
      sticky,
    };
    return (
      this.renderGroupHeader?.(info) ??
      html`${this.collapsible ? html`<span aria-hidden="true">${info.expanded ? '▾' : '▸'}</span> ` : nothing}${String(row.path.at(-1))}
        <small>${info.count}</small>`
    );
  }

  private renderRail(): TemplateResult | typeof nothing {
    if (!this.indexRail || !this.groupList.length) return nothing;
    const active = `${(this.activePath[0] as string | number | undefined) ?? ''}`;
    return html`<div
        class="rail"
        part="rail"
        role="navigation"
        aria-label=${this.messages?.index ?? 'Index'}
        @pointerdown=${(e: PointerEvent) => this.railPointer(e)}
        @pointermove=${(e: PointerEvent) => this.railDrag && this.railPointer(e)}
        @pointerup=${() => this.endRailDrag()}
      >
        ${this.indexLabelList()
          .filter((e) => !(e.empty && this.emptyIndexBehavior === 'hide'))
          .map(
            (e) =>
              html`<button
                type="button"
                data-label=${e.label}
                ?data-empty=${e.empty}
                ?data-active=${e.label === active}
                @click=${() => this.railClick(e)}
              >
                ${e.label}
              </button>`,
          )}
      </div>
      ${
        this.railBubble && this.railLabel
          ? html`<div class="bubble" part="bubble" role="status">
              ${this.railLabel}
            </div>`
          : nothing
      }`;
  }

  private railPointer(event: PointerEvent): void {
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    if (box.height && event.type === 'pointermove')
      this.dragRail((event.clientY - box.top) / box.height);
    else if (box.height && event.target === event.currentTarget)
      this.dragRail((event.clientY - box.top) / box.height);
  }

  private renderBottomPin(): TemplateResult | typeof nothing {
    if (!this.rows || !this.pinLast || !this.rows.length) return nothing;
    const index = this.rows.length - 1;
    return this.bottomPinned()
      ? html`<div class="stickybottom" part="sticky-bottom">
          <div class="pin" data-index=${index} data-pinned>
            ${this.content(index, false)}
          </div>
        </div>`
      : nothing;
  }

  private bottomPinned(): boolean {
    if (!this.rows || !this.pinLast || !this.rows.length) return false;
    if (this.pinLastMode === 'always') return true;
    const natural =
      this.offsetOf(this.rows.length - 1) + this.sizeOf(this.rows.length - 1);
    return (
      natural > this.scrollOffset + this.viewportSize - this.stickyOffsetBottom
    );
  }

  private unloaded(i: number): boolean {
    return !!this.fetchRange && !this.src.hasRow(i);
  }

  private content(i: number, fast: boolean): TemplateResult | string {
    if (this.fetchRange && !this.src.hasRow(i)) {
      if (this.src.statusOf(i) === 'error') {
        const retry = () => this.src.retryFailed();
        return (
          this.renderError?.({ index: i, retry }) ??
          html`<span>${this.messages?.failed ?? 'Failed to load'}</span>
            <button type="button" @click=${retry}>
              ${this.messages?.retry ?? 'Retry'}
            </button>`
        );
      }
      return this.skeleton
        ? html`<span class="skeleton" aria-hidden="true"></span>`
        : (this.renderPlaceholder?.({ index: i }) ?? `Loading ${i + 1}`);
    }
    if (fast) return this.renderPlaceholder?.({ index: i }) ?? '';
    const row = this.rows?.[i];
    if (row?.kind === 'header') return this.headerContent(row, false);
    if (row?.kind === 'footer') return this.footerContent(row);
    if (row && this.tree) return this.nodeContent(row, i);
    return this.renderItem
      ? this.renderItem(this.itemAt(i), row?.source ?? i)
      : this.defaultText(i);
  }

  private rowRole(i: number): string {
    const kind = this.rows?.[i]?.kind;
    if (this.tree) return 'treeitem';
    if (kind === 'header') return 'presentation';
    if (kind === 'footer') return 'presentation';
    return this.itemRole;
  }

  private readonly onClick = (event: MouseEvent): void => {
    const node = (event.target as HTMLElement).closest<HTMLElement>(
      '.item[data-kind="header"]',
    );
    if (!node || !this.collapsible) return;
    const row = this.rows?.[Number(node.dataset.index)];
    if (row) this.toggleGroup(virtualScrollerGroupId(row.path));
  };

  private footerContent(row: WarVirtualScrollerRow): TemplateResult | string {
    const items = (this.items ?? []).filter((item, i) => {
      const levels = Array.isArray(this.groupBy)
        ? this.groupBy
        : [this.groupBy!];
      return levels.every((f, l) => f(item, i) === row.path[l]);
    });
    const aggregate = this.groupAggregate?.(items);
    return (
      this.renderGroupFooter?.({
        key: virtualScrollerGroupId(row.path),
        count: row.count ?? 0,
        items,
        aggregate,
      }) ??
      `${row.count} ${aggregate === undefined ? '' : `${aggregate as string | number}`}`
    );
  }

  private nodeContent(
    row: WarVirtualScrollerRow,
    i: number,
  ): TemplateResult | string {
    const body = this.renderItem
      ? this.renderItem(row.item, i)
      : this.defaultText(i);
    const busy = this.loadingNodes.has(row.key);
    const failed = this.failedNodes.has(row.key);
    return html`${
      row.hasChildren
        ? html`<button
            type="button"
            class="twisty"
            tabindex="-1"
            aria-label=${row.expanded ? 'Collapse' : 'Expand'}
            @click=${(e: Event) => {
              e.stopPropagation();
              this.toggleNode(row.key);
            }}
          >
            ${row.expanded ? '▾' : '▸'}
          </button>`
        : nothing
    }${body}${busy ? html` <span class="spin" role="status">${this.messages?.loading ?? 'Loading'}</span>` : nothing}${
      failed
        ? html` <button type="button" @click=${() => this.retryLoad(row.key)}>
            ${this.messages?.retry ?? 'Retry'}
          </button>`
        : nothing
    }`;
  }

  private renderStates(): TemplateResult | typeof nothing {
    const reason = this.emptyReason;
    if (reason)
      return html`<div class="state" part="empty" role="status">
        ${
          this.renderEmpty?.({ reason }) ??
          (reason === 'filtered' ? 'No results' : 'No data')
        }
      </div>`;
    if (
      this.fetchRange &&
      !this.src.done &&
      this.src.getCacheState().some((b) => b.status === 'error')
    )
      return html`<div class="state" part="error" role="alert">
        ${this.messages?.failed ?? 'Failed to load'}
        <button type="button" @click=${() => this.src.retryFailed()}>
          ${this.messages?.retry ?? 'Retry'}
        </button>
      </div>`;
    if (this.isLoading || (this.skeleton && this.fetchRange && !this.src.done))
      return html`<div class="state" part="loading" role="status">
        ${this.renderLoading?.() ?? this.messages?.loading ?? 'Loading'}
      </div>`;
    if (!this.hasMore && this.renderEnd && this.totalItems)
      return html`<div class="state" part="end">${this.renderEnd()}</div>`;
    return nothing;
  }

  protected override render(): TemplateResult {
    if (this.layout === 'grid') return this.renderGrid();
    this.rebuild();
    const range = this.rangeOf();
    const indices: number[] = [];
    for (let i = range.start; i < range.end; i++) indices.push(i);
    for (const pin of this.pinned(range)) indices.push(pin);
    const skipTop = this.rows && this.stickyVisible() ? this.pinnedItems : 0;
    const skipLast = this.bottomPinned() ? this.totalItems - 1 : -1;
    for (let k = indices.length - 1; k >= 0; k--)
      if (indices[k]! < skipTop || indices[k] === skipLast)
        indices.splice(k, 1);
    const total = this.totalItems;
    if (!this.recycle) this.created = Math.max(this.created, indices.length);
    const stats = `${indices.length} mounted · ${range.visibleStart}-${range.visibleEnd} visible · ${total} total`;
    return html`<div
        class="viewport"
        part="viewport"
        tabindex="0"
        role=${this.role}
        aria-label=${this.label || nothing}
        aria-rowcount=${this.role === 'grid' ? (this.totalKnown ? total : -1) : nothing}
        aria-activedescendant=${
          this.activeIndex >= 0 &&
          this.activeIndex >= range.start &&
          this.activeIndex < range.end
            ? `${this.uid}-${this.activeIndex}`
            : nothing
        }
        @scroll=${this.onScroll}
        @keydown=${this.onKey}
        @wheel=${this.onWheel}
        @pointerdown=${this.onInput}
        @touchstart=${this.onInput}
        @focusin=${this.onFocusIn}
        @focusout=${this.onFocusOut}
        @click=${this.onClick}
      >
        ${this.renderSticky()}
        ${this.debug ? html`<div class="debug" part="debug">${stats}</div>` : nothing}
        <div class="sizer" part="sizer">
          <div class="slot slot-header" part="header">
            <slot name="header"></slot>
          </div>
          <div class="slot slot-footer" part="footer">
            <slot name="footer"></slot>
          </div>
          ${repeat(
            indices,
            (i) => this.slotFor(i, range),
            (i) => {
              const fast = this.placeholders && this.scrolling;
              return html`<div
                class="item"
                part="item"
                id=${`${this.uid}-${i}`}
                role=${this.rowRole(i)}
                data-index=${i}
                data-kind=${this.rows?.[i]?.kind ?? nothing}
                data-level=${this.tree ? (this.rows?.[i]?.level ?? nothing) : nothing}
                aria-level=${this.tree ? (this.rows?.[i]?.level ?? nothing) : nothing}
                aria-expanded=${this.tree && this.rows?.[i]?.hasChildren ? String(!!this.rows[i]?.expanded) : nothing}
                aria-busy=${this.loadingNodes.has(this.rows?.[i]?.key) ? 'true' : nothing}
                aria-setsize=${this.totalKnown ? total : -1}
                aria-posinset=${i + 1}
                tabindex="-1"
                ?data-active=${i === this.activeIndex}
                ?data-placeholder=${fast || this.unloaded(i)}
                ?data-skeleton=${this.skeleton && this.unloaded(i)}
                aria-hidden=${this.skeleton && this.unloaded(i) ? 'true' : nothing}
                ?data-error=${this.fetchRange && this.src.statusOf(i) === 'error'}
              >
                ${this.content(i, fast)}
              </div>`;
            },
          )}
        </div>
        ${this.renderBottomPin()}
      </div>
      ${this.renderRail()} ${this.renderJump('top')}
      ${this.renderJump('bottom')} ${this.renderStates()}
      ${
        this.followOutput !== 'off' && this.unread > 0
          ? html`<button
              type="button"
              class="jump unread"
              part="unread"
              @click=${() => void this.resumeFollow()}
            >
              ${this.unread} ${this.messages?.new ?? 'new'}
            </button>`
          : nothing
      }`;
  }
}

defineWarElement('virtual-scroller', WarVirtualScroller);

declare global {
  interface HTMLElementTagNameMap {
    'war-virtual-scroller': WarVirtualScroller;
  }
}
