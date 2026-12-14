import { css, html, nothing, type PropertyValues } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { WarDataViewTheme } from './themetokens.js';
import type { WarDataViewPrintOptions } from './themeprint.js';
import type { WarDataViewRevealOptions } from './stateitems.js';
import type { WarDataViewShareLinkOptions } from './statelink.js';
import type { WarDataViewClipboardOptions } from './clipboard.js';
import type {
  WarDataViewAsyncExportOptions,
  WarDataViewExportOptions,
  WarDataViewExportResult,
} from './exportdata.js';
import type {
  WarDataViewState,
  WarDataViewStateOptions,
  WarDataViewStateSelect,
  WarDataViewStateSlice,
} from './state.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import type {
  WarDataViewExpressionError,
  WarDataViewOperator,
} from './expression.js';
import type {
  WarDataViewPreset,
  WarDataViewPresetChange,
  WarDataViewPresetScope,
  WarDataViewPresetStorage,
} from './presets.js';
import type {
  WarDataViewQueryState,
  WarDataViewUrlSync,
} from './querystate.js';
import type { WarDataViewFuzzy } from './fuzzy.js';
import type {
  WarDataViewFacet,
  WarDataViewFacetValue,
  WarDataViewFilterChange,
} from './facets.js';
import { dataViewFeatures as F, facetId } from './features.js';
import type { WarDataViewStickyGroupHeadersOption } from './groupsticky.js';
import type {
  WarDataViewGroupExportOptions,
  WarDataViewViewState,
} from './groupexport.js';
import type {
  WarDataViewPageInfo,
  WarDataViewPagingOptions,
} from './paging.js';
import type {
  WarDataViewSelectionChange,
  WarDataViewSelectionModel,
  WarDataViewSelectionOptions,
} from './selection.js';
import type { WarDataViewTransaction } from './perfharness.js';
import type { WarDataViewKeyboardNavigation } from './virtualkeys.js';
import type {
  WarDataViewScrollRestoration,
  WarDataViewScrollState,
} from './scrollrestore.js';
import type { WarDataViewScrollToItemOptions } from './scrolltokey.js';
import type { WarDataViewScrollToIndexOptions } from './virtualoffsets.js';
import type {
  WarDataViewRange,
  WarDataViewVirtualization,
} from './virtualengine.js';
import type {
  WarDataViewVirtualWindow,
  WarDataViewVirtualizeOptions,
} from './groupvirtual.js';
import type {
  WarDataViewGroupDataSource,
  WarDataViewGroupLoadMode,
  WarDataViewLazyGroupState,
} from './grouplazysource.js';
import type { WarDataViewGroupSelection } from './groupselect.js';
import type { WarDataViewEditing } from './edit.js';
import type { WarDataViewReorderOptions } from './reorder.js';
import type { WarDataViewA11y } from './a11ynames.js';
import type { WarDataViewIndexBar } from './i18nindex.js';
import type { WarDataViewDetailOptions } from './groupdetail.js';
import type { WarDataViewTreeData } from './grouptree.js';
import type { WarDataViewGroupToggleDetail } from './groupexpand.js';
import type {
  WarDataViewGroupInfo,
  WarDataViewGroupOptions,
} from './grouping.js';
import { styleMap } from 'lit/directives/style-map.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import type {
  WarDataViewCallback,
  WarDataViewColumn,
  WarDataViewCompare,
  WarDataViewConcurrency,
  WarDataViewData,
  WarDataViewDataChangeHandler,
  WarDataViewEmission,
  WarDataViewEmptyReason,
  WarDataViewError,
  WarDataViewErrorHandler,
  WarDataViewErrorTemplate,
  WarDataViewFilter,
  WarDataViewInsertPosition,
  WarDataViewItem,
  WarDataViewItemTemplate,
  WarDataViewItemsChanged,
  WarDataViewItemsChangedHandler,
  WarDataViewKey,
  WarDataViewKeyFn,
  WarDataViewKeyHandler,
  WarDataViewLoadState,
  WarDataViewCacheEntry,
  WarDataViewDataProvider,
  WarDataViewLoadReason,
  WarDataViewQueryChangeHandler,
  WarDataViewRemoteOperations,
  WarDataViewCacheHitHandler,
  WarDataViewCacheOptions,
  WarDataViewFilterExpression,
  WarDataViewFilterSerializer,
  WarDataViewGroup,
  WarDataViewGroupDescriptor,
  WarDataViewGroupExpandHandler,
  WarDataViewGroupState,
  WarDataViewMutation,
  WarDataViewMutationHandler,
  WarDataViewItemClickHandler,
  WarDataViewLayout,
  WarDataViewBreakpointOverrides,
  WarDataViewLayoutDefinition,
  WarDataViewFieldMap,
  WarDataViewObserver,
  WarDataViewStorageAdapter,
  WarDataViewTemplateContext,
  WarDataViewFormatting,
  WarDataViewRowColumn,
  WarDataViewSortDescriptor,
  WarDataViewPageChangeHandler,
  WarDataViewPollHandler,
  WarDataViewProvider,
  WarDataViewQuery,
  WarDataViewRequest,
  WarDataViewRetryHandler,
  WarDataViewRetryPolicy,
  WarDataViewRowsRenderedHandler,
  WarDataViewSignal,
  WarDataViewStateChangeHandler,
  WarDataViewSlotContext,
  WarDataViewSlots,
  WarDataViewEmptyContext,
  WarDataViewSortChange,
  WarDataViewCollation,
  WarDataViewComparator,
  WarDataViewActiveFilter,
  WarDataViewServerFacet,
  WarDataViewServerSource,
  WarDataViewSearchChange,
  WarDataViewSearchField,
  WarDataViewSortOption,
  WarDataViewFormatHelpers,
  WarDataViewSelectionMode,
  WarDataViewHighlight,
  WarDataViewHookContext,
  WarDataViewItemHook,
  WarDataViewItemClassFn,
  WarDataViewItemStateContext,
  WarDataViewItemStyleFn,
  WarDataViewTemplateSelector,
  WarDataViewSeparatorContext,
  WarDataViewSeparatorTemplate,
  WarDataViewGroupBy,
  WarDataViewGroupContext,
  WarDataViewGroupHeaderTemplate,
  WarDataViewErrorContext,
  WarDataViewErrorMode,
  WarDataViewToolbarContext,
  WarDataViewStreamMode,
  WarDataViewSubscribable,
  WarDataViewTemplate,
  WarDataViewTemplateResult,
  WarDataViewUpdateMode,
} from './types.js';

interface RowCache {
  item: WarDataViewItem;
  snapshot: string;
  template: WarDataViewTemplateResult;
}
interface RequestRun {
  controller: AbortController;
  previous: WarDataViewLoadState;
}
const transitions: Record<
  WarDataViewLoadState,
  readonly WarDataViewLoadState[]
> = {
  idle: ['loading', 'loaded', 'empty'],
  loading: ['idle', 'loaded', 'empty', 'error'],
  loaded: ['idle', 'loading', 'refreshing', 'empty', 'error'],
  empty: ['idle', 'loading', 'refreshing', 'loaded', 'error'],
  error: ['idle', 'loading', 'loaded', 'empty'],
  refreshing: ['idle', 'loading', 'loaded', 'empty', 'error'],
};
const stableKey = (query: WarDataViewQuery): string => {
  try {
    return JSON.stringify(query, Object.keys(query).sort());
  } catch {
    return String(Object.keys(query));
  }
};
const display = (value: unknown): string =>
  typeof value === 'string' ||
  typeof value === 'number' ||
  typeof value === 'boolean'
    ? String(value)
    : '';
const dev = () =>
  (import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV !== false;
const snapshot = (item: WarDataViewItem): string => {
  try {
    return JSON.stringify(item);
  } catch {
    return '';
  }
};
const normalize = (cause: unknown): WarDataViewError => {
  const value =
    cause && typeof cause === 'object'
      ? (cause as Record<string, unknown>)
      : {};
  const status = typeof value.status === 'number' ? value.status : undefined;
  return {
    message: typeof value.message === 'string' ? value.message : String(cause),
    ...(status === undefined ? {} : { status }),
    ...(typeof value.code === 'string' ? { code: value.code } : {}),
    cause,
    retryable:
      status === undefined || status === 408 || status === 429 || status >= 500,
  };
};

/**
 * Keyed local, asynchronous and streaming data presentation.
 *
 * @tag war-data-view
 */
export class WarDataView extends WarElement {
  static override properties = {
    data: { attribute: false, noAccessor: true },
    keyField: { type: String },
    keyFn: { attribute: false },
    columns: { attribute: false },
    itemTemplate: { attribute: false },
    selectedKeys: { attribute: false },
    filter: { attribute: false },
    compare: { attribute: false },
    autoLoad: { type: Boolean, attribute: 'auto-load' },
    emptyTemplate: { attribute: false },
    noResultsTemplate: { attribute: false },
    loadingTemplate: { attribute: false },
    skeletonTemplate: { attribute: false },
    layoutSkeletonTemplates: { attribute: false },
    skeletonCount: { attribute: 'skeleton-count' },
    skeletonAnimation: { attribute: 'skeleton-animation', reflect: true },
    loadingDelay: { type: Number, attribute: 'loading-delay' },
    errorTemplate: { attribute: false },
    refreshIndicator: { attribute: false },
    keepDataOnError: { type: Boolean },
    separatorTemplate: { attribute: false },
    showSeparators: { type: Boolean, attribute: 'show-separators' },
    groupBy: { attribute: 'group-by' },
    groupHeaderTemplate: { attribute: false },
    groupHeaderLabel: { attribute: false },
    groupKeyEquals: { attribute: false },
    maxGroupDepth: { type: Number, attribute: 'max-group-depth' },
    groupIndent: { type: Number, attribute: 'group-indent' },
    groupOptions: { attribute: false },
    groupDataSource: { attribute: false },
    paging: { attribute: false },
    selectionOptions: { attribute: false },
    editing: { attribute: false },
    reorderable: { type: Boolean },
    a11yRole: { attribute: 'a11y-role' },
    messages: { attribute: false },
    formatting: { attribute: false },
    theme: { attribute: false },
    stateOptions: { attribute: false },
    indexBar: { attribute: false },
    a11y: { attribute: false },
    itemInteractive: { type: Boolean, attribute: 'item-interactive' },
    reorderOptions: { attribute: false },
    onSelectionChange: { attribute: false },
    scrollRestoration: { attribute: false },
    keyboardNavigation: { attribute: false },
    virtualization: { attribute: false },
    virtualize: { attribute: false },
    groupPageSize: { type: Number, attribute: false },
    groupLoadMode: { attribute: false },
    treeData: { attribute: false },
    detail: { attribute: false },
    expandedItems: { attribute: false },
    layoutGroupHeaderTemplates: { attribute: false },
    stickyGroupHeaders: { type: Boolean, attribute: 'sticky-group-headers' },
    collapsedGroups: { attribute: false },
    expandedGroups: { attribute: false },
    groupToggle: { attribute: false },
    errorMode: { attribute: 'error-mode' },
    loadError: { attribute: false },
    preserveScroll: { type: Boolean },
    updateMode: { type: String },
    streamMode: { type: String },
    concurrency: { type: String },
    retryPolicy: { attribute: false },
    query: { attribute: false },
    insertPosition: { type: String },
    pollingInterval: { type: Number, attribute: 'polling-interval' },
    pauseWhenHidden: { type: Boolean, attribute: 'pause-when-hidden' },
    cache: { attribute: false },
    dataProvider: { attribute: false },
    remoteOperations: { attribute: false },
    total: { attribute: false },
    pageSize: { type: Number, attribute: 'page-size' },
    pageIndex: { type: Number, attribute: 'page-index' },
    sortDescriptors: { attribute: false },
    sortOptions: { attribute: false },
    defaultSort: { attribute: false },
    sortDropdownLabel: { type: String, attribute: 'sort-dropdown-label' },
    showUnsorted: { type: Boolean, attribute: 'show-unsorted' },
    multiSort: { type: Boolean, attribute: 'multi-sort' },
    comparators: { attribute: false },
    collation: { attribute: false },
    maxSortLevels: { type: Number, attribute: 'max-sort-levels' },
    showSortDirection: { type: Boolean, attribute: 'show-sort-direction' },
    sortMenuOpen: { state: true },
    onSortChange: { attribute: false },
    filterExpression: { attribute: false },
    serializeFilter: { attribute: false },
    filterDebounce: { type: Number, attribute: 'filter-debounce' },
    optimistic: { type: Boolean },
    layout: { type: String, reflect: true },
    cardTemplate: { attribute: false },
    rowColumns: { attribute: false },
    stripItemWidth: { type: Number, attribute: 'strip-item-width' },
    snap: { type: String, reflect: true },
    showStripControls: { type: Boolean, attribute: 'show-strip-controls' },
    onStripScroll: { attribute: false },
    density: { type: String, reflect: true },
    densityTokens: { attribute: false },
    mediaField: { type: String, attribute: 'media-field' },
    mediaAltField: { type: String, attribute: 'media-alt-field' },
    mediaAspectRatio: { type: String, attribute: 'media-aspect-ratio' },
    mediaFit: { type: String, attribute: 'media-fit' },
    mediaLazy: { type: Boolean, attribute: 'media-lazy' },
    mediaFallbackSrc: { type: String, attribute: 'media-fallback-src' },
    mediaPlaceholderTemplate: { attribute: false },
    mediaFallbackTemplate: { attribute: false },
    imageError: { attribute: false },
    mediaRootMargin: { type: String, attribute: 'media-root-margin' },
    imageLoad: { attribute: false },
    mediaFocalPoint: { attribute: false },
    mediaPlaceholder: { type: String, attribute: 'media-placeholder' },
    forceMediaRatio: { type: Boolean, attribute: 'force-media-ratio' },
    layoutSwitcher: { type: Boolean, attribute: 'layout-switcher' },
    layoutModes: { attribute: false },
    layoutSwitcherPosition: {
      type: String,
      attribute: 'layout-switcher-position',
    },
    onLayoutChange: { attribute: false },
    transition: { type: String },
    transitionDuration: { type: Number, attribute: 'transition-duration' },
    transitionEasing: { type: String, attribute: 'transition-easing' },
    transitionMaxItems: { type: Number, attribute: 'transition-max-items' },
    onTransitionStart: { attribute: false },
    onTransitionEnd: { attribute: false },
    preserveFocus: { type: Boolean, attribute: 'preserve-focus' },
    scrollAnchor: { type: String, attribute: 'scroll-anchor' },
    responsiveMode: { type: String, attribute: 'responsive-mode' },
    minItemWidth: { type: Number, attribute: 'min-item-width' },
    maxColumns: { type: Number, attribute: 'max-columns' },
    onColumnsChange: { attribute: false },
    breakpoints: { attribute: false },
    breakpointBasis: { type: String, attribute: 'breakpoint-basis' },
    onBreakpointChange: { attribute: false },
    activeBreakpoint: { state: true },
    tableReflow: { type: String, attribute: 'table-reflow', reflect: true },
    reflowBelow: { type: Number, attribute: 'reflow-below' },
    tableWidth: { state: true },
    stickyHeader: { type: Boolean, attribute: 'sticky-header', reflect: true },
    stickyFooter: { type: Boolean, attribute: 'sticky-footer', reflect: true },
    stickyOffset: { type: Number, attribute: 'sticky-offset' },
    scrollContainer: {
      type: String,
      attribute: 'scroll-container',
      reflect: true,
    },
    headerTemplate: { attribute: false },
    footerTemplate: { attribute: false },
    slots: { attribute: false },
    searchText: { attribute: false },
    searchable: { type: Boolean },
    searchPlaceholder: { attribute: 'search-placeholder' },
    searchCaseSensitive: { type: Boolean, attribute: 'search-case-sensitive' },
    searchSensitivity: { type: String, attribute: 'search-sensitivity' },
    searchDebounceMs: { type: Number, attribute: 'search-debounce-ms' },
    searchMinLength: { type: Number, attribute: 'search-min-length' },
    searchOnEnter: { type: Boolean, attribute: 'search-on-enter' },
    searchFields: { attribute: false },
    searchScopeSelector: { type: Boolean, attribute: 'search-scope-selector' },
    searchScope: { attribute: 'search-scope' },
    onSearchInput: { attribute: false },
    onSearchChange: { attribute: false },
    onSearchScopeChange: { attribute: false },
    fuzzy: { attribute: false },
    facets: { attribute: false },
    urlSync: { attribute: false },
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
    onQueryStateChange: { attribute: false },
    showFilterChips: { type: Boolean, attribute: 'show-filter-chips' },
    chipGrouping: { attribute: 'chip-grouping' },
    chipFormatter: { attribute: false },
    onChipRemove: { attribute: false },
    showClearAll: { type: Boolean, attribute: 'show-clear-all' },
    clearAllScope: { attribute: false },
    confirmClearAll: { type: Boolean, attribute: 'confirm-clear-all' },
    defaultFilters: { attribute: false },
    onClearAll: { attribute: false },
    expressionCombineMode: { attribute: 'expression-combine-mode' },
    operators: { attribute: false },
    facetState: { attribute: false },
    now: { attribute: false },
    onFilterChange: { attribute: false },
    facetTick: { state: true },
    highlightMatches: { type: Boolean, attribute: 'highlight-matches' },
    searchDraft: { state: true },
    toolbarPosition: { attribute: 'toolbar-position', reflect: true },
    templates: { attribute: false },
    virtual: { type: Boolean },
    estimatedItemSize: { type: Number, attribute: 'estimated-item-size' },
    itemSizeChange: { attribute: false },
    responsiveTemplates: { attribute: false },
    selectionMode: { type: String, attribute: 'selection-mode' },
    sanitizer: { attribute: false },
    allowUnsafeHtml: { type: Boolean, attribute: 'allow-unsafe-html' },
    locale: { type: String },
    highlight: { attribute: false },
    itemRendered: { attribute: false },
    itemUpdated: { attribute: false },
    itemRemoved: { attribute: false },
    viewRendered: { attribute: false },
    itemClass: { attribute: false },
    itemStyle: { attribute: false },
    templateSelector: { attribute: false },
    fallbackTemplateKey: { attribute: 'fallback-template-key' },
    fieldMap: { attribute: false },
    layoutTemplates: { attribute: false },
    persistLayout: { type: Boolean, attribute: 'persist-layout' },
    persistKey: { type: String, attribute: 'persist-key' },
    persistFields: { attribute: false },
    storageAdapter: { attribute: false },
    deviceProfiles: { type: String, attribute: 'device-profiles' },
    pointerAdaptive: { type: Boolean, attribute: 'pointer-adaptive' },
    coarsePointerSafeguard: {
      type: Boolean,
      attribute: 'coarse-pointer-safeguard',
    },
    hoverActions: { type: String, attribute: 'hover-actions', reflect: true },
    gap: { type: String },
    rowGap: { type: String, attribute: 'row-gap' },
    columnGap: { type: String, attribute: 'column-gap' },
    masonryOrder: { type: String, attribute: 'masonry-order' },
    onLayoutComplete: { attribute: false },
    stripAtStart: { state: true },
    stripAtEnd: { state: true },
    showRowHeader: { type: Boolean, attribute: 'show-row-header' },
    compactSlots: { attribute: false },
    denseSlots: { attribute: false },
    gridColumns: { type: Number, attribute: 'grid-columns' },
    equalHeightRows: {
      type: Boolean,
      attribute: 'equal-height-rows',
      reflect: true,
    },
    groupDescriptors: { attribute: false },
    expandedGroupKeys: { attribute: false },
  };

  declare keyField: string;
  declare keyFn?: WarDataViewKeyFn;
  declare columns: WarDataViewColumn[];
  declare itemTemplate: WarDataViewItemTemplate;
  declare selectedKeys: WarDataViewKey[];
  declare filter?: WarDataViewFilter;
  declare compare?: WarDataViewCompare;
  declare autoLoad: boolean;
  declare emptyTemplate: (
    context: WarDataViewEmptyContext,
  ) => WarDataViewTemplateResult;
  declare noResultsTemplate?: (
    context: WarDataViewEmptyContext,
  ) => WarDataViewTemplateResult;
  declare loadingTemplate: WarDataViewTemplate;
  declare skeletonTemplate?: (index: number) => WarDataViewTemplateResult;
  declare layoutSkeletonTemplates?: Record<
    string,
    (index: number) => WarDataViewTemplateResult
  >;
  declare skeletonCount: 'auto' | number;
  declare skeletonAnimation: 'pulse' | 'wave' | 'none';
  declare loadingDelay: number;
  private loadingShown = false;
  private loadingTimer?: ReturnType<typeof setTimeout>;
  declare errorTemplate?: WarDataViewErrorTemplate;
  declare refreshIndicator: WarDataViewTemplate;
  declare keepDataOnError: boolean;
  declare separatorTemplate?: WarDataViewSeparatorTemplate;
  declare showSeparators: boolean;
  declare groupBy?: WarDataViewGroupBy;
  declare groupHeaderTemplate?: WarDataViewGroupHeaderTemplate;
  declare groupHeaderLabel?: (
    key: string,
    group: WarDataViewGroupInfo,
  ) => string;
  declare groupKeyEquals?: (a: unknown, b: unknown) => boolean;
  declare maxGroupDepth?: number;
  declare groupIndent: number;
  declare groupOptions?: WarDataViewGroupOptions;
  declare virtualization?: WarDataViewVirtualization;
  declare keyboardNavigation?: WarDataViewKeyboardNavigation;
  declare scrollRestoration?: WarDataViewScrollRestoration;
  declare selectionOptions?: WarDataViewSelectionOptions;
  declare editing?: WarDataViewEditing;
  declare reorderable?: boolean;
  declare a11y?: WarDataViewA11y;
  declare a11yRole?: 'auto' | 'list' | 'listbox' | 'grid';
  declare messages?: Record<string, string>;
  declare formatting?: WarDataViewFormatting;
  declare theme?: WarDataViewTheme;
  declare stateOptions?: WarDataViewStateOptions;
  declare indexBar?: WarDataViewIndexBar;
  declare itemInteractive?: boolean;
  declare reorderOptions?: WarDataViewReorderOptions;
  declare onSelectionChange?: (change: WarDataViewSelectionChange) => void;
  declare paging?: WarDataViewPagingOptions;
  declare virtualize?: boolean | WarDataViewVirtualizeOptions;
  declare groupDataSource?: WarDataViewGroupDataSource;
  declare groupPageSize?: number;
  declare groupLoadMode?: WarDataViewGroupLoadMode;
  declare treeData?: WarDataViewTreeData;
  declare detail?: WarDataViewDetailOptions;
  declare expandedItems?: (string | number)[];
  private groupsSeen = '';
  declare layoutGroupHeaderTemplates?: Record<
    string,
    WarDataViewGroupHeaderTemplate
  >;
  declare stickyGroupHeaders: WarDataViewStickyGroupHeadersOption;
  declare collapsedGroups: string[];
  /** Controlled expansion: the keys of expanded groups. */
  declare expandedGroups?: string[];
  declare groupToggle?: (detail: WarDataViewGroupToggleDetail) => void;
  declare errorMode: WarDataViewErrorMode;
  declare loadError?: (detail: {
    error: WarDataViewError;
    request: WarDataViewQuery;
  }) => void;
  declare preserveScroll: boolean;
  declare updateMode: WarDataViewUpdateMode;
  declare streamMode: WarDataViewStreamMode;
  declare concurrency: WarDataViewConcurrency;
  declare insertPosition: WarDataViewInsertPosition;
  declare retryPolicy: WarDataViewRetryPolicy;
  declare query: WarDataViewQuery;
  declare pollingInterval: number;
  declare pauseWhenHidden: boolean;
  declare cache?: WarDataViewCacheOptions;
  declare dataProvider?: WarDataViewDataProvider;
  declare remoteOperations: WarDataViewRemoteOperations;
  declare total: number | null;
  declare pageSize: number;
  declare pageIndex: number;
  declare sortDescriptors: WarDataViewSortDescriptor[];
  declare sortOptions: WarDataViewSortOption[];
  declare defaultSort?: WarDataViewSortDescriptor;
  declare sortDropdownLabel: string;
  declare showUnsorted: boolean;
  /** Lets the sort panel stack several levels. */
  declare multiSort: boolean;
  /** Named comparators that sortOptions[].comparator can reference. */
  declare comparators: Record<string, WarDataViewComparator>;
  /** Collation for string sorting (Intl.Collator options). */
  declare collation: WarDataViewCollation | undefined;
  /** Most levels the sort panel accepts when multiSort is on. */
  declare maxSortLevels: number;
  declare showSortDirection: boolean;
  declare sortMenuOpen: boolean;
  declare onSortChange?: (detail: WarDataViewSortChange) => void;
  declare filterExpression?: WarDataViewFilterExpression;
  declare serializeFilter?: WarDataViewFilterSerializer;
  declare filterDebounce: number;
  declare optimistic: boolean;
  declare layout: WarDataViewLayout;
  declare gridColumns: number;
  declare cardTemplate?: WarDataViewItemTemplate;
  declare rowColumns: WarDataViewRowColumn[];
  declare showRowHeader: boolean;
  declare stripItemWidth: number;
  declare snap: 'none' | 'start' | 'center';
  declare showStripControls: boolean;
  declare onStripScroll?: (detail: {
    scrollLeft: number;
    atStart: boolean;
    atEnd: boolean;
  }) => void;
  declare density: 'comfortable' | 'standard' | 'compact';
  declare densityTokens: Record<string, string>;
  declare mediaField?: string;
  declare mediaAltField?: string;
  declare mediaAspectRatio?: string | number;
  declare mediaFit: 'cover' | 'contain';
  declare mediaLazy: boolean;
  declare mediaFallbackSrc?: string;
  declare mediaPlaceholderTemplate?: (
    item: WarDataViewItem,
  ) => WarDataViewTemplateResult;
  declare mediaFallbackTemplate?: (
    item: WarDataViewItem,
  ) => WarDataViewTemplateResult;
  declare imageError?: (detail: {
    item: WarDataViewItem;
    src: string;
    fallback: boolean;
  }) => void;
  declare mediaRootMargin: string;
  declare imageLoad?: (detail: { item: WarDataViewItem; src: string }) => void;
  private mediaObserver?: IntersectionObserver;
  private mediaObserverMargin?: string;
  private readonly mediaLoaded = new Set<string>();
  declare mediaFocalPoint?: { x: number; y: number };
  declare mediaPlaceholder?: string;
  declare forceMediaRatio: boolean;
  declare layoutSwitcher: boolean;
  declare layoutModes: WarDataViewLayout[];
  declare layoutSwitcherPosition: 'toolbar-start' | 'toolbar-end' | 'none';
  declare onLayoutChange?: (detail: {
    previous: WarDataViewLayout;
    next: WarDataViewLayout;
    source: 'user' | 'api';
  }) => void;
  declare transition: 'none' | 'fade' | 'move';
  declare transitionDuration: number;
  declare transitionEasing: string;
  declare transitionMaxItems: number;
  declare onTransitionStart?: () => void;
  declare onTransitionEnd?: () => void;
  private flipFirst?: Map<Element, DOMRect>;
  private flipRuns: Animation[] = [];
  declare preserveFocus: boolean;
  declare scrollAnchor: 'focused' | 'first-visible' | 'top';
  private restoreFocusKey?: WarDataViewKey;
  declare responsiveMode: 'none' | 'container' | 'viewport';
  declare minItemWidth: number;
  declare maxColumns: number;
  declare onColumnsChange?: (columns: number) => void;
  private responsiveObserver?: ResizeObserver;
  private lastResponsiveWidth = -1;
  declare breakpoints?: Record<string, WarDataViewBreakpointOverrides>;
  declare breakpointBasis: 'container' | 'viewport';
  declare onBreakpointChange?: (detail: {
    previous: string | undefined;
    next: string | undefined;
    resolvedOptions: WarDataViewBreakpointOverrides;
  }) => void;
  declare activeBreakpoint?: string;
  private layoutOverridden = false;
  private applyingBreakpoint = false;
  declare tableReflow: 'none' | 'stack' | 'scroll';
  declare reflowBelow: number;
  declare tableWidth: number;
  declare stickyHeader: boolean;
  declare stickyFooter: boolean;
  declare stickyOffset: number;
  declare scrollContainer: 'internal' | 'page';
  declare headerTemplate?: (
    context: WarDataViewSlotContext,
  ) => WarDataViewTemplateResult;
  declare footerTemplate?: (
    context: WarDataViewSlotContext,
  ) => WarDataViewTemplateResult;
  /** Named slot renderers; take precedence over headerTemplate and footerTemplate. */
  declare slots?: WarDataViewSlots;
  declare searchText: string;
  /** Shows the quick search box. */
  declare searchable: boolean;
  declare searchPlaceholder: string;
  declare searchCaseSensitive: boolean;
  declare searchSensitivity?: 'base' | 'accent' | 'case' | 'variant';
  /** Milliseconds typing must pause before the query applies; 0 applies synchronously. */
  declare searchDebounceMs: number;
  /** Shorter queries show all items and a hint. */
  declare searchMinLength: number;
  /** Applies the query only when Enter is pressed. */
  declare searchOnEnter: boolean;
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
  declare private facetTick: number;
  /** server: no local sorting, searching or filtering; the query goes to dataSource. */
  declare mode: 'client' | 'server';
  declare dataSource?: WarDataViewServerSource;
  /** Server features by name; a false entry disables that control with an explanation. */
  declare serverCapabilities: Record<string, boolean>;
  declare onQueryError?: (error: unknown) => void;
  declare requestFacetCounts: boolean;
  declare onFacetCountsChange?: (
    facets: Record<string, WarDataViewServerFacet>,
  ) => void;
  declare private serverFacets: Record<string, WarDataViewServerFacet>;
  declare facetCountsLoading: boolean;
  /** Built-in (read-only) presets listed ahead of the stored ones. */
  declare presets: WarDataViewPreset[];
  /** Storage adapter; defaults to localStorage. */
  declare presetStorage: WarDataViewPresetStorage | undefined;
  declare presetScope: WarDataViewPresetScope[];
  declare defaultPresetId: string;
  declare onPresetChange?: (detail: WarDataViewPresetChange) => void;
  declare private activePresetId: string;
  declare private presetError: string;
  declare private presetSaving: boolean;
  private storedPresets: WarDataViewPreset[] = [];
  /** Mirrors the query state into the URL query string. */
  declare urlSync: WarDataViewUrlSync | undefined;
  declare onQueryStateChange?: (state: WarDataViewQueryState) => void;
  private restoringState = false;
  declare showFilterChips: boolean;
  declare chipGrouping: 'facet' | 'value';
  declare chipFormatter?: (filter: WarDataViewActiveFilter) => string;
  declare onChipRemove?: (filter: WarDataViewActiveFilter) => void;
  declare showClearAll: boolean;
  declare clearAllScope: ('search' | 'facets' | 'expression' | 'sort')[];
  declare confirmClearAll: boolean;
  /** Facet selections restored by clearAll instead of empty. */
  declare defaultFilters: Record<string, WarDataViewFacetValue>;
  declare onClearAll?: (detail: { scope: string[] }) => void;
  /** and: facets narrow the expression result; replace: the expression ignores facets. */
  declare expressionCombineMode: 'and' | 'replace';
  declare operators: Record<string, WarDataViewOperator>;
  private facetUi = {
    expanded: new Set<string>(),
    collapsed: new Set<string>(),
    search: {} as Record<string, string>,
  };
  private preFacet: [WarDataViewKey, WarDataViewItem][] = [];
  declare private searchDraft: string;
  private scores = new Map<WarDataViewKey, number>();
  private defaultEmpty = () => html`No data`;
  private searchTimer: ReturnType<typeof setTimeout> | undefined;
  declare toolbarPosition: 'top' | 'bottom';
  declare layoutTemplates: Partial<
    Record<WarDataViewLayout, WarDataViewItemTemplate>
  >;
  declare fieldMap?: WarDataViewFieldMap;
  declare templates: Record<string, WarDataViewItemTemplate | undefined>;
  declare itemClass?: WarDataViewItemClassFn;
  declare itemStyle?: WarDataViewItemStyleFn;
  declare itemRendered?: WarDataViewItemHook;
  declare itemUpdated?: WarDataViewItemHook;
  declare itemRemoved?: WarDataViewItemHook;
  declare viewRendered?: (contexts: WarDataViewHookContext[]) => void;
  private hooked = new Map<string, WarDataViewHookContext>();
  declare highlight?: WarDataViewHighlight | boolean;
  declare selectionMode: WarDataViewSelectionMode;
  declare sanitizer?: (markup: string) => string;
  declare allowUnsafeHtml: boolean;
  declare locale?: string;
  declare responsiveTemplates?: Record<string, WarDataViewItemTemplate>;
  declare virtual: boolean;
  declare estimatedItemSize: number;
  declare itemSizeChange?: (detail: {
    key: WarDataViewKey;
    size: number;
  }) => void;
  private readonly itemSizes = new Map<WarDataViewKey, number>();
  private virtualTotal = 0;
  private virtualKeys: WarDataViewKey[] = [];
  private virtualWindow = { start: 0, end: 0, before: 0, after: 0 };
  declare templateSelector?: WarDataViewTemplateSelector;
  declare fallbackTemplateKey?: string;
  declare persistLayout: boolean;
  declare persistKey: string;
  declare persistFields: ('layout' | 'density' | 'columns')[];
  declare storageAdapter?: WarDataViewStorageAdapter;
  private persistRestored = false;
  declare deviceProfiles: 'none' | 'recommended';
  declare pointerAdaptive: boolean;
  declare coarsePointerSafeguard: boolean;
  declare hoverActions: 'always' | 'hover' | 'never';
  private pointerQuery?: MediaQueryList;
  declare gap: string;
  declare rowGap?: string;
  declare columnGap?: string;
  declare masonryOrder: 'balanced' | 'sequential';
  declare onLayoutComplete?: (detail: {
    columns: number;
    heights: number[];
  }) => void;
  private masonryObserver?: ResizeObserver;
  private masonryFrame = 0;
  declare stripAtStart: boolean;
  declare stripAtEnd: boolean;
  declare compactSlots: string[];
  declare denseSlots: string[];
  declare equalHeightRows: boolean;
  declare groupDescriptors: WarDataViewGroupDescriptor[];
  declare expandedGroupKeys: string[];
  onDataChange?: WarDataViewDataChangeHandler;
  onLoadStateChange?: WarDataViewStateChangeHandler;
  onDuplicateKey?: WarDataViewKeyHandler;
  onError?: WarDataViewErrorHandler;
  onRowsRendered?: WarDataViewRowsRenderedHandler;
  onItemsChanged?: WarDataViewItemsChangedHandler;
  onStreamComplete?: WarDataViewCallback;
  onStreamError?: WarDataViewErrorHandler;
  onRequestCancelled?: WarDataViewCallback;
  onRetry?: WarDataViewRetryHandler;
  onPoll?: WarDataViewPollHandler;
  onCacheHit?: WarDataViewCacheHitHandler;
  onMutationPending?: WarDataViewMutationHandler;
  onMutationCommit?: WarDataViewMutationHandler;
  onMutationRollback?: WarDataViewMutationHandler;
  onItemClick?: WarDataViewItemClickHandler;
  onGroupExpand?: WarDataViewGroupExpandHandler;
  onPageChange?: WarDataViewPageChangeHandler;
  onQueryChange?: WarDataViewQueryChangeHandler;
  readonly rowRenderCount = new Map<WarDataViewKey, number>();
  private source: WarDataViewData;
  private rows: WarDataViewItem[] = [];
  private keyed = new Map<WarDataViewKey, WarDataViewItem>();
  private rowCache = new Map<WarDataViewKey, RowCache>();
  private dirty = new Set<WarDataViewKey>();
  private state: WarDataViewLoadState = 'idle';
  private failure?: WarDataViewError;
  private runs = new Set<RequestRun>();
  private currentSignal?: AbortSignal;
  private lastQuery: WarDataViewQuery = {};
  private queue: Promise<void> = Promise.resolve();
  private generation = 0;
  private queueEpoch = 0;
  private stopStream?: () => void;
  private paused = false;
  private emissions: WarDataViewEmission[] = [];
  private frame?: number;
  private streamDone = false;
  private attempt = 0;
  private renderedKeys: WarDataViewKey[] = [];
  private focusedKey?: WarDataViewKey;
  private announcement = '';
  private batchFrame = false;
  private pollTimer?: ReturnType<typeof setTimeout>;
  private pollPaused = false;
  private pollCount = 0;
  private reason: WarDataViewLoadReason = 'initial';
  private requeryQueued = false;
  private readonly pending = new Map<WarDataViewKey, number>();
  private readonly chains = new Map<WarDataViewKey, Promise<undefined>>();
  private readonly baseline = new Map<
    WarDataViewKey,
    WarDataViewItem | undefined
  >();
  readonly groupStates = new Map<string, WarDataViewGroupState>();
  private requeryTimer?: ReturnType<typeof setTimeout>;
  private localCache = new Map<string, WarDataViewCacheEntry>();
  readonly cacheKeys: string[] = [];

  constructor() {
    super();
    this.keyField = '';
    this.columns = [];
    this.itemTemplate = (item) => this.defaultItem(item);
    this.selectedKeys = [];
    this.autoLoad = true;
    this.emptyTemplate = this.defaultEmpty;
    this.loadingTemplate = () => html`Loading`;
    this.refreshIndicator = () => html`Refreshing`;
    this.keepDataOnError = false;
    this.showSeparators = true;
    this.stickyGroupHeaders = false;
    this.collapsedGroups = [];
    this.groupIndent = 16;
    this.errorMode = 'replace';
    this.preserveScroll = true;
    this.updateMode = 'immutable';
    this.streamMode = 'snapshot';
    this.concurrency = 'latest-wins';
    this.insertPosition = 'end';
    this.retryPolicy = { maxAttempts: 1 };
    this.query = {};
    this.pollingInterval = 0;
    this.remoteOperations = {};
    this.total = null;
    this.pageSize = 50;
    this.pageIndex = 0;
    this.sortDescriptors = [];
    this.sortOptions = [];
    this.sortDropdownLabel = 'Sort';
    this.showUnsorted = true;
    this.multiSort = false;
    this.comparators = {};
    this.collation = undefined;
    this.maxSortLevels = 3;
    this.showSortDirection = true;
    this.sortMenuOpen = false;
    this.searchText = '';
    this.searchable = false;
    this.searchPlaceholder = 'Search';
    this.searchCaseSensitive = false;
    this.searchDebounceMs = 0;
    this.searchMinLength = 0;
    this.searchOnEnter = false;
    this.searchFields = undefined;
    this.searchScopeSelector = false;
    this.searchScope = '';
    this.searchDraft = '';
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
    this.showClearAll = false;
    this.clearAllScope = ['search', 'facets', 'expression'];
    this.confirmClearAll = false;
    this.defaultFilters = {};
    this.expressionCombineMode = 'and';
    this.operators = {};
    this.facetState = {};
    this.now = () => new Date();
    this.facetTick = 0;
    this.highlightMatches = false;
    this.toolbarPosition = 'top';
    this.skeletonCount = 'auto';
    this.skeletonAnimation = 'pulse';
    this.loadingDelay = 0;
    this.filterDebounce = 0;
    this.groupDescriptors = [];
    this.optimistic = false;
    this.layout = 'list';
    this.gridColumns = 3;
    this.rowColumns = [];
    this.showRowHeader = true;
    this.stripItemWidth = 180;
    this.snap = 'none';
    this.showStripControls = true;
    this.density = 'standard';
    this.densityTokens = {};
    this.mediaFit = 'cover';
    this.selectionMode = 'multi';
    this.virtual = false;
    this.estimatedItemSize = 48;
    this.allowUnsafeHtml = false;
    this.mediaLazy = true;
    this.mediaRootMargin = '200px';
    this.forceMediaRatio = false;
    this.layoutSwitcher = false;
    this.layoutModes = [];
    this.layoutSwitcherPosition = 'toolbar-start';
    this.transition = 'none';
    this.transitionDuration = 300;
    this.transitionEasing = 'ease';
    this.transitionMaxItems = 50;
    this.preserveFocus = true;
    this.scrollAnchor = 'focused';
    this.responsiveMode = 'none';
    this.minItemWidth = 200;
    this.maxColumns = 12;
    this.breakpointBasis = 'container';
    this.tableReflow = 'none';
    this.reflowBelow = 640;
    this.tableWidth = 0;
    this.stickyHeader = false;
    this.stickyFooter = false;
    this.stickyOffset = 0;
    this.scrollContainer = 'internal';
    this.templates = {};
    this.layoutTemplates = {};
    this.persistLayout = false;
    this.persistKey = 'default';
    this.persistFields = ['layout', 'density', 'columns'];
    this.deviceProfiles = 'none';
    this.pointerAdaptive = false;
    this.coarsePointerSafeguard = false;
    this.hoverActions = 'hover';
    this.gap = 'md';
    this.masonryOrder = 'balanced';
    this.stripAtStart = true;
    this.stripAtEnd = false;
    this.compactSlots = [];
    this.denseSlots = [];
    this.equalHeightRows = false;
    this.expandedGroupKeys = [];
    this.pauseWhenHidden = true;
    this.onVisibility = () => {
      if (!document.hidden) this.schedulePoll();
    };
  }
  private readonly onVisibility: () => void;

  get data(): WarDataViewData {
    return this.source;
  }
  set data(value: WarDataViewData) {
    const old = this.source;
    this.detachSource();
    this.source = value;
    if (value instanceof Promise) void value.catch(() => undefined);
    if (value === undefined) {
      this.rows = [];
      this.keyed.clear();
      this.rowCache.clear();
      this.setLoadState('idle', 'unbound');
      this.onDataChange?.(0);
    } else if (value === null || Array.isArray(value))
      this.accept(value ?? [], 'assignment');
    else {
      this.setLoadState('idle', 'source');
      if (this.isConnected && this.autoLoad) void this.load();
    }
    this.requestUpdate('data', old);
  }
  get loadState(): WarDataViewLoadState {
    return this.state;
  }
  get error(): WarDataViewError | undefined {
    return this.failure;
  }
  get signal(): WarDataViewSignal {
    return this.currentSignal;
  }
  static override styles = [
    css`
      [part='facet-histogram'] {
        display: flex;
        align-items: flex-end;
        block-size: 3rem;
        gap: 2px;
      }
      [part='facet-bar'] {
        flex: 1;
        background: currentcolor;
        opacity: 0.6;
        block-size: 0;
      }
      [part='facet-bar'][data-dim='true'] {
        opacity: 0.2;
      }
      [part='facet-bar'][data-level='1'] {
        block-size: 10%;
      }
      [part='facet-bar'][data-level='2'] {
        block-size: 20%;
      }
      [part='facet-bar'][data-level='3'] {
        block-size: 30%;
      }
      [part='facet-bar'][data-level='4'] {
        block-size: 40%;
      }
      [part='facet-bar'][data-level='5'] {
        block-size: 50%;
      }
      [part='facet-bar'][data-level='6'] {
        block-size: 60%;
      }
      [part='facet-bar'][data-level='7'] {
        block-size: 70%;
      }
      [part='facet-bar'][data-level='8'] {
        block-size: 80%;
      }
      [part='facet-bar'][data-level='9'] {
        block-size: 90%;
      }
      [part='facet-bar'][data-level='10'] {
        block-size: 100%;
      }
      [part='skeletons'][data-animation='pulse'] [part='skeleton'] {
        animation: war-dv-pulse 1.4s ease-in-out infinite;
      }
      [part='skeletons'][data-animation='wave'] [part='skeleton'] {
        animation: war-dv-pulse 0.9s linear infinite;
      }
      .war-visually-hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
      @keyframes war-dv-pulse {
        50% {
          opacity: 0.45;
        }
      }
      [part='group-header'][data-sticky='true'] {
        position: sticky;
        inset-block-start: 0;
        z-index: var(--war-data-view-sticky-z, 1);
        background: var(--war-data-view-group-header-bg, Canvas);
      }
      @media (prefers-reduced-motion: reduce) {
        [part='skeleton'] {
          animation: none !important;
        }
      }
    `,
    WarElement.styles,
    css`
      :host {
        display: block;
      }
      .items {
        display: block;
      }
      :host([layout='grid']) .items {
        display: grid;
        gap: var(--war-data-view-row-gap, 1rem)
          var(--war-data-view-column-gap, 1rem);
        grid-template-columns: repeat(var(--war-data-view-columns, 3), 1fr);
      }
      :host([layout='grid']) .items > [part='group'] {
        grid-column: 1 / -1;
        margin-block-end: var(--war-data-view-section-spacing, 0);
      }
      :host([layout='grid']) [part='group'] > [role='group'] {
        display: grid;
        gap: var(
          --war-data-view-section-gap,
          var(--war-data-view-row-gap, 1rem)
        );
        grid-template-columns: var(
          --war-data-view-section-columns,
          repeat(var(--war-data-view-columns, 3), 1fr)
        );
      }
      :host([layout='strip']) .items {
        display: flex;
        flex-wrap: nowrap;
        overflow-x: auto;
        overflow-y: hidden;
        column-gap: var(--war-data-view-column-gap, 0.75rem);
        scroll-behavior: var(--war-data-view-scroll-behavior, smooth);
        scroll-snap-type: var(--war-data-view-snap, none);
      }
      :host([layout='strip']) .items > [role='row'] {
        flex: 0 0 var(--war-data-view-strip-width, 180px);
        scroll-snap-align: var(--war-data-view-snap-align, none);
      }
      @media (prefers-reduced-motion: reduce) {
        :host([layout='strip']) .items {
          scroll-behavior: auto;
        }
      }
      :host([data-custom-layout]) .items {
        position: relative;
      }
      :host([data-custom-layout]) .items > [role='row'] {
        position: absolute;
        inset-block-start: 0;
        inset-inline-start: 0;
      }
      :host([layout='masonry']) .items {
        position: relative;
      }
      :host([layout='masonry']) .items > [role='row'] {
        position: absolute;
        inset-block-start: 0;
        inset-inline-start: 0;
        box-sizing: border-box;
      }
      :host([equal-height-rows]) .items {
        grid-auto-rows: 1fr;
      }
      [role='row'][tabindex] {
        cursor: pointer;
      }
      :host([layout='table']) [role='row'] {
        display: grid;
        grid-template-columns: var(--war-data-view-row-template, 1fr);
      }
      [data-align='end'] {
        text-align: end;
      }
      .media {
        position: relative;
        overflow: hidden;
        width: 100%;
        background: var(
          --war-data-view-media-placeholder,
          var(--war-color-surface-muted)
        );
        aspect-ratio: var(--war-data-view-media-ratio, auto);
      }
      .media img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: var(--war-data-view-media-fit, cover);
        object-position: var(--war-data-view-media-position, 50% 50%);
      }
      .media[data-state='loaded'] [part='placeholder'],
      .media:not([data-state='error']) [part='fallback'] {
        display: none;
      }
      .media [part='placeholder'],
      .media [part='fallback'] {
        position: absolute;
        inset: 0;
      }
      .media img {
        transition: opacity 200ms ease;
      }
      @media (prefers-reduced-motion: reduce) {
        .media img {
          transition: none;
        }
      }
      .media[data-state='error'] img {
        visibility: hidden;
      }
      :host([sticky-header]) [part='header'],
      :host([sticky-header]) [role='row']:has(> [role='columnheader']) {
        position: sticky;
        top: var(--war-data-view-sticky-offset, 0px);
        z-index: 2;
        background: var(
          --war-data-view-sticky-background,
          var(--war-color-surface)
        );
      }
      :host([sticky-footer]) [part='footer'] {
        position: sticky;
        bottom: 0;
        z-index: 2;
        background: var(
          --war-data-view-sticky-background,
          var(--war-color-surface)
        );
      }
      :host([data-stuck]) [part='header'] {
        box-shadow: var(--war-data-view-stuck-shadow, var(--war-shadow-sm));
      }
      :host([scroll-container='internal']) {
        overflow: auto;
        max-block-size: var(--war-data-view-max-height, none);
        scroll-padding-block: var(--war-data-view-sticky-padding, 0px);
      }
      :host([data-coarse]) [role='row'],
      :host([data-coarse]) button {
        min-block-size: 44px;
        min-inline-size: 44px;
      }
      [data-hover-action] {
        visibility: hidden;
      }
      :host([hover-actions='always']) [data-hover-action],
      :host([data-coarse]) [data-hover-action],
      [role='row']:hover [data-hover-action],
      [role='row']:focus-within [data-hover-action] {
        visibility: visible;
      }
      :host([hover-actions='never']) [data-hover-action] {
        display: none;
      }
      .stack > div {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
      }
      .stack dt {
        font-weight: 600;
        overflow-wrap: anywhere;
      }
      .stack dd {
        margin: 0;
      }
      :host([table-reflow='scroll'][layout='table']) .items {
        overflow-x: auto;
      }
      :host([table-reflow='scroll'][layout='table']) [role='row'] {
        min-width: max-content;
      }
      [data-align='center'] {
        text-align: center;
      }
      [role='gridcell'] {
        padding: var(--war-data-view-item-padding, 0.5rem 0.75rem);
        font-size: max(0.75rem, var(--war-data-view-font-size, 0.9375rem));
      }
      :host([layout='compact']) [role='gridcell'] {
        padding: var(--war-data-view-compact-padding, 0.25rem 0.5rem);
      }
      :host([layout='dense']) [role='gridcell'] {
        padding: var(--war-data-view-dense-padding, 0.125rem 0.375rem);
        font-size: 0.875em;
      }
    `,
  ];
  get items(): readonly WarDataViewItem[] {
    return this.rows;
  }
  /** Sort state shown in the dropdown. */
  getSort(): WarDataViewSortDescriptor[] {
    return this.sortDescriptors.map((entry) => ({ ...entry }));
  }
  registerComparator(name: string, comparator: WarDataViewComparator): void {
    this.comparators = { ...this.comparators, [name]: comparator };
  }
  private collators = new Map<string, Intl.Collator | null>();
  private collatorFor(
    option: WarDataViewCollation | undefined,
  ): Intl.Collator | undefined {
    const merged = { ...this.collation, ...option };
    if (!Object.keys(merged).length && !this.locale) return undefined;
    merged.locale ??= this.locale || undefined;
    if (merged.variant && merged.locale)
      merged.locale = `${merged.locale}-u-co-${merged.variant}`;
    const id = JSON.stringify(merged);
    let collator = this.collators.get(id);
    if (collator === undefined) {
      try {
        const { locale, ...rest } = merged;
        delete rest.variant;
        delete rest.nullsPosition;
        collator = new Intl.Collator(locale, rest);
        if (locale && Intl.Collator.supportedLocalesOf(locale).length === 0)
          console.warn(`WarDataView: collation locale "${locale}" unsupported`);
      } catch {
        console.warn('WarDataView: invalid collation options');
        collator = null;
      }
      this.collators.set(id, collator);
    }
    return collator ?? undefined;
  }
  /** Compares two items ascending for one sort level; nulls are handled by the caller. */
  private compareField(
    field: string,
    direction: 'asc' | 'desc',
    a: WarDataViewItem,
    b: WarDataViewItem,
  ): number {
    const option = this.sortOptions.find((o) => o.field === field);
    const custom =
      typeof option?.comparator === 'string'
        ? this.comparators[option.comparator]
        : option?.comparator;
    const locale = this.collation?.locale ?? option?.collation?.locale;
    const x = option?.sortValue && !custom ? option.sortValue(a) : a[field];
    const y = option?.sortValue && !custom ? option.sortValue(b) : b[field];
    if (custom) {
      try {
        const result = custom(a[field], b[field], { field, direction, locale });
        if (typeof result === 'number' && !Number.isNaN(result)) return result;
        console.warn('WarDataView: comparator returned a non-number');
        return 0;
      } catch (error) {
        console.error('WarDataView: comparator failed', error);
      }
    }
    if (typeof x === 'number' && typeof y === 'number') return x - y;
    if (typeof x === 'number') return -1;
    if (typeof y === 'number') return 1;
    const collator = this.collatorFor(option?.collation);
    return collator
      ? collator.compare(display(x), display(y))
      : display(x).localeCompare(display(y));
  }
  /** Sets (or with null clears) the sort; fires onSortChange once per change. */
  setSort(
    next: WarDataViewSortDescriptor | WarDataViewSortDescriptor[] | null,
    source: 'user' | 'api' = 'api',
  ): void {
    const list = next === null ? [] : Array.isArray(next) ? next : [next];
    if (
      this.sortOptions.length &&
      list.some(
        (entry) => !this.sortOptions.some((o) => o.field === entry.field),
      )
    ) {
      console.warn('WarDataView: setSort field is not in sortOptions');
      return;
    }
    if (new Set(list.map((entry) => entry.field)).size !== list.length) {
      console.warn('WarDataView: setSort fields must be unique');
      return;
    }
    const previousSort = this.getSort();
    if (JSON.stringify(previousSort) === JSON.stringify(list)) return;
    this.sortDescriptors = list.map((entry) => ({ ...entry }));
    const first = list[0];
    const label = first
      ? (this.sortOptions.find((o) => o.field === first.field)?.label ??
        first.field)
      : '';
    this.announcement = first
      ? `Sorted by ${label}, ${first.direction === 'desc' ? 'descending' : 'ascending'}`
      : 'Sorting cleared';
    const detail: WarDataViewSortChange = {
      sort: this.getSort(),
      previousSort,
      source,
    };
    this.onSortChange?.(detail);
    this.emit('sort-change', detail);
  }
  clearSort(): void {
    this.setSort(null, 'api');
  }
  /** Appends a sort level (first unused option when no field is given); rejected past maxSortLevels. */
  addSortLevel(
    field?: string,
    direction: 'asc' | 'desc' = 'asc',
    source: 'user' | 'api' = 'api',
  ): void {
    const levels = this.getSort();
    const chosen =
      field ??
      this.sortOptions.find((o) => !levels.some((l) => l.field === o.field))
        ?.field;
    if (!chosen || levels.some((l) => l.field === chosen)) {
      console.warn('WarDataView: addSortLevel needs an unused field');
      return;
    }
    if (levels.length >= Math.max(1, this.maxSortLevels)) {
      console.warn('WarDataView: addSortLevel exceeds maxSortLevels');
      return;
    }
    this.setSort([...levels, { field: chosen, direction }], source);
  }
  removeSortLevel(index: number, source: 'user' | 'api' = 'api'): void {
    const levels = this.getSort();
    if (index < 0 || index >= levels.length) return;
    levels.splice(index, 1);
    this.setSort(levels, source);
  }
  moveSortLevel(
    from: number,
    to: number,
    source: 'user' | 'api' = 'api',
  ): void {
    const levels = this.getSort();
    if (from < 0 || from >= levels.length || to < 0 || to >= levels.length)
      return;
    levels.splice(to, 0, ...levels.splice(from, 1));
    this.setSort(levels, source);
    this.announcement = `Sort level moved to position ${to + 1} of ${levels.length}`;
  }
  private multiSortPanel(): WarDataViewTemplateResult {
    const levels = this.sortDescriptors;
    const label = (field: string): string =>
      this.sortOptions.find((o) => o.field === field)?.label ?? field;
    const atMax = levels.length >= Math.max(1, this.maxSortLevels);
    return html`<ol part="sort-levels" aria-label="Sort levels">
      ${levels.map(
        (level, index) =>
          html`<li
            part="sort-level"
            aria-label=${`Sort level ${index + 1} of ${levels.length}: ${label(level.field)}, ${level.direction === 'desc' ? 'descending' : 'ascending'}`}
          >
            <select
              part="sort-level-field"
              aria-label=${`Field for level ${index + 1}`}
              @change=${(event: Event) => {
                const next = this.getSort();
                next[index] = {
                  ...level,
                  field: (event.target as HTMLSelectElement).value,
                };
                this.setSort(next, 'user');
              }}
            >
              ${this.sortOptions.map(
                (o) =>
                  html`<option
                    value=${o.field}
                    ?selected=${o.field === level.field}
                    ?disabled=${
                      o.field !== level.field &&
                      levels.some((l) => l.field === o.field)
                    }
                  >
                    ${o.label ?? o.field}
                  </option>`,
              )}
            </select>
            <button
              type="button"
              part="sort-level-direction"
              aria-label=${level.direction === 'desc' ? 'Sort ascending' : 'Sort descending'}
              @click=${() => {
                const next = this.getSort();
                next[index] = {
                  ...level,
                  direction: level.direction === 'desc' ? 'asc' : 'desc',
                };
                this.setSort(next, 'user');
              }}
            >
              ${level.direction === 'desc' ? '↓' : '↑'}
            </button>
            <button
              type="button"
              part="sort-level-up"
              aria-label=${`Move level ${index + 1} up`}
              ?disabled=${index === 0}
              @click=${() => this.moveSortLevel(index, index - 1, 'user')}
            >
              ▲
            </button>
            <button
              type="button"
              part="sort-level-down"
              aria-label=${`Move level ${index + 1} down`}
              ?disabled=${index === levels.length - 1}
              @click=${() => this.moveSortLevel(index, index + 1, 'user')}
            >
              ▼
            </button>
            <button
              type="button"
              part="sort-level-remove"
              aria-label=${`Remove level ${index + 1}`}
              @click=${() => this.removeSortLevel(index, 'user')}
            >
              ✕
            </button>
          </li>`,
      )}
      <li part="sort-level-actions">
        <button
          type="button"
          part="sort-add-level"
          ?disabled=${atMax || levels.length >= this.sortOptions.length}
          @click=${() => this.addSortLevel(undefined, 'asc', 'user')}
        >
          Add level
        </button>
        ${atMax ? html`<span part="sort-level-hint">Maximum levels reached</span>` : nothing}
        <button
          type="button"
          part="sort-reset"
          ?disabled=${!levels.length}
          @click=${() => this.setSort(null, 'user')}
        >
          Reset
        </button>
      </li>
    </ol>`;
  }
  private rankingActive(): boolean {
    return Boolean(
      this.fuzzy?.enabled &&
      this.fuzzy.rankResults !== false &&
      this.searchText.trim() &&
      !this.sortDescriptors.length,
    );
  }
  /** Character ranges of the fuzzy or exact match in one field of an item. */
  getMatchRanges(item: WarDataViewItem, field: string): [number, number][] {
    const query = this.searchText.trim();
    const text = display(this.getFieldValue(item, field));
    if (!query || !text) return [];
    if (this.fuzzy?.enabled && query.length > 2) {
      const merged: [number, number][] = [];
      for (const range of (
        F.fuzzyMatch?.(text, query, this.fuzzy)?.ranges ?? []
      ).sort((a, b) => a[0] - b[0])) {
        const last = merged.at(-1);
        if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
        else merged.push([...range]);
      }
      return merged;
    }
    const lower = text.toLowerCase();
    const needle = query.toLowerCase();
    const ranges: [number, number][] = [];
    for (
      let at = lower.indexOf(needle);
      at !== -1;
      at = lower.indexOf(needle, at + needle.length)
    )
      ranges.push([at, at + needle.length]);
    return ranges;
  }
  private sortLabel(): string {
    const first = this.sortDescriptors[0];
    if (!first && this.rankingActive())
      return `${this.sortDropdownLabel}: Relevance`;
    if (!first) return `${this.sortDropdownLabel}: Unsorted`;
    const label =
      this.sortOptions.find((o) => o.field === first.field)?.label ??
      first.field;
    const more =
      this.sortDescriptors.length > 1
        ? ` +${this.sortDescriptors.length - 1}`
        : '';
    return `${this.sortDropdownLabel}: ${label} ${first.direction === 'desc' ? '↓' : '↑'}${more}`;
  }
  private sortTemplate(): WarDataViewTemplateResult | typeof nothing {
    if (!this.sortOptions.length) return nothing;
    const current = this.sortDescriptors[0];
    const options: { field: string | null; label: string }[] = [
      ...(this.showUnsorted ? [{ field: null, label: 'Unsorted' }] : []),
      ...this.sortOptions.map((o) => ({
        field: o.field,
        label: o.label ?? o.field,
      })),
    ];
    const choose = (field: string | null): void => {
      const option = this.sortOptions.find((o) => o.field === field);
      this.setSort(
        field === null
          ? null
          : {
              field,
              direction:
                current?.field === field
                  ? current.direction
                  : (option?.defaultDirection ?? 'asc'),
            },
        'user',
      );
      this.sortMenuOpen = false;
      void this.updateComplete.then(() =>
        this.renderRoot
          .querySelector<HTMLElement>('[part="sort-button"]')
          ?.focus(),
      );
    };
    const move = (event: KeyboardEvent): void => {
      const items = [
        ...this.renderRoot.querySelectorAll<HTMLElement>(
          '[part="sort-option"]',
        ),
      ];
      const at = items.indexOf(event.target as HTMLElement);
      if (event.key === 'ArrowDown')
        items[Math.min(items.length - 1, at + 1)]?.focus();
      else if (event.key === 'ArrowUp') items[Math.max(0, at - 1)]?.focus();
      else if (event.key === 'Escape') {
        this.sortMenuOpen = false;
        void this.updateComplete.then(() =>
          this.renderRoot
            .querySelector<HTMLElement>('[part="sort-button"]')
            ?.focus(),
        );
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        (event.target as HTMLElement).click();
      } else return;
      event.preventDefault();
    };
    return html`<div part="sort" role="group" aria-label="Sort">
      <button
        type="button"
        part="sort-button"
        ?disabled=${this.mode === 'server' && this.serverCapabilities.sort === false}
        title=${this.mode === 'server' && this.serverCapabilities.sort === false ? 'The server does not support sorting' : ''}
        aria-haspopup="listbox"
        aria-expanded=${String(this.sortMenuOpen)}
        @click=${() => {
          this.sortMenuOpen = !this.sortMenuOpen;
          if (this.sortMenuOpen)
            void this.updateComplete.then(() =>
              this.renderRoot
                .querySelector<HTMLElement>(
                  '[part="sort-option"][aria-selected="true"], [part="sort-option"]',
                )
                ?.focus(),
            );
        }}
        @keydown=${(event: KeyboardEvent) => {
          if (event.key === 'ArrowDown' && !this.sortMenuOpen) {
            event.preventDefault();
            (event.currentTarget as HTMLElement).click();
          }
        }}
      >
        ${this.sortLabel()}
      </button>
      ${
        this.showSortDirection
          ? html`<button
              type="button"
              part="sort-direction"
              aria-pressed=${String(current?.direction === 'desc')}
              aria-label=${current?.direction === 'desc' ? 'Sort ascending' : 'Sort descending'}
              ?disabled=${!current}
              @click=${() =>
                current &&
                this.setSort(
                  {
                    field: current.field,
                    direction: current.direction === 'desc' ? 'asc' : 'desc',
                  },
                  'user',
                )}
            >
              ${current?.direction === 'desc' ? '↓' : '↑'}
            </button>`
          : nothing
      }
      ${
        this.sortMenuOpen && this.multiSort
          ? this.multiSortPanel()
          : this.sortMenuOpen
            ? html`<div
                role="listbox"
                part="sort-list"
                aria-label="Sort by"
                @keydown=${move}
              >
                ${options.map(
                  (option) =>
                    html`<div
                      role="option"
                      part="sort-option"
                      tabindex="-1"
                      aria-selected=${String((current?.field ?? null) === option.field)}
                      @click=${() => choose(option.field)}
                    >
                      ${option.label}
                    </div>`,
                )}
              </div>`
            : nothing
      }
    </div>`;
  }
  /** Context handed to the toolbar slot; its methods drive the view directly. */
  get toolbarContext(): WarDataViewToolbarContext {
    return {
      layout: this.layout,
      selectedCount: this.selectedKeys.length,
      query: this.searchText,
      sort: this.sortDescriptors,
      setLayout: (layout) => this.setLayout(layout, 'user'),
      setSort: (field, direction = 'asc') =>
        this.setSort(field ? { field, direction } : null, 'user'),
      setQuery: (text) => this.setSearch(text, 'user'),
    };
  }
  private toolbarTemplate(
    position: 'top' | 'bottom',
  ): WarDataViewTemplateResult | typeof nothing {
    const template = this.slots?.toolbar;
    if (!template || this.toolbarPosition !== position) return nothing;
    const content = this.safeTemplate(() => template(this.toolbarContext));
    const controls = (root: HTMLElement): HTMLElement[] =>
      [
        ...root.querySelectorAll<HTMLElement>(
          'button, input, select, textarea, [tabindex]',
        ),
      ].filter((node) => !node.hasAttribute('disabled'));
    const rove = (root: HTMLElement, active?: HTMLElement): void =>
      controls(root).forEach((node, index, all) =>
        node.setAttribute(
          'tabindex',
          (active ? node === active : index === 0) || all.length === 1
            ? '0'
            : '-1',
        ),
      );
    return html`<div
      role="toolbar"
      aria-label="Toolbar"
      aria-orientation="horizontal"
      part="toolbar"
      @focusin=${(event: FocusEvent) =>
        rove(event.currentTarget as HTMLElement, event.target as HTMLElement)}
      @keydown=${(event: KeyboardEvent) => {
        const key = event.key;
        if (key !== 'ArrowRight' && key !== 'ArrowLeft') return;
        const root = event.currentTarget as HTMLElement;
        const all = controls(root);
        const at = all.indexOf(event.target as HTMLElement);
        if (at < 0) return;
        if ((event.target as HTMLElement).tagName === 'INPUT') return;
        event.preventDefault();
        all[
          (at + (key === 'ArrowRight' ? 1 : all.length - 1)) % all.length
        ]!.focus();
      }}
    >
      ${content}
    </div>`;
  }
  /** Context handed to the header and footer slots. */
  get slotContext(): WarDataViewSlotContext {
    return {
      total: this.total ?? this.itemCount,
      visibleCount: this.itemCount,
      layout: this.layout,
    };
  }
  private slotWrapper(
    label: 'Header' | 'Footer',
    template:
      | ((context: WarDataViewSlotContext) => WarDataViewTemplateResult)
      | undefined,
  ): WarDataViewTemplateResult | typeof nothing {
    if (!template) return nothing;
    const content = this.slotTemplate(template);
    return html`<div
      role="group"
      aria-label=${label}
      part=${label.toLowerCase()}
    >
      ${content}
    </div>`;
  }
  private slotTemplate(
    template:
      | ((context: WarDataViewSlotContext) => WarDataViewTemplateResult)
      | undefined,
  ): WarDataViewTemplateResult | typeof nothing {
    if (!template) return nothing;
    const context = this.slotContext;
    const result = this.safeTemplate(() => template(context));
    return html`${result}`;
  }
  get itemCount(): number {
    return this.visible().length;
  }
  /** Context handed to the empty-state templates. */
  get emptyContext(): WarDataViewEmptyContext {
    return {
      reason: this.emptyReason,
      query: this.searchText,
      layout: this.layout,
      clearFilters: () => this.clearFilters(),
    };
  }
  /** Context handed to errorTemplate as its third argument. */
  private errorContext(): WarDataViewErrorContext {
    return {
      error: this.failure!,
      retry: () => {
        void this.retry();
      },
      partial: this.rows.length > 0,
      mode: this.errorMode,
    };
  }
  setFilterExpression(
    expression: WarDataViewFilterExpression | undefined,
  ): WarDataViewExpressionError[] {
    const errors = expression
      ? (F.validateFilterExpression?.(expression, {
          ...F.builtInOperators,
          ...this.operators,
        }) ?? [])
      : [];
    if (errors.length) return errors;
    const previousFilters = this.getFilters();
    this.filterExpression = expression;
    const detail: WarDataViewFilterChange = {
      filters: this.getFilters(),
      previousFilters,
      source: 'api',
    };
    this.onFilterChange?.(detail);
    this.emit('filter-change', detail);
    return [];
  }
  getFilterExpression(): WarDataViewFilterExpression | undefined {
    return this.filterExpression && structuredClone(this.filterExpression);
  }
  validateFilterExpression(expression: unknown): WarDataViewExpressionError[] {
    return (
      F.validateFilterExpression?.(expression, {
        ...F.builtInOperators,
        ...this.operators,
      }) ?? []
    );
  }
  registerOperator(name: string, operator: WarDataViewOperator): void {
    this.operators = { ...this.operators, [name]: operator };
  }
  /** Everything narrowing the data: search, facet selections and expression. */
  getActiveFilters(): WarDataViewActiveFilter[] {
    const out: WarDataViewActiveFilter[] = [];
    const query = this.searchText.trim();
    if (query)
      out.push({ id: 'search', kind: 'search', label: `Search: "${query}"` });
    for (const facet of this.facets) {
      const id = facetId(facet);
      const value = this.facetState[id];
      if (!value || !(F.isFacetActive?.(value) ?? !!value)) continue;
      const name = facet.label ?? facet.field;
      let parts: string[];
      if (Array.isArray(value))
        parts = value.map((v) => (v === '\u0000empty' ? '(Empty)' : v));
      else if ('values' in value) parts = value.values;
      else if ('preset' in value || 'from' in value || 'to' in value) {
        const date = value;
        parts = [date.preset ?? `${date.from ?? ''}–${date.to ?? ''}`];
      } else {
        const range = value as { min?: number; max?: number };
        const f = facet.formatValue ?? String;
        parts = [
          `${range.min === undefined ? '' : f(range.min)}–${range.max === undefined ? '' : f(range.max)}`,
        ];
      }
      if (this.chipGrouping === 'value' && parts.length > 1)
        for (const part of parts)
          out.push({
            id: `${id}:${part}`,
            kind: 'facet',
            facetId: id,
            values: [part],
            label: `${name}: ${part}`,
          });
      else
        out.push({
          id,
          kind: 'facet',
          facetId: id,
          values: parts,
          label: `${name}: ${parts.join(', ')}`,
        });
    }
    if (this.filterExpression)
      out.push({
        id: 'expression',
        kind: 'expression',
        label: 'Custom filter',
      });
    return out.map((f) => ({
      ...f,
      label: this.chipFormatter?.(f) ?? f.label,
    }));
  }
  /** Removes one active filter by chip id. */
  removeFilter(id: string, source: 'user' | 'api' = 'api'): void {
    const filter = this.getActiveFilters().find((f) => f.id === id);
    if (!filter) return;
    if (filter.kind === 'search') this.setSearch('', source);
    else if (filter.kind === 'expression') this.setFilterExpression(undefined);
    else if (filter.facetId) {
      const current = this.facetState[filter.facetId];
      const rest =
        filter.values && Array.isArray(current) && id.includes(':')
          ? current.filter((v) => !filter.values!.includes(v))
          : filter.values &&
              current &&
              !Array.isArray(current) &&
              'values' in current &&
              id.includes(':')
            ? {
                ...current,
                values: current.values.filter(
                  (v) => !filter.values!.includes(v),
                ),
              }
            : null;
      this.setFacetValue(filter.facetId, rest, source);
    }
    this.onChipRemove?.(filter);
  }
  /** Resets the configured scopes in one pass; defaultFilters replace empty facets. */
  clearAll(): void {
    if (this.confirmClearAll && !globalThis.confirm('Clear all filters?'))
      return;
    const scope = this.clearAllScope;
    const previousFilters = this.getFilters();
    if (scope.includes('search')) this.setSearch('', 'user');
    if (scope.includes('expression')) this.filterExpression = undefined;
    if (scope.includes('facets'))
      this.facetState = structuredClone(this.defaultFilters);
    if (scope.includes('sort')) this.setSort(null, 'user');
    const detail: WarDataViewFilterChange = {
      filters: this.getFilters(),
      previousFilters,
      source: 'user',
    };
    this.onFilterChange?.(detail);
    this.emit('filter-change', detail);
    this.onClearAll?.({ scope: [...scope] });
    this.emit('clear-all', { scope: [...scope] });
  }
  private chipsTemplate(): WarDataViewTemplateResult | typeof nothing {
    const filters = this.getActiveFilters();
    if (!this.showFilterChips && !this.showClearAll) return nothing;
    return html`<div part="chips" role="group" aria-label="Active filters">
      ${
        this.showFilterChips
          ? filters.map(
              (f) =>
                html`<span part="chip" data-kind=${f.kind}
                  >${f.label}
                  <button
                    type="button"
                    part="chip-remove"
                    aria-label=${`Remove filter ${f.label}`}
                    @click=${() => this.removeFilter(f.id, 'user')}
                  >
                    ×
                  </button></span
                >`,
            )
          : nothing
      }
      ${
        this.showClearAll
          ? html`<button
              type="button"
              part="clear-all"
              ?disabled=${!filters.length && !this.sortDescriptors.length}
              @click=${() => this.clearAll()}
            >
              Clear all
            </button>`
          : nothing
      }
    </div>`;
  }
  private presetsAdapter(): WarDataViewPresetStorage {
    return (this.presetStorage ??= F.localPresetStorage!());
  }
  /** Built-in presets followed by the stored ones. */
  getPresets(): WarDataViewPreset[] {
    return [
      ...this.presets.map((p) => ({ ...p, builtIn: true })),
      ...this.storedPresets,
    ];
  }
  /** Loads stored presets; adapter errors become a non-blocking message. */
  async loadPresets(): Promise<void> {
    try {
      this.storedPresets = await this.presetsAdapter().list();
      this.presetError = '';
    } catch (error) {
      this.presetError =
        error instanceof Error ? error.message : 'Presets unavailable';
    }
    this.requestUpdate();
  }
  /** Saves the current view as a named preset; a duplicate name is rejected unless overwrite is true. */
  async savePreset(
    name: string,
    overwrite = false,
  ): Promise<WarDataViewPreset | null> {
    const clean = name.trim();
    const existing = this.getPresets().find((p) => p.name === clean);
    if (!clean || existing?.builtIn || (existing && !overwrite)) {
      this.presetError = existing
        ? 'A preset with that name exists'
        : 'Name is required';
      return null;
    }
    const preset: WarDataViewPreset = {
      id:
        existing?.id ??
        `preset-${Date.now().toString(36)}-${this.storedPresets.length}`,
      name: clean,
      v: 1,
      state: (F.scopedState ?? ((s: WarDataViewQueryState) => s))(
        this.getQueryState(),
        this.presetScope,
      ),
    };
    try {
      await this.presetsAdapter().save(preset);
    } catch (error) {
      this.presetError =
        error instanceof Error ? error.message : 'Could not save preset';
      return null;
    }
    this.storedPresets = [
      ...this.storedPresets.filter((p) => p.id !== preset.id),
      preset,
    ];
    this.activePresetId = preset.id;
    this.presetError = '';
    this.onPresetChange?.({ action: 'save', preset });
    this.emit('preset-change', { action: 'save', preset });
    return preset;
  }
  /** Replaces the scoped query state with the preset in one change; invalid parts are dropped. */
  applyPreset(id: string): boolean {
    const preset = this.getPresets().find((p) => p.id === id);
    if (!preset) return false;
    const current = this.getQueryState();
    const next = { ...current };
    for (const scope of this.presetScope) {
      if (scope === 'sort')
        next.sort = (preset.state.sort ?? []).filter(
          (s) =>
            !this.sortOptions.length ||
            this.sortOptions.some((o) => o.field === s.field),
        );
      if (scope === 'search') {
        next.search = preset.state.search ?? '';
        next.scope = preset.state.scope ?? '';
      }
      if (scope === 'facets') next.facets = preset.state.facets ?? {};
      if (scope === 'expression') next.expression = preset.state.expression;
    }
    this.setQueryState(next);
    this.activePresetId = id;
    this.onPresetChange?.({ action: 'apply', preset });
    this.emit('preset-change', { action: 'apply', preset });
    return true;
  }
  async renamePreset(id: string, name: string): Promise<boolean> {
    const preset = this.storedPresets.find((p) => p.id === id);
    if (
      !preset ||
      !name.trim() ||
      this.getPresets().some((p) => p.name === name.trim())
    )
      return false;
    const next = { ...preset, name: name.trim() };
    try {
      await this.presetsAdapter().save(next);
    } catch (error) {
      this.presetError =
        error instanceof Error ? error.message : 'Could not rename preset';
      return false;
    }
    this.storedPresets = this.storedPresets.map((p) =>
      p.id === id ? next : p,
    );
    this.onPresetChange?.({ action: 'rename', preset: next });
    return true;
  }
  async deletePreset(id: string): Promise<boolean> {
    const preset = this.storedPresets.find((p) => p.id === id);
    if (!preset) return false;
    try {
      await this.presetsAdapter().remove(id);
    } catch (error) {
      this.presetError =
        error instanceof Error ? error.message : 'Could not delete preset';
      return false;
    }
    this.storedPresets = this.storedPresets.filter((p) => p.id !== id);
    if (this.activePresetId === id) this.activePresetId = '';
    this.onPresetChange?.({ action: 'delete', preset });
    return true;
  }
  /** True when the view differs from the applied preset. */
  get presetModified(): boolean {
    const preset = this.getPresets().find((p) => p.id === this.activePresetId);
    if (!preset) return false;
    return (
      JSON.stringify(
        (F.scopedState ?? ((s: WarDataViewQueryState) => s))(
          this.getQueryState(),
          this.presetScope,
        ),
      ) !==
      JSON.stringify(
        (F.scopedState ?? ((s: WarDataViewQueryState) => s))(
          {
            v: 1,
            sort: [],
            search: '',
            scope: '',
            facets: {},
            ...preset.state,
          },
          this.presetScope,
        ),
      )
    );
  }
  private presetsTemplate(): WarDataViewTemplateResult | typeof nothing {
    const all = this.getPresets();
    if (!all.length && !this.presetStorage) return nothing;
    const active = all.find((p) => p.id === this.activePresetId);
    return html`<div part="presets" role="group" aria-label="Presets">
      <select
        part="preset-select"
        aria-label=${`Presets${this.presetModified ? ', modified' : ''}`}
        @change=${(event: Event) => {
          const id = (event.target as HTMLSelectElement).value;
          if (id) this.applyPreset(id);
        }}
      >
        <option value="">Presets</option>
        ${all.map((p) => html`<option value=${p.id} ?selected=${p.id === this.activePresetId}>${p.name}</option>`)}
      </select>
      ${this.presetModified ? html`<span part="preset-modified">Modified</span>` : nothing}
      ${
        this.presetSaving
          ? html`<input
              part="preset-name"
              aria-label="Preset name"
              @keydown=${(event: KeyboardEvent) => {
                if (event.key === 'Enter') {
                  void this.savePreset(
                    (event.target as HTMLInputElement).value,
                  ).then((saved) => {
                    if (saved) this.presetSaving = false;
                  });
                } else if (event.key === 'Escape') this.presetSaving = false;
              }}
            />`
          : html`<button
              type="button"
              part="preset-save"
              @click=${() => (this.presetSaving = true)}
            >
              Save current view
            </button>`
      }
      ${active && !active.builtIn ? html`<button type="button" part="preset-delete" @click=${() => void this.deletePreset(active.id)}>Delete</button>` : nothing}
      ${this.presetError ? html`<span part="preset-error" role="alert">${this.presetError}</span>` : nothing}
    </div>`;
  }
  /** Sort, search, scope, facets and expression as one serializable object. */
  getQueryState(): WarDataViewQueryState {
    return {
      v: 1,
      sort: this.getSort(),
      search: this.searchText,
      scope: this.searchScope,
      facets: this.getFilters(),
      expression: this.getFilterExpression(),
    };
  }
  /** Restores a query state in one update; unknown facet ids are dropped. */
  setQueryState(state: WarDataViewQueryState | null): void {
    this.restoringState = true;
    const next = state ?? {
      v: 1 as const,
      sort: [],
      search: '',
      scope: '',
      facets: {},
    };
    this.sortDescriptors = next.sort.map((entry) => ({ ...entry }));
    this.searchText = next.search;
    this.searchDraft = next.search;
    this.searchScope = next.scope;
    this.facetState = Object.fromEntries(
      Object.entries(next.facets).filter(([id]) =>
        this.facets.some((f) => facetId(f) === id),
      ),
    );
    this.filterExpression = next.expression;
    this.restoringState = false;
    this.announcement = `${this.getActiveFilters().length} filters applied`;
    this.queryStateChanged();
  }
  private queryStateChanged(): void {
    const state = this.getQueryState();
    this.onQueryStateChange?.(state);
    this.emit('query-state-change', state);
    const sync = this.urlSync;
    if (sync?.enabled === false || !sync || typeof history === 'undefined')
      return;
    const prefix = sync.paramPrefix ?? 'dv.';
    const params = new URLSearchParams(location.search);
    for (const key of [...params.keys()])
      if (key.startsWith(prefix)) params.delete(key);
    const hasState =
      state.sort.length ||
      state.search ||
      state.scope ||
      Object.keys(state.facets).length ||
      state.expression;
    const query = hasState
      ? [params.toString(), F.serializeQueryState?.(state, prefix) ?? '']
          .filter(Boolean)
          .join('&')
      : params.toString();
    const url = `${location.pathname}${query ? `?${query}` : ''}${location.hash}`;
    if (sync.mode === 'replace') history.replaceState(null, '', url);
    else history.pushState(null, '', url);
  }
  /** Active facet selections by id. */
  getFilters(): Record<string, WarDataViewFacetValue> {
    return structuredClone(this.facetState);
  }
  /** Sets one facet selection (null clears it); fires onFilterChange once. */
  setFacetValue(
    id: string,
    value: WarDataViewFacetValue | null,
    source: 'user' | 'api' = 'api',
  ): void {
    const facet = this.facets.find((f) => facetId(f) === id);
    if (!facet) {
      console.warn(`WarDataView: unknown facet "${id}"`);
      return;
    }
    const previousFilters = this.getFilters();
    const next = { ...this.facetState };
    if (value === null || !(F.isFacetActive?.(value) ?? !!value))
      delete next[id];
    else next[id] = value;
    if (JSON.stringify(next) === JSON.stringify(previousFilters)) return;
    this.facetState = next;
    const detail: WarDataViewFilterChange = {
      filters: this.getFilters(),
      previousFilters,
      source,
    };
    this.onFilterChange?.(detail);
    this.emit('filter-change', detail);
  }
  private facetPanel(): WarDataViewTemplateResult | typeof nothing {
    this.visible();
    const now = this.now();
    return (
      F.renderFacetPanel?.(
        {
          facets: this.facets,
          state: this.facetState,
          itemsFor: (facet) => {
            const mode =
              (this.facetState[facetId(facet)] as { mode?: string } | undefined)
                ?.mode ?? facet.matchMode;
            const own = facet.disjunctive === false || mode === 'all';
            return this.preFacet
              .filter(([, item]) =>
                this.facets.every(
                  (other) =>
                    (other === facet && !own) ||
                    (F.matchesFacet ?? (() => true))(
                      item,
                      other,
                      this.facetState[facetId(other)],
                      now,
                    ),
                ),
              )
              .map(([, item]) => item);
          },
          ...this.facetUi,
          server: this.mode === 'server' ? this.serverFacets : undefined,
          countsLoading: this.facetCountsLoading,
          loadOptions: (id, query) => void this.loadFacetOptions(id, query),
          set: (facet, value) =>
            this.setFacetValue(facetId(facet), value, 'user'),
          rerender: () => {
            this.facetTick += 1;
          },
        },
        now,
      ) ?? nothing
    );
  }
  /** Number of items matching the current search, filters and expression. */
  get resultCount(): number {
    return this.itemCount;
  }
  /** Applies a search query now; fires onSearchChange once per change. */
  setSearch(text: string, source: 'user' | 'api' = 'api'): void {
    clearTimeout(this.searchTimer);
    let query = text;
    if (query.length > 500) {
      console.warn('WarDataView: search query truncated to 500 characters');
      query = query.slice(0, 500);
    }
    this.searchDraft = query;
    const previousQuery = this.searchText;
    if (previousQuery === query) return;
    this.searchText = query;
    const detail: WarDataViewSearchChange = { query, previousQuery, source };
    this.onSearchChange?.(detail);
    this.emit('search-change', detail);
  }
  clearSearch(): void {
    this.setSearch('', 'api');
  }
  /** Applies any pending debounced query right away. */
  flushSearch(): void {
    if (this.searchDraft !== this.searchText)
      this.setSearch(this.searchDraft, 'user');
  }
  setSearchScope(scope: string): void {
    const previousScope = this.searchScope;
    if (previousScope === scope) return;
    this.searchScope = scope;
    const detail = { scope, previousScope };
    this.onSearchScopeChange?.(detail);
    this.emit('search-scope-change', detail);
  }
  private searchFieldList(): WarDataViewSearchField[] | undefined {
    return this.searchFields?.map((entry) =>
      typeof entry === 'string' ? { field: entry } : entry,
    );
  }
  private searchInput(value: string): void {
    this.searchDraft = value;
    this.onSearchInput?.({ query: value });
    clearTimeout(this.searchTimer);
    if (this.searchOnEnter) return;
    if (value === '' || this.searchDebounceMs <= 0)
      this.setSearch(value, 'user');
    else
      this.searchTimer = setTimeout(
        () => this.setSearch(value, 'user'),
        this.searchDebounceMs,
      );
  }
  private searchTemplate(): WarDataViewTemplateResult | typeof nothing {
    if (!this.searchable) return nothing;
    const fields = this.searchFieldList();
    const min = this.searchMinLength;
    const short =
      this.searchDraft.trim().length > 0 &&
      this.searchDraft.trim().length < min;
    const scope = fields?.find((f) => f.field === this.searchScope);
    return html`<div part="search" role="search">
      <input
        type="search"
        part="search-input"
        ?disabled=${this.mode === 'server' && this.serverCapabilities.search === false}
        title=${this.mode === 'server' && this.serverCapabilities.search === false ? 'The server does not support search' : ''}
        aria-label=${this.searchPlaceholder}
        placeholder=${this.searchPlaceholder}
        .value=${this.searchDraft}
        aria-describedby="search-hint search-scope-note"
        @input=${(event: Event) =>
          this.searchInput((event.target as HTMLInputElement).value)}
        @keydown=${(event: KeyboardEvent) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            clearTimeout(this.searchTimer);
            this.setSearch(this.searchDraft, 'user');
          } else if (event.key === 'Escape' && this.searchDraft) {
            event.preventDefault();
            this.setSearch('', 'user');
          }
        }}
      />
      ${
        this.searchDraft
          ? html`<button
              type="button"
              part="search-clear"
              aria-label="Clear search"
              @click=${() => this.setSearch('', 'user')}
            >
              ×
            </button>`
          : nothing
      }
      ${
        this.searchScopeSelector && fields?.length
          ? html`<select
              part="search-scope"
              aria-label="Search in"
              @change=${(event: Event) =>
                this.setSearchScope((event.target as HTMLSelectElement).value)}
            >
              <option value="" ?selected=${!scope}>All fields</option>
              ${fields.map(
                (f) =>
                  html`<option value=${f.field} ?selected=${f === scope}>
                    ${f.label ?? f.field}
                  </option>`,
              )}
            </select>`
          : nothing
      }
      <span id="search-scope-note" class="war-visually-hidden"
        >${scope ? `Searching ${scope.label ?? scope.field}` : 'Searching all fields'}</span
      >
      <span id="search-hint" part="search-hint" ?hidden=${!short}
        >${short ? `Type at least ${min} characters` : ''}</span
      >
      <span part="search-count" role="status" aria-live="polite"
        >${this.resultCount} ${this.resultCount === 1 ? 'item' : 'items'}</span
      >
    </div>`;
  }
  /** Clears search text and filters, then moves focus to the first item. */
  clearFilters(): void {
    this.setSearch('', 'api');
    this.filter = undefined;
    this.filterExpression = undefined;
    void this.updateComplete.then(() => {
      this.shadowRoot
        ?.querySelector<HTMLElement>('[data-war-row][data-key]')
        ?.focus();
    });
  }
  private loadingResult(): WarDataViewTemplateResult {
    const skeleton =
      this.layoutSkeletonTemplates?.[this.layout] ??
      this.skeletonTemplate ??
      (F.defaultSkeleton?.(this) as typeof this.skeletonTemplate);
    if (!skeleton)
      return html`<div role="status">
        ${this.safeTemplate(this.loadingTemplate)}
      </div>`;
    const count =
      this.skeletonCount === 'auto'
        ? Math.max(1, Math.min(this.pageSize || 10, 12))
        : Math.max(0, Number(this.skeletonCount) || 0);
    return html`<div
      role="status"
      part="skeletons"
      data-animation=${this.skeletonAnimation}
    >
      <span class="war-visually-hidden">Loading</span>
      ${Array.from({ length: count }, (_, index) => html`<div aria-hidden="true" part="skeleton">${this.safeTemplate(() => skeleton(index))}</div>`)}
    </div>`;
  }
  private emptyTemplateResult(): WarDataViewTemplateResult {
    const context = this.emptyContext;
    const template =
      context.reason === 'filtered'
        ? (this.noResultsTemplate ?? this.emptyTemplate)
        : this.emptyTemplate;
    return html`<div role="status" part="empty">
      ${
        context.reason === 'filtered' &&
        context.query &&
        !this.noResultsTemplate &&
        this.emptyTemplate === this.defaultEmpty
          ? html`No results for “${context.query}”`
          : this.safeTemplate(() => template(context))
      }
    </div>`;
  }
  private get showEmpty(): boolean {
    return (
      this.state === 'empty' ||
      (this.state === 'loaded' && this.itemCount === 0)
    );
  }
  get emptyReason(): WarDataViewEmptyReason {
    return this.rows.length ? 'filtered' : 'no-data';
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.urlSync && this.urlSync.enabled !== false) {
      const restored = F.parseQueryState?.(
        location.search,
        this.urlSync.paramPrefix,
      );
      if (restored) this.setQueryState(restored);
    }
    document.addEventListener('visibilitychange', this.onVisibility);
    WarDataView.liveViews.add(this);
    this.addEventListener('scroll', this.onHostScroll);
    if (this.autoLoad && this.source && !Array.isArray(this.source))
      void this.load();
  }
  override disconnectedCallback(): void {
    clearTimeout(this.searchTimer);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.responsiveObserver?.disconnect();
    WarDataView.liveViews.delete(this);
    this.removeEventListener('scroll', this.onHostScroll);
    this.clearPoll();
    this.detachSource();
    this.mediaObserver?.disconnect();
    this.mediaObserver = undefined;
    this.runHooks(true);
    super.disconnectedCallback();
  }
  /** Token or CSS length -> CSS length; invalid or negative falls back to md and warns. */
  resolveGap(value: string | number | undefined): string {
    const tokens: Record<string, string> = {
      none: '0px',
      xs: '4px',
      sm: '8px',
      md: '16px',
      lg: '24px',
      xl: '32px',
    };
    const text = String(value ?? 'md').trim();
    if (text in tokens) return tokens[text]!;
    if (/^\d+(\.\d+)?$/.test(text)) return `${text}px`;
    if (/^\d+(\.\d+)?(px|rem|em|%|vw|vh|ch)$/.test(text)) return text;
    console.warn(`WarDataView: invalid gap "${text}", using md`);
    return tokens.md!;
  }
  /** Accepts 'w/h', 'w:h' or a number; returns a CSS aspect-ratio or undefined for none/invalid. */
  parseRatio(value: string | number | undefined): string | undefined {
    if (value === undefined || value === 'none') return undefined;
    const text = String(value).trim();
    const pair = /^(\d+(?:\.\d+)?)\s*[/:]\s*(\d+(?:\.\d+)?)$/.exec(text);
    if (pair && Number(pair[1]) > 0 && Number(pair[2]) > 0)
      return `${pair[1]} / ${pair[2]}`;
    if (/^\d+(\.\d+)?$/.test(text) && Number(text) > 0) return text;
    console.warn(`WarDataView: invalid media aspect ratio "${text}"`);
    return undefined;
  }
  private mediaBox(
    item: WarDataViewItem,
  ): WarDataViewTemplateResult | typeof nothing {
    if (
      !this.mediaField ||
      (this.layout === 'masonry' && !this.forceMediaRatio)
    )
      return nothing;
    const alt = this.mediaAltField ? display(item[this.mediaAltField]) : '';
    const src = display(item[this.mediaField]);
    const deferred =
      this.mediaLazy &&
      typeof IntersectionObserver !== 'undefined' &&
      !this.mediaLoaded.has(src);
    return html`<div class="media" part="media">
      <img
        src=${ifDefined(deferred ? undefined : src)}
        data-src=${src}
        alt=${alt}
        loading=${this.mediaLazy ? 'lazy' : 'eager'}
        @load=${(event: Event) => {
          const box = (event.target as HTMLElement).parentElement!;
          if (box.dataset.state !== 'fallback') box.dataset.state = 'loaded';
          const detail = { item, src };
          this.imageLoad?.(detail);
          this.emit('image-load', detail);
        }}
        @error=${(event: Event) => {
          const image = event.target as HTMLImageElement;
          const box = image.parentElement!;
          const fallback = box.dataset.state === 'fallback';
          if (box.dataset.state === 'error') return;
          const detail = { item, src: image.currentSrc || src, fallback };
          this.imageError?.(detail);
          this.emit('image-error', detail);
          if (!fallback && this.mediaFallbackSrc) {
            box.dataset.state = 'fallback';
            image.setAttribute('src', this.mediaFallbackSrc);
          } else box.dataset.state = 'error';
        }}
      />
      ${
        this.mediaPlaceholderTemplate
          ? html`<div part="placeholder" aria-hidden="true">
              ${this.safeTemplate(() => this.mediaPlaceholderTemplate!(item))}
            </div>`
          : nothing
      }
      ${
        this.mediaFallbackTemplate
          ? html`<div part="fallback">
              ${this.safeTemplate(() => this.mediaFallbackTemplate!(item))}
            </div>`
          : nothing
      }
    </div>`;
  }
  getLayout(): WarDataViewLayout {
    return this.layout;
  }
  /** Changes the layout when allowed; returns whether the mode was applied. */
  setLayout(next: WarDataViewLayout, source: 'user' | 'api' = 'api'): boolean {
    if (this.layoutModes.length && !this.layoutModes.includes(next)) {
      console.warn(`WarDataView: layout "${next}" is not in layoutModes`);
      return false;
    }
    if (!this.applyingBreakpoint && this.breakpoints)
      this.layoutOverridden = true;
    const previous = this.layout;
    if (previous === next) return true;
    this.layout = next;
    this.announcement = `Layout: ${next}`;
    const detail = { previous, next, source };
    this.onLayoutChange?.(detail);
    this.emit('layout-change', detail);
    return true;
  }
  private layoutSwitcherTemplate(): WarDataViewTemplateResult | typeof nothing {
    const modes = this.layoutModes;
    if (
      !this.layoutSwitcher ||
      modes.length < 2 ||
      this.layoutSwitcherPosition === 'none'
    )
      return nothing;
    return html`<div
      role="radiogroup"
      aria-label="Layout"
      part="layout-switcher"
      data-position=${this.layoutSwitcherPosition}
      @keydown=${(event: KeyboardEvent) => {
        const step =
          event.key === 'ArrowRight' || event.key === 'ArrowDown'
            ? 1
            : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
              ? -1
              : 0;
        if (!step) return;
        event.preventDefault();
        const next =
          modes[
            (modes.indexOf(this.layout) + step + modes.length) % modes.length
          ]!;
        this.setLayout(next, 'user');
        void this.updateComplete.then(() =>
          this.renderRoot
            .querySelector<HTMLElement>('[role="radio"][aria-checked="true"]')
            ?.focus(),
        );
      }}
    >
      ${modes.map(
        (mode) =>
          html`<button
            type="button"
            role="radio"
            aria-checked=${String(mode === this.layout)}
            tabindex=${mode === this.layout ? '0' : '-1'}
            @click=${() => this.setLayout(mode, 'user')}
          >
            ${WarDataView.customLayouts.get(mode)?.label ?? mode}
          </button>`,
      )}
    </div>`;
  }
  private scheduleMasonry(): void {
    if (this.layout !== 'masonry') {
      this.masonryObserver?.disconnect();
      return;
    }
    cancelAnimationFrame(this.masonryFrame);
    void this.updateComplete.then(() => {
      this.masonryFrame = requestAnimationFrame(() => this.packMasonry());
    });
  }
  /** Packs rows into columns: balanced = shortest column, sequential = round-robin. */
  packMasonry(): void {
    const host = this.stripEl();
    if (!host || this.layout !== 'masonry') return;
    const rows = [
      ...host.querySelectorAll<HTMLElement>(':scope > [role="row"]'),
    ];
    const count = Math.max(1, Math.trunc(Number(this.gridColumns)) || 1);
    const toPx = (length: string): number => {
      const match = /^([\d.]+)(px|rem|em)?/.exec(length);
      const amount = Number(match?.[1] ?? 0);
      return match?.[2] === 'rem' || match?.[2] === 'em' ? amount * 16 : amount;
    };
    const gap = toPx(this.resolveGap(this.rowGap ?? this.gap));
    const columnGap = toPx(this.resolveGap(this.columnGap ?? this.gap));
    const width = host.clientWidth;
    const columnWidth = (width - columnGap * (count - 1)) / count;
    const heights = new Array<number>(count).fill(0);
    this.masonryObserver ??=
      typeof ResizeObserver === 'undefined'
        ? undefined
        : new ResizeObserver(() => this.scheduleMasonry());
    this.masonryObserver?.disconnect();
    rows.forEach((row, index) => {
      row.style.setProperty('width', `${columnWidth}px`);
      const column =
        this.masonryOrder === 'sequential'
          ? index % count
          : heights.indexOf(Math.min(...heights));
      row.style.setProperty(
        'transform',
        `translate(${(this.isRtl() ? -1 : 1) * column * (columnWidth + columnGap)}px, ${heights[column]}px)`,
      );
      heights[column] = heights[column]! + row.offsetHeight + gap;
      this.masonryObserver?.observe(row);
    });
    host.style.setProperty('height', `${Math.max(0, ...heights) - gap}px`);
    this.onLayoutComplete?.({ columns: count, heights });
  }
  private stripEl(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('.items');
  }
  private syncStrip(): void {
    const strip = this.layout === 'strip' ? this.stripEl() : null;
    if (!strip) return;
    const rtl = getComputedStyle(this).direction === 'rtl';
    const max = Math.max(0, strip.scrollWidth - strip.clientWidth);
    const offset = Math.abs(strip.scrollLeft);
    const atStart = offset <= 1;
    const atEnd = offset >= max - 1;
    void rtl;
    if (atStart !== this.stripAtStart) this.stripAtStart = atStart;
    if (atEnd !== this.stripAtEnd) this.stripAtEnd = atEnd;
  }
  private stripScrolled(): void {
    this.syncStrip();
    const strip = this.stripEl();
    this.onStripScroll?.({
      scrollLeft: strip?.scrollLeft ?? 0,
      atStart: this.stripAtStart,
      atEnd: this.stripAtEnd,
    });
  }
  private stripBehavior(): ScrollBehavior {
    return globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth';
  }
  /** Scroll one visible page; direction 1 = forward, -1 = back (mirrors in RTL). */
  stripPage(direction: 1 | -1): void {
    const strip = this.stripEl();
    if (!strip) return;
    const rtl = getComputedStyle(this).direction === 'rtl';
    strip.scrollBy({
      left: direction * (rtl ? -1 : 1) * strip.clientWidth,
      behavior: this.stripBehavior(),
    });
  }
  /** Strip: scrolls to an item index. Grouped list: jumps to an index letter. */
  scrollToIndex(index: number): void;
  scrollToIndex(letter: string): boolean;
  scrollToIndex(
    index: number,
    options: WarDataViewScrollToIndexOptions,
  ): Promise<void>;
  scrollToIndex(
    target: number | string,
    options?: WarDataViewScrollToIndexOptions,
  ): boolean | void | Promise<void> {
    if (typeof target === 'number' && options)
      return (
        F.scrollToIndexAligned?.(this as never, target, options) ??
        Promise.resolve()
      );
    if (typeof target === 'string')
      return F.scrollToIndex?.(this as never, target) ?? false;
    const index = target;
    const strip = this.stripEl();
    const rows = strip?.querySelectorAll<HTMLElement>('[role="row"]');
    if (!strip || !rows?.length) return;
    const row =
      rows[Math.max(0, Math.min(rows.length - 1, Math.trunc(index)))]!;
    row.scrollIntoView({
      behavior: this.stripBehavior(),
      block: 'nearest',
      inline: this.snap === 'center' ? 'center' : 'start',
    });
  }
  private setLoadState(current: WarDataViewLoadState, reason: string): void {
    const previous = this.state;
    if (previous === current) return;
    if (!transitions[previous].includes(current) && dev())
      throw new Error(`Illegal data view transition: ${previous} → ${current}`);
    this.state = current;
    clearTimeout(this.loadingTimer);
    this.loadingShown = false;
    if (current === 'loading' || current === 'refreshing') {
      if (this.loadingDelay > 0 && current === 'loading')
        this.loadingTimer = setTimeout(() => {
          this.loadingShown = true;
          this.requestUpdate();
        }, this.loadingDelay);
      else this.loadingShown = true;
    }
    if (previous === 'loading' && current === 'loaded' && this.itemCount)
      this.announcement = `Loaded ${this.itemCount} items`;
    const change = { previous, current, reason };
    this.onLoadStateChange?.(change);
    this.emit('load-state-change', change);
    this.requestUpdate();
  }
  private key(item: WarDataViewItem, index: number): WarDataViewKey {
    const value = this.keyFn
      ? this.keyFn(item, index)
      : this.keyField
        ? item[this.keyField]
        : this.fieldMap?.key
          ? this.getFieldValue(item, 'key')
          : index;
    return typeof value === 'string' || typeof value === 'number'
      ? value
      : index;
  }
  private reindex(): void {
    this.keyed.clear();
    (this.treeData
      ? (F.flattenTree?.(this as never, this.rows) ?? this.rows)
      : this.rows
    ).forEach((item, index) => {
      const key = this.key(item, index);
      if (this.keyed.has(key)) {
        this.onDuplicateKey?.(key);
        if (dev()) console.warn('WarDataView duplicate key', key);
      } else this.keyed.set(key, item);
    });
    this.selectedKeys = this.selectedKeys.filter((key) => this.keyed.has(key));
    for (const key of this.rowCache.keys())
      if (!this.keyed.has(key)) this.rowCache.delete(key);
  }
  getItemByKey(key: WarDataViewKey): WarDataViewItem | undefined {
    return this.keyed.get(key);
  }
  private visible(): [WarDataViewKey, WarDataViewItem][] {
    let entries = [...this.keyed];
    if (this.mode === 'server') return entries;
    if (this.filter)
      entries = entries.filter(([, item]) => this.filter?.(item));
    const fold = (text: string): string => {
      if (this.searchSensitivity && F.foldSearch)
        return F.foldSearch(this as never, text);
      const base = text.normalize('NFC');
      const cased = this.searchCaseSensitive ? base : base.toLowerCase();
      return this.highlightOptions().on &&
        this.highlightOptions().ignoreDiacritics
        ? cased.normalize('NFD').replace(/\p{M}/gu, '')
        : cased;
    };
    const trimmed = this.searchText.trim();
    const fieldList = this.searchFieldList();
    if (fieldList && !fieldList.length && trimmed)
      console.warn('WarDataView: searchFields is empty, search is disabled');
    const needle =
      trimmed.length >= this.searchMinLength &&
      !(fieldList && !fieldList.length)
        ? fold(trimmed)
        : '';
    this.scores.clear();
    if (needle) {
      const fuzzy = this.fuzzy?.enabled ? this.fuzzy : undefined;
      entries = entries.filter(([key, item]) => {
        const scoped = this.searchScope
          ? fieldList?.filter((f) => f.field === this.searchScope)
          : fieldList;
        const fields: WarDataViewSearchField[] =
          scoped ?? Object.keys(item).map((field) => ({ field }));
        let best = 0;
        for (const f of fields) {
          const value = f.accessor ? f.accessor(item) : item[f.field];
          const text = Array.isArray(value)
            ? value.map(toText).join(' ')
            : toText(value);
          if (!text) continue;
          const weight = f.weight ?? 1;
          if (fuzzy && needle.length > 2) {
            const hit = F.fuzzyMatch?.(text, trimmed, fuzzy);
            if (hit) best = Math.max(best, hit.score * weight);
          } else if (fold(text).includes(needle)) best = Math.max(best, weight);
        }
        if (best > 0) this.scores.set(key, best);
        return best > 0;
      });
      if (
        this.fuzzy?.enabled &&
        this.fuzzy.rankResults !== false &&
        !this.sortDescriptors.length
      )
        entries.sort(
          (a, b) => (this.scores.get(b[0]) ?? 0) - (this.scores.get(a[0]) ?? 0),
        );
    }
    const expression = this.remoteOperations.filter
      ? undefined
      : this.filterExpression;
    const operators = { ...F.builtInOperators, ...this.operators };
    if (expression)
      entries = entries.filter(
        ([, item]) =>
          F.evaluateExpression?.(item, expression, operators) ?? true,
      );
    this.preFacet = entries;
    if (
      this.facets.length &&
      !(expression && this.expressionCombineMode === 'replace')
    ) {
      const now = this.now();
      entries = entries.filter(([, item]) =>
        this.facets.every((facet) =>
          (F.matchesFacet ?? (() => true))(
            item,
            facet,
            this.facetState[facetId(facet)],
            now,
          ),
        ),
      );
    }
    if (this.sortDescriptors.length && !this.remoteOperations.sort)
      entries.sort((a, b) => {
        for (const { field, direction } of this.sortDescriptors) {
          const option = this.sortOptions.find((o) => o.field === field);
          const x = option?.sortValue ? option.sortValue(a[1]) : a[1][field];
          const y = option?.sortValue ? option.sortValue(b[1]) : b[1][field];
          const missingX = x === null || x === undefined;
          const missingY = y === null || y === undefined;
          if (missingX || missingY) {
            if (missingX && missingY) continue;
            const first =
              (option?.collation?.nullsPosition ??
                this.collation?.nullsPosition) === 'first';
            return missingX === first ? -1 : 1;
          }
          const order = this.compareField(field, direction, a[1], b[1]);
          if (order) return direction === 'desc' ? -order : order;
        }
        return 0;
      });
    if (this.compare && this.insertPosition === 'sorted')
      entries.sort((a, b) => this.compare!(a[1], b[1]));
    const shown = this.treeData
      ? (F.treeVisible?.(this as never, entries) ?? entries)
      : entries;
    return this.paging ? (F.pageSlice?.(this as never, shown) ?? shown) : shown;
  }
  private accept(rows: WarDataViewItem[], reason: string): void {
    if (!Array.isArray(rows))
      throw new TypeError('WarDataView data must resolve to an array');
    const oldCount = this.itemCount;
    const refreshing = this.state === 'refreshing';
    this.rows = [...rows];
    this.failure = undefined;
    this.attempt = 0;
    this.reindex();
    this.setLoadState(this.itemCount ? 'loaded' : 'empty', reason);
    if (oldCount !== this.itemCount) {
      if (this.footerTemplate || this.slots?.footer)
        this.announcement = `Showing ${this.itemCount} of ${this.total ?? this.itemCount}`;
      else if (refreshing) this.announcement = `${this.itemCount} items`;
    }
    this.onDataChange?.(this.rows.length);
    this.emit('data-change', { count: this.rows.length });
    this.requestUpdate();
  }
  protected override willUpdate(changes: PropertyValues<this>): void {
    if (
      changes.has('selectionMode') &&
      changes.get('selectionMode') !== undefined
    )
      F.reconcileSelectionMode?.(this as never);
    if (changes.has('virtualization') && this.virtualization?.enabled)
      this.virtual = true;
    if (this.groupOptions?.expansionPersistence)
      F.restoreExpansion?.(this as never);
    if (changes.has('mode') && this.mode === 'server')
      this.remoteOperations = {
        sort: true,
        filter: true,
        paging: true,
        grouping: true,
      };
    if (changes.has('dataSource') && this.dataSource) {
      const source = this.dataSource;
      this.dataProvider = {
        load: async ({ signal, query }) => {
          this.facetCountsLoading = this.requestFacetCounts;
          try {
            const response = await source.query(query, { signal });
            if (
              !response ||
              !Array.isArray(response.items) ||
              (response.total !== undefined &&
                response.total !== null &&
                typeof response.total !== 'number')
            )
              throw new TypeError(
                'dataSource.query must resolve { items, total }',
              );
            return response;
          } catch (error) {
            this.facetCountsLoading = false;
            if (!signal.aborted) this.onQueryError?.(error);
            throw error;
          }
        },
      };
    }
    if (
      this.mode === 'server' &&
      this.hasUpdated &&
      (changes.has('searchText') ||
        changes.has('searchScope') ||
        changes.has('facetState') ||
        changes.has('filterExpression'))
    )
      this.requery('filter');
    if (!this.hasUpdated && (this.presetStorage || this.presets.length))
      void this.loadPresets().then(() => {
        if (this.defaultPresetId) this.applyPreset(this.defaultPresetId);
      });
    if (
      this.hasUpdated &&
      changes.has('urlSync') &&
      this.urlSync?.enabled !== false
    ) {
      const restored = F.parseQueryState?.(
        location.search,
        this.urlSync?.paramPrefix,
      );
      if (restored) this.setQueryState(restored);
    }
    if (
      this.hasUpdated &&
      !this.restoringState &&
      (changes.has('sortDescriptors') ||
        changes.has('searchText') ||
        changes.has('searchScope') ||
        changes.has('facetState') ||
        changes.has('filterExpression'))
    )
      queueMicrotask(() => this.queryStateChanged());
    if (
      (changes.has('searchFields') || changes.has('searchScope')) &&
      this.searchScope &&
      !this.searchFieldList()?.some((f) => f.field === this.searchScope)
    )
      this.searchScope = '';
    if (
      (changes.has('multiSort') || changes.has('maxSortLevels')) &&
      this.hasUpdated
    ) {
      const cap = this.multiSort ? Math.max(1, this.maxSortLevels) : 1;
      if (this.sortDescriptors.length > cap)
        this.setSort(this.getSort().slice(0, cap), 'api');
    }
    if (changes.has('persistLayout')) this.restorePersisted();
    if (
      (changes.has('layout') && changes.get('layout') !== undefined) ||
      (changes.has('density') && changes.get('density') !== undefined) ||
      (changes.has('gridColumns') && changes.get('gridColumns') !== undefined)
    )
      this.savePersisted();
    if (changes.has('layout') && changes.get('layout') !== undefined) {
      this.recordFlip();
      const active = this.shadowRoot?.activeElement as HTMLElement | null;
      this.restoreFocusKey = active ? this.focusedKey : undefined;
      if (!this.preserveFocus) active?.blur();
      if (!this.announcement.startsWith('Layout:'))
        this.announcement = `Layout: ${this.layout}`;
    }
    if (
      changes.has('keyField') ||
      changes.has('keyFn') ||
      changes.has('fieldMap')
    )
      this.reindex();
    if (changes.has('dataProvider')) {
      const provider = this.dataProvider;
      if (provider) {
        if (typeof provider.load !== 'function')
          throw new TypeError('WarDataView dataProvider.load is required');
        this.reason = 'initial';
        this.data = (request) => this.callProvider(provider, request);
      }
    } else if (changes.has('query') && this.dataProvider) this.requery('query');
    if (changes.has('groupDescriptors') && this.remoteOperations.grouping) {
      this.groupStates.clear();
      this.expandedGroupKeys = [];
      this.requery('group');
    }
    if (changes.has('sortDescriptors') && this.remoteOperations.sort)
      this.requery('sort');
    if (changes.has('filterExpression') && this.remoteOperations.filter) {
      if (this.remoteOperations.paging && this.pageIndex !== 0)
        this.pageIndex = 0;
      this.requery('filter', this.filterDebounce);
    }
    if (
      (changes.has('pageIndex') || changes.has('pageSize')) &&
      this.remoteOperations.paging &&
      changes.get('pageIndex') !== undefined
    ) {
      const detail = { pageIndex: this.pageIndex, pageSize: this.pageSize };
      this.onPageChange?.(detail);
      this.emit('page-change', detail);
      this.requery('page');
    }
    if (changes.has('pollingInterval') || changes.has('pauseWhenHidden'))
      this.schedulePoll();
    if (changes.has('rowColumns') || changes.has('tableWidth'))
      this.style.setProperty(
        '--war-data-view-row-template',
        this.isStacked()
          ? '1fr'
          : this.shownColumns()
              .map((column) => column.width ?? '1fr')
              .join(' ') || '1fr',
      );
    if (changes.has('density') || changes.has('densityTokens')) {
      const presets: Record<string, Record<string, string>> = {
        comfortable: {
          'item-padding': '0.75rem 1rem',
          'font-size': '1rem',
          'media-size': '3rem',
        },
        standard: {
          'item-padding': '0.5rem 0.75rem',
          'font-size': '0.9375rem',
          'media-size': '2.5rem',
        },
        compact: {
          'item-padding': '0.25rem 0.5rem',
          'font-size': '0.875rem',
          'media-size': '2rem',
        },
      };
      const tokens = {
        ...(presets[this.density] ?? presets.standard!),
        ...this.densityTokens,
      };
      for (const [name, value] of Object.entries(tokens))
        this.style.setProperty(`--war-data-view-${name}`, String(value));
    }
    if (
      changes.has('gap') ||
      changes.has('rowGap') ||
      changes.has('columnGap')
    ) {
      this.style.setProperty(
        '--war-data-view-row-gap',
        this.resolveGap(this.rowGap ?? this.gap),
      );
      this.style.setProperty(
        '--war-data-view-column-gap',
        this.resolveGap(this.columnGap ?? this.gap),
      );
      this.scheduleMasonry();
    }
    if (
      changes.has('mediaAspectRatio') ||
      changes.has('mediaFit') ||
      changes.has('mediaLazy') ||
      changes.has('mediaFallbackSrc') ||
      changes.has('mediaPlaceholderTemplate') ||
      changes.has('mediaFallbackTemplate') ||
      changes.has('mediaFocalPoint') ||
      changes.has('mediaPlaceholder')
    ) {
      const ratio = this.parseRatio(this.mediaAspectRatio);
      this.style.setProperty('--war-data-view-media-ratio', ratio ?? 'auto');
      this.style.setProperty(
        '--war-data-view-media-fit',
        this.mediaFit === 'contain' ? 'contain' : 'cover',
      );
      const point = this.mediaFocalPoint;
      this.style.setProperty(
        '--war-data-view-media-position',
        point ? `${point.x * 100}% ${point.y * 100}%` : '50% 50%',
      );
      if (this.mediaPlaceholder)
        this.style.setProperty(
          '--war-data-view-media-placeholder',
          this.mediaPlaceholder,
        );
      else this.style.removeProperty('--war-data-view-media-placeholder');
    }
    if (
      changes.has('stickyOffset') ||
      changes.has('stickyHeader') ||
      changes.has('stickyFooter')
    ) {
      this.style.setProperty(
        '--war-data-view-sticky-offset',
        `${Math.max(0, Number(this.stickyOffset) || 0)}px`,
      );
      this.style.setProperty(
        '--war-data-view-sticky-padding',
        `${Math.max(0, Number(this.stickyOffset) || 0) + (this.stickyHeader ? 48 : 0)}px`,
      );
    }
    if (changes.has('deviceProfiles') && !this.breakpoints) {
      if (this.deviceProfiles === 'recommended')
        this.breakpoints = WarDataView.recommendedProfiles;
    }
    if (changes.has('pointerAdaptive') || changes.has('coarsePointerSafeguard'))
      this.syncPointer();
    if (changes.has('tableReflow')) {
      this.syncResponsiveObserver();
      this.measureTable();
    }
    if (changes.has('breakpoints') || changes.has('breakpointBasis')) {
      this.syncResponsiveObserver();
      this.updateBreakpoints();
    }
    if (
      changes.has('responsiveMode') ||
      changes.has('minItemWidth') ||
      changes.has('maxColumns')
    ) {
      this.lastResponsiveWidth = -1;
      this.syncResponsiveObserver();
      this.updateResponsiveColumns();
    }
    if (changes.has('stripItemWidth'))
      this.style.setProperty(
        '--war-data-view-strip-width',
        `${Math.max(1, Number(this.stripItemWidth) || 180)}px`,
      );
    if (changes.has('snap')) {
      const mode =
        this.snap === 'start' || this.snap === 'center' ? this.snap : 'none';
      this.style.setProperty(
        '--war-data-view-snap',
        mode === 'none' ? 'none' : 'x mandatory',
      );
      this.style.setProperty('--war-data-view-snap-align', mode);
    }
    if (
      changes.has('layout') ||
      changes.has('data') ||
      changes.has('gridColumns') ||
      changes.has('masonryOrder')
    )
      this.scheduleMasonry();
    if (
      changes.has('layoutModes') &&
      this.layoutModes.length &&
      !this.layoutModes.includes(this.layout)
    )
      this.setLayout(this.layoutModes[0]!);
    if (changes.has('layout') || changes.has('data'))
      void this.updateComplete.then(() => this.syncStrip());
    if (changes.has('gridColumns'))
      this.style.setProperty(
        '--war-data-view-columns',
        String(Math.max(1, Math.floor(this.gridColumns) || 1)),
      );
    if (
      changes.has('cardTemplate') ||
      changes.has('rowColumns') ||
      changes.has('tableWidth') ||
      changes.has('templates') ||
      changes.has('highlight') ||
      changes.has('sanitizer') ||
      changes.has('allowUnsafeHtml') ||
      (changes.has('searchText') &&
        (Boolean(this.highlight) || this.highlightMatches)) ||
      changes.has('templateSelector') ||
      changes.has('fallbackTemplateKey') ||
      changes.has('fieldMap') ||
      changes.has('layoutTemplates') ||
      changes.has('tableReflow') ||
      changes.has('mediaField') ||
      changes.has('mediaLazy') ||
      changes.has('forceMediaRatio') ||
      changes.has('compactSlots') ||
      changes.has('denseSlots') ||
      changes.has('layout') ||
      changes.has('itemTemplate') ||
      changes.has('columns') ||
      changes.has('updateMode')
    )
      this.rowCache.clear();
    if (
      (changes.has('filter') ||
        changes.has('keyField') ||
        changes.has('keyFn')) &&
      (this.state === 'loaded' || this.state === 'empty')
    )
      this.setLoadState(this.itemCount ? 'loaded' : 'empty', 'filter');
    if (
      changes.has('autoLoad') &&
      this.autoLoad &&
      this.state === 'idle' &&
      this.source &&
      !Array.isArray(this.source)
    )
      void this.load();
  }

  invalidateCache(): void {
    (this.cache?.store ?? this.localCache).clear();
    this.localCache.clear();
    this.cacheKeys.length = 0;
  }
  /** Query actually forwarded to a provider: versioned and limited to remote operations. */
  protected remoteQuery(): WarDataViewQuery {
    const query: Record<string, unknown> = {};
    if (this.mode === 'server') {
      if (this.searchText.trim()) query.search = this.searchText.trim();
      if (this.searchScope) query.searchScope = this.searchScope;
      if (Object.keys(this.facetState).length) query.facets = this.getFilters();
      if (this.requestFacetCounts)
        query.facetCounts = this.facets.map((f) => facetId(f));
    }
    if (this.remoteOperations.paging) {
      query.pageIndex = this.pageIndex;
      query.pageSize = this.pageSize;
    }
    if (this.remoteOperations.grouping && this.groupDescriptors.length)
      query.group = this.groupDescriptors.map(({ field }) => ({ field }));
    if (this.remoteOperations.sort)
      query.sort = this.sortDescriptors.map(({ field, direction }) => ({
        field,
        direction: direction === 'desc' ? 'desc' : 'asc',
      }));
    if (this.remoteOperations.sort && this.sortDescriptors.length) {
      query.locale = this.collation?.locale ?? (this.locale || undefined);
      if (this.collation) query.collation = { ...this.collation };
    }
    if (this.remoteOperations.filter && this.filterExpression)
      query.filter = this.serializeFilter
        ? this.serializeFilter(this.filterExpression)
        : this.filterExpression;
    return query;
  }
  private callProvider(
    provider: WarDataViewDataProvider,
    request: WarDataViewRequest,
  ): Promise<WarDataViewItem[]> {
    const query = { version: 1, ...request.query, ...this.remoteQuery() };
    const reason = this.reason;
    this.reason = 'refresh';
    this.onQueryChange?.(query);
    this.emit('query-change', query);
    return Promise.resolve(
      provider.load({ signal: request.signal, query }, { reason }),
    ).then((response) => {
      const items = Array.isArray(response) ? response : response?.items;
      if (!Array.isArray(items))
        throw Object.assign(
          new Error('WarDataView dataProvider.load must resolve { items }'),
          { code: 'schema' },
        );
      this.total = Array.isArray(response) ? null : (response.total ?? null);
      if (!Array.isArray(response) && response.facets) {
        this.serverFacets = response.facets;
        this.facetCountsLoading = false;
        this.onFacetCountsChange?.(response.facets);
      }
      return items;
    });
  }
  /** Coalesces same-tick query changes into a single provider request. */
  protected requery(reason: WarDataViewLoadReason, delay = 0): void {
    if (!this.dataProvider || !this.isConnected) return;
    this.reason = reason;
    if (delay > 0) {
      clearTimeout(this.requeryTimer);
      this.requeryQueued = true;
      this.requeryTimer = setTimeout(() => this.runRequery(), delay);
      return;
    }
    if (this.requeryQueued) return;
    this.requeryQueued = true;
    queueMicrotask(() => this.runRequery());
  }
  private runRequery(): void {
    if (!this.requeryQueued) return;
    this.requeryQueued = false;
    this.requeryTimer = undefined;
    void this.start(
      this.state === 'loaded' || this.state === 'empty',
      this.query,
    );
  }
  get grouped(): boolean {
    return Boolean(
      this.remoteOperations.grouping && this.groupDescriptors.length,
    );
  }
  /** Loads the contents of one remote group; other groups stay interactive. */
  async loadGroup(key: string): Promise<void> {
    const provider = this.dataProvider;
    const existing = this.groupStates.get(key);
    if (
      !provider ||
      existing?.state === 'loading' ||
      existing?.state === 'loaded'
    )
      return;
    const entry: WarDataViewGroupState = { state: 'loading', items: [] };
    this.groupStates.set(key, entry);
    this.requestUpdate();
    try {
      const response = await provider.load(
        {
          signal: new AbortController().signal,
          query: {
            version: 1,
            ...this.query,
            ...this.remoteQuery(),
            groupKey: key,
          },
        },
        { reason: 'group' },
      );
      entry.items = Array.isArray(response) ? response : response.items;
      entry.state = 'loaded';
    } catch (cause) {
      entry.state = 'error';
      entry.error = normalize(cause);
    }
    this.requestUpdate();
  }
  toggleGroup(key: string | string[]): void {
    if (Array.isArray(key)) return this.setGroups([key], 'toggle', 'api');
    const open = this.expandedGroupKeys.includes(key);
    this.expandedGroupKeys = open
      ? this.expandedGroupKeys.filter((entry) => entry !== key)
      : [...this.expandedGroupKeys, key];
    if (!open) {
      this.onGroupExpand?.(key);
      this.emit('group-expand', { key });
      void this.loadGroup(key);
    }
  }
  private groupRows(): WarDataViewTemplateResult {
    return html`${this.rows.map((item) => {
      const group = item as unknown as WarDataViewGroup;
      const key = String(group.groupKey);
      const open = this.expandedGroupKeys.includes(key);
      const entry = this.groupStates.get(key);
      return html`<div role="row" aria-expanded=${String(open)}>
          <div role="gridcell">
            <button type="button" @click=${() => this.toggleGroup(key)}>
              ${key} (${group.count ?? 0})
            </button>
            ${
              group.aggregates
                ? html`<span data-part="aggregates"
                    >${Object.entries(group.aggregates)
                      .map(([name, value]) => `${name}: ${value}`)
                      .join(', ')}</span
                  >`
                : nothing
            }
          </div>
        </div>
        ${
          open && entry?.state === 'loading'
            ? html`<div role="status">
                ${this.safeTemplate(this.loadingTemplate)}
              </div>`
            : nothing
        }
        ${
          open && entry?.state === 'error'
            ? html`<div role="alert">${entry.error?.message}</div>`
            : nothing
        }
        ${
          open && entry?.state === 'loaded'
            ? entry.items.map(
                (child, index) =>
                  html`<div role="row">
                    <div role="gridcell">
                      ${this.itemTemplate(child, index, this.templateContext(child, index))}
                    </div>
                  </div>`,
              )
            : nothing
        }`;
    })}`;
  }
  get pageCount(): number | null {
    return this.total === null
      ? null
      : Math.max(1, Math.ceil(this.total / this.pageSize));
  }
  /** With an unknown total, a full page implies that another page may exist. */
  get hasNextPage(): boolean {
    if (this.total !== null) return this.pageIndex + 1 < this.pageCount!;
    return this.rows.length >= this.pageSize;
  }
  goToPage(index: number): void {
    const last = this.pageCount === null ? Infinity : this.pageCount - 1;
    this.pageIndex = Math.max(0, Math.min(last, Math.floor(index) || 0));
  }
  nextPage(): void {
    if (this.hasNextPage) this.goToPage(this.pageIndex + 1);
  }
  previousPage(): void {
    this.goToPage(this.pageIndex - 1);
  }
  lastPage(): void {
    if (this.pageCount !== null) this.goToPage(this.pageCount - 1);
  }
  pausePolling(): void {
    this.pollPaused = true;
    this.clearPoll();
  }
  resumePolling(): void {
    this.pollPaused = false;
    this.schedulePoll();
  }
  get polling(): boolean {
    return this.pollTimer !== undefined;
  }
  private clearPoll(): void {
    if (this.pollTimer !== undefined) clearTimeout(this.pollTimer);
    this.pollTimer = undefined;
  }
  private schedulePoll(): void {
    this.clearPoll();
    const source = this.source;
    const interval = Number(this.pollingInterval);
    if (
      !(interval > 0) ||
      this.pollPaused ||
      !this.isConnected ||
      this.runs.size ||
      typeof source !== 'function' ||
      (this.pauseWhenHidden && document.hidden)
    )
      return;
    this.pollTimer = setTimeout(() => {
      this.pollTimer = undefined;
      if (this.runs.size) return;
      this.pollCount++;
      this.onPoll?.(this.pollCount);
      this.emit('poll', { count: this.pollCount });
      void this.start(true, this.query);
    }, interval);
  }

  load(): Promise<void> {
    this.reason = this.state === 'idle' ? 'initial' : 'refresh';
    return this.start(false, this.query);
  }
  reload(): Promise<void> {
    return this.load();
  }
  refresh(): Promise<void> {
    return this.start(
      this.state === 'loaded' ||
        this.state === 'empty' ||
        this.state === 'refreshing',
      this.query,
    );
  }
  /** Fetches facet options matching a query from the server and merges them in. */
  async loadFacetOptions(id: string, query: string): Promise<void> {
    if (this.mode !== 'server' || !this.dataSource) return;
    try {
      const response = await this.dataSource.query(
        { facetOptions: { facet: id, query } },
        { signal: new AbortController().signal },
      );
      const options = response.facets?.[id]?.options;
      if (options)
        this.serverFacets = {
          ...this.serverFacets,
          [id]: { ...this.serverFacets[id], options },
        };
    } catch (error) {
      this.onQueryError?.(error);
    }
  }
  /** Repeats the last server query. */
  retryQuery(): Promise<void> {
    return this.retry();
  }
  retry(): Promise<void> {
    if (this.runs.size) return Promise.resolve();
    return this.start(false, this.lastQuery);
  }
  private start(refresh: boolean, query: WarDataViewQuery): Promise<void> {
    const source = this.source;
    if (!this.isConnected) return Promise.resolve();
    if (source == null || Array.isArray(source)) {
      if (source !== undefined) this.accept(source ?? [], 'load');
      return Promise.resolve();
    }
    if (
      typeof source === 'object' &&
      ('subscribe' in source || Symbol.asyncIterator in source)
    ) {
      this.bindStream(source);
      return Promise.resolve();
    }
    const savedQuery = { ...query };
    if (this.concurrency === 'queue') {
      const generation = this.generation;
      const epoch = this.queueEpoch;
      const next = this.queue.then(() => {
        if (
          generation === this.generation &&
          epoch === this.queueEpoch &&
          this.isConnected
        )
          return this.request(source, refresh, savedQuery);
      });
      this.queue = next;
      return next;
    }
    if (this.concurrency === 'latest-wins') this.cancel();
    return this.request(source, refresh, savedQuery);
  }
  private async request(
    source: Promise<WarDataViewItem[]> | WarDataViewProvider,
    refresh: boolean,
    query: WarDataViewQuery,
    revalidate = false,
  ): Promise<void> {
    const cacheKey = this.cache
      ? stableKey({ ...query, ...this.remoteQuery() })
      : undefined;
    const store = this.cache?.store ?? this.localCache;
    if (
      cacheKey !== undefined &&
      !refresh &&
      !revalidate &&
      typeof source === 'function'
    ) {
      const hit = store.get(cacheKey);
      if (hit) {
        const ttl = this.cache?.ttl ?? Infinity;
        const fresh = Date.now() - hit.at < ttl;
        if (fresh || this.cache?.staleWhileRevalidate) {
          this.cancel();
          this.accept(hit.items, 'cache');
          this.onCacheHit?.({ key: cacheKey, stale: !fresh });
          this.emit('cache-hit', { key: cacheKey, stale: !fresh });
          if (fresh) return;
          await this.updateComplete;
          return this.request(source, true, query, true);
        }
        store.delete(cacheKey);
      }
    }
    const run: RequestRun = {
      controller: new AbortController(),
      previous:
        this.state === 'loaded' || this.state === 'refreshing'
          ? 'loaded'
          : this.state === 'empty'
            ? 'empty'
            : 'idle',
    };
    const signal = run.controller.signal;
    this.runs.add(run);
    this.currentSignal = signal;
    this.lastQuery = query;
    this.failure = undefined;
    this.announcement = '';
    const scrollTop = this.scrollTop;
    const scrollLeft = this.scrollLeft;
    this.setLoadState(refresh ? 'refreshing' : 'loading', 'request');
    const max = Math.max(1, Math.floor(this.retryPolicy.maxAttempts) || 1);
    try {
      for (let attempt = 1; attempt <= max; attempt++) {
        try {
          const rows = await (typeof source === 'function'
            ? source({ signal, query })
            : source);
          if (signal.aborted || !this.isConnected) return;
          this.accept(rows, 'resolved');
          if (cacheKey !== undefined) {
            store.set(cacheKey, { items: rows, at: Date.now() });
            if (!this.cacheKeys.includes(cacheKey))
              this.cacheKeys.push(cacheKey);
          }
          await this.updateComplete;
          if (refresh && this.preserveScroll) {
            this.scrollTop = scrollTop;
            this.scrollLeft = scrollLeft;
          }
          return;
        } catch (cause) {
          if (signal.aborted || !this.isConnected) return;
          const error = normalize(cause);
          this.onError?.(error);
          this.emit('error', error);
          const retryable =
            this.retryPolicy.shouldRetry?.(error) ?? error.retryable;
          if (attempt === max || !retryable || typeof source !== 'function') {
            this.fail(error);
            return;
          }
          const delay = this.retryDelay(attempt, cause);
          this.attempt = attempt + 1;
          const detail = { attempt: this.attempt, delay, error };
          this.onRetry?.(detail);
          this.emit('retry', detail);
          this.requestUpdate();
          await new Promise<void>((resolve) => {
            const finish = () => {
              clearTimeout(timer);
              signal.removeEventListener('abort', finish);
              resolve();
            };
            const timer = setTimeout(finish, delay);
            signal.addEventListener('abort', finish, { once: true });
            if (signal.aborted) finish();
          });
          if (signal.aborted) return;
        }
      }
    } finally {
      this.runs.delete(run);
      this.schedulePoll();
    }
  }
  private retryDelay(attempt: number, cause: unknown): number {
    const policy = this.retryPolicy;
    const base = Math.max(0, policy.baseDelay ?? 1000);
    let delay =
      policy.backoff === 'none'
        ? 0
        : base * (policy.backoff === 'exponential' ? 2 ** (attempt - 1) : 1);
    const jitter =
      policy.jitter === true
        ? 0.2
        : Math.min(1, Math.max(0, policy.jitter || 0));
    delay *= 1 + (Math.random() * 2 - 1) * jitter;
    if (
      cause &&
      typeof cause === 'object' &&
      'headers' in cause &&
      cause.headers instanceof Headers
    ) {
      const after = cause.headers.get('Retry-After');
      if (after) {
        const ms = Number.isFinite(Number(after))
          ? Number(after) * 1000
          : Date.parse(after) - Date.now();
        if (Number.isFinite(ms)) delay = Math.max(delay, ms);
      }
    }
    return Math.round(delay);
  }
  private fail(error: WarDataViewError): void {
    const initial = !this.rows.length;
    this.failure = error;
    this.attempt = 0;
    const detail = { error, request: { ...this.lastQuery } };
    this.loadError?.(detail);
    this.emit('load-error', detail);
    if (!this.keepDataOnError && this.errorMode !== 'inline') {
      this.rows = [];
      this.keyed.clear();
    }
    this.setLoadState('error', 'rejected');
    if (initial)
      void this.updateComplete.then(() => {
        if (this.state === 'error' && this.isConnected)
          this.renderRoot
            .querySelector<HTMLButtonElement>('[role="alert"] button')
            ?.focus();
      });
  }
  cancel(): void {
    this.queueEpoch++;
    const runs = [...this.runs];
    this.runs.clear();
    for (const run of runs) {
      run.controller.abort();
      this.onRequestCancelled?.();
      this.emit('request-cancelled', {});
    }
    if (runs.length) {
      this.attempt = 0;
      this.setLoadState(runs[0]!.previous, 'cancelled');
    }
  }
  private detachSource(): void {
    this.generation++;
    this.cancel();
    const stop = this.stopStream;
    this.stopStream = undefined;
    stop?.();
    if (this.frame !== undefined) cancelAnimationFrame(this.frame);
    this.frame = undefined;
    this.emissions = [];
    this.paused = false;
  }

  notifyChanged(keys: WarDataViewKey | readonly WarDataViewKey[]): void {
    for (const key of typeof keys === 'string' || typeof keys === 'number'
      ? [keys]
      : keys) {
      if (this.keyed.has(key)) this.dirty.add(key);
      else if (dev()) console.warn('WarDataView unknown key', key);
    }
    this.requestUpdate();
  }
  setItemField(key: WarDataViewKey, field: string, value: unknown): void {
    const item = this.keyed.get(key);
    if (!item) {
      this.notifyChanged(key);
      return;
    }
    item[field] = value;
    this.notifyChanged(key);
    this.reindex();
  }
  /** All batches queued before the next animation frame share one render. */
  batchUpdates(fn: WarDataViewCallback): void {
    this.batchFrame = true;
    try {
      fn();
    } finally {
      this.requestUpdate();
    }
  }
  protected override async scheduleUpdate(): Promise<void> {
    if (this.batchFrame) {
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => resolve()),
      );
      this.batchFrame = false;
    }
    await super.scheduleUpdate();
  }
  get pendingMutations(): WarDataViewKey[] {
    return [...this.pending.keys()];
  }
  private settle(
    kind: WarDataViewMutation['kind'],
    keys: WarDataViewKey[],
    outcome: 'pending' | 'commit' | 'rollback',
    error?: WarDataViewError,
    extra?: Partial<WarDataViewMutation>,
  ): void {
    for (const key of keys) {
      if (outcome === 'pending' && !this.pending.has(key))
        this.baseline.set(key, this.keyed.get(key));
      const count =
        (this.pending.get(key) ?? 0) + (outcome === 'pending' ? 1 : -1);
      if (count > 0) this.pending.set(key, count);
      else this.pending.delete(key);
    }
    const detail: WarDataViewMutation = {
      kind,
      keys,
      ...(error ? { error } : {}),
      ...extra,
    };
    const handler =
      outcome === 'pending'
        ? this.onMutationPending
        : outcome === 'commit'
          ? this.onMutationCommit
          : this.onMutationRollback;
    handler?.(detail);
    this.emit(`mutation-${outcome}`, detail);
    this.requestUpdate();
  }
  private writer<K extends 'insert' | 'update' | 'remove'>(kind: K) {
    return this.dataProvider?.[kind];
  }
  addItems(items: WarDataViewItem | WarDataViewItem[]): Promise<void> | void {
    const insert = this.writer('insert');
    if (!insert) return this.localAdd(items);
    return this.remoteAdd(items, insert);
  }
  private async remoteAdd(
    items: WarDataViewItem | WarDataViewItem[],
    insert: NonNullable<WarDataViewDataProvider['insert']>,
  ): Promise<void> {
    const incoming = Array.isArray(items) ? items : [items];
    const keys = incoming.map((item, index) =>
      this.key(item, this.rows.length + index),
    );
    this.settle('add', keys, 'pending', undefined, { items: incoming });
    if (this.optimistic) this.localAdd(incoming);
    try {
      const saved = await Promise.all(incoming.map((item) => insert(item)));
      const replaced: [WarDataViewKey, WarDataViewKey][] = [];
      saved.forEach((item, index) => {
        const next = this.key(item, index);
        if (next !== keys[index]) replaced.push([keys[index]!, next]);
      });
      if (this.optimistic) {
        for (const [from, to] of replaced)
          this.swapKey(from, saved[keys.indexOf(from)]!, to);
        this.localUpdate(
          saved.filter((item, i) => keys[i] === this.key(item, i)),
        );
      } else this.localAdd(saved);
      this.settle('add', keys, 'commit', undefined, { replaced });
    } catch (cause) {
      if (this.optimistic) this.localRemove(keys);
      this.settle('add', keys, 'rollback', normalize(cause));
    }
  }
  updateItems(
    items: WarDataViewItem | WarDataViewItem[],
    replace = false,
  ): Promise<void> | void {
    const update = this.writer('update');
    if (!update) return this.localUpdate(items, replace);
    return this.remoteUpdate(items, replace, update);
  }
  private async remoteUpdate(
    items: WarDataViewItem | WarDataViewItem[],
    replace: boolean,
    update: NonNullable<WarDataViewDataProvider['update']>,
  ): Promise<void> {
    const incoming = Array.isArray(items) ? items : [items];
    const keys = incoming.map((item, index) => this.key(item, index));
    this.settle('update', keys, 'pending', undefined, { items: incoming });
    if (this.optimistic) this.localUpdate(incoming, replace);
    const run = Promise.all(
      keys.map((key) => this.chains.get(key) ?? Promise.resolve(undefined)),
    ).then(() => Promise.all(incoming.map((item) => update(item))));
    const tail = run.then(
      () => undefined,
      () => undefined,
    );
    for (const key of keys) this.chains.set(key, tail);
    try {
      const saved = await run;
      saved.forEach((item, index) => this.baseline.set(keys[index]!, item));
      this.localUpdate(
        saved.filter((_, index) => (this.pending.get(keys[index]!) ?? 0) <= 1),
        true,
      );
      this.settle('update', keys, 'commit');
    } catch (cause) {
      this.settle('update', keys, 'rollback', normalize(cause));
      if (this.optimistic)
        for (const key of keys) {
          const before = this.baseline.get(key);
          if (!this.pending.has(key) && before && this.keyed.has(key))
            this.localUpdate(before, true);
        }
    }
  }
  removeItems(
    input:
      WarDataViewKey | WarDataViewItem | (WarDataViewKey | WarDataViewItem)[],
  ): Promise<void> | void {
    const remove = this.writer('remove');
    if (!remove) return this.localRemove(input);
    return this.remoteRemove(input, remove);
  }
  private async remoteRemove(
    input:
      WarDataViewKey | WarDataViewItem | (WarDataViewKey | WarDataViewItem)[],
    remove: NonNullable<WarDataViewDataProvider['remove']>,
  ): Promise<void> {
    const entries = Array.isArray(input) ? input : [input];
    const keys = entries.map((entry) =>
      typeof entry === 'object'
        ? this.key(entry, this.rows.indexOf(entry))
        : entry,
    );
    const prior = keys
      .map((key) => this.keyed.get(key))
      .filter(Boolean) as WarDataViewItem[];
    this.settle('remove', keys, 'pending', undefined, { items: prior });
    if (this.optimistic) this.localRemove(keys);
    try {
      await Promise.all(keys.map((key) => remove(key)));
      if (!this.optimistic) this.localRemove(keys);
      this.settle('remove', keys, 'commit');
    } catch (cause) {
      if (this.optimistic) this.localAdd(prior);
      this.settle('remove', keys, 'rollback', normalize(cause));
    }
  }
  /** Adds items locally without calling the provider. */
  insertLocal(items: WarDataViewItem | WarDataViewItem[]): void {
    this.localAdd(items);
  }
  /** Replaces a temporary key by a server-assigned one. */
  swapKey(
    from: WarDataViewKey,
    item: WarDataViewItem,
    to: WarDataViewKey,
  ): void {
    const rows = this.rows.map((row, index) =>
      this.key(row, index) === from ? item : row,
    );
    this.selectedKeys = this.selectedKeys.map((key) =>
      key === from ? to : key,
    );
    this.commitItems(rows, { added: [to], updated: [], removed: [from] });
  }
  private localAdd(items: WarDataViewItem | WarDataViewItem[]): void {
    const incoming = Array.isArray(items) ? items : [items];
    const keys = new Set(this.keyed.keys());
    const added: WarDataViewKey[] = [];
    for (const [index, item] of incoming.entries()) {
      const key = this.key(item, this.rows.length + index);
      if (keys.has(key)) {
        if (dev()) throw new Error(`WarDataView duplicate key: ${key}`);
        continue;
      }
      keys.add(key);
      added.push(key);
    }
    const rows =
      this.insertPosition === 'start'
        ? [...incoming, ...this.rows]
        : [...this.rows, ...incoming];
    this.commitItems(rows, { added, updated: [], removed: [] });
  }
  private localUpdate(
    items: WarDataViewItem | WarDataViewItem[],
    replace = false,
  ): void {
    const incoming = Array.isArray(items) ? items : [items];
    const patches = new Map(
      incoming.map((item, index) => [this.key(item, index), item]),
    );
    const updated: WarDataViewKey[] = [];
    const rows = this.rows.map((item, index) => {
      const key = this.key(item, index);
      const patch = patches.get(key);
      if (!patch) return item;
      updated.push(key);
      return replace ? patch : { ...item, ...patch };
    });
    this.commitItems(rows, { added: [], updated, removed: [] });
  }
  private localRemove(
    input:
      WarDataViewKey | WarDataViewItem | (WarDataViewKey | WarDataViewItem)[],
  ): void {
    const entries = Array.isArray(input) ? input : [input];
    const keys = new Set(
      entries.map((entry) =>
        typeof entry === 'object'
          ? this.key(entry, this.rows.indexOf(entry))
          : entry,
      ),
    );
    const removed = [...this.keyed.keys()].filter((key) => keys.has(key));
    this.commitItems(
      this.rows.filter((item, index) => !keys.has(this.key(item, index))),
      { added: [], updated: [], removed },
    );
  }
  upsertItems(items: WarDataViewItem | WarDataViewItem[]): void {
    const incoming = Array.isArray(items) ? items : [items];
    const rows = [...this.rows];
    const positions = new Map(
      rows.map((item, index) => [this.key(item, index), index]),
    );
    const change: WarDataViewItemsChanged = {
      added: [],
      updated: [],
      removed: [],
    };
    const added: WarDataViewItem[] = [];
    for (const item of incoming) {
      const key = this.key(item, rows.length + added.length);
      const index = positions.get(key);
      if (index === undefined) {
        positions.set(key, rows.length);
        rows.push(item);
        added.push(item);
        change.added.push(key);
      } else {
        rows[index] = { ...rows[index], ...item };
        change.updated.push(key);
      }
    }
    if (this.insertPosition === 'start' && added.length)
      rows.unshift(...rows.splice(rows.length - added.length));
    this.commitItems(rows, change);
  }
  private commitItems(
    rows: WarDataViewItem[],
    change: WarDataViewItemsChanged,
  ): void {
    this.accept(rows, 'items');
    this.onItemsChanged?.(change);
    this.emit('items-changed', change);
  }

  pauseStream(): void {
    this.paused = true;
  }
  resumeStream(): void {
    this.paused = false;
    this.flushStream();
  }
  private flushStream(): void {
    if (this.paused || !this.isConnected) return;
    const values = this.emissions.splice(0);
    for (const value of values) {
      if (Array.isArray(value)) this.accept(value, 'stream');
      else {
        if (value.added?.length) void this.addItems(value.added);
        if (value.updated?.length) void this.updateItems(value.updated);
        if (value.removed?.length) void this.removeItems(value.removed);
        if (this.state === 'loading') this.accept(this.rows, 'stream');
      }
    }
    if (this.streamDone && this.state === 'loading')
      this.accept([], 'stream-complete');
  }
  private bindStream(
    source: WarDataViewSubscribable | AsyncIterable<WarDataViewEmission>,
  ): void {
    this.detachSource();
    const generation = this.generation;
    let ended = false;
    this.streamDone = false;
    this.setLoadState('loading', 'stream');
    const active = () =>
      generation === this.generation && this.isConnected && !ended;
    const observer: WarDataViewObserver = {
      next: (value) => {
        if (!active()) return;
        if (this.streamMode === 'snapshot') this.emissions = [value];
        else this.emissions.push(value);
        if (this.frame === undefined)
          this.frame = requestAnimationFrame(() => {
            this.frame = undefined;
            if (generation === this.generation) this.flushStream();
          });
      },
      error: (cause) => {
        if (!active()) return;
        ended = true;
        this.emissions = [];
        const error = normalize(cause);
        this.onStreamError?.(error);
        this.onError?.(error);
        this.fail(error);
      },
      complete: () => {
        if (!active()) return;
        ended = true;
        this.streamDone = true;
        this.flushStream();
        this.onStreamComplete?.();
      },
    };
    try {
      if ('subscribe' in source) {
        const subscription = source.subscribe(observer);
        let disposed = false;
        const stop = () => {
          if (disposed) return;
          disposed = true;
          ended = true;
          if (typeof subscription === 'function') subscription();
          else subscription.unsubscribe();
        };
        if (generation !== this.generation || !this.isConnected) stop();
        else this.stopStream = stop;
      } else {
        const iterator = source[Symbol.asyncIterator]();
        this.stopStream = () => {
          ended = true;
          void iterator.return?.().catch(() => undefined);
        };
        void (async () => {
          try {
            while (active()) {
              const result = await iterator.next();
              if (!active()) return;
              if (result.done) {
                observer.complete();
                return;
              }
              observer.next(result.value);
            }
          } catch (cause) {
            observer.error(cause);
          }
        })();
      }
    } catch (cause) {
      observer.error(cause);
    }
  }

  private safeTemplate(
    template: WarDataViewTemplate,
  ): WarDataViewTemplateResult {
    try {
      return template();
    } catch {
      return html`Unable to display this content`;
    }
  }
  /** Compact and dense layouts show only their configured slots. */
  private templateFor(
    item: WarDataViewItem,
    index: number,
  ): WarDataViewTemplateResult {
    const slots =
      this.layout === 'compact'
        ? this.compactSlots
        : this.layout === 'dense'
          ? this.denseSlots
          : [];
    if (this.isStacked() && this.rowColumns.length)
      return html`<dl role="presentation" class="stack">
        ${this.shownColumns().map(
          (column) =>
            html`<div role="presentation">
              <dt>${column.header ?? column.field}</dt>
              <dd>${this.cellValue(item, column)}</dd>
            </div>`,
        )}
      </dl>`;
    if (this.layout === 'table' && this.rowColumns.length)
      return html`${this.shownColumns().map(
        (column, position) =>
          html`<div
            role="gridcell"
            data-align=${column.align ?? 'start'}
            aria-colindex=${position + 1}
          >
            ${this.cellValue(item, column)}
          </div>`,
      )}`;
    if (slots.length)
      return html`${slots.map((field) => display(item[field])).join(' · ')}`;
    const selected = this.selectTemplate(item, index);
    const template =
      selected?.template ??
      (this.activeBreakpoint
        ? this.responsiveTemplates?.[this.activeBreakpoint]
        : undefined) ??
      this.layoutTemplates[this.layout] ??
      this.templates[this.layout] ??
      (this.layout === 'grid' && this.cardTemplate
        ? this.cardTemplate
        : this.itemTemplate);
    const body = template(item, index, {
      ...this.templateContext(item, index),
      templateKey: selected?.key,
    });
    if (body === null || body === undefined) {
      if (dev())
        console.warn(
          `WarDataView: template for "${this.layout}" returned nothing`,
        );
      return html`<span part="empty-item"></span>`;
    }
    return this.mediaField ? html`${this.mediaBox(item)}${body}` : body;
  }
  private rowContent(
    key: WarDataViewKey,
    item: WarDataViewItem,
    index: number,
  ): WarDataViewTemplateResult {
    const cached = this.rowCache.get(key);
    const fingerprint = dev() ? snapshot(item) : '';
    if (cached && cached.item === item && !this.dirty.has(key)) {
      if (
        dev() &&
        this.updateMode === 'immutable' &&
        cached.snapshot !== fingerprint
      ) {
        console.warn(
          'WarDataView: replace mutated items immutably or use notifyChanged',
          key,
        );
        cached.snapshot = fingerprint;
      }
      return cached.template;
    }
    this.dirty.delete(key);
    const template = this.safeTemplate(() => this.templateFor(item, index));
    this.rowCache.set(key, { item, snapshot: fingerprint, template });
    this.rowRenderCount.set(key, (this.rowRenderCount.get(key) ?? 0) + 1);
    this.renderedKeys.push(key);
    return template;
  }
  protected override update(changes: PropertyValues<this>): void {
    const hadFocus = Boolean(this.shadowRoot?.activeElement);
    super.update(changes);
    if (
      hadFocus &&
      !this.shadowRoot?.activeElement &&
      this.focusedKey !== undefined
    ) {
      const index = this.visible().findIndex(
        ([key]) => key === this.focusedKey,
      );
      this.renderRoot
        .querySelectorAll<HTMLElement>('[data-war-row][tabindex]')
        [index]?.focus();
    }
  }
  /** After a layout change: focus the same item, then place scroll per scrollAnchor. */
  private restoreLayoutFocus(): void {
    const key = this.restoreFocusKey;
    this.restoreFocusKey = undefined;
    if (key === undefined || !this.preserveFocus) return;
    const index = this.visible().findIndex(([entry]) => entry === key);
    const row = this.renderRoot.querySelectorAll<HTMLElement>(
      '[data-war-row][tabindex]',
    )[index];
    if (!row) return;
    row.focus({ preventScroll: true });
    if (this.scrollAnchor === 'focused')
      row.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    else if (this.scrollAnchor === 'top') this.scrollTop = 0;
  }
  /** columns = min(maxColumns, max(1, floor((width + gap) / (minItemWidth + gap)))) */
  computeColumns(width: number, gap: number): number {
    return Math.min(
      Math.max(1, Math.trunc(this.maxColumns) || 1),
      Math.max(1, Math.floor((width + gap) / (this.minItemWidth + gap))),
    );
  }
  /** Recomputes gridColumns from the container (or viewport) width; 1px hysteresis, defers at zero width. */
  updateResponsiveColumns(): void {
    if (this.responsiveMode === 'none') return;
    const width =
      this.responsiveMode === 'viewport'
        ? globalThis.innerWidth
        : this.getBoundingClientRect().width;
    if (!(width > 0)) return;
    if (Math.abs(width - this.lastResponsiveWidth) < 1) return;
    this.lastResponsiveWidth = width;
    const gap = Number.parseFloat(this.resolveGap(this.columnGap ?? this.gap));
    const next = this.computeColumns(width, Number.isFinite(gap) ? gap : 0);
    if (next === this.gridColumns) return;
    this.gridColumns = next;
    this.onColumnsChange?.(next);
    this.emit('columns-change', { columns: next });
  }
  resetLayoutOverride(): void {
    this.layoutOverridden = false;
    this.updateBreakpoints(true);
  }
  /** Cascades mobile-first: each threshold at or below the width merges over smaller ones. */
  updateBreakpoints(force = false): void {
    const map = this.breakpoints;
    if (!map) return;
    const named: Record<string, number> = {
      xs: 0,
      sm: 480,
      md: 768,
      lg: 1024,
      xl: 1280,
    };
    const width =
      this.breakpointBasis === 'viewport'
        ? globalThis.innerWidth
        : this.getBoundingClientRect().width;
    if (!(width > 0) && !force) return;
    const entries = Object.entries(map)
      .map(([key, value]) => [key, named[key] ?? Number(key), value] as const)
      .filter(([, threshold]) => Number.isFinite(threshold))
      .sort((a, b) => a[1] - b[1]);
    const previousName = this.activeBreakpoint;
    const active = entries.filter(
      ([key, threshold]) => width >= threshold - (key === previousName ? 8 : 0),
    );
    const resolved: WarDataViewBreakpointOverrides = {};
    for (const [, , value] of active) Object.assign(resolved, value);
    const next = active.at(-1)?.[0];
    const previous = this.activeBreakpoint;
    this.applyingBreakpoint = true;
    try {
      if (resolved.layout && !this.layoutOverridden) {
        if (
          !this.layoutModes.length ||
          this.layoutModes.includes(resolved.layout)
        )
          this.setLayout(resolved.layout);
        else
          console.warn(
            `WarDataView: breakpoint layout "${resolved.layout}" is not in layoutModes`,
          );
      }
    } finally {
      this.applyingBreakpoint = false;
    }
    if (resolved.columns !== undefined) this.gridColumns = resolved.columns;
    if (resolved.gap !== undefined) this.gap = resolved.gap;
    if (resolved.density !== undefined) this.density = resolved.density;
    if (resolved.mediaAspectRatio !== undefined)
      this.mediaAspectRatio = resolved.mediaAspectRatio;
    if (next === previous) return;
    this.activeBreakpoint = next;
    if (this.responsiveTemplates) {
      this.rowCache.clear();
      this.requestUpdate();
    }
    const detail = { previous, next, resolvedOptions: resolved };
    this.onBreakpointChange?.(detail);
    this.emit('breakpoint-change', detail);
  }
  measureTable(): void {
    if (this.tableReflow === 'none') return;
    const width = Math.round(this.getBoundingClientRect().width);
    if (width > 0 && width !== this.tableWidth) this.tableWidth = width;
  }
  private syncResponsiveObserver(): void {
    this.responsiveObserver?.disconnect();
    this.responsiveObserver = undefined;
    if (
      (this.responsiveMode === 'none' &&
        !this.breakpoints &&
        this.tableReflow === 'none') ||
      typeof ResizeObserver === 'undefined'
    )
      return;
    this.responsiveObserver = new ResizeObserver(() =>
      requestAnimationFrame(() => {
        this.updateResponsiveColumns();
        this.updateBreakpoints();
        this.measureTable();
      }),
    );
    this.responsiveObserver.observe(this);
  }
  /** True when the stack strategy applies at the measured width. */
  isStacked(): boolean {
    return (
      this.layout === 'table' &&
      this.tableReflow === 'stack' &&
      this.tableWidth > 0 &&
      this.tableWidth < this.reflowBelow
    );
  }
  /** Columns shown at the current width: hideBelow drops low-priority columns, keeping at least the highest priority one. */
  shownColumns(): WarDataViewRowColumn[] {
    const all = this.rowColumns;
    if (this.tableReflow === 'none' || !this.tableWidth) return all;
    const kept = all.filter(
      (column) => !column.hideBelow || this.tableWidth >= column.hideBelow,
    );
    if (kept.length || !all.length) return kept;
    return [
      [...all].sort((a, b) => (a.priority ?? 99) - (b.priority ?? 99))[0]!,
    ];
  }
  /** Stuck-state detection: shadow only once content scrolled under the header. */
  private onHostScroll = (): void => {
    const stuck = this.scrollTop > 0;
    this.toggleAttribute('data-stuck', stuck);
    if (this.virtual) this.requestUpdate();
  };
  private warnShortContainer(): void {
    const header =
      this.renderRoot.querySelector<HTMLElement>('[part="header"]');
    const footer =
      this.renderRoot.querySelector<HTMLElement>('[part="footer"]');
    const needed = (header?.offsetHeight ?? 0) + (footer?.offsetHeight ?? 0);
    if (needed && this.clientHeight && this.clientHeight < needed)
      console.warn(
        'WarDataView: container is shorter than sticky header plus footer',
      );
  }
  /** Resolves templateSelector against the named templates registry. */
  private selectTemplate(
    item: WarDataViewItem,
    index: number,
  ): { key: string; template: WarDataViewItemTemplate } | undefined {
    if (!this.templateSelector) return undefined;
    let key: string | undefined | null;
    try {
      key = this.templateSelector(item, index, this.layout);
    } catch (error) {
      if (dev()) console.warn('WarDataView templateSelector threw', error);
    }
    const direct = key == null ? undefined : this.templates[key];
    if (direct) return { key: key!, template: direct };
    if (dev())
      console.warn(`WarDataView: no template for key "${String(key)}"`);
    const fallback = this.fallbackTemplateKey;
    const template = fallback ? this.templates[fallback] : undefined;
    return fallback && template ? { key: fallback, template } : undefined;
  }
  /** Context handed to every item template as its third argument. */
  templateContext(
    item: WarDataViewItem,
    index: number,
  ): WarDataViewTemplateContext {
    const key = this.key(item, index);
    return {
      item,
      index,
      layout: this.layout,
      density: this.density,
      columns: this.gridColumns,
      selected: this.selectedKeys.includes(key),
      focused: this.focusedKey === key,
      group: this.groupBy
        ? display(
            (() => {
              const first = Array.isArray(this.groupBy)
                ? this.groupBy[0]
                : this.groupBy;
              return typeof first === 'function'
                ? Array.isArray(this.groupBy)
                  ? undefined
                  : first(item)
                : first
                  ? item[first]
                  : undefined;
            })() ?? 'Ungrouped',
          )
        : undefined,
      locale: this.locale,
      breakpoint: this.activeBreakpoint,
      actions: {
        select: () => this.selectItem(key),
        toggle: () => this.toggleSelection(key),
        remove: () => this.removeWithFocus(key),
      },
      format: this.formatHelpers(),
      html: (markup) => this.safeHtml(markup),
    };
  }
  /** Opt-in raw HTML: sanitized by default, unsanitized only with allowUnsafeHtml. */
  safeHtml(markup: unknown): WarDataViewTemplateResult {
    const text = display(markup);
    if (this.allowUnsafeHtml && !this.sanitizer) {
      if (dev())
        console.warn('WarDataView: allowUnsafeHtml renders HTML unsanitized');
      return html`${unsafeHTML(text)}`;
    }
    const clean = this.sanitizer ?? F.sanitizeDataViewHtml;
    return clean ? html`${unsafeHTML(clean(text))}` : html`${text}`;
  }
  private formatHelpers(): WarDataViewFormatHelpers {
    const locale = this.locale || undefined;
    return {
      date: (value, options) => {
        const date = value instanceof Date ? value : new Date(String(value));
        return Number.isNaN(date.getTime())
          ? ''
          : new Intl.DateTimeFormat(locale, options).format(date);
      },
      number: (value, options) => {
        const number = Number(value);
        return Number.isFinite(number)
          ? new Intl.NumberFormat(locale, options).format(number)
          : '';
      },
      plural: (count, forms) =>
        new Intl.PluralRules(locale).select(count) === 'one'
          ? forms.one
          : forms.other,
    };
  }
  private storage(): WarDataViewStorageAdapter | undefined {
    try {
      return this.storageAdapter ?? globalThis.localStorage;
    } catch {
      return undefined;
    }
  }
  private storageName(): string {
    return `war-data-view:${this.persistKey}`;
  }
  /** Restores persisted fields once; corrupt, unavailable or disallowed values are ignored. Local only. */
  private restorePersisted(): void {
    if (!this.persistLayout || this.persistRestored) return;
    this.persistRestored = true;
    try {
      const raw = this.storage()?.getItem(this.storageName());
      if (!raw) return;
      const saved = JSON.parse(raw) as Record<string, unknown>;
      const before = this.layout;
      if (
        this.persistFields.includes('layout') &&
        typeof saved.layout === 'string' &&
        (!this.layoutModes.length || this.layoutModes.includes(saved.layout))
      )
        this.layout = saved.layout;
      if (
        this.persistFields.includes('density') &&
        typeof saved.density === 'string'
      )
        this.density = saved.density as typeof this.density;
      if (
        this.persistFields.includes('columns') &&
        typeof saved.columns === 'number'
      )
        this.gridColumns = saved.columns;
      if (this.layout !== before) this.announcement = `Layout: ${this.layout}`;
    } catch {
      if (dev()) console.warn('WarDataView: persisted layout is unreadable');
      try {
        this.storage()?.removeItem(this.storageName());
      } catch {
        /* storage unavailable */
      }
    }
  }
  private savePersisted(): void {
    if (!this.persistLayout || !this.persistRestored) return;
    const all = {
      layout: this.layout,
      density: this.density,
      columns: this.gridColumns,
    };
    const value = Object.fromEntries(
      this.persistFields.map((field) => [field, all[field]]),
    );
    try {
      this.storage()?.setItem(this.storageName(), JSON.stringify(value));
    } catch {
      if (dev())
        console.warn('WarDataView: storage unavailable, not persisting');
    }
  }
  clearPersistedLayout(): void {
    try {
      this.storage()?.removeItem(this.storageName());
    } catch {
      /* storage unavailable */
    }
  }
  /** Resolved direction: dir='auto' inherits from the nearest ancestor. */
  isRtl(): boolean {
    if (this.dir === 'rtl') return true;
    if (this.dir === 'ltr') return false;
    return getComputedStyle(this).direction === 'rtl';
  }
  /** Recommended device profiles; an explicit breakpoints map always wins. */
  static readonly recommendedProfiles: Record<
    string,
    WarDataViewBreakpointOverrides
  > = {
    0: { layout: 'list' },
    600: { layout: 'grid', columns: 3 },
    1024: { layout: 'grid', columns: 4, density: 'compact' },
  };
  private syncPointer(): void {
    const coarse = Boolean(
      (this.pointerAdaptive || this.coarsePointerSafeguard) &&
      globalThis.matchMedia?.('(any-pointer: coarse)').matches,
    );
    this.toggleAttribute('data-coarse', coarse);
  }
  private static readonly customLayouts = new Map<
    string,
    WarDataViewLayoutDefinition
  >();
  private static readonly liveViews = new Set<WarDataView>();
  /** Registers a custom layout; duplicate names and built-in names throw. */
  static registerLayout(definition: WarDataViewLayoutDefinition): void {
    const builtIn = [
      'list',
      'grid',
      'compact',
      'dense',
      'table',
      'strip',
      'masonry',
    ];
    if (
      builtIn.includes(definition.name) ||
      WarDataView.customLayouts.has(definition.name)
    )
      throw new Error(
        `WarDataView: layout "${definition.name}" is already registered`,
      );
    WarDataView.customLayouts.set(definition.name, definition);
    for (const view of WarDataView.liveViews) view.requestUpdate();
  }
  /** Unregisters a layout; views showing it fall back to list with source 'api'. */
  static unregisterLayout(name: string): void {
    if (!WarDataView.customLayouts.delete(name)) return;
    for (const view of WarDataView.liveViews) {
      if (view.layout === name) view.setLayout('list', 'api');
      view.requestUpdate();
    }
  }
  /** Places rows of a custom layout via its place() function; a throwing layout falls back to list. */
  private placeCustom(): void {
    const definition = WarDataView.customLayouts.get(this.layout);
    const host = this.stripEl();
    if (!definition || !host) return;
    const rows = [
      ...host.querySelectorAll<HTMLElement>(':scope > [role="row"]'),
    ];
    try {
      const sizes = rows.map((row) =>
        definition.measure
          ? definition.measure(row)
          : { width: row.offsetWidth, height: row.offsetHeight },
      );
      const positions = definition.place(sizes, { width: host.clientWidth });
      rows.forEach((row, index) => {
        const at = positions[index] ?? { x: 0, y: 0 };
        row.style.setProperty('transform', `translate(${at.x}px, ${at.y}px)`);
      });
      host.style.setProperty(
        'height',
        `${Math.max(0, ...positions.map((at, index) => at.y + (sizes[index]?.height ?? 0)))}px`,
      );
    } catch (error) {
      console.error(
        'WarDataView: custom layout failed, falling back to list',
        error,
      );
      this.setLayout('list', 'api');
    }
  }
  /** Built-in template: title, subtitle and description when present, else all values joined. */
  /** Resolves a mapped field: dotted paths with array indexes ('media.0.url') or an accessor; null-safe. */
  getFieldValue(item: WarDataViewItem, field: string): unknown {
    const source: unknown =
      (this.fieldMap as Record<string, unknown> | undefined)?.[field] ?? field;
    try {
      if (typeof source === 'function')
        return (source as (item: WarDataViewItem) => unknown)(item);
      let value: unknown = item;
      for (const part of toText(source).split('.')) {
        if (value === null || value === undefined) return undefined;
        value = (value as Record<string, unknown>)[part];
      }
      return value;
    } catch {
      if (dev())
        console.warn(`WarDataView: fieldMap accessor for "${field}" threw`);
      return undefined;
    }
  }
  private highlightOptions(): Required<WarDataViewHighlight> & {
    on: boolean;
  } {
    const option = this.highlight;
    const given = typeof option === 'object' ? option : {};
    return {
      on: Boolean(option),
      fields: given.fields ?? ['title', 'subtitle', 'description'],
      caseSensitive: given.caseSensitive ?? false,
      ignoreDiacritics: given.ignoreDiacritics ?? true,
      className: given.className ?? '',
    };
  }
  /** Wraps matches of the query terms in mark elements; text nodes only. */
  highlightText(
    text: string,
    query: string = this.searchText,
  ): WarDataViewTemplateResult {
    const options = this.highlightOptions();
    const terms = query.split(/\s+/).filter(Boolean);
    if (!terms.length || !text) return html`${text}`;
    const fold = (value: string): { text: string; origin: number[] } => {
      let out = '';
      const origin: number[] = [];
      let at = 0;
      for (const char of value) {
        let piece = char;
        if (this.searchSensitivity && F.foldSearch)
          piece = F.foldSearch(this as never, char);
        else if (options.ignoreDiacritics)
          piece = piece.normalize('NFD').replace(/\p{M}/gu, '');
        if (!this.searchSensitivity && !options.caseSensitive)
          piece = piece.toLowerCase();
        for (let i = 0; i < piece.length; i++) origin.push(at);
        out += piece;
        at += char.length;
      }
      origin.push(at);
      return { text: out, origin };
    };
    const folded = fold(text);
    const ranges: [number, number][] = [];
    for (const term of terms) {
      const needle = fold(term).text;
      if (!needle) continue;
      for (
        let from = folded.text.indexOf(needle);
        from !== -1;
        from = folded.text.indexOf(needle, from + needle.length)
      )
        ranges.push([
          folded.origin[from]!,
          folded.origin[from + needle.length]!,
        ]);
    }
    if (!ranges.length) return html`${text}`;
    ranges.sort((a, b) => a[0] - b[0]);
    const merged: [number, number][] = [];
    for (const range of ranges) {
      const last = merged.at(-1);
      if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
      else merged.push([...range]);
    }
    const parts: WarDataViewTemplateResult[] = [];
    let cursor = 0;
    for (const [start, end] of merged) {
      if (start > cursor) parts.push(html`${text.slice(cursor, start)}`);
      parts.push(
        html`<mark class=${options.className}>${text.slice(start, end)}</mark>`,
      );
      cursor = end;
    }
    if (cursor < text.length) parts.push(html`${text.slice(cursor)}`);
    return html`${parts}`;
  }
  private highlighted(
    item: WarDataViewItem,
    field: string,
    value: unknown,
  ): WarDataViewTemplateResult {
    const options = this.highlightOptions();
    const text = display(value);
    if (this.highlightMatches && this.searchText.trim()) {
      const ranges = this.getMatchRanges(item, field);
      if (ranges.length) {
        const parts: WarDataViewTemplateResult[] = [];
        let cursor = 0;
        for (const [start, end] of ranges) {
          if (start > cursor) parts.push(html`${text.slice(cursor, start)}`);
          parts.push(html`<mark>${text.slice(start, end)}</mark>`);
          cursor = end;
        }
        parts.push(html`${text.slice(cursor)}`);
        return html`${parts}`;
      }
    }
    return options.on &&
      this.searchText.trim() &&
      options.fields.includes(field)
      ? this.highlightText(text)
      : html`${text}`;
  }
  private defaultItem(item: WarDataViewItem): WarDataViewTemplateResult {
    const title = this.getFieldValue(item, 'title');
    const subtitle = this.getFieldValue(item, 'subtitle');
    const description = this.getFieldValue(item, 'description');
    const image = this.getFieldValue(item, 'image');
    const badge = this.getFieldValue(item, 'badge');
    if (
      [title, subtitle, description, image, badge].every(
        (value) => value === undefined,
      )
    )
      return html`${Object.values(item).map(display).join(' · ')}`;
    return html`${image ? html`<img part="image" alt="" src=${display(image)} />` : nothing}
      <span part="title">${this.highlighted(item, 'title', title)}</span>
      <span part="subtitle"
        >${this.highlighted(item, 'subtitle', subtitle)}</span
      >
      <span part="description"
        >${this.highlighted(item, 'description', description)}</span
      >
      ${badge !== undefined ? html`<span part="badge">${display(badge)}</span>` : nothing}`;
  }
  /** Mapped title is the item accessible name unless the template sets its own aria-label. */
  private rowLabel(item: WarDataViewItem): string | undefined {
    if (!this.fieldMap?.title) return undefined;
    const title = this.getFieldValue(item, 'title');
    return title === undefined || title === null ? undefined : toText(title);
  }
  private recordFlip(): void {
    if (!this.flipEnabled()) return;
    const bounds = this.getBoundingClientRect();
    const first = new Map<Element, DOMRect>();
    for (const row of this.renderRoot.querySelectorAll(
      '.items > [data-war-row]',
    )) {
      if (first.size >= this.transitionMaxItems) break;
      const rect = row.getBoundingClientRect();
      if (rect.bottom >= bounds.top && rect.top <= bounds.bottom + 4000)
        first.set(row, rect);
    }
    this.flipFirst = first;
  }
  private flipEnabled(): boolean {
    return (
      this.transition !== 'none' &&
      this.transitionDuration > 0 &&
      !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );
  }
  /** FLIP: animates transform/opacity from the recorded rects; cancels any run in flight. */
  private playFlip(): void {
    const first = this.flipFirst;
    this.flipFirst = undefined;
    for (const run of this.flipRuns.splice(0)) run.cancel();
    if (!first?.size) return;
    const runs: Animation[] = [];
    for (const [row, before] of first) {
      if (!(row instanceof HTMLElement) || typeof row.animate !== 'function')
        continue;
      const after = row.getBoundingClientRect();
      const keyframes: Keyframe[] =
        this.transition === 'fade'
          ? [{ opacity: 0 }, { opacity: 1 }]
          : [
              {
                transform: `translate(${before.left - after.left}px, ${before.top - after.top}px)`,
              },
              { transform: 'none' },
            ];
      runs.push(
        row.animate(keyframes, {
          duration: this.transitionDuration,
          easing: this.transitionEasing,
        }),
      );
    }
    if (!runs.length) return;
    this.flipRuns = runs;
    this.onTransitionStart?.();
    this.emit('transition-start', {});
    void Promise.allSettled(runs.map((run) => run.finished)).then(() => {
      if (this.flipRuns !== runs) return;
      this.flipRuns = [];
      this.onTransitionEnd?.();
      this.emit('transition-end', {});
    });
  }
  protected override updated(): void {
    this.restoreLayoutFocus();
    if (this.flipFirst) this.playFlip();
    this.toggleAttribute(
      'data-custom-layout',
      WarDataView.customLayouts.has(this.layout),
    );
    if (WarDataView.customLayouts.has(this.layout)) this.placeCustom();
    if (this.stickyHeader || this.stickyFooter) this.warnShortContainer();
    const rendered = this.renderedKeys.splice(0);
    if (rendered.length) this.onRowsRendered?.(rendered);
    this.runHooks(false);
    if (this.a11yRole) F.syncRoles?.(this);
    if (this.a11y) {
      F.syncNames?.(this);
      F.syncFocus?.(this);
      F.syncNav?.(this);
      F.syncAnnouncer?.(this as never);
      F.syncRing?.(this);
      F.syncRestore?.(this);
      F.syncAction?.(this);
      F.syncPosition?.(this as never);
      F.syncMotion?.(this);
      F.syncForced?.(this);
      F.syncTarget?.(this);
      F.syncHelp?.(this);
    }
    F.syncTheme?.(this);
    F.syncDensity?.(this);
    if (this.theme) F.syncTokens?.(this);
    F.syncStates?.(this);
    F.syncMotion2?.(this);
    F.syncParts?.(this);
    F.syncConditional?.(this);
    F.syncUnstyled?.(this);
    F.syncScope?.(this);
    if (this.stateOptions) {
      F.syncState?.(this);
      F.syncClipboard?.(this);
      F.syncDeepLink?.(this);
      F.syncBus?.(this);
      F.syncShareLink?.(this);
    }
    if (this.indexBar) F.syncIndex?.(this);
    if (this.hasAttribute('dir') || this.locale) F.syncDir?.(this);
    if (this.formatting?.relativeRefreshInterval !== undefined)
      F.syncRelative?.(this as never);
    if (this.selectionOptions) F.syncSelection?.(this as never);
    if (this.keyboardNavigation?.enabled) F.syncKeyboard?.(this as never);
    if (this.scrollRestoration?.enabled) F.syncScrollRestore?.(this as never);
    if (this.paging) {
      F.syncPagingState?.(this as never);
      F.syncPaging?.(this as never);
      F.syncLoadMore?.(this as never);
      F.syncCursor?.(this as never);
      F.syncBidi?.(this as never);
    }
    if (this.groupDataSource) F.syncLazyGroups?.(this as never);
    if (this.groupBy || this.groupsSeen) {
      this.notifyGroups();
      F.syncSearchGroups?.(this as never);
    }
    if (this.stickyGroupHeaders) F.watchPinnedGroup?.(this as never);
    this.observeMedia();
    if (this.virtual) for (const key of this.virtualKeys) this.measureItem(key);
  }
  private observeMedia(): void {
    if (!this.mediaLazy || typeof IntersectionObserver === 'undefined') return;
    if (this.mediaObserverMargin !== this.mediaRootMargin) {
      this.mediaObserver?.disconnect();
      this.mediaObserver = undefined;
    }
    this.mediaObserver ??= new IntersectionObserver(
      (entries) => {
        let changed = false;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const image = entry.target as HTMLImageElement;
          this.mediaObserver?.unobserve(image);
          const src = image.dataset.src ?? '';
          this.mediaLoaded.add(src);
          for (const [key, item] of this.keyed)
            if (display(item[this.mediaField ?? '']) === src)
              this.rowCache.delete(key);
          changed = true;
        }
        if (changed) this.requestUpdate();
      },
      { rootMargin: this.mediaRootMargin },
    );
    this.mediaObserverMargin = this.mediaRootMargin;
    for (const image of this.renderRoot.querySelectorAll<HTMLImageElement>(
      '.media img[data-src]:not([src])',
    ))
      this.mediaObserver.observe(image);
  }
  private callHook(
    hook: WarDataViewItemHook | undefined,
    context: WarDataViewHookContext,
  ): void {
    try {
      hook?.(context);
    } catch (error) {
      console.error('WarDataView hook threw', error);
    }
  }
  /** Diffs rendered rows against the last pass and fires the render hooks. */
  private runHooks(all: boolean): void {
    if (
      !this.itemRendered &&
      !this.itemUpdated &&
      !this.itemRemoved &&
      !this.viewRendered &&
      !this.hooked.size
    )
      return;
    const items = new Map(
      this.visible().map(([k, item]) => [String(k), [k, item] as const]),
    );
    const next = new Map<string, WarDataViewHookContext>();
    if (!all)
      for (const element of this.renderRoot.querySelectorAll<HTMLElement>(
        '[data-war-row][data-key]',
      )) {
        const name = element.dataset.key!;
        const entry = items.get(name);
        if (entry) next.set(name, { element, item: entry[1], key: entry[0] });
      }
    const batch: WarDataViewHookContext[] = [];
    for (const [key, previous] of this.hooked) {
      const current = next.get(key);
      if (!current || current.element !== previous.element)
        this.callHook(this.itemRemoved, previous);
    }
    for (const [key, current] of next) {
      const previous = this.hooked.get(key);
      if (!previous || previous.element !== current.element) {
        this.callHook(this.itemRendered, current);
        batch.push(current);
      } else if (previous.item !== current.item) {
        this.callHook(this.itemUpdated, current);
        batch.push(current);
      }
    }
    this.hooked = next;
    if (batch.length) {
      try {
        this.viewRendered?.(batch);
      } catch (error) {
        console.error('WarDataView viewRendered threw', error);
      }
    }
  }
  private sizeOf(key: WarDataViewKey): number {
    return this.itemSizes.get(key) ?? Math.max(1, this.estimatedItemSize || 48);
  }
  /** Computes the rendered window, with the focused row always kept mounted. */
  private computeWindow(
    flat: [WarDataViewKey, WarDataViewItem][],
  ): [WarDataViewKey, WarDataViewItem][] {
    const top = this.scrollTop;
    const height = this.clientHeight || 600;
    const engine = this.virtualization?.enabled
      ? F.engineWindow?.(this as never, flat.length, top, height)
      : undefined;
    if (engine) {
      this.virtualWindow = engine;
      this.virtualTotal = flat.length;
      this.virtualKeys = flat.slice(engine.start, engine.end).map(([k]) => k);
      return flat.slice(engine.start, engine.end);
    }
    let offset = 0;
    let start = -1;
    let end = flat.length;
    let before = 0;
    for (let i = 0; i < flat.length; i++) {
      const size = this.sizeOf(flat[i]![0]);
      if (start === -1 && offset + size > top) {
        start = i;
        before = offset;
      }
      if (offset >= top + height) {
        end = i;
        break;
      }
      offset += size;
    }
    if (start === -1) start = Math.max(0, flat.length - 1);
    const overscan = 4;
    const from = Math.max(0, start - overscan);
    const to = Math.min(flat.length, end + overscan);
    for (let i = from; i < start; i++) before -= this.sizeOf(flat[i]![0]);
    let after = 0;
    for (let i = to; i < flat.length; i++) after += this.sizeOf(flat[i]![0]);
    this.virtualWindow = { start: from, end: to, before, after };
    this.virtualTotal = flat.length;
    this.virtualKeys = flat.slice(from, to).map(([key]) => key);
    return flat.slice(from, to);
  }
  /** Re-measures one rendered item and reports a size change. */
  measureItem(key: WarDataViewKey): number | undefined {
    const row = this.renderRoot.querySelector<HTMLElement>(
      `[data-war-row][data-key="${String(key)}"]`,
    );
    if (!row) return undefined;
    const size = Math.round(
      row.getBoundingClientRect().height || row.offsetHeight,
    );
    if (size > 0 && Math.abs(size - this.sizeOf(key)) > 1) {
      const index = [...this.keyed.keys()].indexOf(key);
      const delta = size - this.sizeOf(key);
      this.itemSizes.set(key, size);
      if (
        index >= 0 &&
        index < this.virtualWindow.start + 4 &&
        this.scrollTop > 0
      )
        this.scrollTop += delta;
      this.itemSizeChange?.({ key, size });
      this.emit('item-size-change', { key, size });
      this.requestUpdate();
    }
    return size;
  }
  /** Scrolls so the item at a flat index is within the rendered window. */
  scrollToItem(index: number): void {
    const flat = this.visible();
    const at = Math.max(0, Math.min(flat.length - 1, Math.trunc(index)));
    let offset = 0;
    for (let i = 0; i < at; i++) offset += this.sizeOf(flat[i]![0]);
    this.scrollTop = offset;
    this.requestUpdate();
  }
  /** Local groups of the visible items, by groupBy; null keys are Ungrouped. */
  get localGroups(): WarDataViewGroupContext[] {
    const tree = this.groupTree();
    return tree
      ? (F.flattenGroups?.(
          tree,
          (k) => this.toggleLocalGroup(k),
          (g) => !!F.isGroupCollapsed?.(this, g),
          this.groupOptions,
        ) ?? [])
      : [];
  }
  private groupTree(): ReturnType<NonNullable<typeof F.groupTreeFor>> | null {
    if (!this.groupBy || this.grouped || !F.groupTreeFor) return null;
    return F.groupTreeFor(this, this.visible(), {
      ...this.groupOptions,
      groupBy: this.groupBy,
      groupHeaderLabel: this.groupHeaderLabel,
      groupKeyEquals: this.groupKeyEquals,
      maxGroupDepth: this.maxGroupDepth,
    });
  }
  /** Every group key and count in rendered order, expanded or not. */
  getGroups(): WarDataViewGroupInfo[] {
    const tree = this.groupTree();
    return tree ? (F.listGroups?.(tree) ?? []) : [];
  }
  private notifyGroups(): void {
    const groups = this.getGroups();
    const signature = F.groupsSignature?.(groups) ?? '';
    if (signature === this.groupsSeen) return;
    this.groupsSeen = signature;
    this.emit('groups-change', { groups });
    if (groups.some((g) => g.aggregates))
      this.emit('aggregates-change', {
        aggregates: Object.fromEntries(
          groups.map((g) => [g.key, g.aggregates ?? {}]),
        ),
      });
  }
  private setGroups(
    keyPaths: string[][] | undefined,
    mode: boolean | 'toggle',
    source: 'user' | 'api',
    level?: number,
  ): void {
    const wanted = keyPaths?.map((p) => F.groupKeyOf?.(p));
    F.setGroupsExpanded?.(
      this as never,
      this.getGroups().filter((g) =>
        wanted ? wanted.includes(g.key) : level == null || g.level === level,
      ),
      mode,
      source,
    );
  }
  toggleLocalGroup(key: string): void {
    const group = this.getGroups().find((g) => g.key === key);
    if (group) this.setGroups([group.keyPath], 'toggle', 'user');
  }
  expandGroup(keyPath: string[]): void {
    this.setGroups([keyPath], true, 'api');
  }
  collapseGroup(keyPath: string[]): void {
    this.setGroups([keyPath], false, 'api');
  }
  openDetail(key: WarDataViewKey): void {
    F.setDetailOpen?.(this as never, key, true, 'api');
  }
  closeDetail(key: WarDataViewKey): void {
    F.setDetailOpen?.(this as never, key, false, 'api');
  }
  expandItem(key: WarDataViewKey): void {
    F.setItemExpanded?.(this as never, [key], true, 'api');
  }
  collapseItem(key: WarDataViewKey): void {
    F.setItemExpanded?.(this as never, [key], false, 'api');
  }
  reloadChildren(key: WarDataViewKey): void {
    F.reloadChildren?.(this as never, key);
  }
  expandToItem(key: WarDataViewKey): void {
    F.expandToItem?.(this as never, key);
  }
  visibleKeys(): WarDataViewKey[] {
    return this.visible().map(([key]) => key);
  }
  selectGroup(keyPath: string[]): void {
    F.selectGroup?.(this as never, keyPath);
  }
  deselectGroup(keyPath: string[]): void {
    F.deselectGroup?.(this as never, keyPath);
  }
  getSelection(): WarDataViewGroupSelection | undefined {
    return F.getSelection?.(this as never);
  }
  getPageInfo(): WarDataViewPageInfo | undefined {
    return F.getPageInfo?.(this as never);
  }
  scrollToItemKey(
    key: WarDataViewKey,
    options?: WarDataViewScrollToItemOptions,
  ): Promise<void> {
    return (
      F.scrollToItemKey?.(this as never, key, options) ?? Promise.resolve()
    );
  }
  getScrollState(): WarDataViewScrollState | undefined {
    return F.getScrollState?.(this as never);
  }
  restoreScrollState(state: WarDataViewScrollState): boolean {
    return F.restoreScrollState?.(this as never, state) ?? false;
  }
  remeasure(): void {
    F.remeasure?.(this as never);
  }
  measureVirtualItem(key: WarDataViewKey, height: number): number {
    return F.measureItemHeight?.(this as never, key, height) ?? 0;
  }
  getItemOffset(index: number): number {
    return F.getItemOffset?.(this, index) ?? 0;
  }
  resetItemSizes(fromIndex = 0): void {
    F.resetItemSizes?.(this, fromIndex);
  }
  getVisibleRange(): WarDataViewRange | undefined {
    return F.getVisibleRange?.(this);
  }
  get hasMoreBefore(): boolean {
    return F.hasMoreBefore?.(this) ?? false;
  }
  get hasMoreAfter(): boolean {
    return F.hasMoreAfter?.(this) ?? false;
  }
  get unseenCount(): number {
    return F.unseenCount?.(this) ?? 0;
  }
  prefetch(direction: 1 | -1 = 1, velocity = 0): void {
    F.prefetchPages?.(this as never, direction, velocity);
  }
  applyTransaction(transaction: WarDataViewTransaction): {
    added: number;
    updated: number;
    removed: number;
  } {
    return (
      F.applyTransaction?.(this as never, transaction) ?? {
        added: 0,
        updated: 0,
        removed: 0,
      }
    );
  }
  applySelection(
    key: WarDataViewKey,
    event: { ctrlKey?: boolean; metaKey?: boolean; shiftKey?: boolean } = {},
    source: 'pointer' | 'keyboard' | 'checkbox' | 'api' = 'pointer',
  ): boolean {
    return F.applySelection?.(this as never, key, event, source) ?? false;
  }
  beginEdit(key: WarDataViewKey, field?: string): boolean {
    return F.beginEdit?.(this, key, field) ?? false;
  }
  commitEdit(): { ok: boolean; errors: { field: string; message: string }[] } {
    const ok = F.commitEdit?.(this) ?? false;
    return { ok, errors: ok ? [] : (F.editErrors?.(this) ?? []) };
  }
  getChanges(): {
    key: WarDataViewKey;
    fields: Record<string, { original: unknown; current: unknown }>;
  }[] {
    return F.getChanges?.(this) ?? [];
  }
  isDirty(key?: WarDataViewKey): boolean {
    return F.isDirty?.(this, key) ?? false;
  }
  validate(): Promise<{ field: string; message: string }[] | null> {
    return F.validateEdit?.(this) ?? Promise.resolve([]);
  }
  focusItem(key: WarDataViewKey): boolean {
    return F.focusItem?.(this, key) ?? false;
  }
  getState(select?: WarDataViewStateSelect): WarDataViewState {
    return F.getState?.(this, select) ?? { v: 1 };
  }
  setState(
    state: WarDataViewState,
    select?: WarDataViewStateSelect,
  ): WarDataViewStateSlice[] {
    return F.setState?.(this, state, select) ?? [];
  }
  clearPersistedState(): Promise<void> {
    return F.clearPersistedState?.(this) ?? Promise.resolve();
  }
  exportData(
    options?: WarDataViewExportOptions,
  ): WarDataViewExportResult | undefined {
    return F.exportData?.(this, options);
  }
  exportDataAsync(
    options?: WarDataViewAsyncExportOptions,
  ): Promise<WarDataViewExportResult | undefined> {
    return F.exportDataAsync?.(this, options) ?? Promise.resolve(undefined);
  }
  getExportRowCount(options?: WarDataViewExportOptions): number {
    return F.getExportRowCount?.(this, options) ?? 0;
  }
  copySelection(options?: WarDataViewClipboardOptions) {
    return F.copySelection?.(this, options) ?? Promise.resolve(undefined);
  }
  getItemLink(key: WarDataViewKey): string {
    return F.getItemLink?.(this, key) ?? '';
  }
  revealItem(
    key: WarDataViewKey,
    options?: WarDataViewRevealOptions,
  ): Promise<boolean> {
    return F.revealItem?.(this, key, options) ?? Promise.resolve(false);
  }
  saveView(name: string): string | undefined {
    return F.saveView?.(this, name);
  }
  applyView(id: string): boolean {
    return F.applyView?.(this, id) ?? false;
  }
  deleteView(id: string): boolean {
    return F.deleteView?.(this, id) ?? false;
  }
  listViews(): { id: string; name: string }[] {
    return F.listViews?.(this) ?? [];
  }
  getShareLink(options?: WarDataViewShareLinkOptions): Promise<string> {
    return F.getShareLink?.(this, options) ?? Promise.resolve('');
  }
  applyShareLink(
    link?: string,
    options?: WarDataViewShareLinkOptions,
  ): Promise<boolean> {
    return F.applyShareLink?.(this, link, options) ?? Promise.resolve(false);
  }
  print(options?: WarDataViewPrintOptions): void {
    F.printView?.(this, options);
  }
  adoptStyles(target: ShadowRoot): number {
    return F.adoptStyles?.(this, target) ?? 0;
  }
  mountOverlay(overlay: HTMLElement): HTMLElement {
    return F.portalTarget?.(this, overlay) ?? overlay;
  }
  setTheme(
    mode: 'light' | 'dark' | 'auto' | 'high-contrast',
    options?: { persist?: boolean },
  ): void {
    F.setTheme?.(this, mode, options);
  }
  setDensity(density: 'compact' | 'standard' | 'comfortable'): void {
    F.setDensity?.(this, density);
  }
  getRowProps(key: WarDataViewKey, user?: Record<string, unknown>) {
    return F.getRowProps?.(this, key, user) ?? {};
  }
  getCellProps(column: string, user?: Record<string, unknown>) {
    return F.getCellProps?.(this, column, user) ?? {};
  }
  getHeaderProps(column: string, user?: Record<string, unknown>) {
    return F.getHeaderProps?.(this, column, user) ?? {};
  }
  auditLayers(): { styles: number; unlayered: number; important: number } {
    return F.auditLayers?.(this) ?? { styles: 0, unlayered: 0, important: 0 };
  }
  refreshStyles(): void {
    F.refreshStyles?.(this);
  }
  getResolvedTheme(): string {
    return F.resolveTheme?.(this) ?? 'light';
  }
  getTokenValue(name: string): string {
    return F.getTokenValue?.(this, name) ?? '';
  }
  getMessage(key: string, params?: Record<string, unknown>): string {
    return F.getMessage?.(this as never, key, params) ?? key;
  }
  setLocale(tag: string): Promise<string> {
    return F.setLocale?.(this as never, tag) ?? Promise.resolve(tag);
  }
  get resolvedLocale(): string {
    return F.getResolvedLocale?.(this as never) ?? 'en-US';
  }
  formatMessage(template: string, params?: Record<string, unknown>): string {
    return F.formatMessage?.(template, params, this.resolvedLocale) ?? template;
  }
  /** Display text of one cell, locale-formatted when the column asks for it. */
  cellValue(item: WarDataViewItem, column: WarDataViewRowColumn): unknown {
    if (this.a11y && this.a11y.bidiIsolation !== false && F.bidiCell)
      return F.bidiCell(this, item, column);
    return column.format
      ? (F.formatValue?.(this as never, item, column) ??
          display(item[column.field]))
      : display(item[column.field]);
  }
  /** Direction in use: dir, or for dir="auto" the resolved locale direction. */
  get resolvedDir(): 'ltr' | 'rtl' {
    return F.resolveDir?.(this) ?? 'ltr';
  }
  /** Parses locale-formatted facet input; failures fire war-validation-error. */
  parseValue(
    kind: 'number' | 'date',
    text: string,
    options?: { strict?: boolean },
  ): { ok: boolean; value?: number | string; error?: string } {
    return (
      F.parseValue?.(this, kind, text, options) ?? {
        ok: false,
        error: 'format.parseNumber',
      }
    );
  }
  getMessageKeys(): string[] {
    return F.getMessageKeys?.() ?? [];
  }
  openShortcutHelp(): void {
    F.openShortcutHelp?.(this);
  }
  getActiveItem(): WarDataViewItem | undefined {
    return F.getActiveItem?.(this);
  }
  announce(
    message: string,
    politeness: 'polite' | 'assertive' = 'polite',
  ): void {
    F.announce?.(this as never, message, politeness);
  }
  getColumnCount(): number {
    return F.getColumnCount?.(this) ?? 1;
  }
  getA11yIssues(): string[] {
    return F.auditNames?.(this) ?? [];
  }
  getResolvedRole(): 'list' | 'listbox' | 'grid' {
    return F.resolveRole?.(this) ?? 'grid';
  }
  moveItem(key: WarDataViewKey, toIndex: number): boolean {
    return F.moveItem?.(this as never, key, toIndex) ?? false;
  }
  retrySave(key?: WarDataViewKey): boolean {
    return F.retrySave?.(this as never, key) ?? false;
  }
  itemState(key: WarDataViewKey): 'idle' | 'pending' | 'error' {
    return F.itemState?.(this, key) ?? 'idle';
  }
  undo(): boolean {
    return F.undo?.(this as never) ?? false;
  }
  redo(): boolean {
    return F.redo?.(this as never) ?? false;
  }
  get canUndo(): boolean {
    return F.canUndo?.(this as never) ?? false;
  }
  get canRedo(): boolean {
    return F.canRedo?.(this as never) ?? false;
  }
  clearHistory(): void {
    F.clearHistory?.(this as never);
  }
  saveChanges(): Promise<boolean> {
    return F.saveChanges?.(this as never) ?? Promise.resolve(false);
  }
  cancelChanges(): void {
    F.cancelChanges?.(this as never);
  }
  getChangeSet(): unknown {
    return F.getChangeSet?.(this as never);
  }
  deleteItems(keys?: WarDataViewKey[]): boolean {
    return F.deleteItems?.(this as never, keys) ?? false;
  }
  addItem(values?: WarDataViewItem): WarDataViewKey | null {
    return F.addItem?.(this as never, values) ?? null;
  }
  cancelEdit(): boolean {
    return F.cancelEdit?.(this) ?? false;
  }
  selectKeys(keys: WarDataViewKey[]): number {
    return F.selectKeys?.(this as never, keys) ?? 0;
  }
  deselectKeys(keys: WarDataViewKey[]): number {
    return F.deselectKeys?.(this as never, keys) ?? 0;
  }
  selectWhere(
    predicate: (item: WarDataViewItem, key: WarDataViewKey) => boolean,
    options?: { respectFilter?: boolean },
  ): number {
    return F.selectWhere?.(this as never, predicate as never, options) ?? 0;
  }
  invertSelection(options?: { respectFilter?: boolean }): boolean {
    return F.invertSelection?.(this as never, options) ?? false;
  }
  scrollToSelectedKey(key?: WarDataViewKey): Promise<boolean> {
    return (
      F.scrollToSelectedKey?.(this as never, key) ?? Promise.resolve(false)
    );
  }
  /** Runs fn and emits a single combined selection change. */
  batchSelection(fn: () => void): boolean {
    return F.batchSelection?.(this as never, fn) ?? false;
  }
  get selectAllState(): 'none' | 'mixed' | 'all' {
    return F.selectAllState?.(this as never) ?? 'none';
  }
  toggleSelectAll(): boolean {
    return F.toggleSelectAll?.(this as never) ?? false;
  }
  selectAll(): boolean {
    return F.selectAll?.(this as never) ?? false;
  }
  clearSelection(): boolean {
    return F.clearSelection?.(this as never) ?? false;
  }
  selectEntireDataset(): void {
    F.selectEntireDataset?.(this as never);
  }
  getSelectionModel(): WarDataViewSelectionModel | undefined {
    return F.getSelectionModel?.(this as never);
  }
  isSelected(key: WarDataViewKey): boolean {
    return F.isSelected?.(this as never, key) ?? false;
  }
  get anchorKey(): WarDataViewKey | undefined {
    return F.anchorKeyOf?.(this);
  }
  set anchorKey(key: WarDataViewKey | undefined) {
    F.setAnchorKey?.(this, key);
  }
  focusIndex(index: number): Promise<void> {
    return F.focusIndex?.(this as never, index) ?? Promise.resolve();
  }
  retryBatch(): void {
    F.runRetry?.(this as never);
  }
  loadNextCursor(): void {
    F.loadNextCursor?.(this as never);
  }
  loadMore(): void {
    F.loadMore?.(this as never);
  }
  get hasMore(): boolean {
    return F.hasMore?.(this as never) ?? false;
  }
  refreshPage(): void {
    F.refreshPaging?.(this as never);
  }
  setPagerContainerWidth(width: number): void {
    F.setPagerContainerWidth?.(this as never, width);
  }
  setPageSize(size: number | 'all'): void {
    F.setPageSize?.(this as never, size);
  }
  goToPagerPage(page: number): void {
    F.goToPagerPage?.(this as never, page, 'api');
  }
  scrollToGroup(keyPath: string[]): void {
    F.scrollToGroupVirtual?.(this as never, keyPath);
  }
  scrollToGroupItem(key: WarDataViewKey): void {
    F.scrollToItemVirtual?.(this as never, key);
  }
  groupWindow(
    scrollTop: number,
    viewport: number,
  ): WarDataViewVirtualWindow | undefined {
    return F.virtualGroupWindow?.(this as never, scrollTop, viewport);
  }
  refreshGroup(keyPath: string[]): void {
    F.refreshGroup?.(this as never, keyPath);
  }
  refreshGroups(): void {
    F.refreshGroups?.(this as never);
  }
  getLazyGroups(): WarDataViewLazyGroupState[] {
    return F.lazyGroupsOf?.(this) ?? [];
  }
  expandLazyGroup(keyPath: string[]): void {
    F.expandLazyGroup?.(this as never, keyPath);
  }
  collapseLazyGroup(keyPath: string[]): void {
    F.collapseLazyGroup?.(this as never, keyPath);
  }
  loadMoreGroup(keyPath: string[]): void {
    F.loadMoreGroup?.(this as never, keyPath);
  }
  exportGroupedView(options: WarDataViewGroupExportOptions): string {
    return F.exportGroupedView?.(this as never, options) ?? '';
  }
  getViewState(): WarDataViewViewState | undefined {
    return F.getViewState?.(this as never);
  }
  setViewState(state: WarDataViewViewState): void {
    F.setViewState?.(this as never, state);
  }
  clearPersistedExpansion(): void {
    F.clearPersistedExpansion?.(this as never);
  }
  expandAll(level?: number): void {
    this.setGroups(undefined, true, 'api', level);
  }
  collapseAll(level?: number): void {
    this.setGroups(undefined, false, 'api', level);
  }
  private localGroupsTemplate(): WarDataViewTemplateResult {
    let index = 0;
    return html`${this.localGroups.map((group, g) => {
      const entries = (
        group as unknown as {
          entries: [WarDataViewKey, WarDataViewItem][];
        }
      ).entries;
      const template =
        this.layoutGroupHeaderTemplates?.[this.layout] ??
        this.groupHeaderTemplate;
      const id = `group-${g}`;
      const headerClass = (g: WarDataViewGroupContext): string => {
        const extra = this.groupOptions?.groupHeaderClass;
        return (typeof extra === 'function' ? extra(g) : extra) ?? '';
      };
      const level = group.level ?? 0;
      const position = this.groupOptions?.groupSummaryPosition ?? 'header';
      const sticky = F.stickyFor?.(this.stickyGroupHeaders, level) ?? {
        on: this.stickyGroupHeaders === true,
        top: '0px',
      };
      return html`<div
        role="presentation"
        part="group"
        data-level=${level}
        style=${styleMap({
          'padding-inline-start': `${level * this.groupIndent}px`,
          '--war-data-view-section-spacing':
            F.sectionGapFor?.(this.groupOptions) ?? '0px',
        })}
      >
        <div
          role="heading"
          aria-level=${level + 3}
          part="group-header"
          class=${headerClass(group)}
          data-key=${group.key}
          data-sticky=${String(sticky.on)}
          style=${styleMap(sticky.on ? { 'inset-block-start': sticky.top } : {})}
        >
          ${F.renderGroupCheckbox?.(this as never, group as never)}${
            template
              ? html`<div
                  role="button"
                  tabindex="0"
                  id="${id}-header"
                  aria-setsize=${group.siblings ?? nothing}
                  aria-posinset=${group.position ?? nothing}
                  aria-expanded=${String(!group.collapsed)}
                  aria-controls="${id}-region"
                  @click=${(event: Event) =>
                    F.isGroupToggleEvent?.(event) !== false && group.toggle()}
                  @keydown=${(event: KeyboardEvent) => {
                    if (
                      event.target === event.currentTarget &&
                      (event.key === 'Enter' || event.key === ' ')
                    ) {
                      event.preventDefault();
                      group.toggle();
                    }
                  }}
                >
                  ${this.safeTemplate(() => template(group))}
                </div>`
              : html`<button
                  type="button"
                  id="${id}-header"
                  aria-setsize=${group.siblings ?? nothing}
                  aria-posinset=${group.position ?? nothing}
                  aria-expanded=${String(!group.collapsed)}
                  aria-controls="${id}-region"
                  @click=${() => group.toggle()}
                >
                  ${group.label}${group.countText ? ` ${group.countText}` : ''}${group.summaryText && position !== 'footer' ? ` — ${group.summaryText}` : ''}
                </button>`
          }
        </div>
        ${
          group.collapsed
            ? nothing
            : html`<div
                role="group"
                id="${id}-region"
                aria-labelledby="${id}-header"
                style=${styleMap(F.sectionStyle?.(group, this.groupOptions) ?? {})}
              >
                ${
                  group.count === 0 && this.groupOptions?.emptyGroupMessage
                    ? html`<div part="group-empty">
                        ${this.groupOptions.emptyGroupMessage}
                      </div>`
                    : nothing
                }
                ${entries.map(([key, item], at) =>
                  this.rowTemplate(key, item, index++, entries[at - 1]?.[1]),
                )}
              </div>`
        }
        ${
          group.summaryText && position !== 'header' && !group.collapsed
            ? html`<div part="group-footer">${group.summaryText}</div>`
            : nothing
        }
        ${
          this.groupOptions?.groupFooterTemplate && !group.collapsed
            ? html`<div part="group-footer">
                ${this.safeTemplate(() =>
                  this.groupOptions!.groupFooterTemplate!(group),
                )}
              </div>`
            : nothing
        }
      </div>`;
    })}${
      this.groupOptions?.grandTotal
        ? html`<div part="grand-total">
            ${F.grandTotalText?.(
              this.visible().map(([, item]) => item),
              this.groupOptions,
            )}
          </div>`
        : nothing
    }`;
  }
  /** Renders the separator between two consecutive items, or nothing. */
  private separatorResult(
    prev: WarDataViewItem | undefined,
    next: WarDataViewItem,
    index: number,
  ): unknown {
    const template = this.separatorTemplate;
    if (!template || !this.showSeparators || !prev) return nothing;
    const context: WarDataViewSeparatorContext = { prev, next, index };
    let content: ReturnType<WarDataViewSeparatorTemplate>;
    try {
      content = template(context);
    } catch (error) {
      if (dev()) console.warn('WarDataView separatorTemplate threw', error);
      return nothing;
    }
    return content == null || (content as unknown) === nothing
      ? nothing
      : html`<div role="separator" part="separator">${content}</div>`;
  }
  private rowTemplate(
    key: WarDataViewKey,
    item: WarDataViewItem,
    index: number,
    prev?: WarDataViewItem,
  ): WarDataViewTemplateResult {
    return html`${this.separatorResult(prev, item, index)}${this.rowBody(key, item, index)}${this.detail ? F.renderDetail?.(this as never, key, item) : nothing}`;
  }
  private static readonly reservedStyles =
    /^(position|inset|inset-.*|top|left|right|bottom|transform|translate|width|height|z-index)$/;
  private itemClasses(
    item: WarDataViewItem,
    key: WarDataViewKey,
    index: number,
  ): string | undefined {
    const context: WarDataViewItemStateContext = {
      selected: this.selectedKeys.includes(key),
      focused: this.focusedKey === key,
      index,
    };
    const names = new Set<string>();
    try {
      const result = this.itemClass?.(item, context);
      const add = (value: unknown) => {
        if (typeof value === 'string')
          for (const name of value.split(/\s+/)) if (name) names.add(name);
      };
      if (typeof result === 'string') add(result);
      else if (Array.isArray(result)) result.forEach(add);
      else if (result && typeof result === 'object')
        for (const [name, on] of Object.entries(result)) if (on) add(name);
    } catch (error) {
      if (dev()) console.warn('WarDataView itemClass threw', error);
    }
    if (context.selected) names.add('selected');
    if (context.focused) names.add('focused');
    return names.size ? [...names].join(' ') : undefined;
  }
  private itemStyles(
    item: WarDataViewItem,
    key: WarDataViewKey,
    index: number,
  ): Record<string, string> {
    const out: Record<string, string> = {};
    if (!this.itemStyle) return out;
    try {
      const result = this.itemStyle(item, {
        selected: this.selectedKeys.includes(key),
        focused: this.focusedKey === key,
        index,
      });
      if (result && typeof result === 'object')
        for (const [name, value] of Object.entries(result)) {
          if (
            (typeof value !== 'string' && typeof value !== 'number') ||
            WarDataView.reservedStyles.test(name.toLowerCase())
          )
            continue;
          out[name] = String(value);
        }
    } catch (error) {
      if (dev()) console.warn('WarDataView itemStyle threw', error);
    }
    return out;
  }
  /** Selects one item, honouring selectionMode. */
  selectItem(key: WarDataViewKey): void {
    if (this.selectionMode === 'none' || this.selectedKeys.includes(key))
      return;
    this.setSelection(
      this.selectionMode === 'single' ? [key] : [...this.selectedKeys, key],
    );
  }
  /** Toggles the selection of one item, honouring selectionMode. */
  toggleSelection(key: WarDataViewKey): void {
    if (this.selectionMode === 'none') return;
    if (this.selectedKeys.includes(key))
      this.setSelection(this.selectedKeys.filter((entry) => entry !== key));
    else this.selectItem(key);
  }
  private setSelection(keys: WarDataViewKey[]): void {
    this.selectedKeys = keys;
    this.emit('selection-change', { keys });
  }
  /** Removes an item and moves focus to the next, previous or empty state. */
  removeWithFocus(key: WarDataViewKey): void {
    const order = this.visible().map(([entry]) => entry);
    const at = order.indexOf(key);
    const next = order[at + 1] ?? order[at - 1];
    const hadFocus = Boolean(this.shadowRoot?.activeElement);
    void Promise.resolve(this.removeItems(key)).then(async () => {
      await this.updateComplete;
      if (!hadFocus) return;
      const target =
        next === undefined
          ? this.renderRoot.querySelector<HTMLElement>('[part="empty"]')
          : this.renderRoot.querySelector<HTMLElement>(
              `[data-war-row][data-key="${String(next)}"]`,
            );
      target?.focus();
    });
  }
  private rowBody(
    key: WarDataViewKey,
    item: WarDataViewItem,
    index: number,
  ): WarDataViewTemplateResult {
    const tree = this.treeData
      ? F.treeRowAttributes?.(this as never, key)
      : undefined;
    return html`<div
      role="row"
      tabindex=${this.selectionOptions ? (F.rowTabindex?.(this as never, key) ?? '0') : '0'}
      aria-busy=${ifDefined(this.pending.has(key) || F.itemState?.(this as never, key) === 'pending' ? 'true' : undefined)}
      aria-level=${ifDefined(tree?.level)}
      aria-expanded=${ifDefined(tree?.expanded)}
      data-tree-indent=${ifDefined(tree?.indent)}
      aria-setsize=${ifDefined(tree?.size ?? (this.virtual ? this.virtualTotal : undefined))}
      aria-posinset=${ifDefined(tree?.position ?? (this.virtual ? index + 1 : undefined))}
      class=${ifDefined(this.itemClasses(item, key, index))}
      style=${styleMap(this.itemStyles(item, key, index))}
      data-war-row
      data-key=${String(key)}
      aria-keyshortcuts=${ifDefined(this.editing ? F.editShortcut?.(this as never) : undefined)}
      aria-label=${ifDefined(this.rowLabel(item))}
      aria-selected=${String(F.isSelected ? F.isSelected(this as never, key) : this.selectedKeys.includes(key))}
      @click=${(event: MouseEvent) => {
        if (this.editing) F.editClick?.(this, key, event);
        if (this.selectionOptions)
          F.onRowClick?.(this as never, key, item, event);
        this.onItemClick?.(item, key);
        this.emit('item-click', { item, key });
      }}
      @contextmenu=${(event: MouseEvent) => {
        if (this.selectionOptions)
          F.onRowContextMenu?.(this as never, key, event);
      }}
      @dblclick=${(event: MouseEvent) => {
        if (this.editing) F.editDblClick?.(this, key, event);
        if (this.selectionOptions)
          F.onRowDoubleClick?.(this as never, key, item);
      }}
      @focusin=${() => {
        this.focusedKey = key;
        if (this.selectionOptions) F.onRowFocus?.(this as never, key);
      }}
      @keydown=${(event: KeyboardEvent) => {
        if (this.editing && F.editKeydown?.(this, event, key)) return;
        if (
          this.selectionOptions &&
          F.selectionKeydown?.(this as never, event, key)
        )
          return;
        const embedded =
          event.target instanceof HTMLElement &&
          event.target !== event.currentTarget &&
          /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName);
        if (
          !embedded &&
          (event.key === 'ArrowDown' ||
            event.key === 'ArrowUp' ||
            event.key === 'Home' ||
            event.key === 'End' ||
            (['strip', 'grid', 'masonry'].includes(this.layout) &&
              (event.key === 'ArrowLeft' || event.key === 'ArrowRight')))
        ) {
          event.preventDefault();
          if (this.virtual) {
            const order = this.visible().map(([entry]) => entry);
            const from = order.indexOf(key);
            const step =
              event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : -1;
            const to =
              event.key === 'Home'
                ? 0
                : event.key === 'End'
                  ? order.length - 1
                  : from + step;
            const goal = order[Math.max(0, Math.min(order.length - 1, to))];
            if (goal === undefined) return;
            const focusGoal = (): void =>
              this.renderRoot
                .querySelector<HTMLElement>(
                  `[data-war-row][data-key="${String(goal)}"]`,
                )
                ?.focus();
            if (!this.virtualKeys.includes(goal)) {
              this.scrollToItem(order.indexOf(goal));
              void this.updateComplete.then(focusGoal);
            } else focusGoal();
            return;
          }
          const rows = this.renderRoot.querySelectorAll<HTMLElement>(
            '[data-war-row][tabindex]',
          );
          const target =
            event.key === 'Home'
              ? 0
              : event.key === 'End'
                ? rows.length - 1
                : index +
                  (event.key === 'ArrowDown' ||
                  (event.key === 'ArrowRight' && !this.isRtl()) ||
                  (event.key === 'ArrowLeft' && this.isRtl())
                    ? 1
                    : -1);
          rows[Math.max(0, Math.min(rows.length - 1, target))]?.focus();
        }
        if (event.key === ' ' || event.key === 'Enter') {
          event.preventDefault();
          if (this.selectionOptions) {
            if (
              event.key === 'Enter' &&
              F.onRowEnter?.(this as never, key, item)
            )
              return;
            F.applySelection?.(this as never, key, event, 'keyboard');
          } else this.toggleSelection(key);
        }
      }}
    >
      ${this.editing ? html`${F.renderEditor?.(this, key)}${F.renderDirty?.(this, key)}` : nothing}${this.reorderable ? F.renderReorderHandle?.(this as never, key, item) : nothing}${this.selectionOptions ? html`${F.renderSelectionCheckbox?.(this as never, key)}${F.renderItemLink?.(this as never, key, item)}` : nothing}${
        this.layout === 'table' && this.rowColumns.length && !this.isStacked()
          ? this.rowContent(key, item, index)
          : html`<div
              role="gridcell"
              aria-colspan=${this.columns.length || 1}
              style=${styleMap(tree?.indent ? { 'padding-inline-start': tree.indent } : {})}
            >
              ${this.treeData || this.detail ? (F.renderRowPrefix ?? F.renderTreeToggle)?.(this as never, key, item) : nothing}${this.rowContent(key, item, index)}
            </div>`
      }
    </div>`;
  }
  protected override render(): WarDataViewTemplateResult {
    const flat = this.visible();
    const shown = this.virtual ? this.computeWindow(flat) : flat;
    const busy = this.state === 'loading' || this.state === 'refreshing';
    const showRows =
      this.state === 'loaded' ||
      this.state === 'refreshing' ||
      (this.state === 'error' &&
        (this.keepDataOnError || this.errorMode === 'inline'));
    return html`${this.toolbarTemplate('top')}${F.renderPager?.(this as never, 'top')}${F.renderSelectionBar?.(this as never)}${this.editing ? html`${F.renderEditorForm?.(this)}${F.renderDeleteDialog?.(this as never)}` : nothing}${this.layoutSwitcherTemplate()}${this.searchTemplate()}${this.presetsTemplate()}${this.facetPanel()}${F.renderGroupPanel?.(this as never)}${F.renderIndexBar?.(this as never)}${this.chipsTemplate()}${this.sortTemplate()}${this.slotWrapper('Header', this.slots?.header ?? this.headerTemplate)}
      <div
        role="grid"
        data-war-container
        aria-label="Data view"
        aria-rowcount=${this.itemCount + (this.columns.length ? 1 : 0)}
        aria-colcount=${this.layout === 'table' && this.rowColumns.length ? this.shownColumns().length : this.columns.length || 1}
        aria-busy=${String(busy)}
      >
        ${this.layout === 'table' && this.rowColumns.length && this.showRowHeader && !this.isStacked() ? html`<div role="row">${this.shownColumns().map((column) => html`<div role="columnheader" data-field=${column.field} data-align=${column.align ?? 'start'}>${column.header ?? column.field}</div>`)}</div>` : nothing}
        ${this.columns.length ? html`<div role="row">${this.columns.map((column) => html`<div role="columnheader" data-field=${column.field}>${column.label ?? column.field}</div>`)}</div>` : nothing}
        ${this.state === 'loading' && this.loadingShown ? this.loadingResult() : nothing}
        ${this.state === 'refreshing' ? html`<div aria-hidden="true">${this.safeTemplate(this.refreshIndicator)}</div>` : nothing}
        ${this.attempt > 1 ? html`<div role="status">Retrying, attempt ${this.attempt} of ${Math.max(1, this.retryPolicy.maxAttempts)}</div>` : nothing}
        ${this.showEmpty ? this.emptyTemplateResult() : nothing}
        ${
          this.state === 'error' && this.failure
            ? html`<div
                role=${this.rows.length ? 'status' : 'alert'}
                part="error"
                data-partial=${String(this.rows.length > 0)}
              >
                ${
                  this.errorTemplate
                    ? this.safeTemplate(() =>
                        this.errorTemplate!(
                          this.failure!,
                          () => {
                            void this.retry();
                          },
                          this.errorContext(),
                        ),
                      )
                    : html`${this.failure.message}<button
                          @click=${() => {
                            void this.retry();
                          }}
                        >
                          Retry
                        </button>`
                }
              </div>`
            : nothing
        }
        ${
          showRows && this.grouped
            ? this.groupRows()
            : showRows
              ? html`<div
                  class="items"
                  part="items"
                  role="presentation"
                  style=${styleMap(
                    this.virtual
                      ? {
                          'padding-block-start': `${this.virtualWindow.before}px`,
                          'padding-block-end': `${this.virtualWindow.after}px`,
                        }
                      : {},
                  )}
                  @scroll=${this.layout === 'strip' ? () => this.stripScrolled() : nothing}
                >
                  ${
                    this.groupBy && !this.grouped
                      ? this.localGroupsTemplate()
                      : repeat(
                          shown,
                          ([key]) => key,
                          ([key, item], at) =>
                            this.rowTemplate(
                              key,
                              item,
                              at +
                                (this.virtual ? this.virtualWindow.start : 0),
                              shown[at - 1]?.[1],
                            ),
                        )
                  }
                </div>`
              : nothing
        }
      </div>
      ${
        this.layout === 'strip' &&
        this.showStripControls &&
        !(this.stripAtStart && this.stripAtEnd)
          ? html`<div
              role="region"
              aria-label="Strip controls"
              part="strip-controls"
            >
              <button
                type="button"
                aria-label="Previous"
                ?disabled=${this.stripAtStart}
                @click=${() => this.stripPage(-1)}
              >
                Previous
              </button>
              <button
                type="button"
                aria-label="Next"
                ?disabled=${this.stripAtEnd}
                @click=${() => this.stripPage(1)}
              >
                Next
              </button>
            </div>`
          : nothing
      }
      ${this.slotWrapper('Footer', this.slots?.footer ?? this.footerTemplate)}
      ${F.renderPager?.(this as never, 'bottom')}${F.renderStates?.(this as never)}${this.toolbarTemplate('bottom')}
      <div role="status" aria-live="polite">${this.announcement}</div>`;
  }
}

defineWarElement('data-view', WarDataView);

/** Stringifies a primitive; objects become an empty string instead of '[object Object]'. */
function toText(value: unknown): string {
  return typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean' ||
    typeof value === 'bigint'
    ? String(value)
    : '';
}
