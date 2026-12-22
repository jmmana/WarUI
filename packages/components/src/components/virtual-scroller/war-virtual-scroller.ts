import { html, nothing, type PropertyValues } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { VirtualAxis } from '@warlockcode/warui-core/virtualizer/axis';
import type * as Swipe from './features/swipe.js';
import { virtualScrollerStyles } from './virtual-scroller-styles.js';
import { virtualScrollerSkinStyles } from './virtual-scroller-skin.js';
import * as theming from './virtual-scroller-theme.js';
import * as perfKit from './virtual-scroller-perf.js';
import * as envKit from './virtual-scroller-env.js';
import * as coreKit from './virtual-scroller-core.js';
import * as devKit from './virtual-scroller-dev.js';
import {
  virtualScrollerDensities,
  virtualScrollerSizeTokens,
} from './virtual-scroller-theme.js';
import {
  virtualScrollerEditable,
  virtualScrollerLanguageIsRtl,
  virtualScrollerRegisterLocale,
  virtualScrollerText,
} from './virtual-scroller-a11y.js';
import {
  virtualScrollerAlphabet,
  virtualScrollerBucket,
  virtualScrollerHangulLabels,
  virtualScrollerIndexStrategy,
  virtualScrollerKanaRows,
  virtualScrollerRegisterIndexStrategy,
} from './virtual-scroller-index.js';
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
import { defineFeatures } from '../../base/features.js';

import type {
  VirtualScrollerScrollTarget as ScrollTarget,
  WarVirtualScrollerTemplateResult,
  WarVirtualScrollerIndexStrategy,
  WarVirtualScrollerDevWarning,
  WarVirtualScrollerMeasurementProvider,
  WarVirtualScrollerRange,
  WarVirtualScrollerItemContext,
  WarVirtualScrollerVirtualItem,
  WarVirtualScrollerState,
  WarVirtualScrollerSizes,
  WarVirtualScrollerSnapshot,
} from './virtual-scroller-api-types.js';
export type {
  WarVirtualScrollerTemplateResult,
  WarVirtualScrollerIndexStrategy,
  WarVirtualScrollerDevWarning,
  WarVirtualScrollerMeasurementProvider,
  WarVirtualScrollerRange,
  WarVirtualScrollerItemContext,
  WarVirtualScrollerVirtualItem,
  WarVirtualScrollerState,
  WarVirtualScrollerSizes,
  WarVirtualScrollerSnapshot,
} from './virtual-scroller-api-types.js';

/** The mutable counters of one scroll request. */
interface VirtualScrollerRun {
  index: number;
  corrections: number;
  ended: boolean;
}

type VirtualScrollerEnd = (status: WarVirtualScrollerStatus) => void;

type VirtualScrollerKeys = {
  forward: string;
  back: string;
  down: string;
  up: string;
};

/** The offset of one grid cell on one axis. */
function getVirtualScrollerCellOffset(
  axis: VirtualAxis,
  index: number,
  view: number,
  now: number,
  align: WarVirtualScrollerAlign,
): number {
  return axis.scrollToIndex(
    index,
    align === 'auto' ? 'nearest' : align === 'start' ? 'start' : align,
    now,
    view,
  );
}

/** The CSS properties for main start/other and cross start/other. */
function getVirtualScrollerSides(
  logical: boolean,
  vertical: boolean,
  rtl: boolean,
): [string, string, string, string] {
  const mainStart = logical
    ? vertical
      ? 'inset-block-start'
      : 'inset-inline-start'
    : vertical
      ? 'top'
      : rtl
        ? 'right'
        : 'left';
  const mainOther = logical
    ? vertical
      ? 'inset-block-end'
      : 'inset-inline-end'
    : vertical
      ? 'bottom'
      : rtl
        ? 'left'
        : 'right';
  const crossStart = logical
    ? vertical
      ? 'inset-inline-start'
      : 'inset-block-start'
    : vertical
      ? rtl
        ? 'right'
        : 'left'
      : 'top';
  const crossOther = logical
    ? vertical
      ? 'inset-inline-end'
      : 'inset-block-end'
    : vertical
      ? rtl
        ? 'left'
        : 'right'
      : 'bottom';
  return [mainStart, mainOther, crossStart, crossOther];
}

/** The text an item is filed under in the index rail. */
function getVirtualScrollerRailText(
  item: unknown,
  getItemText: ((item: unknown, index: number) => string) | null,
): string {
  return (
    getItemText?.(item, 0) ??
    (typeof item === 'string'
      ? item
      : String((item as { name?: unknown } | null)?.name ?? item))
  );
}

/** Where a benchmark ran. */
function getVirtualScrollerBenchmarkEnv(options: {
  cpuSlowdown?: number;
  refreshRate?: number;
}) {
  return {
    agent: typeof navigator === 'undefined' ? 'unknown' : navigator.userAgent,
    cpuSlowdown: options.cpuSlowdown ?? 1,
    refreshRate: options.refreshRate ?? 60,
    pixelRatio: typeof devicePixelRatio === 'number' ? devicePixelRatio : 1,
  };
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

  /** The token manifest, theme builder and skin sheet, for tools and docs. */
  static readonly theming = {
    ...theming,
    skinCss: virtualScrollerSkinStyles.cssText,
    styleCss: virtualScrollerStyles.cssText,
  };

  static override styles = [
    WarKitElement.styles as never,
    virtualScrollerStyles,
    virtualScrollerSkinStyles,
  ];

  /** Loaded when one of their properties is set; `virtual-scroller/full` loads all. */
  static override features = defineFeatures({
    swipe: {
      props: { swipeActions: null },
      load: () => import('./features/swipe.js'),
    },
  });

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
    selectionMode: { attribute: 'selection-mode' },
    selectionBehavior: { attribute: 'selection-behavior' },
    selectedKeys: { attribute: false },
    controlledSelection: { type: Boolean, attribute: 'controlled-selection' },
    showCheckboxes: { type: Boolean, attribute: 'show-checkboxes' },
    showSelectAll: { type: Boolean, attribute: 'show-select-all' },
    itemDisabled: { attribute: false },
    itemSelectable: { attribute: false },
    disabledBehavior: { attribute: 'disabled-behavior' },
    maxSelection: { type: Number, attribute: 'max-selection' },
    pruneSelection: { type: Boolean, attribute: 'prune-selection' },
    focusFallback: { attribute: 'focus-fallback' },
    focusModel: { attribute: 'focus-model' },
    scrollAnchor: { attribute: 'scroll-anchor' },
    dragHandleSelector: { attribute: 'drag-handle-selector' },
    activeDescendantHost: { attribute: false },
    autoScroll: { type: Boolean, attribute: 'auto-scroll' },
    allowDeselect: { type: Boolean, attribute: 'allow-deselect' },
    renderRefreshIndicator: { attribute: false },
    keepActiveMounted: { type: Boolean, attribute: 'keep-active-mounted' },
    typeahead: { type: Boolean },
    typeaheadTimeout: { type: Number, attribute: 'typeahead-timeout' },
    typeaheadMatcher: { attribute: false },
    getItemText: { attribute: false },
    foldDiacritics: { type: Boolean, attribute: 'fold-diacritics' },
    reorderable: { type: Boolean },
    dragThreshold: { type: Number, attribute: 'drag-threshold' },
    grabKey: { attribute: 'grab-key' },
    dragGroup: { attribute: 'drag-group' },
    acceptDrop: { attribute: false },
    dragSelection: { type: Boolean, attribute: 'drag-selection' },
    orderPolicy: { attribute: 'order-policy' },
    autoScrollEdge: { type: Number, attribute: 'auto-scroll-edge' },
    autoScrollSpeed: { type: Number, attribute: 'auto-scroll-speed' },
    contextMenuPolicy: { attribute: 'context-menu-policy' },
    longPressDelay: { type: Number, attribute: 'long-press-delay' },
    swipeActions: { attribute: false },
    swipeThreshold: { type: Number, attribute: 'swipe-threshold' },
    swipeAngle: { type: Number, attribute: 'swipe-angle' },
    swipeMouse: { type: Boolean, attribute: 'swipe-mouse' },
    pullToRefresh: { type: Boolean, attribute: 'pull-to-refresh' },
    pullThreshold: { type: Number, attribute: 'pull-threshold' },
    onRefresh: { attribute: false },
    indexRailPosition: { attribute: 'index-rail-position' },
    scrollModel: { attribute: 'scroll-model' },
    preservePositionOnDirChange: {
      type: Boolean,
      attribute: 'preserve-position-on-dir-change',
    },
    itemDir: { attribute: 'item-dir' },
    itemDirResolver: { attribute: false },
    isolateItems: { type: Boolean, attribute: 'isolate-items' },
    scrollAxis: { attribute: 'axis' },
    scrollbarGutter: { attribute: 'scrollbar-gutter' },
    stressMode: { attribute: 'stress-mode' },
    stressFactor: { type: Number, attribute: 'stress-factor' },
    positionIndicator: { type: Boolean, attribute: 'position-indicator' },
    formatPosition: { attribute: false },
    announceThrottleMs: { type: Number, attribute: 'announce-throttle-ms' },
    indexRailAlphabet: { attribute: 'index-rail-alphabet' },
    indexRailStrategy: { attribute: 'index-rail-strategy' },
    collator: { attribute: false },
    indexRailOther: { attribute: 'index-rail-other' },
    logicalPositioning: { type: Boolean, attribute: 'logical-positioning' },
    pinStart: { type: Number, attribute: 'pin-start' },
    pinEnd: { type: Number, attribute: 'pin-end' },
    indexBase: { type: Number, attribute: 'index-base' },
    totalCountMode: { attribute: 'total-count-mode' },
    headerRowCount: { type: Number, attribute: 'header-row-count' },
    getArticleLabelId: { attribute: false },
    getArticleDescriptionId: { attribute: false },
    focusMode: { attribute: 'focus-mode' },
    defaultActiveIndex: { type: Number, attribute: 'default-active-index' },
    wrapNavigation: { type: Boolean, attribute: 'wrap-navigation' },
    pinFocusedItem: { attribute: 'pin-focused-item' },
    focusRecoveryStrategy: { attribute: 'focus-recovery-strategy' },
    announcementDebounceMs: {
      type: Number,
      attribute: 'announcement-debounce-ms',
    },
    disableAnnouncements: { type: Boolean, attribute: 'disable-announcements' },
    announcePosition: { attribute: 'announce-position' },
    positionShortcut: { attribute: 'position-shortcut' },
    positionSettleMs: { type: Number, attribute: 'position-settle-ms' },
    labelledBy: { attribute: 'labelled-by' },
    describedBy: { attribute: 'described-by' },
    showKeyboardHint: { type: Boolean, attribute: 'show-keyboard-hint' },
    keyboardHintVisible: { type: Boolean, attribute: 'keyboard-hint-visible' },
    onTypeaheadSearch: { attribute: false },
    typeaheadMatchMode: { attribute: 'typeahead-match-mode' },
    cellInteractionMode: { attribute: 'cell-interaction-mode' },
    scrollAlignment: { attribute: 'scroll-alignment' },
    stickyHeaderHeight: { type: Number, attribute: 'sticky-header-height' },
    stickyFooterHeight: { type: Number, attribute: 'sticky-footer-height' },
    placeholderAnimation: { attribute: 'placeholder-animation' },
    virtualization: { attribute: 'virtualization' },
    renderAllThreshold: { type: Number, attribute: 'render-all-threshold' },
    fallbackStrategy: { attribute: 'fallback-strategy' },
    showAll: { type: Boolean, attribute: 'show-all' },
    printMode: { attribute: 'print-mode' },
    printMaxItems: { type: Number, attribute: 'print-max-items' },
    printRange: { attribute: false },
    minTargetSize: { type: Number, attribute: 'min-target-size' },
    customScrollbar: { type: Boolean, attribute: 'custom-scrollbar' },
    selectionIndicator: { attribute: 'selection-indicator', reflect: true },
    reorderKeyboardShortcut: { attribute: 'reorder-keyboard-shortcut' },
    skin: { reflect: true },
    passiveListeners: { type: Boolean, attribute: 'passive-listeners' },
    renderBatching: { type: Boolean, attribute: 'render-batching' },
    scheduler: { attribute: false },
    devLayoutGuard: { type: Boolean, attribute: 'dev-layout-guard' },
    overscanDirectionBias: {
      type: Boolean,
      attribute: 'overscan-direction-bias',
    },
    recyclePoolSize: { type: Number, attribute: 'recycle-pool-size' },
    useIsScrolling: { type: Boolean, attribute: 'use-is-scrolling' },
    downgradeRendered: { type: Boolean, attribute: 'downgrade-rendered' },
    scrollSettleDelay: { type: Number, attribute: 'scroll-settle-delay' },
    nativeScrollEnd: { attribute: 'native-scroll-end' },
    containment: { reflect: true },
    reorderButtons: { type: Boolean, attribute: 'reorder-buttons' },
    observeContainer: { type: Boolean, attribute: 'observe-container' },
    reestimateOnResize: { attribute: 'reestimate-on-resize' },
    animatedResizeMode: { attribute: 'animated-resize-mode' },
    transitionTimeout: { type: Number, attribute: 'transition-timeout' },
    onDevWarning: { attribute: false },
    devSafetyCap: { type: Number, attribute: 'dev-safety-cap' },
    sizeStabilityThreshold: {
      type: Number,
      attribute: 'size-stability-threshold',
    },
    debugOverlay: { type: Boolean, attribute: 'debug-overlay' },
    showRangeBands: { type: Boolean, attribute: 'show-range-bands' },
    showHud: { type: Boolean, attribute: 'show-hud' },
    hudPosition: { attribute: 'hud-position' },
    measurementProvider: { attribute: false },
    deterministic: { type: Boolean, reflect: true },
    initialItemSizes: { attribute: false },
    testAttributes: { type: Boolean, attribute: 'test-attributes' },
    scrollTarget: { attribute: 'scroll-target' },
    scrollPaddingSync: { type: Boolean, attribute: 'scroll-padding-sync' },
    fitContainer: { type: Boolean, attribute: 'fit-container' },
    resizeDebounce: { type: Number, attribute: 'resize-debounce' },
    anchorOnResize: { type: Boolean, attribute: 'anchor-on-resize' },
    measureStrategy: { attribute: 'measure-strategy' },
    preserveScroll: { type: Boolean, attribute: 'preserve-scroll' },
    adaptiveOverscan: { type: Number, attribute: 'adaptive-overscan' },
    overscrollBehavior: { attribute: 'overscroll-behavior', reflect: true },
    reachThreshold: { type: Number, attribute: 'reach-threshold' },
    useVisualViewport: { type: Boolean, attribute: 'use-visual-viewport' },
    containerType: { attribute: 'container-type', reflect: true },
    sizeBreakpoints: { attribute: false },
    pixelSnapping: { type: Boolean, attribute: 'pixel-snapping' },
    environment: { attribute: false },
    renderMode: { attribute: 'render-mode', reflect: true },
    staticMaxItems: { type: Number, attribute: 'static-max-items' },
    initialRange: { attribute: false },
    hydrationStrategy: { attribute: 'hydration-strategy' },
    fallbackPolicy: { attribute: 'fallback-policy' },
    beforePrintHook: { attribute: false },
    perfHud: { type: Boolean, attribute: 'perf-hud', reflect: true },
    metricsInterval: { type: Number, attribute: 'metrics-interval' },
    devLeakCheck: { type: Boolean, attribute: 'dev-leak-check' },
    motion: { reflect: true },
    headless: { type: Boolean, reflect: true },
    theme: { reflect: true },
    themeTokens: { attribute: false },
    itemClass: { attribute: false },
    viewportClass: { attribute: 'viewport-class' },
    classPrefix: { attribute: 'class-prefix' },
    scrollbar: { reflect: true },
    scrollbarVisibility: { attribute: 'scrollbar-visibility', reflect: true },
    positioning: {},
    devDiagnostics: { type: Boolean, attribute: 'dev-diagnostics' },
    styleInjection: { attribute: 'style-injection' },
    styleHref: { attribute: 'style-href' },
    itemTemplate: { attribute: false },
    loaderPosition: { attribute: 'loader-position' },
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
    | ((
        item: unknown,
        index: number,
      ) => WarVirtualScrollerTemplateResult | string)
    | null;
  declare renderPlaceholder:
    | ((context: {
        index: number;
      }) => WarVirtualScrollerTemplateResult | string)
    | null;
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
    | ((
        row: number,
        column: number,
      ) => WarVirtualScrollerTemplateResult | string)
    | null;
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
  declare reducedMotion: boolean | 'system' | 'always' | 'never' | null;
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
      }) => WarVirtualScrollerTemplateResult | string)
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
  declare renderEnd: (() => WarVirtualScrollerTemplateResult | string) | null;
  declare renderLoading:
    (() => WarVirtualScrollerTemplateResult | string) | null;
  declare renderEmpty:
    | ((context: {
        reason: 'no-data' | 'filtered';
      }) => WarVirtualScrollerTemplateResult | string)
    | null;
  declare renderError:
    | ((context: {
        index: number;
        retry: () => void;
      }) => WarVirtualScrollerTemplateResult | string)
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
      }) => WarVirtualScrollerTemplateResult | string)
    | null;
  declare renderGroupFooter:
    | ((group: {
        key: unknown;
        count: number;
        items: unknown[];
        aggregate: unknown;
      }) => WarVirtualScrollerTemplateResult | string)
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
  declare selectionMode: 'none' | 'single' | 'multiple';
  declare selectionBehavior: 'replace' | 'toggle';
  declare selectedKeys: Iterable<unknown> | null;
  declare controlledSelection: boolean;
  declare showCheckboxes: boolean;
  declare showSelectAll: boolean;
  declare itemDisabled: ((item: unknown, index: number) => boolean) | null;
  declare itemSelectable: ((item: unknown, index: number) => boolean) | null;
  declare disabledBehavior: 'skip-focus' | 'focus-only';
  declare maxSelection: number;
  declare pruneSelection: boolean;
  declare focusFallback: 'next' | 'previous' | 'none';
  declare focusModel: 'pinned' | 'roving' | 'activedescendant';
  declare scrollAnchor: 'first' | 'focused';
  declare dragHandleSelector: string;
  declare activeDescendantHost: HTMLElement | null;
  declare autoScroll: boolean;
  declare allowDeselect: boolean;
  declare renderRefreshIndicator:
    ((state: { pull: number; refreshing: boolean }) => unknown) | null;
  declare keepActiveMounted: boolean;
  declare typeahead: boolean;
  declare typeaheadTimeout: number;
  declare typeaheadMatcher:
    'prefix' | 'contains' | ((text: string, query: string) => boolean);
  declare getItemText: ((item: unknown, index: number) => string) | null;
  declare foldDiacritics: boolean;
  declare reorderable: boolean;
  declare dragThreshold: number;
  declare grabKey: 'space' | 'ctrl-arrow' | 'alt-arrow';
  declare dragGroup: string;
  declare acceptDrop:
    | ((drop: {
        keys: unknown[];
        items: unknown[];
        source: HTMLElement;
      }) => boolean)
    | null;
  declare dragSelection: boolean;
  declare orderPolicy: 'preserve' | 'selection';
  declare autoScrollEdge: number;
  declare autoScrollSpeed: number;
  declare contextMenuPolicy: 'select-target' | 'keep' | 'add';
  declare longPressDelay: number;
  declare swipeActions: {
    leading?: { id: string; label?: string }[];
    trailing?: { id: string; label?: string }[];
  } | null;
  declare swipeThreshold: number;
  declare swipeAngle: number;
  declare swipeMouse: boolean;
  declare pullToRefresh: boolean;
  declare pullThreshold: number;
  declare onRefresh: (() => Promise<unknown>) | null;
  declare indexRailPosition: 'inline-start' | 'inline-end' | null;
  declare scrollModel: 'auto' | 'negative' | 'reverse' | 'default';
  declare preservePositionOnDirChange: boolean;
  declare itemDir: 'inherit' | 'auto';
  declare itemDirResolver: ((item: unknown) => 'ltr' | 'rtl' | 'auto') | null;
  declare isolateItems: boolean;
  declare scrollAxis: 'block' | 'inline' | null;
  declare scrollbarGutter: string;
  declare stressMode: 'off' | 'expand' | 'expand+rtl';
  declare stressFactor: number;
  declare positionIndicator: boolean;
  declare formatPosition:
    ((first: number, last: number, total: number) => string) | null;
  declare announceThrottleMs: number | null;
  declare indexRailAlphabet: 'auto' | string[] | null;
  declare indexRailStrategy: string | WarVirtualScrollerIndexStrategy | null;
  declare collator: Intl.Collator | null;
  declare indexRailOther: string;
  declare logicalPositioning: boolean;
  declare pinStart: number;
  declare pinEnd: number;

  declare indexBase: number;
  declare totalCountMode: 'known' | 'unknown' | 'estimated';
  declare headerRowCount: number;
  declare getArticleLabelId: ((index: number) => string | undefined) | null;
  declare getArticleDescriptionId:
    ((index: number) => string | undefined) | null;
  declare focusMode: 'roving' | 'activedescendant' | null;
  declare defaultActiveIndex: number;
  declare wrapNavigation: boolean;
  declare pinFocusedItem: boolean | null;
  declare focusRecoveryStrategy: 'next' | 'previous' | 'container' | null;
  declare announcementDebounceMs: number;
  declare disableAnnouncements: boolean;
  declare announcePosition: 'off' | 'on-settle' | 'on-focus-jump';
  declare positionShortcut: string | null;
  declare positionSettleMs: number;
  declare labelledBy: string;
  declare describedBy: string;
  declare showKeyboardHint: boolean;
  declare keyboardHintVisible: boolean;
  declare onTypeaheadSearch:
    | ((query: string, from: number) => number | null | Promise<number | null>)
    | null;
  declare typeaheadMatchMode: 'startsWith' | 'includes' | null;
  declare cellInteractionMode: 'enter' | 'none';
  declare scrollAlignment: 'nearest' | 'center' | 'start';
  declare stickyHeaderHeight: number;
  declare stickyFooterHeight: number;
  declare placeholderAnimation: 'auto' | 'none';
  declare virtualization: 'auto' | 'off';
  declare renderAllThreshold: number;
  declare fallbackStrategy:
    'render-all' | 'hidden-until-found' | 'search-box' | null;
  declare showAll: boolean;
  declare printMode: 'full' | 'visible' | 'custom-range';
  declare printMaxItems: number;
  declare printRange: [number, number] | null;
  declare minTargetSize: number;
  declare customScrollbar: boolean;
  declare selectionIndicator: 'background' | 'checkmark' | 'both';
  declare skin: 'default' | 'none';
  declare passiveListeners: boolean;
  declare renderBatching: boolean;
  declare scheduler: ((callback: () => void) => () => void) | null;
  declare devLayoutGuard: boolean;
  declare overscanDirectionBias: boolean;
  declare recyclePoolSize: number;
  declare useIsScrolling: boolean;
  declare downgradeRendered: boolean;
  declare scrollSettleDelay: number;
  declare nativeScrollEnd: 'auto' | 'on' | 'off';
  declare containment: 'standard' | 'strict' | 'none';
  declare reorderButtons: boolean;
  declare observeContainer: boolean;
  declare reestimateOnResize:
    'none' | 'invalidate-all' | 'scale-by-width-ratio';
  declare animatedResizeMode: 'follow-frames' | 'settle-on-transitionend';
  declare transitionTimeout: number;
  declare onDevWarning:
    ((warning: WarVirtualScrollerDevWarning) => void) | null;
  declare devSafetyCap: number;
  declare sizeStabilityThreshold: number;
  declare debugOverlay: boolean;
  declare showRangeBands: boolean;
  declare showHud: boolean;
  declare hudPosition: 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';
  declare measurementProvider: WarVirtualScrollerMeasurementProvider | null;
  declare deterministic: boolean;
  declare initialItemSizes: number[] | null;
  declare testAttributes: boolean;
  declare scrollTarget:
    | string
    | HTMLElement
    | { current: HTMLElement | null }
    | (() => HTMLElement | null)
    | null;
  declare scrollPaddingSync: boolean;
  declare fitContainer: boolean;
  declare resizeDebounce: number;
  declare anchorOnResize: boolean;
  declare measureStrategy: 'rect' | 'layout';
  declare preserveScroll: boolean;
  declare adaptiveOverscan: number;
  declare overscrollBehavior: 'auto' | 'contain' | 'none';
  declare reachThreshold: number;
  declare useVisualViewport: boolean;
  declare containerType: 'normal' | 'inline-size' | 'size';
  declare sizeBreakpoints: Record<number, number> | null;
  declare pixelSnapping: boolean;
  declare environment: { window?: Window; document?: Document } | null;
  declare renderMode: 'virtual' | 'static';
  declare staticMaxItems: number;
  declare initialRange: [number, number] | null;
  declare hydrationStrategy: 'load' | 'idle' | 'visible';
  declare fallbackPolicy: 'degrade' | 'static' | 'error';
  declare beforePrintHook: (() => Promise<void> | void) | null;
  declare perfHud: boolean;
  declare metricsInterval: number;
  declare devLeakCheck: boolean;
  declare headless: boolean;
  declare themeTokens: Record<string, string> | null;
  declare itemClass:
    | ((
        item: unknown,
        index: number,
        state: {
          focused: boolean;
          selected: boolean;
          active: boolean;
          scrolling: boolean;
        },
      ) => string | string[] | null)
    | null;
  declare viewportClass: string;
  declare classPrefix: string;
  declare scrollbar: 'native' | 'overlay' | 'auto' | null;
  declare scrollbarVisibility: 'always' | 'hover' | 'scrolling';
  declare positioning: 'absolute' | 'transform';
  declare devDiagnostics: boolean;
  declare styleInjection: 'constructable' | 'link' | 'none';
  declare styleHref: string;
  declare itemTemplate:
    | ((
        context: WarVirtualScrollerItemContext,
      ) => WarVirtualScrollerTemplateResult | string)
    | null;
  declare loaderPosition: 'end' | 'start';
  declare reorderKeyboardShortcut: 'space' | 'ctrl-arrow' | 'alt-arrow' | null;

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
    this.selectionMode = 'none';
    this.selectionBehavior = 'replace';
    this.selectedKeys = null;
    this.controlledSelection = false;
    this.showCheckboxes = false;
    this.showSelectAll = false;
    this.itemDisabled = null;
    this.itemSelectable = null;
    this.disabledBehavior = 'skip-focus';
    this.maxSelection = 0;
    this.pruneSelection = true;
    this.focusFallback = 'next';
    this.focusModel = 'pinned';
    this.scrollAnchor = 'first';
    this.dragHandleSelector = '';
    this.activeDescendantHost = null;
    this.autoScroll = true;
    this.allowDeselect = false;
    this.renderRefreshIndicator = null;
    this.keepActiveMounted = true;
    this.typeahead = false;
    this.typeaheadTimeout = 500;
    this.typeaheadMatcher = 'prefix';
    this.getItemText = null;
    this.foldDiacritics = true;
    this.reorderable = false;
    this.dragThreshold = 4;
    this.grabKey = 'space';
    this.dragGroup = '';
    this.acceptDrop = null;
    this.dragSelection = false;
    this.orderPolicy = 'preserve';
    this.autoScrollEdge = 60;
    this.autoScrollSpeed = 600;
    this.contextMenuPolicy = 'select-target';
    this.longPressDelay = 500;
    this.swipeActions = null;
    this.swipeThreshold = 80;
    this.swipeAngle = 30;
    this.swipeMouse = false;
    this.pullToRefresh = false;
    this.pullThreshold = 70;
    this.onRefresh = null;
    this.indexRailPosition = null;
    this.scrollModel = 'auto';
    this.preservePositionOnDirChange = true;
    this.itemDir = 'inherit';
    this.itemDirResolver = null;
    this.isolateItems = false;
    this.scrollAxis = null;
    this.scrollbarGutter = 'auto';
    this.stressMode = 'off';
    this.stressFactor = 40;
    this.positionIndicator = false;
    this.formatPosition = null;
    this.announceThrottleMs = null;
    this.indexRailAlphabet = null;
    this.indexRailStrategy = null;
    this.collator = null;
    this.indexRailOther = '#';
    this.logicalPositioning = false;
    this.pinStart = 0;
    this.pinEnd = 0;
    this.indexBase = 1;
    this.totalCountMode = 'known';
    this.headerRowCount = 0;
    this.getArticleLabelId = null;
    this.getArticleDescriptionId = null;
    this.focusMode = null;
    this.defaultActiveIndex = -1;
    this.wrapNavigation = false;
    this.pinFocusedItem = null;
    this.focusRecoveryStrategy = null;
    this.announcementDebounceMs = 150;
    this.disableAnnouncements = false;
    this.announcePosition = 'off';
    this.positionShortcut = 'Ctrl+Shift+P';
    this.positionSettleMs = 400;
    this.labelledBy = '';
    this.describedBy = '';
    this.showKeyboardHint = false;
    this.keyboardHintVisible = false;
    this.onTypeaheadSearch = null;
    this.typeaheadMatchMode = null;
    this.cellInteractionMode = 'enter';
    this.scrollAlignment = 'nearest';
    this.stickyHeaderHeight = 0;
    this.stickyFooterHeight = 0;
    this.placeholderAnimation = 'auto';
    this.virtualization = 'auto';
    this.renderAllThreshold = 5000;
    this.fallbackStrategy = null;
    this.showAll = false;
    this.printMode = 'full';
    this.printMaxItems = 2000;
    this.printRange = null;
    this.minTargetSize = 24;
    this.customScrollbar = false;
    this.selectionIndicator = 'background';
    this.reorderKeyboardShortcut = null;
    (this as unknown as { density: string }).density = 'standard';
    this.skin = 'default';
    this.passiveListeners = true;
    this.renderBatching = false;
    this.scheduler = null;
    this.devLayoutGuard = false;
    this.overscanDirectionBias = false;
    this.recyclePoolSize = 0;
    this.useIsScrolling = false;
    this.downgradeRendered = false;
    this.scrollSettleDelay = 150;
    this.nativeScrollEnd = 'auto';
    this.containment = 'standard';
    this.reorderButtons = false;
    this.observeContainer = true;
    this.reestimateOnResize = 'invalidate-all';
    this.animatedResizeMode = 'follow-frames';
    this.transitionTimeout = 500;
    this.onDevWarning = null;
    this.devSafetyCap = 1000;
    this.sizeStabilityThreshold = 3;
    this.debugOverlay = false;
    this.showRangeBands = true;
    this.showHud = true;
    this.hudPosition = 'top-end';
    this.measurementProvider = null;
    this.deterministic = false;
    this.initialItemSizes = null;
    this.testAttributes =
      (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process?.env
        ?.NODE_ENV !== 'production';
    this.scrollTarget = null;
    this.scrollPaddingSync = false;
    this.fitContainer = false;
    this.resizeDebounce = 0;
    this.anchorOnResize = false;
    this.measureStrategy = 'rect';
    this.preserveScroll = false;
    this.adaptiveOverscan = 0;
    this.overscrollBehavior = 'auto';
    this.reachThreshold = 0;
    this.useVisualViewport = false;
    this.containerType = 'normal';
    this.sizeBreakpoints = null;
    this.pixelSnapping = false;
    this.environment = null;
    this.renderMode = 'virtual';
    this.staticMaxItems = 1000;
    this.initialRange = null;
    this.hydrationStrategy = 'load';
    this.fallbackPolicy = 'degrade';
    this.beforePrintHook = null;
    this.perfHud = false;
    this.metricsInterval = 1000;
    this.devLeakCheck = false;
    this.headless = false;
    this.themeTokens = null;
    this.itemClass = null;
    this.viewportClass = '';
    this.classPrefix = 'war-vs';
    this.scrollbar = null;
    this.scrollbarVisibility = 'always';
    this.positioning = 'absolute';
    this.devDiagnostics = false;
    this.styleInjection = 'constructable';
    this.styleHref = '';
    this.itemTemplate = null;
    this.loaderPosition = 'end';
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
      if (name === 'requeststart') this.loadStarted();
      if (name === 'rangefailed') this.loadFailed();
      if (name === 'requestend') {
        const span = detail as { start: number; end: number };
        this.loadEnded(Math.max(0, span.end - span.start));
      }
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
    if (this.targetKind !== 'element' && this.targetSize > 0)
      return this.targetSize;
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
    if (this.stressMode === 'expand+rtl') return true;
    if (this.writingMode === 'vertical-rl' && this.scrollAxis === 'block')
      return true;
    const marked = this.closest('[dir]')?.getAttribute('dir');
    if (marked === 'rtl' || marked === 'ltr') return marked === 'rtl';
    if (this.locale && virtualScrollerLanguageIsRtl(this.locale)) return true;
    return getComputedStyle(this).direction === 'rtl';
  }

  /** The direction the list uses: its own `dir`, the page's or the locale's. */
  get resolvedDir(): 'ltr' | 'rtl' {
    return this.rtl ? 'rtl' : 'ltr';
  }

  /** Adds or extends the built-in texts of a language for every list. */
  static registerLocale(
    locale: string,
    messages: Record<string, string>,
  ): void {
    virtualScrollerRegisterLocale(locale, messages);
  }

  /** Adds a way to group items on the index rail, for example a Chinese pinyin key. */
  static registerIndexStrategy(
    name: string,
    strategy: WarVirtualScrollerIndexStrategy,
  ): void {
    virtualScrollerRegisterIndexStrategy(name, strategy);
  }

  private rawModel(): 'negative' | 'reverse' | 'default' {
    if (this.scrollModel !== 'auto') return this.scrollModel;
    return (WarVirtualScroller.detected ??= WarVirtualScroller.detectModel());
  }
  private static detected: 'negative' | 'reverse' | 'default' | undefined;
  private static detectModel(): 'negative' | 'reverse' | 'default' {
    try {
      const box = document.createElement('div');
      box.setAttribute('dir', 'rtl');
      const inner = document.createElement('div');
      for (const [name, value] of [
        ['position', 'fixed'],
        ['inline-size', '4px'],
        ['block-size', '1px'],
        ['overflow', 'scroll'],
        ['visibility', 'hidden'],
      ] as const)
        box.style.setProperty(name, value);
      inner.style.setProperty('inline-size', '8px');
      inner.style.setProperty('block-size', '1px');
      box.append(inner);
      document.body.append(box);
      let model: 'negative' | 'reverse' | 'default' = 'negative';
      if (box.scrollWidth <= box.clientWidth) model = 'negative';
      else if (box.scrollLeft > 0) model = 'default';
      else {
        box.scrollLeft = 1;
        model = box.scrollLeft === 0 ? 'negative' : 'reverse';
      }
      box.remove();
      return model;
    } catch {
      return 'negative';
    }
  }

  /** From the raw scrollLeft to a distance from the inline-start edge. */
  private fromRaw(raw: number): number {
    if (!this.rtl) return raw;
    const max = Math.max(0, this.getTotalSize() - this.viewportSize);
    const model = this.rawModel();
    return model === 'negative' ? -raw : model === 'reverse' ? raw : max - raw;
  }

  /** From a distance from the inline-start edge to the raw scrollLeft. */
  private toRaw(logical: number): number {
    if (!this.rtl) return logical;
    const max = Math.max(0, this.getTotalSize() - this.viewportSize);
    const model = this.rawModel();
    return model === 'negative'
      ? -logical
      : model === 'reverse'
        ? logical
        : max - logical;
  }

  /** The largest logical scroll offset. */
  getMaxScrollOffset(): number {
    this.rebuild();
    return Math.max(0, this.getTotalSize() - this.viewportSize);
  }

  /** Which logical sides the scrollbar takes space on, and how much. */
  getViewportInsets(): {
    start: number;
    end: number;
    top: number;
    bottom: number;
  } {
    const el = this.viewportEl;
    const bar = el ? Math.max(0, el.offsetWidth - el.clientWidth) : 0;
    const low = el ? Math.max(0, el.offsetHeight - el.clientHeight) : 0;
    const side = this.vertical ? (this.rtl ? 'start' : 'end') : 'bottom';
    return {
      start: side === 'start' ? bar : 0,
      end: side === 'end' ? bar : 0,
      top: 0,
      bottom: side === 'bottom' ? low : 0,
    };
  }

  /** A position that is the same in any direction, locale or browser. */
  getSnapshot(): { version: 2; index: number; offset: number; key: unknown } {
    this.rebuild();
    const index = this.rangeOf().visibleStart;
    return {
      version: 2,
      index,
      offset: this.scrollOffset - this.offsetOf(index),
      key: this.keyOf(index),
    };
  }

  /** Puts a snapshot back; the achieved accuracy is sent with `war-restored`. */
  restoreSnapshot(snapshot: {
    version: number;
    index: number;
    offset: number;
    key?: unknown;
  }): { accuracy: 'exact' | 'item' | 'rejected' } {
    if (!snapshot || snapshot.version !== 2) {
      this.send('restored', { accuracy: 'rejected' });
      return { accuracy: 'rejected' };
    }
    this.rebuild();
    let at = this.getItemKey ? this.getIndexForKey(snapshot.key) : -1;
    const moved = at >= 0 && at !== snapshot.index;
    if (at < 0) at = Math.min(snapshot.index, Math.max(0, this.totalItems - 1));
    this.setScroll(this.offsetOf(at) + snapshot.offset);
    const accuracy = moved ? 'item' : 'exact';
    this.send('restored', { accuracy });
    return { accuracy };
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
    const stuck = this.applyAxisAnchor(old, itemsChanged);
    this.sizesRef = sizes;
    this.keyFnRef = this.getItemKey;
    this.itemsRef = this.list;
    this.axisKey = key;
    const count = this.totalItems;
    const lanes = this.laneCount;
    const axis = this.createAxis(count, lanes);
    this.axis = axis;
    this.syncKeys();
    this.applyAxisSizes(axis, count, sizes, itemsChanged);
    if (stuck && this.followOutput === 'smooth' && !this.inverted)
      this.followSmooth = true;
    else if (stuck) {
      this.pendingScroll = Number.MAX_SAFE_INTEGER;
      this.followAdjusts++;
    }
  }

  /** Remembers the anchor item; true when the list was stuck to its end. */
  private applyAxisAnchor(
    old: VirtualScrollerAxis | null,
    itemsChanged: boolean,
  ): boolean {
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
      const focusedAt =
        this.scrollAnchor === 'focused' && this.focusKey !== undefined
          ? this.keysByIndex.indexOf(this.focusKey)
          : -1;
      const first = focusedAt >= 0 ? focusedAt : this.rangeOf().visibleStart;
      const anchorKey = this.keysByIndex[first];
      if (anchorKey !== undefined)
        this.anchor = {
          key: anchorKey,
          within: this.scrollOffset - this.padStart - old.offset(first),
        };
    }
    return stuck;
  }

  /** The axis that fits the current layout. */
  private createAxis(count: number, lanes: number): VirtualScrollerAxis {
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
    return axis;
  }

  /** Rebuilds the item keys and reports duplicates. */
  private syncKeys(): void {
    if (this.list) {
      this.keysByIndex = this.rows
        ? this.rows.map((row) => row.key)
        : (this.items ?? []).map((item, i) =>
            this.getItemKey
              ? this.getItemKey(item, i)
              : i + this.firstItemIndex,
          );
      if (new Set(this.keysByIndex).size !== this.keysByIndex.length) {
        this.warn('duplicate-key', 'duplicate item keys');
        this.reportDuplicate();
      }
    } else {
      this.keysByIndex = [];
    }
  }

  /** Puts known sizes into a new axis and restores the anchor. */
  private applyAxisSizes(
    axis: VirtualScrollerAxis,
    count: number,
    sizes: unknown,
    itemsChanged: boolean,
  ): void {
    const estimate = this.estimate();
    const block = this.sizeBlock;
    for (let i = 0; i < count; i++) {
      const known =
        this.measured.get(this.keyOf(i)) ??
        ((block?.[i] ?? 0) > 0 ? block?.[i] : undefined);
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
    if (!this.hydrated && this.initialRange) {
      const [a, b] = this.initialRange;
      const end = Math.min(this.totalItems, b);
      return { start: a, end, visibleStart: a, visibleEnd: end };
    }
    let viewport = this.viewportSize;
    if (this.targetKind !== 'element') {
      if (
        this.scrollOffset + viewport <= 0 ||
        this.scrollOffset >= axis.totalSize + this.padStart + this.padEnd
      )
        return { start: 0, end: 0, visibleStart: 0, visibleEnd: 0 };
      if (this.scrollOffset < 0) viewport += this.scrollOffset;
    }
    const count = this.totalItems;
    const pinS =
      this.pinStart > 0 ? axis.offset(Math.min(this.pinStart, count)) : 0;
    const pinE =
      this.pinEnd > 0
        ? axis.totalSize - axis.offset(Math.max(0, count - this.pinEnd))
        : 0;
    const scroll = Math.max(0, this.scrollOffset - this.padStart) + pinS;
    const { visible } = axis.visibleRange(
      scroll,
      Math.max(1, viewport - pinS - pinE),
    );
    const [ahead, behind] = this.getOverscanSides();
    const clampEnd = this.devUnbounded ? this.devSafetyCap : Infinity;
    return {
      start: Math.max(0, visible.start - (this.scrollDir > 0 ? behind : ahead)),
      end: Math.min(
        this.totalItems,
        visible.end + (this.scrollDir > 0 ? ahead : behind),
        Math.max(visible.start, 0) + clampEnd,
      ),
      visibleStart: visible.start,
      visibleEnd: visible.end,
    };
  }

  /** The items to mount ahead of and behind the visible ones. */
  private getOverscanSides(): [number, number] {
    const inset = Math.ceil(
      (this.scrollPaddingStart + this.scrollPaddingEnd) / this.estimate(),
    );
    const extra =
      Math.ceil(Math.max(0, this.overscan) * this.boost) + Math.max(0, inset);
    const lean =
      this.overscanDirectionBias && this.flagScrolling && this.scrollDir !== 0;
    const adapt =
      this.adaptiveOverscan > 0 && this.flagScrolling && this.scrollDir !== 0
        ? Math.min(
            this.adaptiveOverscan,
            Math.ceil((this.lastSpeed * 16) / this.estimate()),
          )
        : 0;
    const ahead = (lean ? Math.round(extra * 1.5) : extra) + adapt;
    const behind = lean ? extra * 2 - ahead + adapt : extra;
    return [ahead, behind];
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
    if (!this.visible) return;
    if (!axis || index < 0 || index >= this.totalItems || !(size > 0)) return;
    const slot = size + this.gap;
    const key = this.keyOf(index);
    if (this.frozen.has(key)) return;
    if (this.measured.get(key) !== slot) this.watchSize(key, index, slot);
    if (this.frozen.has(key)) return;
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
    this.staleKeys.delete(key);
    this.measuredAt.set(key, Date.now());
    this.applyCacheLimit(range);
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

  /** Drops the oldest off-screen sizes above `maxCacheEntries`. */
  private applyCacheLimit(range: WarVirtualScrollerRange): void {
    const limit = this.maxCacheEntries;
    if (limit > 0 && this.measured.size > limit) {
      const live = new Set<unknown>();
      for (let i = range.start; i < range.end; i++) live.add(this.keyOf(i));
      for (const old of this.measured.keys()) {
        if (this.measured.size <= limit) break;
        if (live.has(old)) continue;
        this.measured.delete(old);
        this.perfEvictions++;
      }
    }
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
    this.send('sizechange', { count: entries.length });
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
    const previous = this.scrollOffset;
    this.scrollOffset = value;
    this.scrollWrites++;
    if (this.targetKind === 'window') {
      const win = this.view;
      win.scrollTo?.(0, (win.scrollY || 0) + value - previous);
    } else if (this.targetKind === 'parent' && this.targetEl) {
      this.targetEl.scrollTop += value - previous;
    } else if (el) {
      if (this.vertical) el.scrollTop = value;
      else el.scrollLeft = this.toRaw(value);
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
    const set = this.reducedMotion;
    const motion = this.motion as string;
    if (motion === 'reduced' || motion === 'reduce' || motion === 'none')
      return true;
    if (motion === 'full') return false;
    if (set === 'always') return true;
    if (set === 'never' || !this.respectReducedMotion) return false;
    if (set === true) return true;
    if (set === false) return false;
    return (
      typeof matchMedia === 'function' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches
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
        el.scrollLeft = this.toRaw(cross);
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
      const state = { index: 0, corrections: 0, ended: false };
      const { end, abort } = this.createRequestEnd(
        state,
        id,
        behavior,
        options,
        done,
      );
      if (options.signal?.aborted) return end('cancelled');
      const first = resolve();
      if (!first) return end('not-found');
      state.index = first.index;
      const dest = this.physical(first);
      const crossGap = (first.cross ?? this.scrollCross) - this.scrollCross;
      if (Math.abs(dest - this.scrollOffset) < 1 && Math.abs(crossGap) < 1) {
        this.send('scrollcomplete', { index: first.index, cancelled: false });
        return end('noop');
      }
      this.active = {
        id,
        finish: end,
        interrupt: options.interruptOnUserInput ?? this.interruptOnUserInput,
      };
      options.signal?.addEventListener('abort', abort);
      this.send('scrollrequeststart', { index: state.index, behavior });
      const arrive = () => this.applyArrival(state, first, resolve, end);
      if (behavior === 'instant') {
        this.applyScroll(dest, first.cross);
        void arrive();
        return;
      }
      this.applySmooth({ state, first, dest, resolve, end, arrive }, options);
    });
  }

  /** The settle callback of one scroll request. */
  private createRequestEnd(
    state: VirtualScrollerRun,
    id: number,
    behavior: WarVirtualScrollerResult['effectiveBehavior'],
    options: WarVirtualScrollerScrollOptions,
    done: (result: WarVirtualScrollerResult) => void,
  ): { end: VirtualScrollerEnd; abort: () => void } {
      const abort = () => end('cancelled');
      const end = (status: WarVirtualScrollerStatus) => {
        if (state.ended) return;
        state.ended = true;
        options.signal?.removeEventListener('abort', abort);
        if (this.active?.id === id) this.active = null;
        const result = {
          status,
          index: state.index,
          offset: this.scrollOffset,
          effectiveBehavior: behavior,
          corrections: state.corrections,
        };
        this.send('scrollrequestend', result);
        done(result);
      };
    return { end, abort };
  }

  /** Reports arrival, then corrects the offset while sizes settle. */
  private async applyArrival(
    state: VirtualScrollerRun,
    first: ScrollTarget,
    resolve: () => ScrollTarget | null,
    end: VirtualScrollerEnd,
  ): Promise<void> {
        this.send('scrollcomplete', { index: state.index, cancelled: false });
        const passes = first.fixed ? 0 : Math.max(0, this.maxCorrectionPasses);
        for (let pass = 1; pass <= passes; pass++) {
          await this.updateComplete;
          await new Promise((wait) => setTimeout(wait, 0));
          if (state.ended) return;
          const again = resolve();
          if (!again) return end('not-found');
          state.index = again.index;
          const delta = this.physical(again) - this.scrollOffset;
          if (Math.abs(delta) <= 1) break;
          this.applyScroll(this.physical(again), again.cross);
          state.corrections++;
          this.send('scrollcorrection', { pass, delta });
        }
        end('completed');
  }

  /** Animates the scroll frame by frame. */
  private applySmooth(
    run: {
      state: VirtualScrollerRun;
      first: ScrollTarget;
      dest: number;
      resolve: () => ScrollTarget | null;
      end: VirtualScrollerEnd;
      arrive: () => Promise<void>;
    },
    options: WarVirtualScrollerScrollOptions,
  ): void {
    const { state, first, dest, resolve, end, arrive } = run;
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
        if (state.ended) return;
        const target = resolve();
        if (!target) return end('not-found');
        state.index = target.index;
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
          this.scrollPaddingStart +
            this.stickyHeaderHeight +
            (this.rows ? this.insetFor(index) : 0),
          this.scrollPaddingEnd + this.stickyFooterHeight,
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
    if (!this.visible) {
      this.queuedJump = { index, options: o };
      return this.settled('noop');
    }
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
  ): WarVirtualScrollerTemplateResult | typeof nothing {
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
    this.perfDestroyed = false;
    this.perfBorn = performance.now();
    this.perfFirst = 0;
    if (this.devLeakCheck)
      WarVirtualScroller.leaks?.register(this, this.id || 'instance', this);
    this.targetDirty = true;
    this.envConnected();
    window.addEventListener('online', this.onNet);
    window.addEventListener('offline', this.onNet);
    this.lastDir = this.resolvedDir;
    if (typeof MutationObserver === 'function') {
      this.dirWatch = new MutationObserver(this.onDirMutation);
      this.dirWatch.observe(this.ownerDocument, {
        attributes: true,
        attributeFilter: ['dir', 'lang'],
        subtree: true,
      });
    }
    window.addEventListener('beforeprint', this.onBeforePrint);
    window.addEventListener('afterprint', this.onAfterPrint);
    if (typeof matchMedia === 'function') {
      this.mql = matchMedia('(prefers-reduced-motion: reduce)');
      this.mql.addEventListener?.('change', this.onMotion);
    }
    WarVirtualScroller.lists.add(this);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.release();
    if (this.devLeakCheck) WarVirtualScroller.leaks?.unregister(this);
    window.removeEventListener('online', this.onNet);
    window.removeEventListener('offline', this.onNet);
    this.dirWatch?.disconnect();
    this.dirWatch = null;
    window.removeEventListener('beforeprint', this.onBeforePrint);
    window.removeEventListener('afterprint', this.onAfterPrint);
    this.mql?.removeEventListener?.('change', this.onMotion);
    this.mql = null;
    clearTimeout(this.liveTimer);
    clearTimeout(this.positionTimer);
    WarVirtualScroller.lists.delete(this);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('keydown', this.onDragKey);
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
    if (this.layout === 'grid') this.scrollCross = this.fromRaw(el.scrollLeft);
    this.track(
      this.vertical || this.layout === 'grid'
        ? el.scrollTop
        : this.fromRaw(el.scrollLeft),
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
    this.checkReach();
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
    this.perfEvents++;
    this.hydrated = true;
    if (!this.renderBatching) return this.trackNow(offset);
    this.queuedOffset = offset;
    if (this.frameCancel) return;
    const run = (): void => {
      this.frameCancel = null;
      this.perfFrames++;
      const started = performance.now();
      const latest = this.queuedOffset;
      this.queuedOffset = null;
      if (latest !== null) this.trackNow(latest);
      this.perfMaxFrame = Math.max(
        this.perfMaxFrame,
        performance.now() - started,
      );
    };
    const schedule =
      this.scheduler ??
      ((cb: () => void) => {
        if (typeof requestAnimationFrame === 'function') {
          const id = requestAnimationFrame(cb);
          return () => cancelAnimationFrame(id);
        }
        const id = setTimeout(cb, 16);
        return () => clearTimeout(id);
      });
    this.frameCancel = schedule(run);
  }

  private trackNow(offset: number): void {
    if (offset !== this.lastScroll)
      this.scrollDir = offset > this.lastScroll ? 1 : -1;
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
    this.markScrolling();
    this.positionSettle();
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
    this.focusInside = true;
    if (item) {
      const at = Number(item.dataset.index);
      this.focusKey = this.keyOf(at);
      this.focusAt = at;
      this.activeIndex = at;
      this.requestUpdate();
    } else if (
      event.target === this.viewportEl &&
      this.focusModel === 'roving' &&
      this.focusKey !== undefined &&
      !this.parking &&
      this.getIndexForKey(this.focusKey) >= 0
    )
      void this.focusItem(this.focusKey);
  };

  private readonly onFocusOut = (event: FocusEvent): void => {
    if (this.refocus >= 0) return;
    this.focusIndex = -1;
    const next = event.relatedTarget as Node | null;
    if (!next || !this.renderRoot.contains(next)) {
      if (next || !this.parking) this.focusInside = false;
    }
  };

  private readonly onKey = (event: KeyboardEvent): void => {
    this.interrupt();
    if (virtualScrollerEditable(event.target)) return;
    const last = this.totalItems - 1;
    if (this.handleEdgeKey(event, last)) return;
    const vertical = this.vertical;
    const page =
      this.pageStep === 'viewport'
        ? Math.max(1, Math.floor(this.viewportSize / this.itemSize) - 1)
        : Math.max(1, this.pageStep);
    const here =
      this.activeIndex < 0 ? this.rangeOf().visibleStart : this.activeIndex;
    if (this.interactKey(event, here)) return;
    const lanes = this.laneCount;
    const forward = this.rtl && !vertical ? 'ArrowLeft' : 'ArrowRight';
    const back = this.rtl && !vertical ? 'ArrowRight' : 'ArrowLeft';
    const keys = { forward, back, down: vertical ? 'ArrowDown' : forward, up: vertical ? 'ArrowUp' : back };
    const moves = this.getKeyMoves(keys, here, page, last);
    if (this.handleRowKey(event, here)) return;
    let next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    next = this.getKeyNext(event, keys, here, next);
    const target = this.getKeyTarget(event, here, next);
    if (target < 0) return;
    this.applyKeyTarget(event, here, target);
  };

  /** Position shortcut and feed exit keys; true when nothing else applies. */
  private handleEdgeKey(event: KeyboardEvent, last: number): boolean {
    if (last >= 0 && this.matchesShortcut(event)) {
      event.preventDefault();
      this.speakPosition();
      return true;
    }
    if (last < 0 || !this.keyboardNavigation) return true;
    if (
      this.role === 'feed' &&
      event.ctrlKey &&
      (event.key === 'End' || event.key === 'Home')
    ) {
      event.preventDefault();
      this.leaveFeed(event.key === 'End' ? 1 : -1);
      return true;
    }
    return false;
  }

  /** The target index of each navigation key. */
  private getKeyMoves(
    keys: VirtualScrollerKeys,
    here: number,
    page: number,
    last: number,
  ): Record<string, number> {
    const vertical = this.vertical;
    const lanes = this.laneCount;
    const { forward, back } = keys;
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
    if (this.role === 'feed')
      Object.assign(moves, { PageDown: here + 1, PageUp: here - 1 });
    return moves;
  }

  /** Group and tree keys on a row; true when the key was used. */
  private handleRowKey(event: KeyboardEvent, here: number): boolean {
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
        this.toggleNode(row.key, true);
        return true;
      } else if (this.tree && event.key === 'ArrowLeft' && row) {
        event.preventDefault();
        if (row.expanded) {
          this.toggleNode(row.key, false);
          return true;
        }
        const parent = row.path.at(-1);
        const at = this.rows.findIndex((r) => r.key === parent);
        if (at >= 0) jump = at;
      } else if (
        (event.key === 'Enter' || event.key === ' ') &&
        row?.kind === 'header' &&
        this.collapsible
      ) {
        event.preventDefault();
        this.toggleGroup(virtualScrollerGroupId(row.path));
        return true;
      }
      if (jump !== undefined) {
        event.preventDefault();
        this.activeIndex = jump;
        void this.scrollToIndex(jump, this.keyAlign());
        return true;
      }
    }
    return false;
  }

  /** Adjusts a key target for viewport paging and wrapping. */
  private getKeyNext(
    event: KeyboardEvent,
    keys: VirtualScrollerKeys,
    here: number,
    next: number,
  ): number {
    const last = this.totalItems - 1;
    const lanes = this.laneCount;
    if (
      this.pageStep === 'viewport' &&
      this.role !== 'feed' &&
      (event.key === 'PageDown' || event.key === 'PageUp') &&
      this.viewportSize > 0
    ) {
      const edge =
        this.offsetOf(here) +
        (event.key === 'PageDown' ? this.viewportSize : -this.viewportSize);
      const at = this.findIndexAtOffset(Math.max(0, edge));
      next =
        event.key === 'PageDown'
          ? Math.max(here + 1, at - 1)
          : Math.min(here - 1, at);
    }
    if (this.wrapNavigation && lanes <= 1) {
      const step =
        event.key === keys.down
          ? 1
          : event.key === keys.up
            ? -1
            : 0;
      if (step > 0 && next > last) next = 0;
      else if (step < 0 && next < 0) next = last;
    }
    return next;
  }

  /** The clamped, enabled target; -1 when there is none. */
  private getKeyTarget(
    event: KeyboardEvent,
    here: number,
    next: number,
  ): number {
    const last = this.totalItems - 1;
    let target = Math.max(0, Math.min(last, next));
    if (this.disabledBehavior === 'skip-focus' && this.itemDisabled) {
      const step: 1 | -1 =
        event.key === 'Home'
          ? 1
          : event.key === 'End'
            ? -1
            : target >= here
              ? 1
              : -1;
      const found = this.nextEnabled(target, step);
      if (found < 0) return -1;
      target = found;
    }
    return target;
  }

  /** Moves selection, scroll, focus and announcement to the target. */
  private applyKeyTarget(
    event: KeyboardEvent,
    here: number,
    target: number,
  ): void {
    this.activeIndex = target;
    this.setFocus(target);
    if (event.shiftKey && this.selectionMode === 'multiple') {
      this.anchorKey ??= this.keyOf(here);
      this.selectRange(this.anchorKey, this.keyOf(target));
    }
    const arrived = this.scrollToIndex(this.activeIndex, this.keyAlign());
    if (
      this.announcePosition === 'on-focus-jump' &&
      ['Home', 'End', 'PageUp', 'PageDown'].includes(event.key)
    )
      void arrived.then(() => this.speakPosition());
    if (this.focusOnArrive || this.focusModel === 'roving') {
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
  }

  private placeInteraction(changed: PropertyValues): void {
    this.applyDragStyles();
    if (
      changed.has('items') ||
      changed.has('groupBy') ||
      changed.has('getItemKey')
    )
      this.missing();
    if (this.swipeOpen !== undefined) {
      const at = this.getIndexForKey(this.swipeOpen);
      const range = this.rangeOf();
      if (at < range.start || at >= range.end) this.swipeOpen = undefined;
    }
    if (this.activeDescendantHost) {
      const id = this.getActiveDescendantId();
      if (id)
        this.activeDescendantHost.setAttribute('aria-activedescendant', id);
      else this.activeDescendantHost.removeAttribute('aria-activedescendant');
    }
    if (
      this.focusModel === 'roving' &&
      this.focusInside &&
      this.focusKey !== undefined &&
      !this.activeInside()
    ) {
      this.parking = true;
      this.viewportEl?.setAttribute('data-parked', '');
      this.viewportEl?.focus({ preventScroll: true });
      this.parking = false;
    } else if (this.activeInside() !== this.viewportEl)
      this.viewportEl?.removeAttribute('data-parked');
  }

  /** Positions the drag preview, drop line, swipe and pull offsets. */
  private applyDragStyles(): void {
    const root = this.renderRoot as ShadowRoot;
    const d = this.drag;
    const preview = root.querySelector<HTMLElement>('.dragpreview');
    if (preview && d) {
      preview.style.setProperty('left', `${d.x + 12}px`);
      preview.style.setProperty('top', `${d.y + 12}px`);
    }
    const line = root.querySelector<HTMLElement>('.dropline');
    if (line && d && d.to >= 0)
      line.style.setProperty(
        'top',
        `${d.to >= this.totalItems ? this.getTotalSize() : this.offsetOf(d.to)}px`,
      );
    for (const node of root.querySelectorAll<HTMLElement>(
      '.item[data-swipe]',
    )) {
      const at = Number(node.dataset.index);
      node.style.setProperty(
        '--war-vs-swipe',
        `${this.swipe && this.swipe.index === at ? this.swipe.dx : this.swipeOpenOffset(at)}px`,
      );
    }
    root
      .querySelector<HTMLElement>('.refresh')
      ?.style.setProperty(
        '--war-vs-pull',
        `${Math.min(this.pullState?.dy ?? 0, this.pullThreshold * 1.5)}px`,
      );
  }

  /** The element inside the shadow root that has focus, if any. */
  private activeInside(): Element | null {
    try {
      return (this.renderRoot as ShadowRoot).activeElement;
    } catch {
      return null;
    }
  }

  private swipeOpenOffset(index: number): number {
    if (this.swipeOpen === undefined || this.keyOf(index) !== this.swipeOpen)
      return 0;
    return -this.swipeThreshold;
  }

  private layoutKey(): string {
    return `${this.layout}-${this.orientation}`;
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    this.devWillUpdate(changed);
    this.syncLoadState(changed);
    this.syncPropAliases(changed);
    this.syncPaging(changed);
    this.syncDataState(changed);
    this.rebuild();
  }

  /** Loading events, pinned focus and announcements. */
  private syncLoadState(changed: PropertyValues): void {
    if (changed.has('loading') && !this.fetchRange) {
      if (this.loading) {
        this.loadStartLength = this.list?.length ?? this.totalItems;
        this.loadStarted();
      } else if (changed.get('loading') === true)
        this.loadEnded(
          Math.max(
            0,
            (this.list?.length ?? this.totalItems) - this.loadStartLength,
          ),
        );
    }
    if (
      this.pinFocusedItem === true &&
      this.focusIndex >= 0 &&
      this.focusKey !== undefined &&
      (changed.has('items') || changed.has('getItemKey'))
    ) {
      const at = this.getIndexForKey(this.focusKey);
      if (at >= 0 && at !== this.focusIndex) {
        if (this.activeIndex === this.focusIndex) this.activeIndex = at;
        this.focusIndex = at;
        this.focusAt = at;
      }
    }
    if (changed.has('disableAnnouncements') && this.disableAnnouncements)
      for (const live of this.renderRoot?.querySelectorAll('[data-live]') ?? [])
        live.textContent = '';
  }

  /** Alias props and the default active item. */
  private syncPropAliases(changed: PropertyValues): void {
    if (changed.has('scrollAxis') || changed.has('writingMode')) {
      const vertical = (this.writingMode as string).startsWith('vertical');
      if (this.scrollAxis)
        this.orientation =
          vertical === (this.scrollAxis === 'block')
            ? 'horizontal'
            : 'vertical';
    }
    if (
      changed.has('indexRailAlphabet') ||
      changed.has('indexRailStrategy') ||
      changed.has('collator') ||
      changed.has('locale') ||
      changed.has('indexRailOther')
    )
      this.applyIndexRail();
    if (changed.has('stressMode') && this.stressMode !== 'off')
      this.pseudoLocale = false;
    if (changed.has('indexRailPosition') && this.indexRailPosition)
      this.indexPosition =
        this.indexRailPosition === 'inline-start' ? 'start' : 'end';
    if (changed.has('focusMode') && this.focusMode)
      this.focusModel = this.focusMode;
    if (changed.has('focusRecoveryStrategy') && this.focusRecoveryStrategy)
      this.focusFallback =
        this.focusRecoveryStrategy === 'container'
          ? 'none'
          : this.focusRecoveryStrategy;
    if (changed.has('reorderKeyboardShortcut') && this.reorderKeyboardShortcut)
      this.grabKey = this.reorderKeyboardShortcut;
    if (!this.didDefault && this.defaultActiveIndex >= 0 && this.totalItems) {
      this.didDefault = true;
      this.quiet = true;
      this.rebuild();
      const at = Math.min(this.defaultActiveIndex, this.totalItems - 1);
      this.activeIndex = at;
      this.focusAt = at;
      this.focusKey = this.keyOf(at);
    }
  }

  /** Paging, pagination mode and header size. */
  private syncPaging(changed: PropertyValues): void {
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
  }

  /** Rows, source flags and layout changes. */
  private syncDataState(changed: PropertyValues): void {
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
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    this.applyRenderStats(changed);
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
    this.themeUpdated(changed);
    if (changed.has('items') && this.measured.size && this.list)
      for (const key of [...this.measured.keys()])
        if (this.getIndexForKey(key) < 0) this.measured.delete(key);
    this.jumpEdges();
    this.trackSticky();
    this.placeInteraction(changed);
    this.a11yUpdated(changed);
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
    this.emitLayoutChanges(el);
  }

  /** Counts the frame, then runs the env and dev hooks. */
  private applyRenderStats(changed: PropertyValues): void {
    this.perfRenders++;
    this.phase = 'idle';
    if (this.perfFrames || this.renderBatching)
      this.perfFrameTimes.push(performance.now());
    if (!this.perfFirst && this.perfBorn)
      this.perfFirst = performance.now() - this.perfBorn;
    this.envUpdated(changed);
    this.devUpdated(changed);
    this.syncListenerLog();
    this.syncSampler();
    if (changed.has('passiveListeners') && !this.passiveListeners)
      this.send('warning', { code: 'non-passive-listeners' });
    if (
      changed.has('overscan') &&
      (this.overscan < 0 || !Number.isInteger(this.overscan))
    )
      this.send('warning', { code: 'overscan-clamped' });
  }

  /** Size, column and range events, then item observing and feeding. */
  private emitLayoutChanges(el: HTMLElement | null): void {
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
    if (
      this.measureItems &&
      this.renderMode !== 'static' &&
      typeof ResizeObserver !== 'undefined'
    )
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
      const batch: [number, number][] = [];
      for (const entry of entries) {
        const index = Number((entry.target as HTMLElement).dataset.index);
        const box = entry.borderBoxSize?.[0];
        const node = entry.target as HTMLElement;
        const size =
          this.measureStrategy === 'layout'
            ? this.vertical
              ? node.offsetHeight
              : node.offsetWidth
            : box
              ? this.vertical
                ? box.blockSize
                : box.inlineSize
              : this.vertical
                ? entry.contentRect.height
                : entry.contentRect.width;
        batch.push([index, size]);
      }
      this.applyResize(batch);
    });
    const live = new Set(el?.querySelectorAll<HTMLElement>('.item') ?? []);
    for (const node of this.observed)
      if (!live.has(node)) {
        this.observer.unobserve(node);
        this.observed.delete(node);
      }
    for (const node of live)
      if (!this.observed.has(node)) {
        this.observer.observe(node);
        this.observed.add(node);
      }
  }

  /** Writes positions into the items without inline style attributes. */
  private place(el: HTMLElement): void {
    const axis = this.axis;
    if (!axis) return;
    if (this.renderMode === 'static') {
      el.style.setProperty('height', `${this.height}px`);
      return;
    }
    const viewport = this.viewportSize;
    const scroll = Math.max(0, this.scrollOffset - this.padStart);
    const shift = scroll - axis.toLogical(scroll, viewport);
    this.style.setProperty('--war-vs-intrinsic', `${this.estimate()}px`);
    const total = this.getTotalSize();
    const vertical = this.vertical;
    const rtl = this.rtl;
    const lift = this.inverted && total < viewport ? viewport - total : 0;
    this.applyFrameStyles(el, total, viewport);
    const logical = this.logicalPositioning;
    const [mainStart, mainOther, crossStart, crossOther] =
      getVirtualScrollerSides(logical, vertical, rtl);
    const count = this.totalItems;
    for (const node of el.querySelectorAll<HTMLElement>('.item')) {
      const index = Number(node.dataset.index);
      let start = this.padStart + shift + lift + axis.offset(index);
      start = this.getPinnedStart(axis, index, start, scroll);
      if (this.pixelSnapping) {
        const ratio = this.view.devicePixelRatio || 1;
        start = Math.round(start * ratio) / ratio;
      }
      if (this.positioning === 'transform') {
        node.style.setProperty(mainStart, '0px');
        node.style.setProperty(
          'transform',
          vertical
            ? `translateY(${start}px)`
            : `translateX(${rtl && !logical ? -start : start}px)`,
        );
      } else {
        node.style.setProperty(mainStart, `${start}px`);
        node.style.removeProperty('transform');
      }
      node.style.setProperty(mainOther, 'auto');
      this.applyItemBox(node, index, [crossStart, crossOther]);
    }
  }

  /** Sizes the viewport, sizer and sticky parts. */
  private applyFrameStyles(
    el: HTMLElement,
    total: number,
    viewport: number,
  ): void {
    const vertical = this.vertical;
    const sizer = el.querySelector<HTMLElement>('.sizer');
    if (vertical) {
      el.style.setProperty(
        'height',
        this.targetKind === 'element' ? `${this.height}px` : 'auto',
      );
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
  }

  /** Keeps pinned items inside the viewport. */
  private getPinnedStart(
    axis: VirtualScrollerAxis,
    index: number,
    start: number,
    scroll: number,
  ): number {
    const viewport = this.viewportSize;
    const count = this.totalItems;
      if (index < this.pinStart)
        start = Math.max(
          start,
          this.padStart + scroll + axis.offset(index) - axis.offset(0),
        );
      else if (this.pinEnd && index >= count - this.pinEnd)
        start = Math.min(
          start,
          this.padStart +
            scroll +
            viewport -
            (axis.offset(count) - axis.offset(index)),
        );
    return start;
  }

  /** Indent, main size and cross box of one mounted item. */
  private applyItemBox(
    node: HTMLElement,
    index: number,
    cross: [string, string],
  ): void {
    const vertical = this.vertical;
    const lanes = this.laneCount;
    const laneSize = (this.crossExtent() - this.gap * (lanes - 1)) / lanes;
    const axis = this.axis!;
    const [crossStart, crossOther] = cross;
      if (this.tree)
        node.style.setProperty(
          'padding-inline-start',
          `${Math.max(0, Number(node.dataset.level ?? 1) - 1) * this.indentSize}px`,
        );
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

  private slotFor(index: number, range: WarVirtualScrollerRange): unknown {
    if (!this.recycle) return this.keyOf(index);
    const pool = range.end - range.start + 1;
    const slot = index % pool;
    const previous = this.slots.get(slot);
    if (previous === undefined) this.created++;
    else if (previous !== index) {
      this.recycled++;
      this.send('itemrecycled', { index, from: previous });
    }
    this.slots.set(slot, index);
    if (this.recyclePoolSize > 0)
      for (const key of [...this.slots.keys()])
        if (typeof key === 'number' && key >= pool - 1 + this.recyclePoolSize)
          this.slots.delete(key);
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
    if (
      this.pinFocusedItem !== false &&
      (this.focusModel === 'pinned' ||
        (this.focusModel === 'roving' && this.pinFocusedItem === true)) &&
      outside(this.focusIndex)
    )
      result.push(this.focusIndex);
    if (
      this.focusModel === 'activedescendant' &&
      this.keepActiveMounted &&
      outside(this.activeIndex)
    )
      result.push(this.activeIndex);
    for (let i = 0; i < this.pinStart; i++) if (outside(i)) result.push(i);
    if (this.pinEnd)
      for (
        let i = Math.max(0, this.totalItems - this.pinEnd);
        i < this.totalItems;
        i++
      )
        if (outside(i)) result.push(i);
    if (this.keepMounted)
      for (let i = 0; i < this.totalItems && result.length < 50; i++)
        if (outside(i) && !result.includes(i) && this.keepMounted(i))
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
    const body = getVirtualScrollerCellOffset;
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

  private renderGrid(): WarVirtualScrollerTemplateResult {
    const cells = this.getVisibleCells();
    const { sorted, colIndices } = this.getGridIndices(cells);
    const [ar, ac] = this.activeCell;
    const mounted = sorted.includes(ar) && colIndices.includes(ac);
    const roving = this.focusModel === 'roving';
    const head = sorted.filter((r) => r < this.headerRows);
    const body = sorted.filter((r) => r >= this.headerRows);
    const rowOf = (r: number) =>
      this.renderGridRow(r, colIndices, roving);
    return html`<div
        class="viewport"
        part="viewport"
        tabindex=${roving && mounted ? '-1' : '0'}
        role="grid"
        aria-label=${this.accessibleName() || nothing}
        aria-labelledby=${this.labelledBy || nothing}
        aria-describedby=${this.describedIds() || nothing}
        aria-busy=${this.busy() ? 'true' : nothing}
        aria-rowcount=${this.ariaTotal() < 0 ? -1 : this.ariaTotal() + this.headerRowCount}
        aria-colcount=${this.columnCount}
        aria-activedescendant=${this.focusModel === 'activedescendant' && mounted ? this.cellId(ar, ac) : nothing}
        @scroll=${this.onScroll}
        @keydown=${this.onGridKey}
      >
        <div class="sizer" part="sizer" role="presentation">
          ${head.length ? html`<div class="rowgroup" role="rowgroup">${head.map(rowOf)}</div>` : nothing}
          <div class="rowgroup" role="rowgroup">${body.map(rowOf)}</div>
        </div>
      </div>
      ${this.renderLiveRegions()}
      ${this.renderPrint()}`;
  }

  /** The mounted row and column indices, pinned ones first. */
  private getGridIndices(
    cells: ReturnType<WarVirtualScroller['getVisibleCells']>,
  ): { sorted: number[]; colIndices: number[] } {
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
    const sorted = [...new Set(rowIndices)].sort((a, b) => a - b);
    return { sorted, colIndices };
  }

  /** One grid row with its mounted cells. */
  private renderGridRow(
    r: number,
    colIndices: number[],
    roving: boolean,
  ): WarVirtualScrollerTemplateResult {
    const [ar, ac] = this.activeCell;
      return html`<div
        class="row"
        role="row"
        data-row-index=${r}
        aria-rowindex=${r + this.indexBase + this.headerRowCount}
      >
        ${colIndices.map(
          (c) =>
            html`<div
              class="item cell"
              part="item"
              role=${r < this.headerRows ? 'columnheader' : 'gridcell'}
              id=${this.cellId(r, c)}
              tabindex=${roving && r === ar && c === ac ? '0' : '-1'}
              ?data-active=${r === ar && c === ac}
              data-index=${r}
              data-row=${r}
              data-col=${c}
              aria-rowindex=${r + this.indexBase + this.headerRowCount}
              aria-colindex=${c + 1}
            >
              ${this.renderCell ? this.renderCell(r, c) : `${r},${c}`}
            </div>`,
        )}
      </div>`;
  }

  /** The live regions and the keyboard hint. */
  private renderLiveRegions(): WarVirtualScrollerTemplateResult {
    return html`<div
        class="srlive"
        data-live="polite"
        aria-live="polite"
        aria-atomic="true"
      ></div>
      <div
        class="srlive"
        data-live="assertive"
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
      ></div>
      ${this.showKeyboardHint ? html`<div id="${this.uid}-hint" class=${this.keyboardHintVisible ? 'hint' : 'srlive'} part="hint">${this.t('keyboardHint')}</div>` : nothing}`;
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
      const here =
        this.interactive &&
        this.activeCell[0] === r &&
        this.activeCell[1] === c;
      for (const inner of node.querySelectorAll<HTMLElement>(
        'button, a[href], input, select, textarea',
      ))
        inner.setAttribute('tabindex', here ? '0' : '-1');
    }
  }

  private cellId(r: number, c: number): string {
    return `${this.uid}-cell-${r}-${c}`;
  }

  private cellEl(r: number, c: number): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>(
      `[data-row="${r}"][data-col="${c}"]`,
    );
  }

  private readonly onGridKey = (event: KeyboardEvent): void => {
    const [cr, cc] = this.activeCell;
    if (this.handleCellEntry(event, cr, cc)) return;
    const rowLast = this.totalItems - 1;
    const colLast = this.columnCount - 1;
    const next = this.getCellTarget(event);
    if (!next) return;
    event.preventDefault();
    const previous = this.activeCell;
    this.activeCell = [
      Math.max(0, Math.min(rowLast, next[0])),
      Math.max(0, Math.min(colLast, next[1])),
    ];
    if (
      previous[0] !== this.activeCell[0] ||
      previous[1] !== this.activeCell[1]
    )
      this.send('activecellchange', {
        row: this.activeCell[0],
        col: this.activeCell[1],
        previous,
      });
    this.requestUpdate();
    const [nr, nc] = this.activeCell;
    void this.scrollToCell(nr, nc, 'auto')
      .then(() => this.updateComplete)
      .then(() => {
        if (this.focusModel === 'roving')
          this.cellEl(nr, nc)?.focus({ preventScroll: true });
      });
  };

  /** Enters and leaves a cell; true when the key was used. */
  private handleCellEntry(
    event: KeyboardEvent,
    cr: number,
    cc: number,
  ): boolean {
    if (this.interactive) {
      if (event.key === 'Escape') {
        event.preventDefault();
        this.interactive = false;
        this.placeGrid(this.viewportEl!);
        (this.cellEl(cr, cc) ?? this.viewportEl)?.focus({
          preventScroll: true,
        });
      }
      return true;
    }
    if (
      (event.key === 'Enter' || event.key === 'F2') &&
      this.cellInteractionMode === 'enter'
    ) {
      const inner = this.cellEl(cr, cc)?.querySelector<HTMLElement>(
        'button, a[href], input, select, textarea, [tabindex]',
      );
      if (inner) {
        event.preventDefault();
        this.interactive = true;
        this.placeGrid(this.viewportEl!);
        inner.focus();
      }
      return true;
    }
    return false;
  }

  /** The cell a navigation key points at. */
  private getCellTarget(event: KeyboardEvent): [number, number] | null {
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
    return next;
  }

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
      const built = virtualScrollerBuildGroups(this.indexSource(this.items), {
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

  private reflow(
    action: () => void,
    anchorKey?: unknown,
    forcedBefore?: number,
  ): void {
    this.syncRows();
    const at =
      anchorKey === undefined ? -1 : this.keysByIndex.indexOf(anchorKey);
    const before =
      forcedBefore ?? (at >= 0 ? this.offsetOf(at) - this.scrollOffset : 0);
    action();
    this.rowsDirty = false;
    this.recompute();
    this.axisKey = '';
    this.rebuild();
    if (anchorKey !== undefined) {
      if (forcedBefore !== undefined) this.pendingScroll = null;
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
    this.reflow(() => {
      if (open) this.collapsed.delete(key);
      else this.collapsed.add(key);
    }, this.groupAnchor(key));
    this.emitCollapsed();
  }

  /** Sets which groups are collapsed; one layout pass. */
  setCollapsedGroups(keys: unknown[]): void {
    this.syncRows();
    const started = performance.now();
    const at = this.rangeOf().visibleStart;
    let anchor: unknown;
    let forced: number | undefined;
    const kept = this.bulkAnchor;
    if (kept && kept.after === this.scrollOffset && !keys.length) {
      anchor = kept.key;
      forced = kept.screen;
    } else
      for (let i = at; i >= 0 && this.rows; i--) {
        const row = this.rows[i];
        if (row?.kind === 'header') {
          anchor = row.key;
          break;
        }
      }
    const index = this.keysByIndex.indexOf(anchor);
    const screen = index >= 0 ? this.offsetOf(index) - this.scrollOffset : 0;
    this.reflow(
      () => {
        this.collapsed = new Set(keys);
      },
      anchor,
      forced,
    );
    this.bulkAnchor =
      keys.length && anchor !== undefined
        ? { key: anchor, screen, after: this.scrollOffset }
        : null;
    this.lastBulkMs = performance.now() - started;
    this.send('measurebatch', {
      keys: [...this.collapsed],
      ms: this.lastBulkMs,
    });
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
    const stack = this.stackHeaders();
    const last = stack.at(-1);
    const inset = this.getStickyInset();
    if (inset !== this.lastInset) {
      this.lastInset = inset;
      this.send('stickystackchange', { height: inset });
    }
    const push = this.getStickyPush(last, inset);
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

  /** How far the next header pushes the stuck one up. */
  private getStickyPush(
    last: ReturnType<WarVirtualScroller['stackHeaders']>[number] | undefined,
    inset: number,
  ): number {
    if (!this.rows) return 0;
    let push = 0;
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
    return push;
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

  private renderSticky(): WarVirtualScrollerTemplateResult | typeof nothing {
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
  ): WarVirtualScrollerTemplateResult | string {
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

  private renderRail(): WarVirtualScrollerTemplateResult | typeof nothing {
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

  private renderBottomPin(): WarVirtualScrollerTemplateResult | typeof nothing {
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

  // ---- selection, focus, drag ------------------------------------------
  private picked = new Set<unknown>();
  private allMode = false;
  private excluded = new Set<unknown>();
  private anchorKey: unknown = undefined;
  private focusKey: unknown = undefined;
  private focusAt = -1;
  private modality: 'mouse' | 'touch' | 'keyboard' = 'mouse';
  private selRef: unknown = null;
  private focusInside = false;
  private parking = false;
  private suppressClick = false;
  private typed = '';
  private typedTimer: ReturnType<typeof setTimeout> | undefined;
  private drag: {
    keys: unknown[];
    from: number;
    to: number;
    source: 'pointer' | 'keyboard';
    started: boolean;
    x: number;
    y: number;
    x0: number;
    y0: number;
    group: string;
    accepted: Map<WarVirtualScroller, boolean>;
    target: WarVirtualScroller | null;
    handle: boolean;
  } | null = null;
  private autoSpeed = 0;
  private autoFrame = 0;
  private press: {
    key: unknown;
    x: number;
    y: number;
    timer?: ReturnType<typeof setTimeout>;
    pointer: string;
  } | null = null;
  private swipe: {
    index: number;
    x: number;
    y: number;
    dx: number;
    locked: boolean | null;
  } | null = null;
  private swipeOpen: unknown = undefined;
  private pullState: { y: number; dy: number } | null = null;
  private refreshing = false;
  static readonly lists = new Set<WarVirtualScroller>();
  static dragging: {
    source: WarVirtualScroller;
    group: string;
    keys: unknown[];
  } | null = null;

  private disabledAt(index: number): boolean {
    const item = this.itemAt(index);
    return !!this.itemDisabled?.(item, index);
  }

  private selectableAt(index: number): boolean {
    const row = this.rows?.[index];
    if (row && row.kind !== 'item') return false;
    if (this.disabledAt(index)) return false;
    return this.itemSelectable
      ? this.itemSelectable(this.itemAt(index), index)
      : true;
  }

  /** Whether a key is selected; works for rows that are not mounted. */
  isSelected(key: unknown): boolean {
    this.syncSelection();
    if (!this.allMode) return this.picked.has(key);
    const at = this.getIndexForKey(key);
    return at >= 0 && this.selectableAt(at) && !this.excluded.has(key);
  }

  private syncSelection(): void {
    if (this.selectedKeys !== this.selRef) {
      this.selRef = this.selectedKeys;
      this.picked = new Set(this.selectedKeys ?? []);
      this.allMode = false;
      this.excluded = new Set();
    }
  }

  /** What is selected: the keys, or everything except the exclusions. */
  getSelection(): {
    mode: 'keys' | 'all';
    keys: unknown[];
    exclusions: unknown[];
  } {
    this.syncSelection();
    return this.allMode
      ? { mode: 'all', keys: [], exclusions: [...this.excluded] }
      : { mode: 'keys', keys: [...this.picked], exclusions: [] };
  }

  /** How many items are selected, without listing them in all mode. */
  getSelectedCount(): number {
    this.syncSelection();
    if (!this.allMode) return this.picked.size;
    let blocked = 0;
    if (this.itemDisabled || this.itemSelectable || this.rows)
      for (let i = 0; i < this.totalItems; i++)
        if (!this.selectableAt(i)) blocked++;
    return Math.max(0, this.totalItems - blocked - this.excluded.size);
  }

  private commit(
    next: { picked?: Set<unknown>; all?: boolean; excluded?: Set<unknown> },
    reason: string,
    keys: unknown[],
  ): boolean {
    this.syncSelection();
    const source = this.modality;
    const proposed = next.all
      ? { mode: 'all', keys: [], exclusions: [...(next.excluded ?? [])] }
      : {
          mode: 'keys',
          keys: [...(next.picked ?? this.picked)],
          exclusions: [],
        };
    const limit = this.maxSelection;
    if (limit > 0 && !next.all && proposed.keys.length > limit) {
      this.send('selectionblocked', { reason, limit });
      return false;
    }
    const detail = { ...proposed, reason, source, changed: keys };
    if (!this.send('beforeselectionchange', detail, true)) return false;
    if (!this.controlledSelection) {
      this.allMode = !!next.all;
      this.excluded = next.excluded ?? new Set();
      if (!next.all) this.picked = next.picked ?? this.picked;
    }
    this.send('selectionchange', detail);
    if (reason === 'range' || reason === 'all')
      this.say('selected', '{count} selected', {
        count: next.all ? this.getSelectedCount() : proposed.keys.length,
      });
    this.requestUpdate();
    return true;
  }

  /** Selects one item and nothing else, or adds it with `add`. */
  select(key: unknown, add = false): void {
    if (this.selectionMode === 'none') return;
    this.syncSelection();
    const at = this.getIndexForKey(key);
    if (at >= 0 && !this.selectableAt(at)) return;
    const next = new Set(
      add && this.selectionMode === 'multiple' ? this.picked : [],
    );
    next.add(key);
    this.anchorKey = key;
    this.commit({ picked: next }, 'select', [key]);
  }

  /** Flips one item and keeps the rest. */
  toggleSelection(key: unknown): void {
    if (this.selectionMode === 'none') return;
    this.syncSelection();
    const at = this.getIndexForKey(key);
    if (at >= 0 && !this.selectableAt(at)) return;
    this.anchorKey = key;
    if (this.allMode) {
      const excluded = new Set(this.excluded);
      if (excluded.has(key)) excluded.delete(key);
      else excluded.add(key);
      this.commit({ all: true, excluded }, 'toggle', [key]);
      return;
    }
    const next =
      this.selectionMode === 'multiple'
        ? new Set(this.picked)
        : new Set<unknown>();
    if (this.picked.has(key)) next.delete(key);
    else next.add(key);
    this.commit({ picked: next }, 'toggle', [key]);
  }

  /** Selects the items from one key to another, unmounted ones included. */
  selectRange(from: unknown, to: unknown, add = false): void {
    if (this.selectionMode !== 'multiple') return;
    this.syncSelection();
    const a = this.getIndexForKey(from);
    const b = this.getIndexForKey(to);
    if (a < 0 || b < 0) return;
    const next = new Set(add ? this.picked : []);
    const keys: unknown[] = [];
    for (let i = Math.min(a, b); i <= Math.max(a, b); i++)
      if (this.selectableAt(i)) {
        const key = this.keyOf(i);
        next.add(key);
        keys.push(key);
      }
    this.commit({ picked: next }, 'range', keys);
  }

  /** Selects everything; deselecting afterwards records exclusions. */
  selectAll(): void {
    if (this.selectionMode !== 'multiple') return;
    this.commit({ all: true, excluded: new Set() }, 'all', []);
  }

  /** Empties the selection. */
  clearSelection(): void {
    this.commit({ picked: new Set() }, 'clear', []);
  }

  /** The anchor of range selection and the key that has focus. */
  getFocus(): { focusedKey: unknown; anchorKey: unknown } {
    return { focusedKey: this.focusKey, anchorKey: this.anchorKey };
  }

  private setFocus(index: number): void {
    const key = this.keyOf(index);
    if (key !== this.focusKey) {
      if (
        !this.send('beforefocus', { key, index, source: this.modality }, true)
      )
        return;
      this.send('focuschange', { key, index, source: this.modality });
    }
    this.focusKey = key;
    this.focusAt = index;
    this.activeIndex = index;
    this.focusIndex = this.focusFocused() ? index : this.focusIndex;
  }

  private focusFocused(): boolean {
    return this.focusInside;
  }

  /** Scrolls to an item that may not be mounted and focuses it once it is. */
  async focusItem(key: unknown): Promise<void> {
    const at = this.getIndexForKey(key);
    if (at < 0) return;
    this.setFocus(at);
    this.focusIndex = at;
    await this.scrollToIndex(at, 'auto');
    await this.updateComplete;
    if (this.focusModel === 'roving')
      this.renderRoot
        .querySelector<HTMLElement>(`[data-index="${at}"]`)
        ?.focus({ preventScroll: true });
  }

  private isDisabledForFocus(index: number): boolean {
    return this.disabledBehavior === 'skip-focus' && this.disabledAt(index);
  }

  private nextEnabled(from: number, step: 1 | -1): number {
    for (let i = from; i >= 0 && i < this.totalItems; i += step)
      if (!this.isDisabledForFocus(i)) return i;
    return -1;
  }

  private itemId(index: number): string {
    return `${this.uid}-${String(this.keyOf(index)).replace(/[^\w-]/gu, '_')}`;
  }

  /** The id of the active item, or nothing when it is not in the DOM. */
  getActiveDescendantId(): string | undefined {
    const at = this.activeIndex;
    const range = this.rangeOf();
    const mounted =
      (at >= range.start && at < range.end) ||
      (this.keepActiveMounted &&
        this.focusModel === 'activedescendant' &&
        at >= 0);
    return at >= 0 && at < this.totalItems && mounted
      ? this.itemId(at)
      : undefined;
  }

  /** Lets another element, such as a text input, drive the list. */
  handleKeydown(event: KeyboardEvent): void {
    this.onKey(event);
  }

  private interactKey(event: KeyboardEvent, here: number): boolean {
    const target = event.target as HTMLElement | null;
    if (target !== this.viewportEl && !target?.closest?.('.item')) return false;
    this.modality = 'keyboard';
    const key = event.key;
    const mod = event.ctrlKey || event.metaKey;
    if (key === 'ContextMenu' || (key === 'F10' && event.shiftKey)) {
      if (here < 0 || here >= this.totalItems) return false;
      const rect = this.renderRoot
        .querySelector<HTMLElement>(`[data-index="${here}"]`)
        ?.getBoundingClientRect();
      this.openMenu(here, 'keyboard', rect?.x ?? 0, rect?.y ?? 0, event, rect);
      event.preventDefault();
      return true;
    }
    if (this.keyboardReorder(event, here)) return true;
    if (this.typeAhead(event)) return true;
    if (this.selectionMode === 'none') return false;
    if (mod && key.toLowerCase() === 'a' && this.selectionMode === 'multiple') {
      event.preventDefault();
      this.selectAll();
      return true;
    }
    if (
      (key === ' ' || key === 'Enter') &&
      here >= 0 &&
      here < this.totalItems
    ) {
      if (this.rows && this.rows[here]?.kind !== 'item') return false;
      event.preventDefault();
      this.setFocus(here);
      const id = this.keyOf(here);
      if (!this.selectableAt(here)) return true;
      const multiple = this.selectionMode === 'multiple';
      this.applyKeySelection(event, id, multiple);
      return true;
    }
    return false;
  }

  /** Applies Space or Enter to the selection. */
  private applyKeySelection(
    event: KeyboardEvent,
    id: unknown,
    multiple: boolean,
  ): void {
      if (event.ctrlKey) {
        const keep = this.anchorKey;
        this.toggleSelection(id);
        this.anchorKey = keep;
      } else if (event.shiftKey && multiple && this.anchorKey !== undefined)
        this.selectRange(this.anchorKey, id);
      else if (multiple && this.selectionBehavior === 'toggle')
        this.toggleSelection(id);
      else if (
        this.allowDeselect &&
        this.selectionMode === 'single' &&
        this.isSelected(id)
      )
        this.toggleSelection(id);
      else this.select(id);
  }

  private typeAhead(event: KeyboardEvent): boolean {
    if (!this.typeahead || event.ctrlKey || event.metaKey || event.altKey)
      return false;
    if (virtualScrollerEditable(event.target)) return false;
    if (event.key === ' ' && !this.typed) return false;
    if (event.key.length !== 1) return false;
    clearTimeout(this.typedTimer);
    this.typedTimer = setTimeout(
      () => (this.typed = ''),
      this.typeaheadTimeout,
    );
    this.typed += event.key;
    const fold = (t: string) =>
      (this.foldDiacritics
        ? t.normalize('NFD').replace(/\p{M}/gu, '')
        : t
      ).toLowerCase();
    const repeat_ =
      this.typed.length > 1 &&
      [...this.typed].every((c) => c === this.typed[0]);
    const query = fold(repeat_ ? this.typed[0]! : this.typed);
    const start =
      this.focusAt >= 0 ? this.focusAt : this.rangeOf().visibleStart - 1;
    if (this.onTypeaheadSearch) {
      event.preventDefault();
      const raw = repeat_ ? this.typed[0]! : this.typed;
      void Promise.resolve(this.onTypeaheadSearch(raw, start)).then((at) => {
        if (typeof at !== 'number' || at < 0 || at >= this.totalItems) return;
        this.setFocus(at);
        void this.focusItem(this.keyOf(at));
      });
      return true;
    }
    const test = this.createTypeMatcher(query);
    const total = this.totalItems;
    for (let n = repeat_ || this.typed.length === 1 ? 1 : 0; n <= total; n++) {
      const i = (start + n + total) % total;
      const text = fold(
        this.getItemText?.(this.itemAt(i), i) ?? this.defaultText(i),
      );
      if (!this.disabledAt(i) && test(text)) {
        event.preventDefault();
        this.setFocus(i);
        void this.focusItem(this.keyOf(i));
        return true;
      }
    }
    return true;
  }

  /** The test for one item text against the typed query. */
  private createTypeMatcher(query: string): (text: string) => boolean {
    const collator = this.typeaheadMatchMode
      ? new Intl.Collator(this.language, { sensitivity: 'base' })
      : null;
    const test = (text: string) =>
      collator
        ? this.collated(collator, text, query)
        : typeof this.typeaheadMatcher === 'function'
          ? this.typeaheadMatcher(text, query)
          : this.typeaheadMatcher === 'contains'
            ? text.includes(query)
            : text.startsWith(query);
    return test;
  }

  private missing(): void {
    this.syncSelection();
    const live = new Set(this.keysByIndex.length ? this.keysByIndex : []);
    if (!this.items && !this.rows) return;
    const gone: unknown[] = [];
    for (const key of this.picked) if (!live.has(key)) gone.push(key);
    this.applyFocusRecovery(live, gone);
    if (!gone.length && !this.picked.size) return;
    const pickedGone = gone.filter((k) => this.picked.has(k));
    if (pickedGone.length && this.pruneSelection && !this.controlledSelection)
      this.picked = new Set([...this.picked].filter((k) => live.has(k)));
    if (gone.length)
      this.send('missingkeys', {
        keys: gone,
        orphaned: this.pruneSelection ? [] : pickedGone,
      });
  }

  /** Moves focus off a removed item, or follows it. */
  private applyFocusRecovery(live: Set<unknown>, gone: unknown[]): void {
    if (this.focusKey !== undefined && !live.has(this.focusKey)) {
      gone.push(this.focusKey);
      const at = Math.min(Math.max(0, this.totalItems - 1), this.focusAt);
      const next =
        this.focusFallback === 'none' || !this.totalItems
          ? -1
          : this.focusFallback === 'previous'
            ? Math.max(0, at - 1)
            : Math.min(this.totalItems - 1, at);
      const lost = this.focusKey;
      this.focusKey = next >= 0 ? this.keyOf(next) : undefined;
      this.focusAt = next;
      if (this.focusInside) {
        if (next >= 0) void this.focusItem(this.focusKey);
        else {
          this.focusInside = false;
          this.parking = true;
          this.viewportEl?.focus({ preventScroll: true });
          this.parking = false;
          this.focusInside = true;
        }
      }
      this.send('focusrecovered', {
        reason: this.filtered ? 'filtered' : 'removed',
        key: this.focusKey,
        index: next,
        previousKey: lost,
      });
      if (this.focusInside)
        this.speak(
          next >= 0
            ? this.t('itemOf', { index: next + 1, total: this.totalItems })
            : this.t('empty'),
          'normal',
        );
    } else if (this.focusKey !== undefined) {
      this.focusAt = this.keysByIndex.indexOf(this.focusKey);
      if (this.focusIndex >= 0 && this.focusIndex !== this.focusAt) {
        this.focusIndex = this.focusAt;
        this.requestUpdate();
      }
    }
  }

  // click, checkbox, context menu
  private select_(event: MouseEvent, index: number): void {
    const key = this.keyOf(index);
    this.setFocus(index);
    if (this.selectionMode === 'none' || !this.selectableAt(index)) return;
    const touch = this.modality === 'touch';
    const toggle = event.ctrlKey || event.metaKey;
    if (
      this.selectionMode === 'multiple' &&
      event.shiftKey &&
      this.anchorKey !== undefined
    )
      return this.selectRange(this.anchorKey, key, toggle);
    if (
      this.selectionMode === 'multiple' &&
      (toggle || touch || this.selectionBehavior === 'toggle')
    )
      return this.toggleSelection(key);
    if (
      this.allowDeselect &&
      this.selectionMode === 'single' &&
      this.isSelected(key)
    )
      return this.toggleSelection(key);
    this.select(key);
  }

  private onItemClick(event: MouseEvent): boolean {
    const node = (event.target as HTMLElement).closest<HTMLElement>('.item');
    if (!node) return false;
    const index = Number(node.dataset.index);
    if ((event.target as HTMLElement).closest('.check')) {
      this.setFocus(index);
      this.toggleSelection(this.keyOf(index));
      return true;
    }
    if (this.rows?.[index]?.kind === 'header') return false;
    this.select_(event, index);
    return true;
  }

  private contextPayload(
    index: number,
    trigger: string,
    x: number,
    y: number,
    rect?: DOMRect,
  ) {
    return {
      key: this.keyOf(index),
      index,
      trigger,
      x,
      y,
      rect: rect ?? { x, y, width: 0, height: 0 },
      selection: this.getSelection(),
    };
  }

  private openMenu(
    index: number,
    trigger: string,
    x: number,
    y: number,
    native?: Event,
    rect?: DOMRect,
  ): void {
    const key = this.keyOf(index);
    if (this.contextMenuPolicy === 'select-target' && !this.isSelected(key))
      this.select(key);
    else if (this.contextMenuPolicy === 'add' && !this.isSelected(key))
      this.toggleSelection(key);
    const ok = this.send(
      'contextmenu',
      this.contextPayload(index, trigger, x, y, rect),
      true,
    );
    if (!ok) native?.preventDefault();
  }

  private readonly onContext = (event: MouseEvent): void => {
    const node = (event.target as HTMLElement).closest<HTMLElement>('.item');
    if (!node) return;
    this.openMenu(
      Number(node.dataset.index),
      'mouse',
      event.clientX,
      event.clientY,
      event,
    );
  };

  private readonly onPointerDown = (event: PointerEvent): void => {
    this.interrupt();
    this.modality = event.pointerType === 'touch' ? 'touch' : 'mouse';
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    const node = (event.target as HTMLElement).closest<HTMLElement>('.item');
    const at = this.viewportEl?.scrollTop ?? 0;
    if (
      this.pullToRefresh &&
      event.pointerType === 'touch' &&
      at === 0 &&
      !this.refreshing
    )
      this.pullState = { y: event.clientY, dy: 0 };
    if (!node) return;
    const index = Number(node.dataset.index);
    if (this.longPressDelay > 0 && event.pointerType !== 'mouse') {
      const press = {
        key: this.keyOf(index),
        x: event.clientX,
        y: event.clientY,
        pointer: event.pointerType,
        timer: undefined as ReturnType<typeof setTimeout> | undefined,
      };
      press.timer = setTimeout(() => {
        this.press = null;
        this.openMenu(index, 'long-press', press.x, press.y);
      }, this.longPressDelay);
      this.press = press;
    }
    if (this.swipeActions && (event.pointerType === 'touch' || this.swipeMouse))
      this.swipe = {
        index,
        x: event.clientX,
        y: event.clientY,
        dx: 0,
        locked: null,
      };
    const handleOnly = this.dragHandleSelector !== '';
    const onHandle =
      handleOnly &&
      (event.target as HTMLElement).closest(this.dragHandleSelector) !== null;
    if (
      this.reorderable &&
      this.selectableAt(index) &&
      (!handleOnly || onHandle)
    )
      this.beginDrag(index, event, 'pointer');
  };

  private readonly onPointerMove = (event: PointerEvent): void => {
    if (this.press) {
      const moved = Math.hypot(
        event.clientX - this.press.x,
        event.clientY - this.press.y,
      );
      if (moved > 10) {
        clearTimeout(this.press.timer);
        this.press = null;
      }
    }
    if (this.swipe)
      this.feature<typeof Swipe>('swipe')?.moveSwipe(this, event);
    if (this.pullState) this.movePull(event);
    if (this.drag) this.moveDrag(event);
  };

  private readonly onPointerUp = (event: PointerEvent): void => {
    if (this.press) clearTimeout(this.press.timer);
    this.press = null;
    if (this.swipe) this.feature<typeof Swipe>('swipe')?.endSwipe(this);
    if (this.swipe === null && this.suppressClick)
      setTimeout(() => (this.suppressClick = false), 0);
    if (this.pullState) this.endPull();
    if (this.drag) this.endDrag(false, event);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
  };

  // swipe
  /** Closes the open swipe row. */
  closeSwipe(): void {
    this.swipeOpen = undefined;
    this.requestUpdate();
  }

  /** Runs one swipe action of an open row. */
  runSwipeAction(id: string): void {
    if (this.swipeOpen === undefined) return;
    this.send('swipeaction', { action: id, key: this.swipeOpen });
    this.swipeOpen = undefined;
    this.requestUpdate();
  }

  // pull to refresh
  private movePull(event: PointerEvent): void {
    const p = this.pullState!;
    p.dy = Math.max(0, event.clientY - p.y);
    if ((this.viewportEl?.scrollTop ?? 0) > 0) this.pullState = null;
    this.requestUpdate();
  }

  private endPull(): void {
    const p = this.pullState!;
    this.pullState = null;
    if (p.dy >= this.pullThreshold) void this.refresh();
    this.requestUpdate();
  }

  /** Runs the refresh flow; a second call while refreshing does nothing. */
  async refresh(): Promise<void> {
    if (this.refreshing || !this.onRefresh) return;
    this.refreshing = true;
    this.send('refreshstart', {});
    this.requestUpdate();
    try {
      await this.onRefresh();
    } catch (error) {
      this.send('refresherror', { error });
    } finally {
      this.refreshing = false;
      this.send('refreshend', {});
      this.requestUpdate();
    }
  }

  /** Whether a refresh is running. */
  get isRefreshing(): boolean {
    return this.refreshing;
  }

  // drag and drop
  private beginDrag(
    index: number,
    event: PointerEvent,
    source: 'pointer' | 'keyboard',
  ): void {
    const key = this.keyOf(index);
    const selected =
      this.dragSelection && this.isSelected(key) && this.picked.size > 1;
    const keys = selected ? this.orderedSelection() : [key];
    this.drag = {
      keys,
      from: index,
      to: index,
      source,
      started: false,
      x: event.clientX,
      y: event.clientY,
      x0: event.clientX,
      y0: event.clientY,
      group: this.dragGroup,
      accepted: new Map(),
      target: null,
      handle: false,
    };
    window.addEventListener('keydown', this.onDragKey);
  }

  private orderedSelection(): unknown[] {
    const keys = [...this.picked];
    if (this.orderPolicy === 'selection') return keys;
    return keys
      .map((k) => [this.getIndexForKey(k), k] as const)
      .filter(([i]) => i >= 0)
      .sort((a, b) => a[0] - b[0])
      .map(([, k]) => k);
  }

  private readonly onDragKey = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this.drag?.source === 'pointer')
      this.endDrag(true);
  };

  private dropIndex(clientY: number, clientX = 0): number {
    const el = this.viewportEl;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const along = this.vertical ? clientY - rect.top : clientX - rect.left;
    const at = this.findIndexAtOffset(this.scrollOffset + along);
    return Math.max(0, Math.min(this.totalItems, at));
  }

  private moveDrag(event: PointerEvent): void {
    const d = this.drag!;
    d.x = event.clientX;
    d.y = event.clientY;
    if (!d.started) {
      if (Math.hypot(d.x - d.x0, d.y - d.y0) <= this.dragThreshold) return;
      d.started = true;
      this.setAttribute('data-dragging', '');
      this.send('dragstart', { keys: d.keys });
      WarVirtualScroller.dragging = {
        source: this,
        group: d.group,
        keys: d.keys,
      };
    }
    const target = this.listUnder(event.clientX, event.clientY);
    d.target = target;
    if (target && target !== this) {
      const accepted = this.accepts(target, d);
      d.to = accepted ? target.dropIndex(event.clientY, event.clientX) : -1;
    } else if (target === this)
      d.to = this.dropIndex(event.clientY, event.clientX);
    else d.to = -1;
    this.autoSpeed = this.autoScrollFor(event.clientY, event.clientX);
    if (this.autoSpeed && !this.autoFrame) this.autoLoop();
    this.requestUpdate();
  }

  private accepts(
    target: WarVirtualScroller,
    d: NonNullable<WarVirtualScroller['drag']>,
  ): boolean {
    if (d.group !== target.dragGroup || !d.group) return false;
    if (!d.accepted.has(target))
      d.accepted.set(
        target,
        target.acceptDrop?.({
          keys: d.keys,
          items: d.keys.map((k) => this.itemAt(this.getIndexForKey(k))),
          source: this,
        }) ?? true,
      );
    return d.accepted.get(target)!;
  }

  private listUnder(x: number, y: number): WarVirtualScroller | null {
    for (const list of [this, ...WarVirtualScroller.lists]) {
      const r = list.getBoundingClientRect();
      if (
        x >= r.left &&
        x <= r.right &&
        y >= r.top &&
        y <= r.bottom &&
        (r.width || r.height)
      )
        return list;
    }
    return this.drag && this.drag.group === '' ? this : null;
  }

  /** The speed, in pixels per second, near an edge: 0 inside, the maximum at the edge. */
  getAutoScrollSpeed(clientY: number, clientX = 0): number {
    return this.autoScrollFor(clientY, clientX);
  }

  private autoScrollFor(clientY: number, clientX: number): number {
    const r = this.viewportEl?.getBoundingClientRect();
    if (!r || !this.autoScroll) return 0;
    const edge = Math.max(1, this.autoScrollEdge);
    const pos = this.vertical ? clientY - r.top : clientX - r.left;
    const size = this.vertical ? r.height : r.width;
    let speed = 0;
    if (pos < edge) speed = -Math.min(1, (edge - pos) / edge);
    else if (pos > size - edge)
      speed = Math.min(1, (pos - (size - edge)) / edge);
    const cap = this.reduced() ? 0.25 : 1;
    return speed * this.autoScrollSpeed * cap;
  }

  /** Moves the scroll by the auto-scroll speed over the given milliseconds. */
  autoScrollTick(ms: number): void {
    if (!this.autoSpeed) return;
    this.setScroll(this.scrollOffset + (this.autoSpeed * ms) / 1000);
  }

  private autoLoop(): void {
    let last = this.now();
    const step = () => {
      if (!this.drag || !this.autoSpeed) {
        this.autoFrame = 0;
        return;
      }
      const now = this.now();
      this.autoScrollTick(now - last);
      last = now;
      this.autoFrame = 1;
      this.frame(step);
    };
    this.autoFrame = 1;
    this.frame(step);
  }

  private endDrag(cancel: boolean, event?: PointerEvent): void {
    const d = this.drag!;
    this.drag = null;
    this.autoSpeed = 0;
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('keydown', this.onDragKey);
    this.removeAttribute('data-dragging');
    WarVirtualScroller.dragging = null;
    this.requestUpdate();
    if (!d.started) return;
    this.suppressClick = true;
    setTimeout(() => (this.suppressClick = false), 0);
    if (cancel)
      return void this.send('reordercancel', { keys: d.keys, from: d.from });
    if (d.to < 0 || !d.target) return;
    if (d.target !== this) {
      const items = d.keys.map((k) => this.itemAt(this.getIndexForKey(k)));
      if (
        d.target.send(
          'transfer',
          { keys: d.keys, items, index: d.to, source: this },
          true,
        )
      ) {
        this.send('transferred', { keys: d.keys, target: d.target });
        this.picked = new Set(
          [...this.picked].filter((k) => !d.keys.includes(k)),
        );
        if (d.keys.includes(this.focusKey)) this.focusKey = undefined;
      }
      return;
    }
    this.finishReorder(d.keys, d.from, d.to, 'pointer');
    void event;
  }

  private finishReorder(
    keys: unknown[],
    from: number,
    to: number,
    source: string,
  ): void {
    const indices = keys
      .map((k) => this.getIndexForKey(k))
      .filter((i) => i >= 0);
    const below = indices.filter((i) => i < to).length;
    const target = Math.max(0, to - below);
    if (
      indices.length === 1 &&
      (target === from || target === indices[0]) &&
      to === from
    )
      return;
    const detail = { keys, indices, from, to: target, source };
    if (!this.send('beforereorder', detail, true)) return;
    this.send('reorder', detail);
    if (keys.length > 1 || this.picked.has(keys[0])) {
      /* the moved items stay selected */
    }
    this.focusKey = keys.includes(this.keyOf(from))
      ? this.keyOf(from)
      : this.focusKey;
  }

  // keyboard reorder
  private grabbed: { key: unknown; from: number; to: number } | null = null;

  private say(
    key: string,
    fallback: string,
    values: Record<string, number>,
  ): void {
    let text = this.messages?.[key] ?? fallback;
    for (const [name, value] of Object.entries(values))
      text = text.split(`{${name}}`).join(String(value));
    this.speak(text, 'minimal');
  }

  /** Moves one item up or down; keys and buttons share this path. */
  private moveItem(here: number, delta: 1 | -1, source: string): void {
    const total = this.totalItems;
    const to = Math.max(0, Math.min(total - 1, here + delta));
    if (to === here) return;
    this.finishReorder(
      [this.keyOf(here)],
      here,
      to + (to > here ? 1 : 0),
      source,
    );
    this.say('moved', 'Moved to position {position} of {count}', {
      position: to + 1,
      count: total,
    });
    this.setFocus(to);
  }

  private renderMoveButtons(
    i: number,
  ): WarVirtualScrollerTemplateResult | typeof nothing {
    if (!this.reorderable || !this.reorderButtons) return nothing;
    const label = (dir: string): string =>
      this.t(dir === 'up' ? 'moveUp' : 'moveDown', {
        position: i + 1,
        count: this.totalItems,
      });
    return html`<span class="moves" part="move-buttons"
      ><button
        type="button"
        class="move"
        data-move="up"
        ?disabled=${i === 0}
        aria-label=${label('up')}
        @click=${() => this.moveItem(i, -1, 'button')}
      >
        ▲</button
      ><button
        type="button"
        class="move"
        data-move="down"
        ?disabled=${i === this.totalItems - 1}
        aria-label=${label('down')}
        @click=${() => this.moveItem(i, 1, 'button')}
      >
        ▼
      </button></span
    >`;
  }

  private keyboardReorder(event: KeyboardEvent, here: number): boolean {
    if (!this.reorderable) return false;
    const total = this.totalItems;
    const up = event.key === 'ArrowUp' || event.key === 'ArrowLeft';
    const down = event.key === 'ArrowDown' || event.key === 'ArrowRight';
    if (
      ((this.grabKey === 'ctrl-arrow' && event.ctrlKey) ||
        (this.grabKey === 'alt-arrow' && event.altKey)) &&
      (up || down)
    ) {
      event.preventDefault();
      this.moveItem(here, up ? -1 : 1, 'keyboard');
      return true;
    }
    if (this.grabKey === 'space' && event.key === ' ' && !this.grabbed) {
      event.preventDefault();
      this.grabbed = { key: this.keyOf(here), from: here, to: here };
      this.say('grabbed', 'Grabbed item {position} of {count}', {
        position: here + 1,
        count: total,
      });
      return true;
    }
    return this.handleGrabbedKey(event, up, down);
  }

  /** Keys while an item is grabbed. */
  private handleGrabbedKey(
    event: KeyboardEvent,
    up: boolean,
    down: boolean,
  ): boolean {
    const total = this.totalItems;
    const g = this.grabbed;
    if (!g) return false;
    event.preventDefault();
    if (up || down) {
      g.to = Math.max(0, Math.min(total - 1, g.to + (up ? -1 : 1)));
      this.say('moved', 'Moved to position {position} of {count}', {
        position: g.to + 1,
        count: total,
      });
    } else if (event.key === ' ' || event.key === 'Enter') {
      this.grabbed = null;
      this.finishReorder(
        [g.key],
        g.from,
        g.to + (g.to > g.from ? 1 : 0),
        'keyboard',
      );
      this.say('dropped', 'Dropped at position {position} of {count}', {
        position: g.to + 1,
        count: total,
      });
    } else if (event.key === 'Escape') {
      this.grabbed = null;
      this.send('reordercancel', { keys: [g.key], from: g.from });
      this.say(
        'cancelled',
        'Cancelled. Back to position {position} of {count}',
        { position: g.from + 1, count: total },
      );
    }
    return true;
    return true;
  }

  /** The state of selection, focus and anchor as plain, versioned data. */
  getInteractionState(): {
    version: 1;
    selection: { mode: 'keys' | 'all'; keys: unknown[]; exclusions: unknown[] };
    focusedKey: unknown;
    anchorKey: unknown;
  } {
    return {
      version: 1,
      selection: this.getSelection(),
      focusedKey: this.focusKey,
      anchorKey: this.anchorKey,
    };
  }

  /** Restores a saved state; keys that are not loaded yet are waited for. */
  async setInteractionState(
    state: unknown,
    options: { restoreFocus?: boolean; timeout?: number } = {},
  ): Promise<{
    status: 'complete' | 'partial' | 'failed';
    missing: unknown[];
  }> {
    const raw = state as Record<string, unknown> | null;
    if (!raw || typeof raw !== 'object')
      return { status: 'failed', missing: [] };
    const version = (raw.version as number | undefined) ?? 0;
    if (version > 1) return { status: 'failed', missing: [] };
    const selection = (
      version === 0
        ? { mode: 'keys', keys: raw.keys ?? [], exclusions: [] }
        : raw.selection
    ) as { mode: 'keys' | 'all'; keys: unknown[]; exclusions: unknown[] };
    const wanted = selection.mode === 'all' ? [] : selection.keys;
    const deadline = this.now() + (options.timeout ?? 1000);
    let missing = wanted.filter((k) => this.getIndexForKey(k) < 0);
    while (missing.length && this.now() < deadline) {
      await new Promise((done) => setTimeout(done, 20));
      missing = wanted.filter((k) => this.getIndexForKey(k) < 0);
    }
    const present = wanted.filter((k) => !missing.includes(k));
    this.syncSelection();
    if (selection.mode === 'all')
      this.commit(
        { all: true, excluded: new Set(selection.exclusions) },
        'restore',
        [],
      );
    else this.commit({ picked: new Set(present) }, 'restore', present);
    this.anchorKey = raw.anchorKey;
    const focused = raw.focusedKey;
    const at = focused === undefined ? -1 : this.getIndexForKey(focused);
    if (at >= 0) {
      this.focusKey = focused;
      this.focusAt = at;
      this.activeIndex = at;
      if (options.restoreFocus) await this.focusItem(focused);
    }
    return { status: missing.length ? 'partial' : 'complete', missing };
  }

  private renderDragLayer(): WarVirtualScrollerTemplateResult | typeof nothing {
    const d = this.drag;
    if (!d?.started) return nothing;
    return html`<div class="dragpreview" part="drag-preview" aria-hidden="true">
        ${d.keys.length > 1 ? `${d.keys.length}` : this.defaultText(d.from)}
      </div>
      ${
        d.to >= 0 && d.target === this
          ? html`<div
              class="dropline"
              part="drop-indicator"
              data-index=${d.to}
            ></div>`
          : nothing
      }`;
  }

  private renderSelectAll(): WarVirtualScrollerTemplateResult | typeof nothing {
    if (!this.showSelectAll || this.selectionMode !== 'multiple')
      return nothing;
    const count = this.getSelectedCount();
    const state =
      count === 0 ? 'false' : count >= this.totalItems ? 'true' : 'mixed';
    return html`<div
      class="selectall"
      part="select-all"
      role="checkbox"
      tabindex="-1"
      aria-checked=${state}
      aria-label=${(this.messages?.selectAll ?? 'Select all {count} items').replace('{count}', this.totalItems.toLocaleString('en'))}
      @click=${() => (state === 'true' ? this.clearSelection() : this.selectAll())}
    >
      ${count} / ${this.totalItems}
    </div>`;
  }

  private unloaded(i: number): boolean {
    return !!this.fetchRange && !this.src.hasRow(i);
  }

  private content(
    i: number,
    fast: boolean,
  ): WarVirtualScrollerTemplateResult | string {
    if (this.fetchRange && !this.src.hasRow(i)) {
      if (this.src.statusOf(i) === 'error') {
        const retry = () => this.src.retryFailed();
        return (
          this.renderError?.({ index: i, retry }) ??
          html`<span>${this.t('failed')}</span>
            <button type="button" @click=${retry}>${this.t('retry')}</button>`
        );
      }
      return this.skeleton
        ? html`<span
            class="skeleton"
            part="placeholder"
            aria-hidden="true"
          ></span>`
        : (this.renderPlaceholder?.({ index: i }) ?? `Loading ${i + 1}`);
    }
    if (fast) return this.renderPlaceholder?.({ index: i }) ?? '';
    const row = this.rows?.[i];
    if (row?.kind === 'header') return this.headerContent(row, false);
    if (row?.kind === 'footer') return this.footerContent(row);
    if (row && this.tree) return this.nodeContent(row, i);
    if (this.itemTemplate)
      return this.itemTemplate({
        item: this.itemAt(i),
        index: i,
        isFocused: this.focusAt === i && this.focusKey !== undefined,
        isSelected: this.isSelected(this.keyOf(i)),
        isScrolling: this.scrolling || this.flagScrolling,
      });
    return this.renderItem
      ? this.renderItem(this.itemAt(i), row?.source ?? i)
      : this.defaultText(i);
  }

  // accessibility: live regions, announcements, fallbacks, print
  private liveTimer: ReturnType<typeof setTimeout> | undefined;
  private positionTimer: ReturnType<typeof setTimeout> | undefined;
  private loadActive = 0;
  private loadedSince = 0;
  private loadStartLength = 0;
  private lastAriaTotal: number | undefined;
  private didDefault = false;
  private quiet = false;
  private refocus = -1;
  private mql: MediaQueryList | null = null;
  private printing = false;
  private printScroll = 0;
  private found = 0;
  private interactive = false;

  private t(key: string, values: Record<string, string | number> = {}): string {
    let text = virtualScrollerText(
      this.language,
      key,
      values,
      this.messages,
      this.numberingSystem,
    );
    if (this.stressMode !== 'off') {
      text = `[${text}${'~'.repeat(Math.ceil((text.length * this.stressFactor) / 100))}]`;
      if (!this.messages?.[key] && this.language.slice(0, 2) === 'en')
        this.i18nWarn('fallback', `"${key}" comes from the English default`);
    }
    return text;
  }

  private autoIndex = false;
  private indexOrder = new Map<string, number>();

  private indexSource(items: unknown[]): unknown[] {
    if (!this.autoIndex || !this.indexOrder.size || !this.groupBy) return items;
    const by = this.groupBy as (item: unknown, index: number) => unknown;
    const collator =
      this.collator ??
      new Intl.Collator(this.language, { sensitivity: 'base' });
    const text = (item: unknown) =>
      this.getItemText?.(item, 0) ??
      (typeof item === 'string'
        ? item
        : String((item as { name?: unknown } | null)?.name ?? item));
    const rank = (item: unknown) =>
      this.indexOrder.get(String(by(item, 0))) ?? this.indexOrder.size;
    return [...items].sort(
      (a, b) => rank(a) - rank(b) || collator.compare(text(a), text(b)),
    );
  }

  private positionText(range: WarVirtualScrollerRange): string {
    const first = this.pageBase + range.visibleStart + 1;
    const last = this.pageBase + range.visibleEnd;
    const total = this.knownTotal() ?? this.totalItems;
    return (
      this.formatPosition?.(first, last, total) ??
      this.t('indicator', { first, total })
    );
  }

  private applyIndexRail(): void {
    const strategy = this.indexRailStrategy;
    const alphabet = this.indexRailAlphabet;
    if (!strategy && !alphabet) {
      if (this.autoIndex) {
        this.autoIndex = false;
        this.groupBy = null;
        this.indexLabels = null;
      }
      return;
    }
    const lang = this.language;
    const other = this.indexRailOther;
    const text = (item: unknown): string =>
      getVirtualScrollerRailText(item, this.getItemText);
    let labels: string[];
    if (strategy) {
      const run =
        typeof strategy === 'function'
          ? strategy
          : virtualScrollerIndexStrategy(strategy);
      this.groupBy = (item) => {
        const r = run?.(item, text(item)) ?? other;
        return typeof r === 'string' ? r : r.label;
      };
      labels =
        strategy === 'hangul-initial'
          ? [...virtualScrollerHangulLabels, other]
          : strategy === 'kana-row'
            ? [...virtualScrollerKanaRows, other]
            : [];
    } else {
      const letters =
        alphabet === 'auto' || !alphabet
          ? virtualScrollerAlphabet(lang)
          : alphabet;
      const collator =
        this.collator ?? new Intl.Collator(lang, { sensitivity: 'base' });
      this.groupBy = (item) =>
        virtualScrollerBucket(text(item), letters, collator, other);
      labels = [...letters, other];
    }
    this.indexOrder = new Map(labels.map((l, i) => [l, i]));
    this.indexLabels = labels.length ? labels : null;
    this.indexRail = true;
    this.groupSort = 'none';
    this.autoIndex = true;
  }

  private i18nWarn(code: string, message: string): void {
    if (this.stressMode === 'off' || this.i18nSeen.has(code + message)) return;
    this.i18nSeen.add(code + message);
    this.send('i18nwarning', { code, message });
  }
  private readonly i18nSeen = new Set<string>();

  protected override speak(
    message: string,
    level: 'minimal' | 'normal' | 'verbose' = 'normal',
  ): void {
    const order = ['off', 'minimal', 'normal', 'verbose'];
    if (
      !this.announce ||
      this.disableAnnouncements ||
      order.indexOf(this.announceLevel) < order.indexOf(level)
    )
      return;
    this.voice(message, false, 0);
  }

  /** Sends your own message to the live region; errors can be assertive. */
  announceMessage(message: string, assertive = false): void {
    if (!this.disableAnnouncements) this.voice(message, assertive, 0);
  }

  private voice(message: string, assertive: boolean, wait: number): void {
    const flush = () => {
      this.liveTimer = undefined;
      this.send('announce', {
        message,
        politeness: assertive ? 'assertive' : 'polite',
      });
      const el = this.renderRoot?.querySelector<HTMLElement>(
        assertive ? '[data-live="assertive"]' : '[data-live="polite"]',
      );
      if (!el) return;
      if (el.textContent === message) {
        el.textContent = '';
        queueMicrotask(() => (el.textContent = message));
      } else el.textContent = message;
    };
    if (!assertive) clearTimeout(this.liveTimer);
    if (assertive || wait <= 0) flush();
    else this.liveTimer = setTimeout(flush, wait);
  }

  private loadStarted(): void {
    if (this.loadActive === 0 && this.liveTimer === undefined)
      this.loadedSince = 0;
    this.loadActive++;
    if (this.announce && !this.disableAnnouncements)
      this.voice(
        this.t('loadStart'),
        false,
        this.announceThrottleMs ?? this.announcementDebounceMs,
      );
    this.requestUpdate();
  }

  private loadEnded(count: number): void {
    this.loadActive = Math.max(0, this.loadActive - 1);
    this.loadedSince += count;
    if (this.loadActive === 0 && this.announce && !this.disableAnnouncements)
      this.voice(
        this.t('loadDone', {
          count: this.loadedSince,
          total: this.totalItems,
        }),
        false,
        this.announceThrottleMs ?? this.announcementDebounceMs,
      );
    this.requestUpdate();
  }

  private loadFailed(): void {
    this.loadActive = Math.max(0, this.loadActive - 1);
    if (this.announce && !this.disableAnnouncements)
      this.voice(this.t('loadError'), true, 0);
    this.requestUpdate();
  }

  private busy(): boolean {
    return this.loadActive > 0 || this.loading;
  }

  private ariaTotal(): number {
    return this.totalCountMode !== 'known' || !this.totalKnown
      ? -1
      : this.totalItems;
  }

  private accessibleName(): string {
    return this.label || this.getAttribute('aria-label') || '';
  }

  private describedIds(): string {
    return [this.showKeyboardHint ? `${this.uid}-hint` : '', this.describedBy]
      .filter(Boolean)
      .join(' ');
  }

  private keyAlign(): 'auto' | 'center' | 'start' {
    return this.scrollAlignment === 'nearest' ? 'auto' : this.scrollAlignment;
  }

  private matchesShortcut(event: KeyboardEvent): boolean {
    const parts = (this.positionShortcut ?? '').toLowerCase().split('+');
    const key = parts.pop()?.trim();
    return (
      !!key &&
      event.key.toLowerCase() === key &&
      event.ctrlKey === parts.includes('ctrl') &&
      event.shiftKey === parts.includes('shift') &&
      event.altKey === parts.includes('alt') &&
      event.metaKey === (parts.includes('meta') || parts.includes('cmd'))
    );
  }

  private speakPosition(): void {
    const total = this.totalItems;
    const at =
      this.activeIndex >= 0 ? this.activeIndex : this.rangeOf().visibleStart;
    this.voice(
      this.t('positionNow', {
        index: this.pageBase + at + 1,
        total: this.knownTotal() ?? total,
        percent: Math.round(((at + 1) / Math.max(1, total)) * 100),
      }),
      false,
      0,
    );
  }

  private positionSettle(): void {
    if (this.announcePosition !== 'on-settle') return;
    clearTimeout(this.positionTimer);
    this.positionTimer = setTimeout(() => {
      const r = this.rangeOf();
      this.voice(
        this.t('positionRange', {
          from: this.pageBase + r.visibleStart + 1,
          to: this.pageBase + r.visibleEnd,
          total: this.knownTotal() ?? this.totalItems,
        }),
        false,
        0,
      );
    }, this.positionSettleMs);
  }

  private collated(c: Intl.Collator, text: string, query: string): boolean {
    if (this.typeaheadMatchMode === 'startsWith')
      return c.compare(text.slice(0, query.length), query) === 0;
    for (let i = 0; i + query.length <= text.length; i++)
      if (c.compare(text.slice(i, i + query.length), query) === 0) return true;
    return false;
  }

  /** Moves focus to the first control after (1) or before (-1) the feed. */
  private leaveFeed(direction: 1 | -1): void {
    const found = [
      ...this.ownerDocument.querySelectorAll<HTMLElement>(
        'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]',
      ),
    ].filter((el) => !this.contains(el) && el.tabIndex >= 0);
    const side =
      direction > 0
        ? Node.DOCUMENT_POSITION_FOLLOWING
        : Node.DOCUMENT_POSITION_PRECEDING;
    const hits = found.filter((el) => this.compareDocumentPosition(el) & side);
    (direction > 0 ? hits[0] : hits.at(-1))?.focus();
  }

  private lastDir: 'ltr' | 'rtl' = 'ltr';
  private dirWatch: MutationObserver | null = null;
  private readonly onDirMutation = (): void => {
    const next = this.resolvedDir;
    if (next === this.lastDir) return;
    const logical = this.scrollOffset;
    this.lastDir = next;
    this.axisKey = '';
    this.send('dirchange', { dir: next });
    this.requestUpdate();
    void this.updateComplete.then(() => {
      this.setScroll(this.preservePositionOnDirChange ? logical : 0);
      this.send('scrollcomplete', { cause: 'dir', offset: this.scrollOffset });
    });
  };

  private readonly onMotion = (): void => {
    this.requestUpdate();
    this.send('motionchange', { reduced: this.reduced() });
  };

  private readonly onBeforePrint = (): void => {
    this.printScroll = this.scrollOffset;
    this.printing = true;
    this.send('beforeprint', { mode: this.printMode });
    this.requestUpdate();
  };

  private readonly onAfterPrint = (): void => {
    if (!this.printing) return;
    this.printing = false;
    this.requestUpdate();
    void this.updateComplete.then(() => {
      this.setScroll(this.printScroll);
      if (this.focusInside && this.focusKey !== undefined)
        void this.focusItem(this.focusKey);
      this.send('afterprint', { offset: this.printScroll });
    });
  };

  /** Draws the printable markup at once, as `beforeprint` does. */
  async renderForPrint(): Promise<boolean> {
    await this.beforePrintHook?.();
    this.onBeforePrint();
    return this.updateComplete;
  }

  /** Ends the printable view and brings the scroll position back. */
  endPrint(): void {
    this.onAfterPrint();
  }

  private printSpan(): { from: number; to: number; truncated: boolean } {
    const total = this.totalItems;
    const r = this.rangeOf();
    let [from, to] =
      this.printMode === 'visible'
        ? [r.visibleStart, r.visibleEnd]
        : this.printMode === 'custom-range' && this.printRange
          ? this.printRange
          : [0, total];
    from = Math.max(0, Math.min(total, from));
    to = Math.max(from, Math.min(total, to));
    if ((this.printMode as string) === 'all')
      return { from, to, truncated: false };
    const cap = from + Math.max(1, this.printMaxItems);
    return { from, to: Math.min(to, cap), truncated: to > cap };
  }

  private renderPrint(): WarVirtualScrollerTemplateResult | typeof nothing {
    if (!this.printing) return nothing;
    const { from, to, truncated } = this.printSpan();
    const rows = Array.from({ length: to - from }, (_, k) => from + k);
    const note = truncated
      ? html`<p class="printnote">
          ${this.t('printTruncated', { max: this.printMaxItems, total: this.totalItems })}
        </p>`
      : nothing;
    if (this.layout === 'grid') {
      const cols = Array.from({ length: this.columnCount }, (_, c) => c);
      const head = rows.filter((r) => r < this.headerRows);
      const body = rows.filter((r) => r >= this.headerRows);
      const line = (r: number, tag: 'th' | 'td') =>
        html`<tr>
          ${cols.map((c) => (tag === 'th' ? html`<th scope="col">${this.renderCell?.(r, c) ?? `${r},${c}`}</th>` : html`<td>${this.renderCell?.(r, c) ?? `${r},${c}`}</td>`))}
        </tr>`;
      return html`<div class="printout" part="print">
        <table>
          <thead class="printhead">
            ${head.map((r) => line(r, 'th'))}
          </thead>
          <tbody>
            ${body.map((r) => line(r, 'td'))}
          </tbody>
        </table>
        ${note}
      </div>`;
    }
    if (this.role === 'grid')
      return html`<div class="printout" part="print">
        <table>
          <tbody>
            ${rows.map(
              (i) =>
                html`<tr data-print=${i}>
                  <td>${this.content(i, false)}</td>
                </tr>`,
            )}
          </tbody>
        </table>
        ${note}
      </div>`;
    return html`<div class="printout" part="print">
      <ol start=${from + 1}>
        ${rows.map((i) => html`<li data-print=${i}>${this.content(i, false)}</li>`)}
      </ol>
      ${note}
    </div>`;
  }

  private allShown(): boolean {
    return (
      !this.fetchRange &&
      this.totalItems <= this.renderAllThreshold &&
      (this.virtualization === 'off' ||
        (this.showAll && this.fallbackStrategy === 'render-all'))
    );
  }

  private shownRange(): WarVirtualScrollerRange {
    const r = this.rangeOf();
    return this.allShown() ? { ...r, start: 0, end: this.totalItems } : r;
  }

  private readonly toggleAll = (): void => {
    this.showAll = !this.showAll;
    this.send('fallbackchange', {
      strategy: this.fallbackStrategy,
      showAll: this.showAll,
    });
    void this.updateComplete.then(() => {
      if (this.focusInside && this.focusKey !== undefined)
        void this.focusItem(this.focusKey);
    });
  };

  private readonly onSearchInput = (event: Event): void => {
    const query = (event.target as HTMLInputElement).value.trim();
    const collator = new Intl.Collator(this.language, { sensitivity: 'base' });
    let first = -1;
    this.found = 0;
    if (query)
      for (let i = 0; i < this.totalItems; i++) {
        const text =
          this.getItemText?.(this.itemAt(i), i) ?? this.defaultText(i);
        if (this.collated(collator, text, query)) {
          this.found++;
          if (first < 0) first = i;
        }
      }
    if (first >= 0) {
      this.activeIndex = first;
      void this.scrollToIndex(first, 'center');
    }
    this.voice(this.t('searchResult', { count: this.found }), false, 0);
    this.requestUpdate();
  };

  private renderFallback(): WarVirtualScrollerTemplateResult | typeof nothing {
    const strategy = this.fallbackStrategy;
    if (!strategy || this.fetchRange) return nothing;
    const big = this.totalItems > this.renderAllThreshold;
    return html`<div class="fallback" part="fallback">
      ${
        strategy === 'render-all'
          ? html`<button
                type="button"
                class="fallbacktoggle"
                aria-pressed=${String(this.allShown())}
                aria-describedby=${big ? `${this.uid}-big` : nothing}
                ?disabled=${big}
                @click=${this.toggleAll}
              >
                ${this.t('showAll')}
              </button>
              ${
                big
                  ? html`<span id="${this.uid}-big"
                      >${this.t('showAllTooLarge')}</span
                    >`
                  : nothing
              }`
          : nothing
      }
      ${
        strategy === 'search-box' || big
          ? html`<input
                type="search"
                class="fallbacksearch"
                aria-label=${this.t('search')}
                @input=${this.onSearchInput}
              /><span class="fallbackcount" role="status"
                >${this.found ? this.t('searchResult', { count: this.found }) : ''}</span
              >`
          : nothing
      }
    </div>`;
  }

  private renderFound(
    indices: number[],
  ): WarVirtualScrollerTemplateResult | typeof nothing {
    const total = this.totalItems;
    if (
      this.fallbackStrategy !== 'hidden-until-found' ||
      this.fetchRange ||
      total > this.renderAllThreshold
    )
      return nothing;
    const mounted = new Set(indices);
    const out: WarVirtualScrollerTemplateResult[] = [];
    for (let i = 0; i < total; i++)
      if (!mounted.has(i))
        out.push(
          html`<div
            class="found"
            hidden="until-found"
            data-found=${i}
            @beforematch=${() => this.onFound(i)}
          >
            ${this.getItemText?.(this.itemAt(i), i) ?? this.defaultText(i)}
          </div>`,
        );
    return html`${out}`;
  }

  private onFound(index: number): void {
    this.activeIndex = index;
    this.send('fallbackchange', { strategy: 'hidden-until-found', index });
    void this.scrollToIndex(index, 'center').then(() =>
      this.focusItem(this.keyOf(index)),
    );
  }

  private renderTrack(): WarVirtualScrollerTemplateResult | typeof nothing {
    if (!this.customScrollbar) return nothing;
    return html`<div
      class="track"
      part="scrollbar track"
      aria-hidden="true"
      @pointerdown=${this.onTrack}
    >
      <div class="thumb" part="thumb"></div>
    </div>`;
  }

  private readonly onTrack = (event: PointerEvent): void => {
    const track = event.currentTarget as HTMLElement;
    const box = track.getBoundingClientRect();
    const move = (e: MouseEvent) => {
      const ratio = Math.max(
        0,
        Math.min(1, (e.clientY - box.top) / Math.max(1, box.height)),
      );
      this.setScroll(
        ratio * Math.max(0, this.getTotalSize() - this.viewportSize),
      );
    };
    move(event);
    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
  };

  private a11yUpdated(changed: PropertyValues): void {
    if (this.refocus >= 0) {
      const at = this.refocus;
      this.refocus = -1;
      const el = this.renderRoot.querySelector<HTMLElement>(
        `[data-index="${at}"]`,
      );
      if (el && (this.renderRoot as ShadowRoot).activeElement !== el)
        el.focus({ preventScroll: true });
    }
    this.applyA11yStyles();
    if (!this.didName) {
      this.didName = true;
      if (!this.accessibleName() && !this.labelledBy)
        this.warn(
          'no-accessible-name',
          'the list has no accessible name; set label, labelled-by or aria-label',
        );
    }
    if (changed.has('activeIndex')) {
      const previous = changed.get('activeIndex') as number | undefined;
      if (this.quiet) this.quiet = false;
      else if (previous !== undefined && previous !== this.activeIndex)
        this.send('activeindexchange', {
          index: this.activeIndex,
          previous,
        });
    }
    if (changed.has('error') && this.error)
      this.voice(this.t('loadError'), true, 0);
    const total = this.totalItems;
    const aria = this.ariaTotal();
    if (this.lastAriaTotal === -1 && aria >= 0) {
      this.send('totalcountresolved', { total: aria });
      if (this.announce && !this.disableAnnouncements)
        this.voice(
          this.t('totalResolved', { total: aria }),
          false,
          this.announceThrottleMs ?? this.announcementDebounceMs,
        );
    }
    this.lastAriaTotal = aria;
    if (this.focusAt >= total && total > 0) {
      this.setFocus(total - 1);
      if (this.focusInside) void this.focusItem(this.keyOf(total - 1));
    }
  }

  /** Motion, scrollbar, rail and thumb styles. */
  private applyA11yStyles(): void {
    this.toggleAttribute(
      'data-reduced-motion',
      this.reduced() || this.placeholderAnimation === 'none',
    );
    this.toggleAttribute('data-custom-scrollbar', this.customScrollbar);
    const port = this.viewportEl;
    if (port) {
      port.style.setProperty('scrollbar-gutter', this.scrollbarGutter);
      const insets = this.getViewportInsets();
      const onBar = this.indexPosition === 'start' ? insets.start : insets.end;
      this.style.setProperty('--war-vs-rail-inset', `${onBar}px`);
    }
    if (this.stressMode !== 'off')
      for (const item of this.renderRoot.querySelectorAll<HTMLElement>('.item'))
        for (const inner of item.querySelectorAll<HTMLElement>('[style]'))
          if (inner.style.left || inner.style.right)
            this.i18nWarn(
              'physical-style',
              'an item uses left or right instead of logical properties',
            );
    this.style.setProperty('--war-vs-target', `${this.minTargetSize}px`);
    const thumb = this.renderRoot.querySelector<HTMLElement>('.thumb');
    if (thumb) {
      const total = Math.max(1, this.getTotalSize());
      const view = this.viewportSize;
      const size = Math.max(this.minTargetSize, (view / total) * view);
      const room = Math.max(0, view - size);
      const max = Math.max(1, total - view);
      thumb.style.setProperty('height', `${Math.min(view, size)}px`);
      thumb.style.setProperty(
        'transform',
        `translateY(${Math.min(1, this.scrollOffset / max) * room}px)`,
      );
    }
  }

  private didName = false;

  private effectiveRole(): string {
    return this.selectionMode !== 'none' && this.role === 'list'
      ? 'listbox'
      : this.role;
  }

  private rowRole(i: number): string {
    const kind = this.rows?.[i]?.kind;
    if (this.tree) return 'treeitem';
    if (kind === 'header') return 'presentation';
    if (kind === 'footer') return 'presentation';
    if (this.itemRole !== 'listitem') return this.itemRole;
    if (this.role === 'feed') return 'article';
    return this.selectionMode !== 'none' ? 'option' : this.itemRole;
  }

  private readonly onViewportClick = (event: MouseEvent): void => {
    if (
      this.swipeOpen !== undefined &&
      !(event.target as HTMLElement).closest('.swipeactions')
    ) {
      this.swipeOpen = undefined;
      this.requestUpdate();
    }
    if ((event.target as HTMLElement).closest('.swipeactions')) return;
    if (this.suppressClick) {
      this.suppressClick = false;
      return;
    }
    this.onClick(event);
    if (this.selectionMode !== 'none') this.onItemClick(event);
  };

  private renderRefresh(): WarVirtualScrollerTemplateResult | typeof nothing {
    if (!this.pullToRefresh || (!this.pullState?.dy && !this.refreshing))
      return nothing;
    const pull = this.pullState?.dy ?? 0;
    return html`<div
      class="refresh"
      part="refresh-indicator"
      role="status"
      ?data-ready=${pull >= this.pullThreshold}
      ?data-refreshing=${this.refreshing}
    >
      ${
        this.renderRefreshIndicator?.({ pull, refreshing: this.refreshing }) ??
        (this.refreshing
          ? (this.messages?.refreshing ?? 'Refreshing')
          : pull >= this.pullThreshold
            ? (this.messages?.release ?? 'Release to refresh')
            : (this.messages?.pull ?? 'Pull to refresh'))
      }
    </div>`;
  }

  private readonly onClick = (event: MouseEvent): void => {
    const node = (event.target as HTMLElement).closest<HTMLElement>(
      '.item[data-kind="header"]',
    );
    if (!node || !this.collapsible) return;
    const row = this.rows?.[Number(node.dataset.index)];
    if (row) this.toggleGroup(virtualScrollerGroupId(row.path));
  };

  private footerContent(
    row: WarVirtualScrollerRow,
  ): WarVirtualScrollerTemplateResult | string {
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
  ): WarVirtualScrollerTemplateResult | string {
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
    }${body}${busy ? html` <span class="spin" role="status">${this.t('loading')}</span>` : nothing}${
      failed
        ? html` <button type="button" @click=${() => this.retryLoad(row.key)}>
            ${this.t('retry')}
          </button>`
        : nothing
    }`;
  }

  // theming, skin, density, class hooks (A10)
  private flagScrolling = false;
  private flagTimer: ReturnType<typeof setTimeout> | undefined;
  private appliedTokens = new Set<string>();
  private ownedClasses = new WeakMap<Element, string[]>();
  private lastTheme = '';
  private lastFallback = '';
  private lastDensityName = '';
  private autoItemSize: number | null = null;
  private densityTouched = false;
  private warnedStyle = new Set<string>();
  private errorRetries = 0;

  /** The theme in effect: `auto` resolves through prefers-color-scheme. */
  get resolvedTheme(): 'light' | 'dark' | 'high-contrast' {
    if (this.theme !== 'auto') return this.theme;
    return typeof matchMedia === 'function' &&
      matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  /** The scrollbar in effect after the native fallback is applied. */
  get resolvedScrollbar(): 'native' | 'overlay' {
    if (this.scrollbar === 'native') return 'native';
    if (this.scrollbar === null)
      return this.customScrollbar ? 'overlay' : 'native';
    const forced =
      typeof matchMedia === 'function' &&
      matchMedia('(forced-colors: active)').matches;
    return forced || this.forcedColors === 'active' ? 'native' : 'overlay';
  }

  private markScrolling(): void {
    this.flagScrolling = true;
    this.toggleAttribute('data-scrolling', true);
    clearTimeout(this.flagTimer);
    this.flagTimer = undefined;
    this.flagTimer = setTimeout(
      () => this.endScroll(),
      this.nativeScrollEnd === 'on'
        ? 1000
        : Math.max(0, this.scrollSettleDelay),
    );
    this.applyClassHooks();
  }

  private endScroll(): void {
    clearTimeout(this.flagTimer);
    this.flagTimer = undefined;
    if (!this.flagScrolling) return;
    this.flagScrolling = false;
    this.scrollDir = 0;
    this.fullRows.clear();
    this.toggleAttribute('data-scrolling', false);
    this.applyClassHooks();
    this.send('scrollend', { offset: this.scrollOffset });
    this.requestUpdate();
  }

  private readonly onScrollEnd = (): void => {
    if (this.nativeScrollEnd !== 'off') this.endScroll();
  };

  // groups, container reflow and animated resizes (A03 follow-up)
  private lastBulkMs = 0;
  private bulkAnchor: { key: unknown; screen: number; after: number } | null =
    null;
  private staleKeys = new Set<unknown>();
  private transitions = 0;
  private heldResizes = new Map<number, number>();
  private transitionFallback: ReturnType<typeof setTimeout> | undefined;

  /** How long the last expand-all or collapse-all took. */
  getLastBulkMs(): number {
    return this.lastBulkMs;
  }

  /**
   * The row that keeps its screen place when a group toggles: the header,
   * unless the whole group lies above the viewport, then the first visible row.
   */
  private groupAnchor(key: unknown): unknown {
    const header = `h:${String(key)}`;
    this.rebuild();
    const rows = this.rows;
    if (!rows) return header;
    const at = this.keysByIndex.indexOf(header);
    if (at < 0) return header;
    let end = at + 1;
    while (end < rows.length && rows[end]?.kind !== 'header') end++;
    const view = this.rangeOf().visibleStart;
    if (end <= view && rows[view]) return this.keysByIndex[view];
    return header;
  }

  private reestimate(previous: number, width: number): void {
    const mode = this.reestimateOnResize;
    if (mode === 'none') return;
    if (mode === 'scale-by-width-ratio') {
      const ratio = previous / width;
      for (const [key, size] of [...this.measured]) {
        if (this.staleKeys.has(key)) continue;
        this.measured.set(key, Math.max(1, Math.round(size * ratio)));
        this.staleKeys.add(key);
      }
      this.axisKey = '';
      this.requestUpdate();
      return;
    }
    if (this.measureItems) this.invalidateAll();
  }

  private readonly onTransitionStart = (): void => {
    if (this.animatedResizeMode !== 'settle-on-transitionend') return;
    this.transitions++;
    clearTimeout(this.transitionFallback);
    this.transitionFallback = setTimeout(
      () => this.flushHeld(),
      Math.max(0, this.transitionTimeout),
    );
  };

  private readonly onTransitionEnd = (): void => {
    if (this.animatedResizeMode !== 'settle-on-transitionend') return;
    this.transitions = Math.max(0, this.transitions - 1);
    if (this.transitions === 0) this.flushHeld();
  };

  private flushHeld(): void {
    clearTimeout(this.transitionFallback);
    this.transitionFallback = undefined;
    this.transitions = 0;
    if (!this.heldResizes.size) return;
    const batch = [...this.heldResizes];
    this.heldResizes.clear();
    this.measureBatch(batch);
  }

  /** Applies sizes seen by the observer: per frame, or held until the transition ends. */
  private applyResize(batch: [number, number][]): void {
    if (!batch.length) return;
    if (
      this.animatedResizeMode === 'settle-on-transitionend' &&
      this.transitions > 0
    ) {
      for (const [index, size] of batch) this.heldResizes.set(index, size);
      return;
    }
    this.measureBatch(batch);
  }

  /** Called by the resize observer, and by tests that have no observer. */
  handleResizeEntries(batch: [number, number][]): void {
    this.applyResize(batch);
  }

  // developer experience (A14)
  private devOnce = new Set<string>();
  private devUnbounded = false;
  private devTimer: ReturnType<typeof setTimeout> | undefined;
  private frozen = new Map<unknown, number>();
  private sizeHistory = new Map<unknown, { size: number; at: number }[]>();
  private measuredAt = new Map<unknown, number>();
  private providerStop: (() => void) | null = null;
  private lastRangeDetail: WarVirtualScrollerRange | null = null;
  private detDone = false;

  private devWarn(
    code: devKit.WarDevWarningCodeName,
    message: string,
    payload: Record<string, unknown> = {},
    once = false,
  ): void {
    const local = { onDevWarning: this.onDevWarning ?? undefined };
    if (devKit.isDevWarningSilenced(code, local)) return;
    if (once) {
      if (this.devOnce.has(code)) return;
      this.devOnce.add(code);
    }
    const warning = devKit.makeDevWarning(code, message, payload);
    this.send('devwarning', warning);
    devKit.dispatchDevWarning(warning, local);
  }

  private reportDuplicate(): void {
    if (devKit.isDevWarningSilenced('DUPLICATE_KEY')) return;
    const seen = new Map<unknown, number>();
    for (let i = 0; i < this.keysByIndex.length; i++) {
      const key = this.keysByIndex[i];
      const first = seen.get(key);
      if (first !== undefined) {
        this.devWarn('DUPLICATE_KEY', `duplicate key ${String(key)}`, {
          key,
          indices: [first, i],
        });
        return;
      }
      seen.set(key, i);
    }
  }

  private watchSize(key: unknown, index: number, slot: number): void {
    const silent =
      devKit.isDevWarningSilenced('UNSTABLE_SIZE') &&
      devKit.isDevWarningSilenced('RESIZE_LOOP');
    if (silent) return;
    const history = this.sizeHistory.get(key) ?? [];
    history.push({ size: slot, at: Date.now() });
    if (history.length > 8) history.shift();
    this.sizeHistory.set(key, history);
    const sizes = history.map((h) => h.size);
    if (devKit.alternations(sizes) >= 4 - 2) {
      this.frozen.set(key, Math.max(...sizes));
      this.measured.set(key, Math.max(...sizes));
      this.axisKey = '';
      this.devWarn('RESIZE_LOOP', `row ${index} keeps changing size`, {
        index,
        key,
        history: history.map((h) => ({ ...h })),
      });
    } else if (
      devKit.changeCount(sizes) >= Math.max(2, this.sizeStabilityThreshold)
    ) {
      this.devWarn('UNSTABLE_SIZE', `row ${index} size is unstable`, {
        index,
        key,
        history: history.map((h) => ({ ...h })),
      });
    }
  }

  private devWillUpdate(changed: PropertyValues): void {
    if (changed.has('items')) {
      this.frozen.clear();
      this.sizeHistory.clear();
    }
    if (this.deterministic && !this.detDone) {
      this.detDone = true;
      if (this.initialItemSizes && !this.itemSizes)
        this.itemSizes = this.initialItemSizes;
      this.send('warning', { code: 'deterministic-hint' });
    }
  }

  private devUpdated(changed: PropertyValues): void {
    if (this.perfDestroyed) return;
    if (
      changed.has('items') &&
      !this.getItemKey &&
      this.list?.length &&
      typeof this.list[0] === 'object' &&
      this.list[0] !== null
    )
      this.devWarn(
        'MISSING_KEY',
        'items are objects but getItemKey is not set',
        {},
        true,
      );
    if (changed.has('measurementProvider')) this.applyProvider();
    if (
      this.viewportEl &&
      (changed.has('height') ||
        changed.has('items') ||
        !this.devOnce.has('checked'))
    ) {
      this.devOnce.add('checked');
      clearTimeout(this.devTimer);
      if (
        !devKit.isDevWarningSilenced('ZERO_SIZE_VIEWPORT') ||
        !devKit.isDevWarningSilenced('UNBOUNDED_VIEWPORT')
      )
        this.devTimer = setTimeout(() => this.devLayoutCheck(), 0);
    }
    const next = this.getVisibleRange();
    this.lastRangeDetail = next;
    for (const band of this.shadowRoot?.querySelectorAll<HTMLElement>(
      '.band',
    ) ?? []) {
      const from = Number(band.dataset.from);
      const to = Number(band.dataset.to);
      const top = this.offsetOf(from) - this.scrollOffset;
      band.style.setProperty('top', `${top}px`);
      band.style.setProperty(
        'height',
        `${this.offsetOf(to) - this.offsetOf(from)}px`,
      );
    }
  }

  /** Subscribes to the measurement provider. */
  private applyProvider(): void {
      this.providerStop?.();
      this.providerStop = null;
      const provider = this.measurementProvider;
      if (provider) {
        this.height = provider.viewportSize;
        const apply = (changes: [number, number][]): void =>
          this.measureBatch(changes);
        this.providerStop = provider.subscribe(apply);
        const range = this.rangeOf();
        const initial: [number, number][] = [];
        for (let i = range.start; i < range.end; i++)
          initial.push([i, provider.getSize(i)]);
        apply(initial);
      }
  }

  private devLayoutCheck(): void {
    if (this.perfDestroyed || !this.isConnected || !this.viewportEl) return;
    const style = this.view.getComputedStyle(this);
    const hidden =
      style.display === 'none' ||
      !this.visible ||
      !!this.closest('details:not([open])');
    if (hidden) return;
    const payload = {
      path: devKit.elementPath(this),
      display: style.display,
      height: this.height,
      overflow: this.view.getComputedStyle(this.viewportEl).overflowY,
    };
    if (this.height <= 0)
      this.devWarn('ZERO_SIZE_VIEWPORT', 'the scroller has no height', payload);
    const total = this.getTotalSize();
    const unbounded =
      this.height >= total && this.totalItems > this.devSafetyCap;
    if (unbounded !== this.devUnbounded) {
      this.devUnbounded = unbounded;
      if (unbounded) {
        this.devWarn(
          'UNBOUNDED_VIEWPORT',
          `the viewport fits all ${this.totalItems} items; rendering is clamped to ${this.devSafetyCap}`,
          { ...payload, total },
        );
        this.requestUpdate();
      }
    }
  }

  private renderOverlay(): WarVirtualScrollerTemplateResult | typeof nothing {
    if (!this.debugOverlay) return nothing;
    const range = this.rangeOf();
    return html`<div class="overlay" part="debug-overlay" aria-hidden="true">
      ${
        this.showRangeBands
          ? html`<span
                class="band"
                data-band="overscan"
                data-from=${range.start}
                data-to=${range.end}
              ></span
              ><span
                class="band"
                data-band="visible"
                data-from=${range.visibleStart}
                data-to=${range.visibleEnd}
              ></span>`
          : nothing
      }
      ${
        this.showHud
          ? html`<span class="overlay-hud" data-position=${this.hudPosition}
              >${range.start}-${range.end} ·
              ${range.visibleStart}-${range.visibleEnd}</span
            >`
          : nothing
      }
    </div>`;
  }

  /** Every cached size, as a copy. */
  getSizeCacheSnapshot(): {
    index: number;
    key: unknown;
    size: number;
    source: 'measured' | 'estimated';
    measuredAt: number | null;
  }[] {
    this.rebuild();
    const out: ReturnType<WarVirtualScroller['getSizeCacheSnapshot']> = [];
    for (let i = 0; i < this.totalItems; i++) {
      const key = this.keyOf(i);
      const known = this.measured.get(key);
      if (known === undefined && i >= 2000) break;
      out.push({
        index: i,
        key,
        size: known ?? this.estimate(),
        source: known === undefined ? 'estimated' : 'measured',
        measuredAt:
          known === undefined ? null : (this.measuredAt.get(key) ?? null),
      });
    }
    return out;
  }

  /** Forgets every measured size. */
  resetSizeCache(): void {
    this.measuredAt.clear();
    this.invalidateAll();
  }

  /** The state a bug report needs; items are left out unless asked for. */
  exportDebugSnapshot(
    options: { includeItems?: boolean } = {},
  ): devKit.WarDebugSnapshot {
    const range = this.getVisibleRange();
    return {
      snapshotVersion: 1,
      count: this.totalItems,
      itemSize: this.itemSize,
      overscan: this.overscan,
      height: this.height,
      scrollOffset: this.scrollOffset,
      orientation: this.orientation,
      range: { start: range.start, end: range.end },
      sizes: [...this.measured],
      ...(options.includeItems ? { items: [...(this.items ?? [])] } : {}),
    };
  }

  /** Rebuilds the state of a snapshot; items become plain placeholders. */
  importDebugSnapshot(data: unknown): void {
    const snapshot = devKit.readDebugSnapshot(data);
    this.itemSize = snapshot.itemSize;
    this.overscan = snapshot.overscan;
    this.height = snapshot.height;
    this.orientation = snapshot.orientation as 'vertical' | 'horizontal';
    this.items =
      snapshot.items ?? Array.from({ length: snapshot.count }, (_, i) => i);
    this.measured = new Map(snapshot.sizes);
    this.axisKey = '';
    this.requestUpdate();
    void this.updateComplete.then(() => this.setScroll(snapshot.scrollOffset));
  }

  /** Warning configuration, shared by every scroller. */
  static readonly dev = {
    configureWarDevWarnings: devKit.configureWarDevWarnings,
    defaults: devKit.WAR_VIRTUAL_DEFAULTS,
    codes: devKit.WarDevWarningCode,
    createMockMeasurer: devKit.createMockMeasurer,
    WarDevWarningError: devKit.WarDevWarningError,
    fixtureRegistry: devKit.fixtureRegistry,
    toHaveRenderedRange: devKit.toHaveRenderedRange,
    toNotRenderIndex: devKit.toNotRenderIndex,
    getRenderedIndices: devKit.getRenderedIndices,
  };

  // scroll containers and environment support (A12)
  private targetKind: 'element' | 'window' | 'parent' = 'element';
  private targetEl: HTMLElement | null = null;
  private targetSize = 0;
  private targetDirty = true;
  private targetCleanup: (() => void) | null = null;
  private targetWarned = false;
  private envListeners: perfKit.WarVirtualScrollerListenerInfo[] = [];
  private visible = true;
  private queuedJump: {
    index: number;
    options: WarVirtualScrollerScrollOptions;
  } | null = null;
  private containerW = 0;
  private containerH = 0;
  private resizeTimer: ReturnType<typeof setTimeout> | undefined;
  private hostWatch: ResizeObserver | null = null;
  private reachedEnd = false;
  private breakpoint: number | null = null;
  private orientationNow = '';
  private dprWatch: { query: MediaQueryList; handler: () => void } | null =
    null;
  private scrollWrites = 0;
  private blankFrames = 0;
  private checkedFrames = 0;
  private fallbackSeen = new Set<string>();
  private savedOffset: number | null = null;
  private hydrated = true;
  private didHydrate = false;
  private boundaryWheel: ((event: WheelEvent) => void) | null = null;
  private lastRenderMode = 'virtual';
  private staticTruncated = false;

  /** The space at the start that a sticky header or overlay covers. */
  get scrollInsetStart(): number {
    return this.scrollPaddingStart;
  }
  set scrollInsetStart(value: number) {
    this.scrollPaddingStart = this.clampInset(value);
  }

  /** The space at the end that a fixed overlay covers. */
  get scrollInsetEnd(): number {
    return this.scrollPaddingEnd;
  }
  set scrollInsetEnd(value: number) {
    this.scrollPaddingEnd = this.clampInset(value);
  }

  private clampInset(value: number): number {
    if (value >= 0) return value;
    this.send('warning', { code: 'negative-inset', value });
    return 0;
  }

  /** The element that scrolls: the viewport, the window or the parent. */
  getScrollElement(): Element | Window | null {
    if (this.targetKind === 'window') return this.view;
    return this.targetEl ?? this.viewportEl;
  }

  /** The window that owns this element; a popout or iframe has its own. */
  private get view(): Window & typeof globalThis {
    return (this.environment?.window ??
      this.ownerDocument?.defaultView ??
      (typeof window === 'undefined' ? ({} as Window) : window)) as Window &
      typeof globalThis;
  }

  private isElement(value: unknown): value is HTMLElement {
    return (
      typeof value === 'object' &&
      value !== null &&
      (value as Node).nodeType === 1
    );
  }

  /** Walks up through shadow roots to the nearest ancestor that scrolls. */
  private nearestScroller(): HTMLElement | null {
    let node: Node | null =
      this.parentNode ?? (this.getRootNode() as ShadowRoot).host;
    while (node) {
      if (this.isElement(node)) {
        const overflow = this.view.getComputedStyle(node).overflowY;
        if (
          overflow === 'auto' ||
          overflow === 'scroll' ||
          overflow === 'overlay'
        )
          return node;
      }
      node = node.parentNode ?? (node as ShadowRoot).host ?? null;
    }
    return null;
  }

  private resolveTarget(): {
    kind: 'element' | 'window' | 'parent';
    el: HTMLElement | null;
  } {
    if (this.renderMode === 'static') return { kind: 'element', el: null };
    const raw =
      this.scrollTarget ??
      (this.scrollParent === 'window' ? 'window' : 'element');
    if (raw === 'element') return { kind: 'element', el: null };
    if (raw === 'window') return { kind: 'window', el: null };
    let found: HTMLElement | null = null;
    if (raw === 'auto') {
      const near = this.nearestScroller();
      return near ? { kind: 'parent', el: near } : { kind: 'window', el: null };
    }
    if (typeof raw === 'string') {
      const root = this.getRootNode() as ParentNode;
      found =
        root.querySelector?.<HTMLElement>(raw) ??
        this.ownerDocument.querySelector<HTMLElement>(raw);
    } else if (typeof raw === 'function') found = raw();
    else if (this.isElement(raw)) found = raw;
    else found = raw.current;
    if (found && found.isConnected) return { kind: 'parent', el: found };
    if (!this.targetWarned) {
      this.targetWarned = true;
      this.send('warning', { code: 'scroll-parent-unresolved' });
    }
    return { kind: 'element', el: null };
  }

  /** Binds the scroll listener to the target and reports the switch. */
  private syncTarget(): void {
    const next = this.resolveTarget();
    if (next.kind === this.targetKind && next.el === this.targetEl) return;
    const from = this.targetKind;
    const anchor = this.getAnchor();
    this.targetCleanup?.();
    this.targetCleanup = null;
    this.envListeners = [];
    this.targetKind = next.kind;
    this.targetEl = next.el;
    this.toggleAttribute('data-target', next.kind !== 'element');
    const win = this.view;
    if (next.kind !== 'element') {
      const source: EventTarget = next.el ?? win;
      const handler = (): void => this.readTarget();
      source.addEventListener('scroll', handler, { passive: true });
      this.envListeners.push({
        target: next.kind === 'window' ? 'window' : 'parent',
        type: 'scroll',
        passive: true,
      });
      this.targetCleanup = () => source.removeEventListener('scroll', handler);
    }
    if (next.el) this.send('scrollparentresolved', { element: next.el });
    this.readTarget();
    this.syncOverscrollTarget();
    if (anchor.index >= 0 && this.totalItems)
      this.setScroll(this.offsetOf(anchor.index) - anchor.offset);
    this.send('scrolltargetchange', {
      from,
      to: next.kind,
      anchorIndex: anchor.index,
    });
    this.requestUpdate();
  }

  private readTarget(): void {
    if (this.targetKind === 'element') return;
    const host = this.getBoundingClientRect();
    const win = this.view;
    const size = this.sizeOfTarget(win);
    this.targetSize = size;
    let offset: number;
    if (this.targetEl) {
      const box = this.targetEl.getBoundingClientRect();
      offset = this.vertical ? box.top - host.top : box.left - host.left;
    } else offset = this.vertical ? -host.top : -host.left;
    this.track(offset);
  }

  private sizeOfTarget(win: Window & typeof globalThis): number {
    if (this.targetEl)
      return this.vertical
        ? this.targetEl.clientHeight
        : this.targetEl.clientWidth;
    const inner = this.vertical ? win.innerHeight : win.innerWidth;
    const visual = win.visualViewport;
    if (this.useVisualViewport && visual && visual.height < win.innerHeight)
      return this.vertical ? visual.height : visual.width;
    return inner || 0;
  }

  private readonly onViewResize = (): void => {
    const win = this.view;
    if (this.targetKind === 'window') this.targetSize = this.sizeOfTarget(win);
    const orientation =
      (win.innerWidth || 0) >= (win.innerHeight || 0)
        ? 'landscape'
        : 'portrait';
    if (orientation !== this.orientationNow) {
      const first = this.orientationNow === '';
      this.orientationNow = orientation;
      if (!first) {
        this.keepAnchor(() => undefined);
        this.send('orientationchange', { orientation });
      }
    }
    this.requestUpdate();
  };

  /** Called by the observer with the new size of the container. */
  notifyContainer(size: { width: number; height: number }): void {
    const { width, height } = size;
    const previousWidth = this.containerW;
    const previousHeight = this.containerH;
    const visible = width > 0 && height > 0;
    this.containerW = width;
    this.containerH = height;
    if (visible !== this.visible) {
      this.visible = visible;
      this.send('visibilitychange', { visible });
      if (visible) this.reveal();
    }
    if (!visible) return;
    if (width === previousWidth && height === previousHeight) return;
    this.checkBreakpoint(width);
    const apply = (): void => {
      this.send('resize', { width, height, previousWidth, previousHeight });
      const run = (): void => {
        if (this.fitContainer) {
          this.height = height;
          if (this.orientation === 'horizontal') this.width = width;
        }
        if (width !== previousWidth && previousWidth)
          this.reestimate(previousWidth, width);
      };
      if (this.anchorOnResize) this.keepAnchor(run);
      else run();
    };
    clearTimeout(this.resizeTimer);
    if (this.resizeDebounce > 0)
      this.resizeTimer = setTimeout(apply, this.resizeDebounce);
    else apply();
  }

  private reveal(): void {
    const jump = this.queuedJump;
    this.queuedJump = null;
    this.requestUpdate();
    if (jump) void this.scrollToIndex(jump.index, jump.options);
  }

  private checkBreakpoint(width: number): void {
    const map = this.sizeBreakpoints;
    if (!map) return;
    const keys = Object.keys(map)
      .map(Number)
      .sort((a, b) => a - b);
    let pick = keys[0] ?? 0;
    for (const key of keys) if (width >= key) pick = key;
    if (pick === this.breakpoint) return;
    const from = this.breakpoint;
    this.breakpoint = pick;
    this.estimatedItemSize = map[pick] ?? this.estimatedItemSize;
    if (from !== null) {
      this.invalidateAll();
      this.send('breakpointchange', { from, to: pick, width });
    }
  }

  private checkReach(): void {
    if (this.layout === 'grid') return;
    const total = this.getTotalSize();
    if (total <= this.viewportSize) return;
    const near =
      total - this.viewportSize - this.scrollOffset <= this.reachThreshold;
    if (near && !this.reachedEnd) {
      this.reachedEnd = true;
      this.send('reachend', { offset: this.scrollOffset });
    } else if (!near) this.reachedEnd = false;
  }

  private syncOverscrollTarget(): void {
    if (this.targetKind === 'window') {
      const root = this.ownerDocument.scrollingElement as HTMLElement | null;
      if (root && this.overscrollBehavior !== 'auto') {
        root.style.setProperty('overscroll-behavior', this.overscrollBehavior);
        this.send('warning', { code: 'overscroll-applied-to-document' });
      }
    }
  }

  private syncBoundary(): void {
    const el = this.viewportEl;
    const supported = this.view.CSS?.supports?.(
      'overscroll-behavior',
      'contain',
    );
    const need = this.overscrollBehavior === 'contain' && supported === false;
    if (this.boundaryWheel && el)
      el.removeEventListener('wheel', this.boundaryWheel);
    this.boundaryWheel = null;
    this.envListeners = this.envListeners.filter(
      (l) => l.type !== 'wheel-boundary',
    );
    if (need && el) {
      this.boundaryWheel = (event: WheelEvent): void => {
        const atStart = this.scrollOffset <= 0 && event.deltaY < 0;
        const atEnd = this.atBottom && event.deltaY > 0;
        if (atStart || atEnd) event.preventDefault();
      };
      el.addEventListener('wheel', this.boundaryWheel, { passive: false });
      this.envListeners.push({
        target: 'viewport',
        type: 'wheel-boundary',
        passive: false,
      });
    }
  }

  private watchDpr(): void {
    this.dprWatch?.query.removeEventListener?.('change', this.dprWatch.handler);
    this.dprWatch = null;
    const win = this.view;
    if (typeof win.matchMedia !== 'function') return;
    const seen = win.devicePixelRatio || 1;
    const query = win.matchMedia(`(resolution: ${seen}dppx)`);
    const handler = (): void => {
      const ratio = win.devicePixelRatio || 1;
      if (ratio === seen) return;
      this.send('dprchange', { ratio });
      if (this.measureItems) this.invalidateAll();
      this.requestUpdate();
      this.watchDpr();
    };
    query.addEventListener?.('change', handler);
    this.dprWatch = { query, handler };
  }

  /** What the environment offers, one flag per API the component uses. */
  getCapabilities(): Record<string, boolean> {
    const win = this.view;
    const css = win.CSS;
    return {
      resizeObserver: typeof win.ResizeObserver === 'function',
      intersectionObserver: typeof win.IntersectionObserver === 'function',
      requestAnimationFrame: typeof win.requestAnimationFrame === 'function',
      scrollend: 'onscrollend' in win,
      visualViewport: !!win.visualViewport,
      matchMedia: typeof win.matchMedia === 'function',
      containerQueries: !!css?.supports?.('container-type', 'inline-size'),
      contentVisibility: !!css?.supports?.('content-visibility', 'auto'),
      overscrollBehavior: !!css?.supports?.('overscroll-behavior', 'contain'),
      adoptedStyleSheets: 'adoptedStyleSheets' in (this.ownerDocument ?? {}),
    };
  }

  private checkFallbacks(): void {
    const caps = this.getCapabilities();
    const need: [string, boolean, string][] = [
      ['resizeObserver', true, 'viewport-prop'],
      ['requestAnimationFrame', this.renderBatching, 'timeout'],
      ['visualViewport', this.useVisualViewport, 'inner-height'],
      ['containerQueries', this.containerType !== 'normal', 'media-query'],
      [
        'overscrollBehavior',
        this.overscrollBehavior === 'contain',
        'boundary-wheel',
      ],
      ['intersectionObserver', this.hydrationStrategy === 'visible', 'load'],
    ];
    for (const [name, wanted, fallback] of need) {
      if (!wanted || caps[name] || this.fallbackSeen.has(name)) continue;
      this.fallbackSeen.add(name);
      if (this.fallbackPolicy === 'error')
        throw new Error(`war-virtual-scroller: ${name} is not available`);
      this.send('fallback', {
        capability: name,
        fallback: this.fallbackPolicy === 'static' ? 'static' : fallback,
      });
      if (this.fallbackPolicy === 'static') this.renderMode = 'static';
    }
  }

  /** Plain JSON for a bug report: no user data, nothing is sent anywhere. */
  async copyDiagnostics(): Promise<string> {
    const text = JSON.stringify(
      {
        tag: 'war-virtual-scroller',
        capabilities: this.getCapabilities(),
        target: this.targetKind,
        renderMode: this.renderMode,
        orientation: this.orientationNow || null,
        items: this.totalItems,
        metrics: this.getMetrics(),
      },
      null,
      2,
    );
    try {
      await this.view.navigator?.clipboard?.writeText(text);
    } catch {
      /* the text is returned either way */
    }
    return text;
  }

  /** The headless core. */
  static readonly core = {
    createVirtualizer: coreKit.createVirtualizer,
  };

  /** Server markup for a first paint, and the range it holds. */
  static readonly ssr = {
    render: envKit.renderVirtualScrollerSsr,
    range: envKit.virtualScrollerSsrRange,
  };

  /** Share of checked frames in which a visible row was not mounted. */
  getBlankRatio(): number {
    return this.checkedFrames ? this.blankFrames / this.checkedFrames : 0;
  }

  /** How many times the scroller itself wrote a scroll position. */
  getScrollWrites(): number {
    return this.scrollWrites;
  }

  private envConnected(): void {
    const win = this.view;
    this.orientationNow = '';
    this.hydrated = !this.initialRange;
    this.didHydrate = false;
    win.addEventListener?.('resize', this.onViewResize, { passive: true });
    this.onViewResize();
    if (!this.deterministic) this.watchDpr();
    if (
      !this.deterministic &&
      this.observeContainer &&
      this.renderMode !== 'static' &&
      typeof win.ResizeObserver === 'function'
    ) {
      this.hostWatch = new win.ResizeObserver((entries) => {
        const box = entries[entries.length - 1]?.contentRect;
        if (!box) return;
        const raf =
          win.requestAnimationFrame?.bind(win) ??
          ((cb: () => void) => setTimeout(cb, 16));
        raf(() =>
          this.notifyContainer({ width: box.width, height: box.height }),
        );
      });
      this.hostWatch.observe(this);
    }
    if (this.preserveScroll && this.savedOffset !== null)
      this.pendingScroll = this.savedOffset;
    this.checkFallbacks();
  }

  private envRelease(): void {
    this.targetCleanup?.();
    this.targetCleanup = null;
    this.targetKind = 'element';
    this.targetEl = null;
    this.targetDirty = true;
    this.envListeners = [];
    this.view.removeEventListener?.('resize', this.onViewResize);
    this.hostWatch?.disconnect();
    this.hostWatch = null;
    clearTimeout(this.resizeTimer);
    this.dprWatch?.query.removeEventListener?.('change', this.dprWatch.handler);
    this.dprWatch = null;
    const el = this.viewportEl;
    if (this.boundaryWheel && el)
      el.removeEventListener('wheel', this.boundaryWheel);
    this.boundaryWheel = null;
    this.toggleAttribute('data-target', false);
  }

  private envUpdated(changed: PropertyValues): void {
    if (this.perfDestroyed) return;
    if (
      this.targetDirty ||
      changed.has('scrollTarget') ||
      changed.has('scrollParent') ||
      changed.has('renderMode') ||
      changed.has('environment')
    ) {
      this.targetDirty = false;
      this.syncTarget();
    }
    this.applyEnvChanges(changed);
    this.measureBlankFrame();
    this.applyHydration();
  }

  /** Overscroll, breakpoints, scroll padding and render mode. */
  private applyEnvChanges(changed: PropertyValues): void {
    if (changed.has('overscrollBehavior') || !this.didHydrate) {
      this.syncOverscrollTarget();
      this.syncBoundary();
    }
    if (changed.has('sizeBreakpoints') && this.containerW)
      this.checkBreakpoint(this.containerW);
    if (this.scrollPaddingSync && this.viewportEl) {
      const style = this.view.getComputedStyle(this.viewportEl);
      const start = parseFloat(style.scrollPaddingTop) || 0;
      const end = parseFloat(style.scrollPaddingBottom) || 0;
      if (start !== this.scrollPaddingStart || end !== this.scrollPaddingEnd) {
        this.scrollPaddingStart = start;
        this.scrollPaddingEnd = end;
      }
    }
    if (this.renderMode === 'virtual' && this.lastRenderMode === 'static') {
      const el = this.viewportEl;
      if (el) this.scrollOffset = this.vertical ? el.scrollTop : el.scrollLeft;
      this.requestUpdate();
    }
    this.lastRenderMode = this.renderMode;
    if (this.renderMode === 'static') {
      const over = this.totalItems > this.staticMaxItems;
      if (over && !this.staticTruncated) {
        this.staticTruncated = true;
        this.send('statictruncate', {
          shown: this.staticMaxItems,
          total: this.totalItems,
        });
      } else if (!over) this.staticTruncated = false;
    }
  }

  /** Counts frames that miss a visible item. */
  private measureBlankFrame(): void {
    if (
      this.viewportEl &&
      this.renderMode === 'virtual' &&
      this.layout !== 'grid'
    ) {
      const range = this.rangeOf();
      const mounted = new Set(
        [
          ...(this.shadowRoot?.querySelectorAll<HTMLElement>('.item') ?? []),
        ].map((n) => Number(n.dataset.index)),
      );
      let blank = false;
      for (let i = range.visibleStart; i < range.visibleEnd; i++)
        if (!mounted.has(i)) blank = true;
      this.checkedFrames++;
      if (blank) this.blankFrames++;
    }
  }

  /** Ends server rendering once, after the first ready. */
  private applyHydration(): void {
    if (!this.didHydrate && this.didReady) {
      this.didHydrate = true;
      const finish = (): void => {
        this.hydrated = true;
        if (this.initialRange) {
          const [a, b] = this.initialRange;
          this.hydrated = true;
          const mine = this.rangeOf();
          if (mine.visibleStart !== a && mine.start !== a)
            this.send('warning', {
              code: 'hydration-range-mismatch',
              server: [a, b],
              client: [mine.start, mine.end],
            });
        }
        this.send('hydrated', {
          range:
            this.layout === 'grid'
              ? { start: 0, end: 0, visibleStart: 0, visibleEnd: 0 }
              : this.getVisibleRange(),
          measuredCount: this.measured.size,
        });
        this.requestUpdate();
      };
      if (this.initialRange) {
        if (
          this.hydrationStrategy === 'visible' &&
          typeof this.view.IntersectionObserver === 'function'
        ) {
          const io = new this.view.IntersectionObserver((entries) => {
            if (entries.some((e) => e.isIntersecting)) {
              io.disconnect();
              finish();
            }
          });
          io.observe(this);
        } else queueMicrotask(finish);
      } else finish();
    }
  }

  // performance and scalability (A11)
  private perfEvents = 0;
  private perfRenders = 0;
  private perfFrames = 0;
  private perfMaxFrame = 0;
  private perfFirst = 0;
  private perfBorn = 0;
  private perfViolations = 0;
  private perfEvictions = 0;
  private perfSampled = 0;
  private perfTimer: ReturnType<typeof setInterval> | undefined;
  private perfFrameTimes: number[] = [];
  private perfLongTasks = 0;
  private perfObserver: PerformanceObserver | null = null;
  private perfHudLine = '';
  private perfDestroyed = false;
  private phase: 'idle' | 'read' | 'write' = 'idle';
  private scrollDir = 0;
  private queuedOffset: number | null = null;
  private frameCancel: (() => void) | null = null;
  private listenerLog: perfKit.WarVirtualScrollerListenerInfo[] = [];
  private observed = new Set<HTMLElement>();
  private fullRows = new Set<number>();
  private sizeBlock: Float64Array | null = null;
  private listenerCache = new Map<string, EventListenerObject>();
  private static readonly leaks =
    typeof FinalizationRegistry === 'function'
      ? new FinalizationRegistry<string>((label) => {
          console.warn(
            `war-virtual-scroller leaked without destroy(): ${label}`,
          );
        })
      : null;

  /** The options used for scroll-related listeners. */
  get scrollListenerOptions(): { passive: boolean } {
    return { passive: this.passiveListeners };
  }

  /** A listener object whose passive flag follows the component option. */
  private passive(
    type: string,
    fn: (event: never) => void,
    force = this.passiveListeners,
  ): EventListenerObject {
    const hit = this.listenerCache.get(type);
    if (hit && (hit as { passive?: boolean }).passive === force) return hit;
    const made = {
      handleEvent: fn as unknown as (event: Event) => void,
      passive: force,
    };
    this.listenerCache.set(type, made);
    return made;
  }

  /** Every listener the scroller registered, with its passive flag. */
  getListenerDiagnostics(): perfKit.WarVirtualScrollerListenerInfo[] {
    return this.listenerLog.map((entry) => ({ ...entry }));
  }

  private syncListenerLog(): void {
    const on =
      this.perfDestroyed || !this.isConnected || this.renderMode === 'static'
        ? []
        : null;
    if (on) {
      this.listenerLog = on;
      return;
    }
    const passive = this.passiveListeners;
    const wheel = passive && !this.wheelToHorizontal;
    this.listenerLog = [
      ...(this.targetKind === 'element'
        ? [{ target: 'viewport' as const, type: 'scroll', passive }]
        : []),
      { target: 'viewport', type: 'wheel', passive: wheel },
      { target: 'viewport', type: 'touchstart', passive },
      { target: 'viewport', type: 'touchmove', passive },
      ...this.envListeners,
    ];
  }

  /** The counters of the work done so far. */
  getMetrics(): perfKit.WarVirtualScrollerMetrics {
    return {
      eventsReceived: this.perfEvents,
      rendersCommitted: this.perfRenders,
      framesCommitted: this.perfFrames,
      nodesCreated: this.created,
      nodesReused: this.recycled,
      poolSize: Math.max(
        0,
        this.slots.size -
          (this.shadowRoot?.querySelectorAll('.item').length ?? 0),
      ),
      layoutViolations: this.perfViolations,
      cacheEntries: this.measured.size,
      cacheEvictions: this.perfEvictions,
      scaleFactor: this.getScaleFactor(),
      renderedNodes: this.shadowRoot?.querySelectorAll('.item').length ?? 0,
      maxFrameMs: this.perfMaxFrame,
      firstRenderMs: this.perfFirst,
    };
  }

  /** Clears the counters. */
  resetMetrics(): void {
    this.perfEvents = 0;
    this.perfRenders = 0;
    this.perfFrames = 0;
    this.perfMaxFrame = 0;
    this.perfViolations = 0;
    this.created = this.slots.size;
    this.recycled = 0;
  }

  /** The range that is mounted, including the overscan. */
  getRenderedRange(): { start: number; end: number } {
    const { start, end } = this.getVisibleRange();
    return { start, end };
  }

  /** The lookup helpers, under the names the docs use. */
  getIndexAtOffset(offset: number): number {
    return this.findIndexAtOffset(offset);
  }
  getOffsetForIndex(index: number): number {
    return this.offsetOf(index);
  }

  /** How many logical pixels one physical pixel stands for. */
  getScaleFactor(): number {
    this.rebuild();
    const axis = this.axis;
    if (!axis) return 1;
    const physical = axis.scrollSize(this.viewportSize);
    return physical > 0 ? Math.max(1, axis.totalSize / physical) : 1;
  }

  /** The size of the spacer that really exists in the page. */
  getPhysicalSize(): number {
    return this.getTotalSize();
  }

  /** The largest spacer, in pixels, before offsets are scaled. */
  get maxPhysicalSize(): number {
    return this.maxScrollSize;
  }
  set maxPhysicalSize(value: number) {
    this.maxScrollSize = value;
  }

  /** The most measured sizes that are kept. */
  get measurementCacheLimit(): number {
    return this.maxCacheEntries;
  }
  set measurementCacheLimit(value: number) {
    this.maxCacheEntries = value;
  }

  /** `fixed`, `estimated` or `measured`, from how sizes are found. */
  get sizingMode(): 'fixed' | 'estimated' | 'measured' {
    if (this.measureItems) return 'measured';
    return this.estimatedItemSize !== null || this.itemSizes
      ? 'estimated'
      : 'fixed';
  }

  /** Entries, hits, misses and evictions of the size cache. */
  getCacheCounters(): {
    entries: number;
    hits: number;
    misses: number;
    evictions: number;
  } {
    return {
      entries: this.measured.size,
      hits: this.hits,
      misses: this.misses,
      evictions: this.perfEvictions,
    };
  }

  /** Runs reads inside the measure phase. */
  measurePhase<T>(read: () => T): T {
    const before = this.phase;
    this.phase = 'read';
    try {
      return read();
    } finally {
      this.phase = before;
    }
  }

  /** Runs writes inside the mutate phase. */
  mutatePhase<T>(write: () => T): T {
    const before = this.phase;
    this.phase = 'write';
    try {
      return write();
    } finally {
      this.phase = before;
    }
  }

  /** Consumer code calls this before it reads layout, to be checked. */
  guardRead(source = 'unknown'): void {
    if (!this.devLayoutGuard || this.phase !== 'write') return;
    this.perfViolations++;
    this.send('layoutviolation', { source });
  }

  /** Exports the sizes as a versioned object of typed arrays. */
  exportSizeCache(): perfKit.WarVirtualScrollerSizeCache {
    this.rebuild();
    const sizes = new Float64Array(this.totalItems);
    for (let i = 0; i < this.totalItems; i++)
      sizes[i] = this.measured.get(this.keyOf(i)) ?? this.sizeBlock?.[i] ?? 0;
    return perfKit.exportSizes(sizes, this.totalItems);
  }

  /** Loads an exported cache; a bad one is rejected and estimates stay. */
  importSizeCache(data: unknown): boolean {
    try {
      this.sizeBlock = perfKit.importSizes(data, this.totalItems).sizes;
    } catch (error) {
      this.send('warning', {
        code: 'size-cache-rejected',
        reason: (error as perfKit.WarVirtualScrollerCacheError).code,
      });
      return false;
    }
    this.axisKey = '';
    this.requestUpdate();
    return true;
  }

  /** What is still alive on this instance. */
  getResourceReport(): perfKit.WarVirtualScrollerResourceReport {
    return {
      listeners: this.listenerLog.length,
      observers: (this.observer ? 1 : 0) + (this.perfObserver ? 1 : 0),
      rafHandles: this.frameCancel ? 1 : 0,
      timers: (this.flagTimer ? 1 : 0) + (this.perfTimer ? 1 : 0),
      cacheEntries: this.measured.size,
      destroyed: this.perfDestroyed,
    };
  }

  /** Releases listeners, observers, frames, timers and caches. */
  destroy(): void {
    this.release();
    this.perfDestroyed = true;
    this.measured.clear();
    this.sizeBlock = null;
    this.slots.clear();
  }

  private release(): void {
    if (this.preserveScroll) this.savedOffset = this.scrollOffset;
    this.envRelease();
    clearTimeout(this.transitionFallback);
    this.providerStop?.();
    this.providerStop = null;
    clearTimeout(this.devTimer);
    this.frameCancel?.();
    this.frameCancel = null;
    this.queuedOffset = null;
    clearTimeout(this.flagTimer);
    this.flagTimer = undefined;
    clearTimeout(this.settleTimer);
    clearInterval(this.perfTimer);
    this.perfTimer = undefined;
    this.perfObserver?.disconnect();
    this.perfObserver = null;
    this.observer?.disconnect();
    this.observer = null;
    this.observed.clear();
    this.listenerLog = [];
    this.flagScrolling = false;
  }

  /** The published budgets checked against the numbers of this instance. */
  checkBudgets(): perfKit.WarVirtualScrollerBudgetResult[] {
    const metrics = this.getMetrics();
    return perfKit.checkBudgets({
      'dom-nodes': metrics.renderedNodes,
      'frame-script': metrics.maxFrameMs,
      'memory-100k':
        (this.exportSizeCache().sizes.byteLength /
          Math.max(1, this.totalItems)) *
        100000,
      'first-render': metrics.firstRenderMs,
    });
  }

  private sampleMetrics(): void {
    const now = performance.now();
    const gap = this.perfSampled
      ? now - this.perfSampled
      : this.metricsInterval;
    this.perfSampled = now;
    const frames = this.perfFrameTimes;
    this.perfFrameTimes = [];
    const fps = frames.length
      ? Math.round((frames.length * 1000) / Math.max(1, gap))
      : 0;
    const sample = {
      fps,
      frameP50: perfKit.percentile(frames, 0.5),
      frameP95: perfKit.percentile(frames, 0.95),
      longTasks: this.perfLongTasks,
      nodes: this.getMetrics().renderedNodes,
      cacheEntries: this.measured.size,
      scaleFactor: this.getScaleFactor(),
    };
    this.perfHudLine = `${sample.fps} fps · ${sample.nodes} nodes · ${sample.cacheEntries} cached · x${sample.scaleFactor.toFixed(1)}`;
    this.send('metricssample', sample);
    if (this.perfHud) this.requestUpdate();
  }

  private syncSampler(): void {
    const want = this.perfHud && this.isConnected && !this.perfDestroyed;
    if (want && !this.perfTimer) {
      this.perfTimer = setInterval(
        () => this.sampleMetrics(),
        Math.max(10, this.metricsInterval),
      );
      if (typeof PerformanceObserver === 'function') {
        try {
          this.perfObserver = new PerformanceObserver((list) => {
            this.perfLongTasks += list.getEntries().length;
          });
          this.perfObserver.observe({ entryTypes: ['longtask'] });
        } catch {
          this.perfObserver = null;
        }
      }
    } else if (!want && this.perfTimer) {
      clearInterval(this.perfTimer);
      this.perfTimer = undefined;
      this.perfObserver?.disconnect();
      this.perfObserver = null;
    }
  }

  /** Runs a scripted, seeded set of scenarios and reports the counters. */
  async runBenchmark(
    options: {
      seed?: number;
      steps?: number;
      cpuSlowdown?: number;
      refreshRate?: number;
    } = {},
  ): Promise<perfKit.WarVirtualScrollerBenchmarkResult> {
    const seed = options.seed ?? 1;
    const steps = options.steps ?? 20;
    const random = perfKit.seededRandom(seed);
    const scenarios: perfKit.WarVirtualScrollerBenchmarkResult['scenarios'] =
      {};
    const frame = (): Promise<void> =>
      new Promise((done) => setTimeout(done, 0));
    const run = async (
      name: string,
      step: (i: number) => void | Promise<void>,
    ): Promise<void> => {
      scenarios[name] = await this.measureScenario(steps, step, frame);
    };
    const total = Math.max(1, this.getTotalSize());
    const saved = { items: this.items, height: this.height };
    const move = (offset: number): void => {
      const el = this.viewportEl;
      if (!el) return;
      el.scrollTop = offset;
      el.dispatchEvent(new Event('scroll'));
    };
    move(0);
    await this.updateComplete;
    await run('fling', (i) => move(Math.floor((total * i) / steps)));
    await run('jump', () => move(Math.floor(random() * total)));
    await run('stream', () => this.appendItems([...Array(10).keys()]));
    await run('resize', (i) => {
      this.height = 200 + (i % 2) * 50;
    });
    await run('mount', async () => {
      const copy = this.ownerDocument.createElement('war-virtual-scroller');
      copy.items = this.items;
      this.parentElement?.append(copy);
      await copy.updateComplete;
      copy.remove();
    });
    this.items = saved.items;
    this.height = saved.height;
    move(0);
    await this.updateComplete;
    return {
      seed,
      environment: getVirtualScrollerBenchmarkEnv(options),
      scenarios,
    };
  }

  /** Runs one benchmark scenario and returns its numbers. */
  private async measureScenario(
    steps: number,
    step: (i: number) => void | Promise<void>,
    frame: () => Promise<void>,
  ): Promise<
    perfKit.WarVirtualScrollerBenchmarkResult['scenarios'][string]
  > {
      await new Promise((done) =>
        setTimeout(done, this.scrollSettleDelay + 40),
      );
      await this.updateComplete;
      this.resetMetrics();
      const started = performance.now();
      let nodes = 0;
      for (let i = 0; i < steps; i++) {
        await step(i);
        await this.updateComplete;
        await frame();
        nodes = Math.max(
          nodes,
          this.shadowRoot?.querySelectorAll('.item').length ?? 0,
        );
      }
    return {
      steps,
      nodes,
      renders: this.perfRenders,
      ms: performance.now() - started,
    };
  }

  /** The numbers behind the published budgets. */
  static readonly performance = {
    budgets: perfKit.virtualScrollerBudgets,
    history: perfKit.virtualScrollerBudgetHistory,
    math: perfKit.WarVirtualMath,
    compareBenchmarks: perfKit.compareBenchmarks,
  };

  /** The rendered items with their offsets, for headless consumers. */
  getVirtualItems(): WarVirtualScrollerVirtualItem[] {
    const range = this.getVisibleRange();
    const result: WarVirtualScrollerVirtualItem[] = [];
    for (let index = range.start; index < range.end; index++)
      result.push({
        index,
        start: this.offsetOf(index),
        size: this.sizeOf(index),
        key: this.keyOf(index),
      });
    return result;
  }

  /** The attributes a headless item element needs. */
  getItemProps(index: number): Record<string, string | number> {
    return {
      role: this.rowRole(index) ?? 'listitem',
      'aria-setsize': this.ariaTotal(),
      'aria-posinset': index + this.indexBase,
      'data-index': index,
      'data-war-key': String(this.keyOf(index)),
    };
  }

  /** The attributes the headless scroll element needs. */
  getScrollElementProps(): Record<string, string | number> {
    return {
      role: this.effectiveRole(),
      tabindex: 0,
      'aria-label': this.accessibleName(),
      'data-orientation': this.orientation,
    };
  }

  /** Records the size of an element the headless consumer rendered. */
  measureElement(element: Element | null): void {
    if (!element) return;
    const index = Number((element as HTMLElement).dataset.index);
    if (Number.isNaN(index)) {
      this.styleWarn('missing-measurement-ref', 'item has no data-index');
      return;
    }
    const box = element.getBoundingClientRect();
    this.measure(
      index,
      this.orientation === 'horizontal' ? box.width : box.height,
    );
  }

  private styleWarn(kind: string, message: string): void {
    if (!this.devDiagnostics || this.warnedStyle.has(kind)) return;
    this.warnedStyle.add(kind);
    this.send('stylewarning', { kind, message });
  }

  private retryAfterError(): void {
    this.errorRetries++;
    this.send('retry', { attempt: this.errorRetries });
  }

  /** Re-reads item sizes after a size-affecting token changes, keeping the anchor. */
  remeasure(): void {
    const first = this.rangeOf().visibleStart;
    const within = this.scrollOffset - this.offsetOf(first);
    this.measured.clear();
    this.requestUpdate();
    void this.updateComplete.then(() => {
      this.setScroll(this.offsetOf(first) + within);
    });
  }

  private applyDensity(): void {
    const raw = this.density as string;
    if (raw !== 'standard') this.densityTouched = true;
    if (!this.densityTouched) return;
    const names = {
      compact: 'compact',
      standard: 'standard',
      comfortable: 'comfortable',
      spacious: 'comfortable',
    } as const;
    const mapped = names[raw as keyof typeof names] ?? 'standard';
    if (mapped === this.lastDensityName) return;
    const preset = virtualScrollerDensities[mapped];
    const first = this.rangeOf().visibleStart;
    const within = this.scrollOffset - this.offsetOf(first);
    const had = this.lastDensityName !== '';
    this.lastDensityName = mapped;
    this.style.setProperty('--war-vs-density-scale', String(preset.scale));
    this.style.setProperty(
      '--war-vs-item-padding-block',
      `${preset.paddingBlock}px`,
    );
    this.setAttribute('data-density', mapped);
    const userSet = this.itemSize !== 32 && this.itemSize !== this.autoItemSize;
    if (!userSet) {
      this.autoItemSize = preset.itemSize;
      this.itemSize = preset.itemSize;
    }
    this.send('densitychange', { density: mapped, itemSize: this.itemSize });
    if (had)
      void this.updateComplete.then(() =>
        this.setScroll(this.offsetOf(first) + within),
      );
  }

  private applyClassHooks(): void {
    const prefix = this.classPrefix || 'war-vs';
    const port = this.viewportEl;
    if (port) {
      const before = this.ownedClasses.get(port) ?? [];
      port.classList.remove(...before);
      const now = [
        ...this.viewportClass.split(/\s+/).filter(Boolean),
        ...(this.flagScrolling ? [`${prefix}--scrolling`] : []),
      ];
      port.classList.add(...now);
      this.ownedClasses.set(port, now);
    }
    for (const node of this.renderRoot.querySelectorAll<HTMLElement>('.item')) {
      const index = Number(node.dataset.index);
      const state = {
        focused: this.focusAt === index && this.focusKey !== undefined,
        selected:
          this.selectionMode !== 'none' && this.isSelected(this.keyOf(index)),
        active: index === this.activeIndex,
        scrolling: this.flagScrolling,
      };
      const before = this.ownedClasses.get(node) ?? [];
      node.classList.remove(...before);
      const user = this.itemClass?.(this.itemAt(index), index, state) ?? [];
      const now = [
        ...(state.focused ? [`${prefix}__item--focused`] : []),
        ...(state.selected ? [`${prefix}__item--selected`] : []),
        ...(state.active ? [`${prefix}__item--active`] : []),
        ...(Array.isArray(user) ? user : user.split(/\s+/)).filter(Boolean),
      ];
      node.classList.add(...now);
      this.ownedClasses.set(node, now);
    }
  }

  private themeUpdated(changed: PropertyValues): void {
    const theme = this.resolvedTheme;
    if (theme !== this.lastTheme) {
      const first = this.lastTheme === '';
      this.lastTheme = theme;
      this.setAttribute('data-war-theme', theme);
      if (!first) this.send('themechange', { theme, requested: this.theme });
    }
    if (changed.has('themeTokens')) {
      const next = this.themeTokens ?? {};
      for (const name of this.appliedTokens)
        if (!(name in next)) this.style.removeProperty(name);
      this.appliedTokens = new Set(Object.keys(next));
      for (const [name, value] of Object.entries(next))
        this.style.setProperty(name, value);
      if (
        Object.keys(next).some((n) => virtualScrollerSizeTokens.includes(n)) &&
        changed.get('themeTokens') !== undefined
      )
        this.remeasure();
    }
    this.applyDensity();
    if (this.scrollbar !== null) {
      const effective = this.resolvedScrollbar;
      if (this.customScrollbar !== (effective === 'overlay'))
        this.customScrollbar = effective === 'overlay';
      if (this.scrollbar === 'auto' && effective === 'native') {
        if (this.lastFallback !== 'forced-colors') {
          this.lastFallback = 'forced-colors';
          this.send('scrollbarfallback', { reason: 'forced-colors' });
        }
      } else this.lastFallback = '';
    }
    this.applyClassHooks();
    if (this.styleInjection !== 'constructable' && this.shadowRoot)
      this.shadowRoot.adoptedStyleSheets = [];
    if (this.devDiagnostics) this.diagnoseStyles();
  }

  private diagnoseStyles(): void {
    for (const node of this.renderRoot.querySelectorAll<HTMLElement>('.item')) {
      const child = node.firstElementChild as HTMLElement | null;
      const margin = child?.style.margin || child?.style.marginTop;
      if (margin && margin !== '0' && margin !== '0px')
        this.styleWarn(
          'item-margin',
          'items must not use margins; use gap or padding',
        );
      const transition = child?.style.transition ?? '';
      if (/\b(height|width|top|left|margin|padding|all)\b/.test(transition))
        this.styleWarn(
          'size-transition',
          'size-affecting transitions break measurement',
        );
    }
  }

  private renderStyleLink(): WarVirtualScrollerTemplateResult | typeof nothing {
    return this.styleInjection === 'link' && this.styleHref
      ? html`<link
          rel="stylesheet"
          href=${this.styleHref}
          nonce=${this.nonce || nothing}
        />`
      : nothing;
  }

  private renderStates(): WarVirtualScrollerTemplateResult | typeof nothing {
    const reason = this.emptyReason;
    if (this.error && !this.isLoading)
      return html`<div
        class="state"
        part="error"
        role="status"
        aria-live="polite"
        data-kind="listerror"
      >
        <slot name="error">${this.error}</slot>
        <button type="button" @click=${() => this.retryAfterError()}>
          ${this.t('retry')}
        </button>
      </div>`;
    if (reason)
      return html`<div
        class="state"
        part="empty"
        role="status"
        aria-live="polite"
        tabindex=${this.role === 'feed' ? '0' : nothing}
      >
        ${
          this.renderEmpty?.({ reason }) ??
          html`<slot name="empty"
            >${this.t(reason === 'filtered' ? 'noResults' : 'noData')}</slot
          >`
        }
      </div>`;
    if (
      this.fetchRange &&
      !this.src.done &&
      this.src.getCacheState().some((b) => b.status === 'error')
    )
      return html`<div class="state" part="error" role="alert">
        ${this.t('failed')}
        <button type="button" @click=${() => this.src.retryFailed()}>
          ${this.t('retry')}
        </button>
      </div>`;
    if (this.isLoading || (this.skeleton && this.fetchRange && !this.src.done))
      return this.renderLoaderState();
    if (!this.hasMore && this.renderEnd && this.totalItems)
      return html`<div class="state" part="end">${this.renderEnd()}</div>`;
    return nothing;
  }

  /** The loading row at either edge. */
  private renderLoaderState(): WarVirtualScrollerTemplateResult {
      return html`<div
        class="state"
        part="loading loader"
        role="status"
        aria-live="polite"
        data-edge=${this.loaderPosition === 'start' || (this.hasMoreBefore && !this.hasMore) ? 'start' : 'end'}
      >
        ${this.renderLoading?.() ?? html`<slot name="loader">${this.t('loading')}</slot>`}
      </div>`;
  }

  protected override render(): WarVirtualScrollerTemplateResult {
    if (this.layout === 'grid') return this.renderGrid();
    this.phase = 'write';
    this.rebuild();
    const { range, indices, staticTotal, tabRow, stats } = this.getRenderPlan();
    const total = this.totalItems;
    return html`<div
        class="viewport"
        part="viewport"
        tabindex=${tabRow >= 0 ? '-1' : '0'}
        role=${this.effectiveRole()}
        aria-multiselectable=${this.selectionMode === 'multiple' ? 'true' : nothing}
        ?data-swipeable=${!!this.swipeActions}
        ?data-reorderable=${this.reorderable}
        aria-label=${this.accessibleName() || nothing}
        aria-labelledby=${this.labelledBy || nothing}
        aria-describedby=${this.describedIds() || nothing}
        aria-busy=${this.busy() ? 'true' : nothing}
        aria-rowcount=${this.role === 'grid' ? (this.ariaTotal() < 0 ? -1 : this.ariaTotal() + this.headerRowCount) : nothing}
        aria-activedescendant=${this.getActiveDescendantId() ?? nothing}
        @scroll=${this.renderMode === 'static' || this.targetKind !== 'element' ? nothing : this.passive('scroll', this.onScroll)}
        @scrollend=${this.renderMode === 'static' || this.targetKind !== 'element' ? nothing : this.onScrollEnd}
        @keydown=${this.onKey}
        @transitionrun=${this.onTransitionStart}
        @transitionend=${this.onTransitionEnd}
        @transitioncancel=${this.onTransitionEnd}
        @wheel=${this.renderMode === 'static' ? nothing : this.passive('wheel', this.onWheel, this.passiveListeners && !this.wheelToHorizontal)}
        @touchstart=${this.renderMode === 'static' ? nothing : this.passive('touchstart', this.onInput)}
        @touchmove=${this.renderMode === 'static' ? nothing : this.passive('touchmove', this.onInput)}
        @focusin=${this.onFocusIn}
        @focusout=${this.onFocusOut}
        @click=${this.onViewportClick}
        @contextmenu=${this.onContext}
        @pointerdown=${this.onPointerDown}
      >
        ${this.renderSticky()}
        ${this.debug ? html`<div class="debug" part="debug">${stats}</div>` : nothing}
        ${this.renderOverlay()}
        ${this.perfHud ? html`<div class="hud" part="hud" role="status" aria-hidden="true">${this.perfHudLine || 'measuring'}</div>` : nothing}
        ${this.renderSizer(range, indices, staticTotal, tabRow)}
        ${this.renderBottomPin()}
      </div>
      ${this.renderOutside(range)}`;
  }

  /** The range, mounted indices and tab stop of this render. */
  private getRenderPlan(): {
    range: WarVirtualScrollerRange;
    indices: number[];
    staticTotal: number;
    tabRow: number;
    stats: string;
  } {
    const staticTotal = Math.min(this.totalItems, this.staticMaxItems);
    const range: WarVirtualScrollerRange =
      this.renderMode === 'static'
        ? {
            start: 0,
            end: staticTotal,
            visibleStart: 0,
            visibleEnd: staticTotal,
          }
        : this.shownRange();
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
    if (this.pinFocusedItem === true && this.focusIndex >= 0)
      this.refocus = this.focusIndex;
    const tabRow =
      this.focusModel === 'roving'
        ? ([this.focusAt, this.activeIndex].find(
            (i) => i >= 0 && indices.includes(i),
          ) ??
          indices.find((i) => i >= range.visibleStart) ??
          -1)
        : -1;
    const stats = `${indices.length} mounted · ${range.visibleStart}-${range.visibleEnd} visible · ${total} total`;
    return { range, indices, staticTotal, tabRow, stats };
  }

  /** The sizer with the slots and mounted items. */
  private renderSizer(
    range: WarVirtualScrollerRange,
    indices: number[],
    staticTotal: number,
    tabRow: number,
  ): WarVirtualScrollerTemplateResult {
    return html`<div class="sizer" part="sizer content" role="presentation">
          <div class="slot slot-header" part="header">
            <slot name="header"></slot>
          </div>
          <div class="slot slot-footer" part="footer">
            <slot name="footer"></slot>
          </div>
          ${repeat(
            indices,
            (i) =>
              this.pinFocusedItem === true && i === this.focusIndex
                ? 'pin:focus'
                : this.slotFor(i, range),
            (i) => this.renderItemNode(i, range, tabRow),
          )}
          ${this.renderFound(indices)}${this.renderDragLayer()}
          ${this.renderMode === 'static' && this.totalItems > staticTotal ? html`<p class="staticnote" part="static-note" role="note">${this.totalItems - staticTotal} more items</p>` : nothing}
        </div>`;
  }

  /** One mounted item. */
  private renderItemNode(
    i: number,
    range: WarVirtualScrollerRange,
    tabRow: number,
  ): WarVirtualScrollerTemplateResult {
    const total = this.totalItems;
    const grid = this.role === 'grid' && this.itemRole === 'row';
    const fast = this.isFastItem(i);
              return html`<div
                class="item"
                part="item"
                id=${this.itemId(i)}
                role=${this.rowRole(i)}
                aria-selected=${this.selectionMode !== 'none' && this.rows?.[i]?.kind !== 'header' && this.rows?.[i]?.kind !== 'footer' ? String(this.isSelected(this.keyOf(i))) : nothing}
                aria-disabled=${this.disabledAt(i) ? 'true' : nothing}
                ?data-selected=${this.selectionMode !== 'none' && this.isSelected(this.keyOf(i))}
                ?data-focused=${this.focusAt === i && this.focusKey !== undefined}
                ?data-grabbed=${this.grabbed?.from === i}
                ?data-dragging=${!!this.drag?.started && this.drag.keys.includes(this.keyOf(i))}
                ?data-swipe=${!!this.swipeActions && ((this.swipe?.locked === true && this.swipe.index === i) || this.swipeOpen === this.keyOf(i))}
                dir=${this.itemDirResolver ? this.itemDirResolver(this.itemAt(i)) : this.itemDir === 'auto' ? 'auto' : nothing}
                ?data-isolate=${this.isolateItems}
                ?data-pinned=${i < this.pinStart || (this.pinEnd > 0 && i >= total - this.pinEnd)}
                data-index=${i}
                data-war-index=${this.testAttributes ? i : nothing}
                data-war-key=${this.testAttributes ? String(this.keyOf(i)) : nothing}
                ?data-war-measured=${this.testAttributes && this.measured.has(this.keyOf(i))}
                data-kind=${this.rows?.[i]?.kind ?? nothing}
                data-level=${this.tree ? (this.rows?.[i]?.level ?? nothing) : nothing}
                aria-level=${this.tree ? (this.rows?.[i]?.level ?? nothing) : nothing}
                aria-expanded=${this.tree && this.rows?.[i]?.hasChildren ? String(!!this.rows[i]?.expanded) : nothing}
                aria-busy=${this.loadingNodes.has(this.rows?.[i]?.key) || this.unloaded(i) ? 'true' : nothing}
                aria-setsize=${grid ? nothing : this.ariaTotal()}
                aria-posinset=${grid ? nothing : i + this.indexBase}
                aria-rowindex=${grid ? i + this.indexBase + this.headerRowCount : nothing}
                aria-labelledby=${this.role === 'feed' ? (this.getArticleLabelId?.(i) ?? nothing) : nothing}
                aria-describedby=${this.role === 'feed' ? (this.getArticleDescriptionId?.(i) ?? nothing) : nothing}
                aria-label=${this.unloaded(i) && !this.skeleton ? this.t('loadingItem', { index: i + this.indexBase }) : nothing}
                tabindex=${tabRow === i || (this.role === 'feed' && this.focusModel !== 'roving' && this.focusAt === i) ? '0' : '-1'}
                ?data-active=${i === this.activeIndex}
                ?data-placeholder=${fast || this.unloaded(i)}
                ?data-overscan=${i < range.visibleStart || i >= range.visibleEnd}
                ?data-skeleton=${this.skeleton && this.unloaded(i)}
                aria-hidden=${(this.skeleton && this.unloaded(i) && this.focusAt !== i) || (fast && this.focusAt !== i) ? 'true' : nothing}
                ?data-error=${this.fetchRange && this.src.statusOf(i) === 'error'}
              >
                ${this.showCheckboxes && this.selectionMode !== 'none' && (this.rows?.[i]?.kind ?? 'item') === 'item' ? html`<span class="check" part="checkbox" aria-hidden="true" ?data-checked=${this.isSelected(this.keyOf(i))}></span>` : nothing}
                ${grid ? html`<div role="gridcell" class="gridcell">${this.content(i, fast)}</div>` : this.content(i, fast)}${this.feature<typeof Swipe>('swipe')?.renderSwipe(this, i) ?? nothing}${this.renderMoveButtons(i)}
              </div>`;
  }

  /** True when the item renders as a placeholder while scrolling. */
  private isFastItem(i: number): boolean {
              const active =
                this.placeholders &&
                (this.scrolling || (this.useIsScrolling && this.flagScrolling));
              const fast =
                active && (this.downgradeRendered || !this.fullRows.has(i));
              if (!active) this.fullRows.add(i);
    return fast;
  }

  /** Everything next to the viewport. */
  private renderOutside(
    range: WarVirtualScrollerRange,
  ): WarVirtualScrollerTemplateResult {
    const total = this.totalItems;
    return html`${this.renderStyleLink()}${this.renderFallback()}${this.renderTrack()}
      ${this.renderLiveRegions()}
      ${this.renderPrint()} ${this.renderSelectAll()} ${this.renderRefresh()}
      ${this.renderRail()} ${this.renderJump('top')}
      ${this.renderJump('bottom')} ${this.renderStates()}
      ${this.positionIndicator && total ? html`<div class="position" part="position"><bdi>${this.positionText(range)}</bdi></div>` : nothing}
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
