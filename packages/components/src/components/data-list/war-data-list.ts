import { css, html, nothing, type PropertyValues } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { styleMap } from 'lit/directives/style-map.js';
import {
  gridColumns,
  getLayoutStrategy,
  masonryColumns,
  masonryPlace,
  navigateIndex,
  responsiveLayoutFor,
} from './layout.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { WarDataListRangeLoader } from './range.js';
import { toText } from './text.js';
import {
  applyDelta as applyDeltaOps,
  choosePerfMode,
  coalesceOps,
  evaluateBudget,
  hydrationMismatch,
  hydrationSignature,
  PERF_MODE_SETTINGS,
  runInWorker,
  WarDataListFrameMeter,
  WarDataListScrollVelocity,
  type WarDataListDeltaOp,
  type WarDataListPerfBudget,
  type WarDataListPerfMetrics,
  type WarDataListPerfMode,
} from './perf.js';
import {
  exportTokens as exportThemeTokens,
  PART_NAMES,
  resolveScheme,
  sanitizePartClasses,
  sanitizeTokens,
  type WarDataListPartName,
  type WarDataListThemeName,
  type WarDataListSizeName,
} from './theme.js';
import {
  decodeState,
  encodeState,
  exportChunked,
  migrateState,
  pickSlices,
  toClipboardText,
  toCsv,
  toExcelHtml,
  toJson,
  WarDataListDebouncer,
  WarDataListViews,
  type WarDataListExportColumn,
  type WarDataListMigration,
  type WarDataListStateSlice,
  type WarDataListStateSnapshot,
} from './state.js';
import {
  auditItems,
  bindingId,
  isCharacterShortcut,
  itemPosition,
  itemRoleFor,
  matchesBinding,
  navigate,
  parseBinding,
  viewportPageStep,
  WarDataListAnnouncer,
  WarDataListTypeAhead,
  type WarDataListA11yReport,
  type WarDataListAriaRole,
} from './a11y.js';
import {
  createFormatters,
  defaultMessages,
  formatMessage,
  getMessageKeys,
  localeChain,
  localeDirection,
  pseudoLocalize,
  WarDataListMessages,
  type WarDataListCatalog,
  type WarDataListFormatters,
} from './i18n.js';
import {
  autoScrollDelta,
  detectConflict,
  diffItems,
  dropSlot,
  evaluateDrop,
  exportItems,
  insertAt,
  isDirtySet,
  moveInArray,
  moveMany,
  parseExternalDrop,
  readPath,
  resolveConflict,
  transferItems,
  validateAll,
  validateSync,
  WarDataListHistory,
  writePath,
  type WarDataListChangeSet,
  type WarDataListConflict,
  type WarDataListValidationErrors,
  type WarDataListValidators,
} from './editing.js';
import {
  clampPage,
  formatRangeSummary,
  pageCount,
  pageForFirstItem,
  pageSlice,
  pagerButtons,
  parsePagingState,
  parseScrollState,
  rangeSummary,
  serializePagingState,
  serializeScrollState,
  type WarDataListPagingMode,
  type WarDataListScrollOptions,
  type WarDataListScrollState,
} from './paging.js';
import {
  allTreeKeys,
  ancestorsOf,
  buildGroups,
  buildIndex,
  buildTree,
  deserializeGrouping,
  descendantKeys,
  expandToLevel,
  filterTree,
  flatGroups,
  flattenTree,
  initialCollapsed,
  isEmptyKey,
  LATIN_ALPHABET,
  planGroups,
  serializeGrouping,
  triState as groupTriState,
  type WarDataListGroup,
  type WarDataListGroupSpec,
  type WarDataListPlanEntry,
  type WarDataListTreeNode,
  type WarDataListTriState,
} from './grouping.js';
import { WarDataListCache, type WarDataListCacheOptions } from './cache.js';
import type {
  WarDataListBatchSyncHandlerType,
  WarDataListConflictResolverType,
  WarDataListErrorType,
  WarDataListExternalDropParserType,
  WarDataListItemHrefType,
  WarDataListItemStateType,
  WarDataListSyncHandlerType,
  WarDataListTemplateSelectorType,
  WarDataListTransformOnTransferType,
  WarDataListAccessor,
  WarDataListCancelPolicy,
  WarDataListDiff,
  WarDataListDiffStrategy,
  WarDataListErrorTemplate,
  WarDataListItem,
  WarDataListClientFilter,
  WarDataListClientSort,
  WarDataListItemTemplate,
  WarDataListKey,
  WarDataListLoadMode,
  WarDataListMutation,
  WarDataListPreserveState,
  WarDataListScrollAnchor,
  WarDataListStateRestore,
  WarDataListMutationResult,
  WarDataListMode,
  WarDataListPatch,
  WarDataListProvider,
  WarDataListRequest,
  WarDataListResponse,
  WarDataListRetryPolicy,
  WarDataListSource,
  WarDataListState,
  WarDataListTemplateResult,
  WarDataListTrackingMode,
  WarDataListDensity,
  WarDataListDividerTemplate,
  WarDataListDividers,
  WarDataListEmptyTemplate,
  WarDataListErrorPlacement,
  WarDataListGridOptions,
  WarDataListHeaderTemplate,
  WarDataListItemSlots,
  WarDataListLayoutChange,
  WarDataListLayoutName,
  WarDataListLayoutReason,
  WarDataListLayoutToggle,
  WarDataListMasonryOptions,
  WarDataListMediaLoading,
  WarDataListResponsiveLayout,
  WarDataListSizeMode,
  WarDataListSkeletonShape,
  WarDataListSkeletonTemplate,
  WarDataListStateStorage,
  WarDataListTemplateContext,
  WarDataListTemplateDefinition,
  WarDataListTransitions,
  WarDataListActivationMode,
  WarDataListBeforeSelectionChange,
  WarDataListContextMenuSelects,
  WarDataListPruneMissing,
  WarDataListSelectAllScope,
  WarDataListSelectionBehavior,
  WarDataListSelectionChange,
  WarDataListSelectionDescriptor,
  WarDataListSelectionMode,
  WarDataListSelectionSource,
} from './types.js';
import { html as staticHtml, unsafeStatic } from 'lit/static-html.js';
import {
  deserializeQuery,
  facetCounts,
  filterItems,
  getFilterOperator,
  highlightRanges,
  searchItems,
  serializeQuery,
  sortItems,
  validateFilterModel,
  type WarDataListFacetDefinition,
  type WarDataListQueryCollation,
  type WarDataListQueryCondition,
  type WarDataListQueryDirection,
  type WarDataListQueryFilterField,
  type WarDataListQueryFilterModel,
  type WarDataListQueryFuzzy,
  type WarDataListQueryNormalize,
  type WarDataListQuerySortEntry,
  type WarDataListQuerySortField,
} from './query.js';
import {
  applyClick,
  applyLimits,
  diffKeys,
  rangeBetween,
  sameKeys,
  triState,
  typeaheadMatch,
} from './selection.js';

const ITEM_SELECTOR =
  '[role="listitem"],[role="treeitem"],[role="option"],[role="row"],[role="article"]';
type DisplayEntry =
  | { type: 'header'; group: WarDataListGroup; collapsed: boolean }
  | { type: 'row'; row: Row };
export interface WarDataListGroupHeaderContext {
  key: unknown;
  label: string;
  count: number;
  collapsed: boolean;
  level: number;
}
export interface WarDataListEditContext {
  key: WarDataListKey;
  errors: Record<string, string>;
  pending: boolean;
  isNew: boolean;
  commit: () => void;
  cancel: () => void;
  setField: (field: string, value: unknown) => void;
}
export interface WarDataListSyncChange {
  type: string;
  key?: WarDataListKey;
  keys?: WarDataListKey[];
  item?: WarDataListItem;
}
interface Row {
  node?: WarDataListTreeNode;
  key: WarDataListKey;
  token: object;
  item: unknown;
  index: number;
  content?: WarDataListTemplateResult | string;
  checksum?: string;
  ctxKey?: string;
}
interface Placeholder {
  __placeholder: number;
}
const isPlaceholder = (item: unknown): item is Placeholder =>
  typeof item === 'object' &&
  item !== null &&
  typeof (item as Placeholder).__placeholder === 'number';

interface ViewSnapshot {
  scrollTop: number;
  anchorKey?: WarDataListKey;
  anchorOffset: number;
  focusKey?: WarDataListKey;
  focusIndex: number;
  selected: WarDataListKey[];
  preserve: WarDataListPreserveState;
}

interface RequestRun {
  source: WarDataListSource | WarDataListProvider;
  provider: boolean;
  request?: WarDataListRequest;
  controller: AbortController;
  cleanups: Set<() => void>;
  append?: boolean;
}

/** Another list element this list transfers items to. */
export type WarDataListPeer = WarDataList;

/**
 * Accessible keyed data binding with cancellable providers and streams.
 *
 * @tag war-data-list
 */
export class WarDataList extends WarElement {
  static override properties = {
    items: { attribute: false, noAccessor: true },
    itemKey: { attribute: false },
    itemTemplate: { attribute: false },
    emptyTemplate: { attribute: false },
    textField: { attribute: false },
    valueField: { attribute: false },
    descriptionField: { attribute: false },
    ariaLabelField: { attribute: false },
    trackingMode: { attribute: 'tracking-mode' },
    observeMutations: { type: Boolean, attribute: 'observe-mutations' },
    observationDepth: { type: Number, attribute: 'observation-depth' },
    animateChanges: { type: Boolean, attribute: 'animate-changes' },
    announceChanges: { type: Boolean, attribute: 'announce-changes' },
    diffStrategy: { attribute: 'diff-strategy' },
    selectedKeys: { attribute: false },
    dataSource: { attribute: false },
    dataProvider: { attribute: false },
    loadingTemplate: { attribute: false },
    errorTemplate: { attribute: false },
    loadingDelay: { type: Number },
    timeout: { type: Number },
    retryPolicy: { attribute: false },
    keepStaleOnError: { type: Boolean },
    cancelPolicy: { attribute: 'cancel-policy' },
    patchMode: { type: Boolean },
    patchUpsert: { type: Boolean },
    start: { type: Number },
    count: { type: Number },
    sort: { attribute: false },
    filter: { attribute: false },
    cursor: { attribute: false },
    loadMode: { attribute: 'load-mode' },
    loadThreshold: { type: Number, attribute: 'load-threshold' },
    pageSize: { type: Number, attribute: 'page-size' },
    loadMoreTemplate: { attribute: false },
    mode: {},
    autoThreshold: { type: Number, attribute: 'auto-threshold' },
    clientSort: { attribute: false },
    clientFilter: { attribute: false },
    virtualize: { type: Boolean },
    cache: { attribute: false },
    rangeBuffer: { type: Number, attribute: 'range-buffer' },
    pageCacheSize: { type: Number, attribute: 'page-cache-size' },
    placeholderTemplate: { attribute: false },
    scrollDebounce: { type: Number, attribute: 'scroll-debounce' },
    preserveState: { attribute: false },
    scrollAnchor: { attribute: 'scroll-anchor' },
    pendingTemplate: { attribute: false },
    viewportStart: { type: Number },
    viewportCount: { type: Number },
    headerTemplate: { attribute: false },
    footerTemplate: { attribute: false },
    stickyHeader: { type: Boolean, attribute: 'sticky-header' },
    stickyFooter: { type: Boolean, attribute: 'sticky-footer' },
    dividers: {},
    dividerInset: { type: Number, attribute: 'divider-inset' },
    dividerTemplate: { attribute: false },
    emptyReason: { attribute: 'empty-reason' },
    loading: { type: Boolean },
    skeletonCount: { type: Number, attribute: 'skeleton-count' },
    skeletonShape: { attribute: 'skeleton-shape' },
    error: { attribute: false },
    errorPlacement: { attribute: 'error-placement' },
    itemSlots: { attribute: false },
    density: {},
    defaultDensity: { attribute: 'default-density' },
    itemSize: { attribute: false },
    estimatedItemSize: { type: Number, attribute: 'estimated-item-size' },
    sizeMode: { attribute: 'size-mode' },
    itemClass: { attribute: false },
    itemStyle: { attribute: false },
    itemAttributes: { attribute: false },
    itemState: { attribute: false },
    layout: {},
    defaultLayout: { attribute: 'default-layout' },
    gridOptions: { attribute: false },
    masonryOptions: { attribute: false },
    cardTemplate: { attribute: false },
    mediaAspectRatio: { type: Number, attribute: 'media-aspect-ratio' },
    mediaLoading: { attribute: 'media-loading' },
    mediaFallback: { attribute: false },
    templates: { attribute: false },
    templateSelector: { attribute: false },
    responsiveLayout: { attribute: false },
    layoutToggle: { attribute: false },
    layoutTemplates: { attribute: false },
    layoutPrecedence: { attribute: 'layout-precedence' },
    stateStorage: { attribute: false },
    transitions: { attribute: false },
    keyboardNavigation: { type: Boolean, attribute: 'keyboard-navigation' },
    sortFields: { attribute: false },
    sortModel: { attribute: false },
    defaultSort: { attribute: false },
    showSortSelector: { type: Boolean, attribute: 'show-sort-selector' },
    sortSelectorLabel: { attribute: 'sort-selector-label' },
    allowUnsorted: { type: Boolean, attribute: 'allow-unsorted' },
    sortDirectionToggle: { type: Boolean, attribute: 'sort-direction-toggle' },
    sortCycle: { attribute: false },
    multiSort: { type: Boolean, attribute: 'multi-sort' },
    maxSortFields: { type: Number, attribute: 'max-sort-fields' },
    collation: { attribute: false },
    searchable: { type: Boolean },
    searchFields: { attribute: false },
    searchTerm: { attribute: 'search-term' },
    searchPlaceholder: { attribute: 'search-placeholder' },
    searchDebounceMs: { type: Number, attribute: 'search-debounce-ms' },
    searchMinLength: { type: Number, attribute: 'search-min-length' },
    searchOnEnter: { type: Boolean, attribute: 'search-on-enter' },
    searchNormalize: { attribute: false },
    highlightMatches: { type: Boolean, attribute: 'highlight-matches' },
    highlightFields: { attribute: false },
    highlightClass: { attribute: 'highlight-class' },
    highlightTag: { attribute: 'highlight-tag' },
    renderHighlight: { attribute: false },
    filterFields: { attribute: false },
    filterModel: { attribute: false },
    facets: { attribute: false },
    hideZeroCountFacets: { type: Boolean, attribute: 'hide-zero-count-facets' },
    showActiveFilters: { type: Boolean, attribute: 'show-active-filters' },
    activeFilterFormatter: { attribute: false },
    maxVisibleChips: { type: Number, attribute: 'max-visible-chips' },
    filterBuilder: { attribute: false },
    fuzzy: { attribute: false },
    noResultsTemplate: { attribute: false },
    noDataTemplate: { attribute: false },
    emptyStateActions: { attribute: false },
    suggestRelaxation: { type: Boolean, attribute: 'suggest-relaxation' },
    persistState: { attribute: false },
    urlSync: { attribute: false },
    executionMode: { attribute: 'execution-mode' },
    staleResponsePolicy: { attribute: 'stale-response-policy' },

    selectionMode: { attribute: 'selection-mode' },
    pagingMode: { attribute: 'paging-mode' },
    pageSizeOptions: { attribute: false },
    showPageSizeSelector: {
      type: Boolean,
      attribute: 'show-page-size-selector',
    },
    showRangeSummary: { type: Boolean, attribute: 'show-range-summary' },
    showPageJump: { type: Boolean, attribute: 'show-page-jump' },
    rangeSummaryTemplate: { attribute: 'range-summary-template' },
    pagerPosition: { attribute: 'pager-position' },
    pagerMaxButtons: { type: Number, attribute: 'pager-max-buttons' },
    pagerLabels: { attribute: false },
    followOutput: { attribute: 'follow-output' },
    atBottomThreshold: { type: Number, attribute: 'at-bottom-threshold' },
    newItemsIndicatorTemplate: { attribute: false },
    scrollStateKey: { attribute: 'scroll-state-key' },
    persistScroll: { attribute: 'persist-scroll' },
    pagingUrlSync: { attribute: false },
    theme: { attribute: 'theme' },
    size: { attribute: 'size' },
    tokens: { attribute: false },
    partClasses: { attribute: false },
    unstyled: { type: Boolean, reflect: true },
    icons: { attribute: false },
    stateKey: { attribute: 'state-key' },
    stateSlices: { attribute: false },
    stateVersion: { type: Number, attribute: 'state-version' },
    stateMigrations: { attribute: false },
    stateAdapter: { attribute: false },
    stateDebounceMs: { type: Number, attribute: 'state-debounce-ms' },
    stateHistory: { type: Boolean, attribute: 'state-history' },
    crossTabSync: { type: Boolean, attribute: 'cross-tab-sync' },
    exportFields: { attribute: false },
    printMode: { type: Boolean, reflect: true, attribute: 'print-mode' },
    performanceMode: { attribute: 'performance-mode' },
    perfBudget: { attribute: false },
    perfOverlay: { type: Boolean, attribute: 'perf-overlay' },
    profile: { type: Boolean },
    ariaRole: { attribute: 'aria-role' },
    unknownTotal: { type: Boolean, attribute: 'unknown-total' },
    activeKey: { attribute: false },
    focusModel: { attribute: 'focus-model' },
    orientation: { attribute: 'orientation' },
    pageStep: { attribute: 'page-step' },
    typeAhead: { type: Boolean, attribute: 'type-ahead' },
    typeAheadTimeout: { type: Number, attribute: 'type-ahead-timeout' },
    typeAheadTextField: { attribute: 'type-ahead-text-field' },
    typeAheadMatcher: { attribute: false },
    selectionFollowsFocus: {
      type: Boolean,
      attribute: 'selection-follows-focus',
    },
    announceFilterResults: {
      type: Boolean,
      attribute: 'announce-filter-results',
    },
    announcementDebounce: { type: Number, attribute: 'announcement-debounce' },
    disableAnnouncements: { type: Boolean, attribute: 'disable-announcements' },
    focusFallback: { attribute: 'focus-fallback' },
    motion: { attribute: 'motion' },
    keymap: { attribute: false },
    disableCharacterKeyShortcuts: {
      type: Boolean,
      attribute: 'disable-character-key-shortcuts',
    },
    a11yCheck: { attribute: 'a11y-check' },
    scrollPaddingTop: { type: Number, attribute: 'scroll-padding-top' },
    scrollPaddingBottom: { type: Number, attribute: 'scroll-padding-bottom' },
    stickyOffsetsAuto: { type: Boolean, attribute: 'sticky-offsets-auto' },
    locale: { attribute: 'locale' },
    fallbackLocale: { attribute: 'fallback-locale' },
    messages: { attribute: false },
    deriveDirFromLocale: { type: Boolean, attribute: 'derive-dir-from-locale' },
    resortOnLocaleChange: {
      type: Boolean,
      attribute: 'resort-on-locale-change',
    },
    numberingSystem: { attribute: 'numbering-system' },
    timeZone: { attribute: 'time-zone' },
    calendar: { attribute: 'calendar' },
    hourCycle: { attribute: 'hour-cycle' },
    messageLoader: { attribute: false },
    missingMessageHandler: { attribute: false },
    pseudoLocale: { attribute: false },
    bidiIsolation: { type: Boolean, attribute: 'bidi-isolation' },
    editable: { type: Boolean },
    editTrigger: { attribute: 'edit-trigger' },
    editField: { attribute: 'edit-field' },
    editTemplate: { attribute: false },
    editMode: { attribute: 'edit-mode' },
    validators: { attribute: false },
    validateOn: { attribute: 'validate-on' },
    asyncDebounceMs: { type: Number, attribute: 'async-debounce-ms' },
    newItemFactory: { attribute: false },
    addPosition: { attribute: 'add-position' },
    removeOnCancelIfNew: {
      type: Boolean,
      attribute: 'remove-on-cancel-if-new',
    },
    deleteConfirmation: { attribute: false },
    undoToastMs: { type: Number, attribute: 'undo-toast-ms' },
    deleteKey: { attribute: 'delete-key' },
    historyLimit: { type: Number, attribute: 'history-limit' },
    reorderable: { type: Boolean },
    dragHandle: { type: Boolean, attribute: 'drag-handle' },
    canDragItem: { attribute: false },
    keyboardMove: { type: Boolean, attribute: 'keyboard-move' },
    insertShortcuts: { type: Boolean, attribute: 'insert-shortcuts' },
    announcements: { attribute: false },
    dropIndicator: { type: Boolean, attribute: 'drop-indicator' },
    dropIndicatorTemplate: { attribute: false },
    autoScroll: { type: Boolean, attribute: 'auto-scroll' },
    autoScrollEdgePx: { type: Number, attribute: 'auto-scroll-edge-px' },
    autoScrollMaxSpeed: { type: Number, attribute: 'auto-scroll-max-speed' },
    multiDrag: { type: Boolean, attribute: 'multi-drag' },
    dragGroup: { attribute: 'drag-group' },
    dropEffect: { attribute: 'drop-effect' },
    transformOnTransfer: { attribute: false },
    canDrop: { attribute: false },
    maxItems: { type: Number, attribute: 'max-items' },
    rejectionMessage: { attribute: 'rejection-message' },
    transferPair: { attribute: false },
    commitMode: { attribute: 'commit-mode' },
    syncHandler: { attribute: false },
    batchSyncHandler: { attribute: false },
    optimistic: { type: Boolean },
    dirtyIndicator: { type: Boolean, attribute: 'dirty-indicator' },
    versionField: { attribute: 'version-field' },
    conflictResolver: { attribute: false },
    conflictTemplate: { attribute: false },
    acceptExternal: { type: Boolean, attribute: 'accept-external' },
    externalDropParser: { attribute: false },
    dragExportFormats: { attribute: false },
    groupBy: { attribute: false },
    groupHeaderLabel: { attribute: false },
    emptyGroupLabel: { attribute: 'empty-group-label' },
    emptyGroupPosition: { attribute: 'empty-group-position' },
    groupOrder: { attribute: 'group-order' },
    groupComparator: { attribute: false },
    itemComparator: { attribute: false },
    groupHeaderTemplate: { attribute: false },
    stickyGroupHeaders: { type: Boolean, attribute: 'sticky-group-headers' },
    collapsibleGroups: { type: Boolean, attribute: 'collapsible-groups' },
    groupInitialCollapse: { attribute: false },
    showGroupCount: { type: Boolean, attribute: 'show-group-count' },
    groupSummary: { attribute: false },
    indexBar: { type: Boolean, attribute: 'index-bar' },
    indexAlphabet: { attribute: false },
    groupLocale: { attribute: 'group-locale' },
    groupCollation: { attribute: false },
    treeChildren: { attribute: false },
    treeParentField: { attribute: 'tree-parent-field' },
    treeHasChildren: { attribute: false },
    treeLoadChildren: { attribute: false },
    treeMaxDepth: { type: Number, attribute: 'tree-max-depth' },
    defaultExpandLevel: { type: Number, attribute: 'default-expand-level' },
    detailTemplate: { attribute: false },
    groupSelection: { type: Boolean, attribute: 'group-selection' },
    treeFilterKeepDescendants: {
      type: Boolean,
      attribute: 'tree-filter-keep-descendants',
    },
    groupingPersistKey: { attribute: 'grouping-persist-key' },
    defaultSelectedKeys: { attribute: false },
    selectionControlled: { type: Boolean, attribute: 'selection-controlled' },
    allowDeselect: { type: Boolean, attribute: 'allow-deselect' },
    additiveModifier: { attribute: 'additive-modifier' },
    selectionBehavior: { attribute: 'selection-behavior' },
    autoToggleOnTouch: { type: Boolean, attribute: 'auto-toggle-on-touch' },
    rangeSelection: { type: Boolean, attribute: 'range-selection' },
    checkboxSelection: { type: Boolean, attribute: 'checkbox-selection' },
    checkboxPosition: { attribute: 'checkbox-position' },
    checkboxPlaceholder: { type: Boolean, attribute: 'checkbox-placeholder' },
    bodyClickSelects: { type: Boolean, attribute: 'body-click-selects' },
    renderCheckbox: { attribute: false },
    disabledKeys: { attribute: false },
    isItemDisabled: { attribute: false },
    disabledFocusable: { type: Boolean, attribute: 'disabled-focusable' },
    isItemSelectable: { attribute: false },
    preserveSelectionOnDataChange: {
      type: Boolean,
      attribute: 'preserve-selection-on-data-change',
    },
    pruneMissingKeys: { attribute: 'prune-missing-keys' },
    selectAllScope: { attribute: 'select-all-scope' },
    showSelectAllCheckbox: {
      type: Boolean,
      attribute: 'show-select-all-checkbox',
    },
    selectAllLabel: { attribute: 'select-all-label' },
    selectionModel: { attribute: 'selection-model' },
    totalCount: { type: Number, attribute: 'total-count' },
    page: { type: Number },
    maxSelection: { type: Number, attribute: 'max-selection' },
    minSelection: { type: Number, attribute: 'min-selection' },
    beforeSelectionChange: { attribute: false },
    doubleClickSelects: { type: Boolean, attribute: 'double-click-selects' },
    clickTargetFilter: { attribute: false },
    activationMode: { attribute: 'activation-mode' },
    itemHref: { attribute: false },
    activateOnEnter: { type: Boolean, attribute: 'activate-on-enter' },
    longPressDelay: { type: Number, attribute: 'long-press-delay' },
    longPressEntersSelection: {
      type: Boolean,
      attribute: 'long-press-enters-selection',
    },
    contextMenuSelects: { attribute: 'context-menu-selects' },
    renderContextMenu: { attribute: false },
    disableNativeContextMenu: {
      type: Boolean,
      attribute: 'disable-native-context-menu',
    },
    typeahead: { type: Boolean },
    keyboardSelectAll: { type: Boolean, attribute: 'keyboard-select-all' },
    selectionBarPosition: { attribute: 'selection-bar-position' },
    renderSelectionBar: { attribute: false },
    announceSelectionChanges: {
      type: Boolean,
      attribute: 'announce-selection-changes',
    },
    selectionAnnouncementFormatter: { attribute: false },
    leadingSwipeActions: { attribute: false },
    trailingSwipeActions: { attribute: false },
    swipeThreshold: { type: Number, attribute: 'swipe-threshold' },
    fullSwipeAction: { type: Boolean, attribute: 'full-swipe-action' },
    multipleSwipeOpen: { type: Boolean, attribute: 'multiple-swipe-open' },
    swipeMouse: { type: Boolean, attribute: 'swipe-mouse' },
    swipeEnabled: { type: Boolean, attribute: 'swipe-enabled' },

    wrapNavigation: { type: Boolean, attribute: 'wrap-navigation' },
  };
  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: block;
      }
      .scroller {
        --_pad: 0.5rem;
        --_gap: 0.5rem;
        --_min: 2.5rem;
        max-block-size: 24rem;
        overflow: auto;
        position: relative;
      }
      .scroller[data-density='compact'] {
        --_pad: 0.125rem 0.5rem;
        --_gap: 0.25rem;
        --_min: 1.75rem;
      }
      .scroller[data-density='spacious'] {
        --_pad: 1rem;
        --_gap: 1rem;
        --_min: 3.5rem;
      }
      .list {
        display: block;
      }
      .list.grid,
      .list.masonry,
      .list[style*='grid-template'] {
        display: grid;
        gap: var(--war-datalist-gap, var(--_gap));
      }
      .mcol {
        display: flex;
        flex-direction: column;
        gap: var(--war-datalist-gap, var(--_gap));
      }
      .item {
        display: flex;
        align-items: center;
        gap: var(--war-datalist-gap, var(--_gap));
        min-block-size: var(--war-datalist-item-min-height, var(--_min));
        padding: var(--war-datalist-item-padding, var(--_pad));
      }
      .list.grid .item,
      .list.masonry .item {
        flex-direction: column;
        align-items: stretch;
        border: 1px solid
          var(--war-color-outline-variant, var(--war-color-outline));
        border-radius: var(--war-radius-md, 0.5rem);
      }
      .list.grid .item {
        aspect-ratio: var(--_tile-ratio, auto);
      }
      .header,
      .footer-template {
        padding: var(--war-datalist-item-padding, var(--_pad));
      }
      .header.sticky {
        position: sticky;
        inset-block-start: 0;
        z-index: 2;
        background: var(--war-color-surface);
      }
      .footer-template.sticky {
        position: sticky;
        inset-block-end: 0;
        z-index: 2;
        background: var(--war-color-surface);
      }
      .pager {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.25rem;
        padding: 0.25rem 0;
      }
      .pager [aria-current='page'] {
        font-weight: 700;
      }
      .new-items {
        position: sticky;
        inset-block-end: 0.5rem;
      }
      [data-highlight='true'] {
        outline: 2px solid var(--war-color-primary);
      }
      .drag-handle {
        cursor: grab;
        padding-inline: 0.25rem;
      }
      .drop-indicator {
        block-size: 2px;
        background: var(--war-color-primary);
      }
      .drop-indicator.denied {
        background: var(--war-color-error);
      }
      .edit-error {
        color: var(--war-color-error);
      }
      .scroller[data-motion='reduce'] * {
        transition-duration: 0s !important;
        animation-duration: 0s !important;
      }
      .item:focus-visible {
        outline: var(--war-datalist-focus-ring-width, 2px) solid
          var(--war-datalist-focus-ring, var(--war-color-primary));
        outline-offset: 2px;
      }
      @media (forced-colors: active) {
        .item[data-selected='true'] {
          border-inline-start: var(--war-datalist-selected-indicator, 4px) solid;
        }
        .item:focus-visible {
          outline-width: 3px;
        }
      }
      .keyboard-help {
        position: fixed;
        inset: 20% 10% auto;
        padding: 1rem;
        background: var(--war-color-surface);
        z-index: 10;
      }
      :host([data-scheme='dark']) {
        color-scheme: dark;
      }
      :host([data-scheme='light']) {
        color-scheme: light;
      }
      :host([data-scheme='high-contrast']) {
        --war-datalist-focus-ring-width: 3px;
      }
      :host([data-scheme='high-contrast']) .item {
        border: 2px solid var(--war-datalist-border, var(--war-color-outline));
      }
      :host([unstyled]) .item,
      :host([unstyled]) .group-header,
      :host([unstyled]) .pager {
        padding: 0;
        border: 0;
        background: none;
        border-radius: 0;
      }
      :host([print-mode]) .scroller {
        max-block-size: none;
        overflow: visible;
      }
      @media print {
        .scroller {
          max-block-size: none;
          overflow: visible;
        }
        .pager,
        .index-bar,
        .drag-handle,
        .expander,
        .detail-toggle {
          display: none;
        }
      }
      .perf-overlay {
        position: sticky;
        inset-block-end: 0;
        font-size: 0.75rem;
        padding: 0.125rem 0.5rem;
        background: var(--war-color-surface);
      }
      .group {
        display: block;
      }
      :host([data-layout='grid']) .group,
      .list.grid .group,
      .list.masonry .group {
        display: contents;
      }
      .group-header {
        display: flex;
        align-items: center;
        gap: var(--_gap);
        padding: var(--war-datalist-item-padding, var(--_pad));
        font-weight: 600;
        background: var(--war-color-surface);
        grid-column: 1 / -1;
        padding-inline-start: calc(0.5rem + var(--_glevel, 0) * 1rem);
      }
      .group-header.sticky {
        position: sticky;
        inset-block-start: calc(var(--_glevel, 0) * 2.25rem);
        z-index: 1;
      }
      .group-toggle {
        flex: 1;
        text-align: start;
        background: none;
        border: 0;
        font: inherit;
        color: inherit;
        cursor: pointer;
      }
      .group-toggle.static {
        cursor: default;
      }
      .group-count {
        font-weight: 400;
        opacity: 0.7;
      }
      .indent {
        display: inline-block;
        inline-size: calc(var(--_depth, 0) * 1.25rem);
      }
      .expander {
        inline-size: 1.25rem;
        background: none;
        border: 0;
        padding: 0;
        color: inherit;
        cursor: pointer;
      }
      .detail,
      .child-status {
        padding: var(--war-datalist-item-padding, var(--_pad));
        padding-inline-start: 2rem;
        background: var(--war-color-surface);
      }
      .index-bar {
        position: sticky;
        inset-block-start: 0;
        float: inline-end;
        display: flex;
        flex-direction: column;
        z-index: 2;
      }
      .index-letter {
        background: none;
        border: 0;
        padding: 0 0.25rem;
        font-size: 0.75rem;
        color: inherit;
        cursor: pointer;
      }
      .index-letter[disabled] {
        opacity: 0.35;
        cursor: default;
      }
      .divider {
        block-size: 1px;
        background: var(--war-color-outline-variant, var(--war-color-outline));
      }
      .divider.custom {
        block-size: auto;
        background: none;
      }
      .skeleton {
        display: flex;
        align-items: center;
        gap: var(--war-datalist-gap, var(--_gap));
        padding: var(--war-datalist-item-padding, var(--_pad));
      }
      .bone {
        display: block;
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(
          --war-color-surface-variant,
          var(--war-color-outline-variant)
        );
        animation: pulse 1.2s ease-in-out infinite;
      }
      .avatar-bone {
        inline-size: 2rem;
        block-size: 2rem;
        border-radius: 50%;
      }
      .skeleton.line .avatar-bone {
        display: none;
      }
      .skeleton.card {
        flex-direction: column;
        align-items: stretch;
      }
      .skeleton.card .avatar-bone {
        inline-size: 100%;
        border-radius: var(--war-radius-sm, 0.25rem);
        block-size: 6rem;
      }
      .line-bone {
        flex: 1;
        block-size: 1rem;
      }
      @keyframes pulse {
        50% {
          opacity: 0.5;
        }
      }
      .slot.body {
        flex: 1;
        min-inline-size: 0;
      }
      .slot.title {
        font-weight: 600;
      }
      .slot.subtitle,
      .slot.meta {
        color: var(--war-color-on-surface-variant, var(--war-color-on-surface));
        font-size: 0.875em;
      }
      .slot.actions {
        display: flex;
        gap: 0.25rem;
      }
      .media {
        overflow: hidden;
      }
      .media-img {
        inline-size: 100%;
        block-size: 100%;
        object-fit: cover;
      }
      .avatar-img {
        inline-size: 2.5rem;
        block-size: 2.5rem;
        border-radius: 50%;
        object-fit: cover;
      }
      .item.animated {
        animation: arrive var(--_dur, 200ms) var(--_ease, ease);
      }
      .toggle {
        display: flex;
        gap: 0.25rem;
      }
      .item[data-selected='true'] {
        background: var(
          --war-color-primary-container,
          var(--war-color-surface-variant)
        );
      }
      .item[aria-disabled='true'] {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .selectall,
      .selection-bar {
        display: flex;
        align-items: center;
        gap: var(--war-datalist-gap, var(--_gap));
        padding: var(--war-datalist-item-padding, var(--_pad));
      }
      .selection-bar.sticky {
        position: sticky;
        inset-block-start: 0;
        z-index: 3;
        background: var(--war-color-surface);
      }
      .swipe {
        display: flex;
        gap: 0.25rem;
      }
      .description {
        display: block;
      }
      .sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
      .changed {
        animation: arrive 160ms ease-out;
      }
      @keyframes arrive {
        from {
          opacity: 0.5;
          transform: translateY(0.25rem);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .changed,
        .item.animated,
        .bone {
          animation: none;
        }
      }
    `,
  ];

  private rawItems: WarDataListItem[] = [];
  private proxyItems?: WarDataListItem[];
  private proxyDepth = -1;
  private rows: Row[] = [];
  private byKey = new Map<WarDataListKey, Row>();
  private unfilteredCount = 0;
  private atBottomState = true;
  private unseen = 0;
  private lastItemCount = 0;
  private scrollMemory = new Map<string, WarDataListScrollState>();
  private groupTree: WarDataListGroup[] = [];
  private plan?: WarDataListPlanEntry[];
  private display?: DisplayEntry[];
  private baseList: WarDataListItem[] = [];
  private collapsedGroups = new Set<string>();
  private seenGroups = new Set<string>();
  private lastGroupIds = '';
  private treeRoots?: WarDataListTreeNode[];
  private treeIndex?: Map<WarDataListKey, WarDataListTreeNode>;
  private expandedNodes = new Set<WarDataListKey>();
  private treeInitialised = false;
  private loadedChildren = new Map<WarDataListKey, unknown[]>();
  private childState = new Map<
    WarDataListKey,
    {
      status: 'loading' | 'error' | 'done';
      error?: unknown;
      page: number;
      hasMore: boolean;
    }
  >();
  private childAborts = new Map<WarDataListKey, AbortController>();
  private detailOpen = new Set<WarDataListKey>();
  private matchedKeys = new Set<WarDataListKey>();
  private groupAnnouncement = '';
  private dirty = true;
  private forced = new Set<WarDataListKey>();
  private forceAll = false;
  private sourceFromItems?: WarDataListSource;
  private runs = new Set<RequestRun>();
  private activeSource?: WarDataListSource;
  private lastDiff: WarDataListDiff = {
    inserted: [],
    updated: [],
    removed: [],
    moved: [],
  };
  private showLoading = false;
  declare error?: WarDataListErrorType;
  private loadError: unknown;
  private announcement = '';
  private announcementAt = -Infinity;
  private pendingPatches: WarDataListPatch[] = [];
  private hasSnapshot = false;
  private restoreFocus = false;

  declare headerTemplate?: WarDataListHeaderTemplate;
  declare footerTemplate?: WarDataListHeaderTemplate;
  declare stickyHeader: boolean;
  declare stickyFooter: boolean;
  declare dividers: WarDataListDividers;
  declare dividerInset: number;
  declare dividerTemplate?: WarDataListDividerTemplate;
  declare emptyReason: string;
  declare loading: boolean;
  declare skeletonCount: number;
  declare skeletonShape: WarDataListSkeletonShape;
  declare errorPlacement: WarDataListErrorPlacement;
  declare itemSlots?: WarDataListItemSlots;
  declare density: WarDataListDensity;
  declare defaultDensity?: WarDataListDensity;
  declare itemSize?:
    number | ((item: WarDataListItem, index: number) => number);
  declare estimatedItemSize: number;
  declare sizeMode: WarDataListSizeMode;
  declare itemClass?: (item: WarDataListItem, index: number) => string;
  declare itemStyle?: (
    item: WarDataListItem,
    index: number,
  ) => Record<string, string>;
  declare itemAttributes?: (
    item: WarDataListItem,
    index: number,
  ) => Record<string, string>;
  declare itemState?: WarDataListItemStateType;
  declare layout: WarDataListLayoutName;
  declare defaultLayout?: WarDataListLayoutName;
  declare gridOptions: WarDataListGridOptions;
  declare masonryOptions: WarDataListMasonryOptions;
  declare cardTemplate?: WarDataListItemTemplate;
  declare mediaAspectRatio: number;
  declare mediaLoading: WarDataListMediaLoading;
  declare mediaFallback?: WarDataListTemplateResult | string;
  declare templates?: Record<string, WarDataListTemplateDefinition>;
  declare templateSelector?: WarDataListTemplateSelectorType;
  declare responsiveLayout?: WarDataListResponsiveLayout;
  declare layoutToggle?: WarDataListLayoutToggle;
  declare layoutTemplates?: Record<string, WarDataListItemTemplate>;
  declare layoutPrecedence: 'user' | 'responsive' | 'property';
  declare stateStorage?: WarDataListStateStorage;
  declare transitions?: WarDataListTransitions;
  declare selectionMode: WarDataListSelectionMode;
  /** Field name, key function, or an array of both for nested grouping; null renders a flat list. */
  /** Client-side pager ('pages'), load-more button, infinite scroll or none. */
  declare pagingMode: WarDataListPagingMode;
  declare pageSizeOptions?: number[];
  declare showPageSizeSelector: boolean;
  declare showRangeSummary: boolean;
  declare showPageJump: boolean;
  /** Pattern with {from}, {to} and {total} placeholders. */
  declare rangeSummaryTemplate: string;
  declare pagerPosition: 'top' | 'bottom' | 'both';
  declare pagerMaxButtons: number;
  declare pagerLabels?: Partial<
    Record<'previous' | 'next' | 'page' | 'pageSize' | 'jump' | 'go', string>
  >;
  declare followOutput: 'auto' | 'smooth' | false;
  declare atBottomThreshold: number;
  declare newItemsIndicatorTemplate?: (
    unseen: number,
  ) => WarDataListTemplateResult | string;
  declare scrollStateKey?: string;
  declare persistScroll: 'memory' | 'session' | 'none';
  declare pagingUrlSync?: {
    paramNames?: { page?: string; pageSize?: string; cursor?: string };
    historyMode?: 'push' | 'replace';
  };
  declare theme: WarDataListThemeName;
  declare size: WarDataListSizeName;
  declare tokens?: Record<string, string>;
  declare partClasses?: Partial<Record<WarDataListPartName, string>>;
  declare unstyled: boolean;
  declare icons?: Partial<
    Record<'expand' | 'collapse' | 'drag' | 'sortAsc' | 'sortDesc', string>
  >;
  declare stateKey?: string;
  declare stateSlices?: WarDataListStateSlice[];
  declare stateVersion: number;
  declare stateMigrations?: Record<number, WarDataListMigration>;
  declare stateAdapter?: {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
  };
  declare stateDebounceMs: number;
  declare stateHistory: boolean;
  declare crossTabSync: boolean;
  declare exportFields?: string[];
  declare printMode: boolean;
  declare performanceMode: 'auto' | WarDataListPerfMode;
  declare perfBudget?: WarDataListPerfBudget;
  declare perfOverlay: boolean;
  declare profile: boolean;
  declare ariaRole: WarDataListAriaRole;
  declare unknownTotal: boolean;
  declare activeKey?: WarDataListKey;
  declare focusModel: 'roving' | 'activedescendant';
  declare orientation: 'vertical' | 'horizontal';
  declare pageStep: 'viewport' | number;
  declare typeAhead: boolean;
  declare typeAheadTimeout: number;
  declare typeAheadTextField?: string;
  declare typeAheadMatcher?: (text: string, query: string) => boolean;
  declare selectionFollowsFocus: boolean;
  declare announceFilterResults: boolean;
  declare announcementDebounce: number;
  declare disableAnnouncements: boolean;
  declare focusFallback: 'previous' | 'next' | 'first' | 'container';
  declare motion: 'system' | 'reduce' | 'full';
  declare keymap?: Record<string, string>;
  declare disableCharacterKeyShortcuts: boolean;
  declare a11yCheck: 'off' | 'warn' | 'report';
  declare scrollPaddingTop: number;
  declare scrollPaddingBottom: number;
  declare stickyOffsetsAuto: boolean;
  declare locale?: string;
  declare fallbackLocale?: string;
  declare messages?: WarDataListCatalog;
  declare deriveDirFromLocale: boolean;
  declare resortOnLocaleChange: boolean;
  declare numberingSystem?: string;
  declare timeZone?: string;
  declare calendar?: string;
  declare hourCycle?: 'h11' | 'h12' | 'h23' | 'h24';
  declare messageLoader?: (locale: string) => Promise<WarDataListCatalog>;
  declare missingMessageHandler?: (key: string, locale: string) => void;
  declare pseudoLocale?: boolean | { expansion?: number; forceRtl?: boolean };
  declare bidiIsolation: boolean;
  declare editable: boolean;
  declare editTrigger: 'dblclick' | 'click' | 'f2' | 'enter' | 'manual';
  declare editField?: string;
  declare editTemplate?: (
    draft: WarDataListItem,
    context: WarDataListEditContext,
  ) => WarDataListTemplateResult | string;
  declare editMode: 'inline' | 'form';
  declare validators?: WarDataListValidators;
  declare validateOn: 'input' | 'blur' | 'commit';
  declare asyncDebounceMs: number;
  declare newItemFactory?: () => Record<string, unknown>;
  declare addPosition: 'start' | 'end';
  declare removeOnCancelIfNew: boolean;
  declare deleteConfirmation?:
    boolean | ((keys: WarDataListKey[]) => boolean | Promise<boolean>);
  declare undoToastMs: number;
  declare deleteKey: string;
  declare historyLimit: number;
  declare reorderable: boolean;
  declare dragHandle: boolean;
  declare canDragItem?: (item: unknown, index: number) => boolean;
  declare keyboardMove: boolean;
  declare insertShortcuts: boolean;
  declare announcements?: (move: {
    key: WarDataListKey;
    from: number;
    to: number;
    total: number;
  }) => string;
  declare dropIndicator: boolean;
  declare dropIndicatorTemplate?: (context: {
    index: number;
    allowed: boolean;
  }) => WarDataListTemplateResult | string;
  declare autoScroll: boolean;
  declare autoScrollEdgePx: number;
  declare autoScrollMaxSpeed: number;
  declare multiDrag: boolean;
  declare dragGroup?: string;
  declare dropEffect: 'move' | 'copy';
  declare transformOnTransfer?: WarDataListTransformOnTransferType;
  declare canDrop?: (context: {
    items: unknown[];
    target: number;
    sourceGroup?: string;
  }) => boolean | string;
  declare maxItems?: number;
  declare rejectionMessage?: string;
  declare transferPair?: WarDataListPeer;
  declare commitMode: 'immediate' | 'batch';
  declare syncHandler?: WarDataListSyncHandlerType;
  declare batchSyncHandler?: WarDataListBatchSyncHandlerType;
  declare optimistic: boolean;
  declare dirtyIndicator: boolean;
  declare versionField?: string;
  declare conflictResolver?: WarDataListConflictResolverType;
  declare conflictTemplate?: (
    conflict: WarDataListConflict<WarDataListItem>,
    resolve: (resolution: 'keep-local' | 'keep-server' | 'merge') => void,
  ) => WarDataListTemplateResult | string;
  declare acceptExternal: boolean;
  declare externalDropParser?: WarDataListExternalDropParserType;
  declare dragExportFormats?: ('json' | 'text' | 'csv')[];
  declare groupBy?: WarDataListGroupSpec | WarDataListGroupSpec[] | null;
  declare groupHeaderLabel?: (
    key: unknown,
    field: string | undefined,
  ) => string;
  declare emptyGroupLabel: string;
  declare emptyGroupPosition: 'first' | 'last' | 'sorted';
  declare groupOrder: 'asc' | 'desc' | 'none';
  declare groupComparator?: (
    a: { key: unknown; label: string },
    b: { key: unknown; label: string },
  ) => number;
  declare itemComparator?: (a: unknown, b: unknown) => number;
  declare groupHeaderTemplate?: (
    context: WarDataListGroupHeaderContext,
  ) => WarDataListTemplateResult | string;
  declare stickyGroupHeaders: boolean;
  declare collapsibleGroups: boolean;
  declare groupInitialCollapse?:
    'none' | 'all' | 'except-first' | ((group: WarDataListGroup) => boolean);
  declare showGroupCount: boolean;
  declare groupSummary?: (
    context: WarDataListGroupHeaderContext & { items: unknown[] },
  ) => WarDataListTemplateResult | string;
  declare indexBar: boolean;
  declare indexAlphabet?: string[];
  declare groupLocale?: string;
  declare groupCollation?: Intl.CollatorOptions;
  /** Nested-children accessor (field name or function) that turns the list into a tree. */
  declare treeChildren?: string | ((item: unknown) => unknown[] | undefined);
  declare treeParentField?: string;
  declare treeHasChildren?: (item: unknown) => boolean;
  declare treeLoadChildren?: (
    item: unknown,
    context: { page: number; signal: AbortSignal },
  ) => Promise<unknown[] | { items: unknown[]; hasMore?: boolean }>;
  declare treeMaxDepth: number;
  declare defaultExpandLevel: number;
  declare detailTemplate?: (
    item: unknown,
    context: { key: WarDataListKey; index: number },
  ) => WarDataListTemplateResult | string;
  declare groupSelection: boolean;
  declare treeFilterKeepDescendants: boolean;
  declare groupingPersistKey?: string;
  declare defaultSelectedKeys?: WarDataListKey[];
  declare selectionControlled: boolean;
  declare allowDeselect: boolean;
  declare additiveModifier: 'auto' | 'ctrl' | 'meta';
  declare selectionBehavior: WarDataListSelectionBehavior;
  declare autoToggleOnTouch: boolean;
  declare rangeSelection: boolean;
  declare checkboxSelection: boolean;
  declare checkboxPosition: 'start' | 'end';
  declare checkboxPlaceholder: boolean;
  declare bodyClickSelects: boolean;
  declare renderCheckbox?: (
    item: WarDataListItem,
    selected: boolean,
  ) => WarDataListTemplateResult | string;
  declare disabledKeys?: WarDataListKey[];
  declare isItemDisabled?: (item: WarDataListItem) => boolean;
  declare disabledFocusable: boolean;
  declare isItemSelectable?: (item: WarDataListItem) => boolean;
  declare preserveSelectionOnDataChange: boolean;
  declare pruneMissingKeys: WarDataListPruneMissing;
  declare selectAllScope: WarDataListSelectAllScope;
  declare showSelectAllCheckbox: boolean;
  declare selectAllLabel: string;
  declare selectionModel: 'include' | 'exclude';
  declare totalCount?: number;
  declare page?: number;
  declare maxSelection: number;
  declare minSelection: number;
  declare beforeSelectionChange?: WarDataListBeforeSelectionChange;
  declare doubleClickSelects: boolean;
  declare clickTargetFilter?: (target: EventTarget | null) => boolean;
  declare activationMode: WarDataListActivationMode;
  declare itemHref?: WarDataListItemHrefType;
  declare activateOnEnter: boolean;
  declare longPressDelay: number;
  declare longPressEntersSelection: boolean;
  declare contextMenuSelects: WarDataListContextMenuSelects;
  declare renderContextMenu?: (context: {
    item: WarDataListItem;
    key: WarDataListKey;
    targetKeys: WarDataListKey[];
    close: () => void;
  }) => WarDataListTemplateResult | string;
  declare disableNativeContextMenu: boolean;
  declare typeahead: boolean;
  declare keyboardSelectAll: boolean;
  declare selectionBarPosition: 'top' | 'bottom' | 'sticky';
  declare renderSelectionBar?: (context: {
    count: number;
    total: number;
    keys: WarDataListKey[];
    clear: () => void;
  }) => WarDataListTemplateResult | string;
  declare announceSelectionChanges: boolean;
  declare selectionAnnouncementFormatter?: (context: {
    count: number;
    total: number;
    locale: string;
  }) => string;
  declare leadingSwipeActions?: { id: string; label: string }[];
  declare trailingSwipeActions?: { id: string; label: string }[];
  declare swipeThreshold: number;
  declare fullSwipeAction: boolean;
  declare multipleSwipeOpen: boolean;
  declare swipeMouse: boolean;
  declare swipeEnabled: boolean;
  declare sortFields?: WarDataListQuerySortField[];
  declare sortModel?: WarDataListQuerySortEntry[];
  declare defaultSort?: WarDataListQuerySortEntry[];
  declare showSortSelector: boolean;
  declare sortSelectorLabel: string;
  declare allowUnsorted: boolean;
  declare sortDirectionToggle: boolean;
  declare sortCycle?: ('asc' | 'desc' | 'none')[];
  declare multiSort: boolean;
  declare maxSortFields: number;
  declare collation?: WarDataListQueryCollation;
  declare searchable: boolean;
  declare searchFields?: string[];
  declare searchTerm: string;
  declare searchPlaceholder: string;
  declare searchDebounceMs: number;
  declare searchMinLength: number;
  declare searchOnEnter: boolean;
  declare searchNormalize?: WarDataListQueryNormalize;
  declare highlightMatches: boolean;
  declare highlightFields?: string[];
  declare highlightClass: string;
  declare highlightTag: string;
  declare renderHighlight?: (
    text: string,
  ) => WarDataListTemplateResult | string;
  declare filterFields?: WarDataListQueryFilterField[];
  declare filterModel?: WarDataListQueryFilterModel;
  declare facets?: WarDataListFacetDefinition[];
  declare hideZeroCountFacets: boolean;
  declare showActiveFilters: boolean;
  declare activeFilterFormatter?: (
    condition: WarDataListQueryCondition,
  ) => string;
  declare maxVisibleChips: number;
  declare filterBuilder?: { maxDepth?: number; allowNot?: boolean };
  declare fuzzy?: WarDataListQueryFuzzy;
  declare noResultsTemplate?:
    | WarDataListTemplateResult
    | string
    | ((context: {
        query: unknown;
        reset: () => void;
      }) => WarDataListTemplateResult | string);
  declare noDataTemplate?: WarDataListTemplateResult | string;
  declare emptyStateActions?: { id: string; label: string }[];
  declare suggestRelaxation: boolean;
  declare persistState?: {
    key: string;
    storage?: 'local' | 'session';
    include?: string[];
    version?: number;
    adapter?: {
      getItem(key: string): string | null;
      setItem(key: string, value: string): void;
      removeItem?(key: string): void;
    };
  };
  declare urlSync?: {
    paramPrefix?: string;
    historyMode?: 'replace' | 'push';
    serialize?: (query: unknown) => string;
    deserialize?: (search: string) => Record<string, unknown>;
    include?: string[];
  };
  declare executionMode: 'client' | 'server';
  declare staleResponsePolicy: 'ignore' | 'accept';
  declare keyboardNavigation: boolean;
  declare wrapNavigation: boolean;
  focusedKey?: WarDataListKey;
  private hostWidth = 0;
  private userLayout?: WarDataListLayoutName;
  private appliedLayout?: WarDataListLayoutName;
  private appliedDirection?: 'ltr' | 'rtl';
  private lastColumns = 0;
  private sizes = new Map<WarDataListKey, number>();
  private resizer?: ResizeObserver;
  declare itemKey?: WarDataListAccessor;
  declare itemTemplate?: WarDataListItemTemplate;
  declare emptyTemplate:
    WarDataListTemplateResult | string | WarDataListEmptyTemplate;
  declare textField: WarDataListAccessor;
  declare valueField: WarDataListAccessor;
  declare descriptionField?: WarDataListAccessor;
  declare ariaLabelField?: WarDataListAccessor;
  declare trackingMode: WarDataListTrackingMode;
  declare observeMutations: boolean;
  declare observationDepth: number;
  declare animateChanges: boolean;
  declare announceChanges: boolean;
  declare diffStrategy: WarDataListDiffStrategy;
  declare selectedKeys: WarDataListKey[];
  readonly renderCount = new Map<WarDataListKey, number>();
  declare dataSource?: WarDataListSource;
  declare dataProvider?: WarDataListProvider;
  declare loadingTemplate:
    WarDataListTemplateResult | string | WarDataListSkeletonTemplate;
  declare errorTemplate?: WarDataListErrorTemplate;
  declare loadingDelay: number;
  declare timeout: number;
  declare retryPolicy?: WarDataListRetryPolicy;
  declare keepStaleOnError: boolean;
  declare cancelPolicy: WarDataListCancelPolicy;
  declare patchMode: boolean;
  declare patchUpsert: boolean;
  declare start: number;
  declare count: number;
  declare sort: unknown;
  declare filter: unknown;
  declare cursor: unknown;
  total?: number;
  nextCursor: unknown;
  hasMore?: boolean;
  dataState: WarDataListState = 'idle';
  declare loadMode: WarDataListLoadMode;
  declare loadThreshold: number;
  declare pageSize: number;
  declare loadMoreTemplate?: WarDataListTemplateResult | string;
  private loadingMore = false;
  private moreFailed = false;
  private fillCount = 0;
  private moreAnnouncement = '';
  declare mode: WarDataListMode;
  declare autoThreshold: number;
  declare clientSort?: WarDataListClientSort;
  declare clientFilter?: WarDataListClientFilter;
  /** Mode currently in effect; differs from `mode` only while `auto` resolves. */
  activeMode: 'client' | 'server' = 'server';
  private modeSettled = false;
  declare virtualize: boolean;
  declare cache?: WarDataListCacheOptions;
  /** Rows requested on each side of the window; setting it enables range loading with `virtualize`. */
  declare rangeBuffer?: number;
  declare pageCacheSize: number;
  declare placeholderTemplate?: WarDataListTemplateResult | string;
  declare scrollDebounce: number;
  private rangeLoader?: WarDataListRangeLoader;
  private rangeTimer?: ReturnType<typeof setTimeout>;
  declare preserveState: WarDataListPreserveState;
  declare scrollAnchor: WarDataListScrollAnchor;
  private snapshot?: ViewSnapshot;
  private lastUserScroll = -Infinity;
  private restoring = false;
  declare pendingTemplate?: WarDataListTemplateResult | string;
  /** Keys with an optimistic mutation still in flight. */
  readonly pendingKeys = new Set<WarDataListKey>();
  private mutationQueues = new Map<WarDataListKey, Promise<unknown>>();
  private cacheStore?: WarDataListCache;
  private latestRun?: RequestRun;
  /** True while a stale cache entry is refreshed in the background. */
  revalidating = false;
  declare viewportStart: number;
  declare viewportCount: number;

  constructor() {
    super();
    this.emptyTemplate = 'No items';
    this.stickyHeader = false;
    this.stickyFooter = false;
    this.dividers = 'none';
    this.dividerInset = 0;
    this.emptyReason = '';
    this.loading = false;
    this.skeletonCount = 0;
    this.skeletonShape = 'line';
    this.errorPlacement = 'replace';
    this.estimatedItemSize = 48;
    this.sizeMode = 'variable';
    this.gridOptions = {};
    this.masonryOptions = {};
    this.mediaAspectRatio = 16 / 9;
    this.mediaLoading = 'lazy';
    this.layoutPrecedence = 'user';
    this.keyboardNavigation = true;
    this.showSortSelector = false;
    this.sortSelectorLabel = 'Sort by';
    this.allowUnsorted = false;
    this.sortDirectionToggle = true;
    this.multiSort = false;
    this.maxSortFields = 0;
    this.searchable = false;
    this.searchTerm = '';
    this.searchPlaceholder = 'Search';
    this.searchDebounceMs = 0;
    this.searchMinLength = 0;
    this.searchOnEnter = false;
    this.highlightMatches = false;
    this.highlightClass = 'match';
    this.highlightTag = 'mark';
    this.hideZeroCountFacets = false;
    this.showActiveFilters = false;
    this.maxVisibleChips = 0;
    this.suggestRelaxation = false;
    this.executionMode = 'client';
    this.staleResponsePolicy = 'ignore';
    this.selectionMode = 'single';
    this.theme = 'system';
    this.size = 'md';
    this.unstyled = false;
    this.stateVersion = 1;
    this.stateDebounceMs = 300;
    this.stateHistory = false;
    this.crossTabSync = false;
    this.printMode = false;
    this.performanceMode = 'auto';
    this.perfOverlay = false;
    this.profile = false;
    this.ariaRole = 'list';
    this.unknownTotal = false;
    this.focusModel = 'roving';
    this.orientation = 'vertical';
    this.pageStep = 'viewport';
    this.typeAhead = false;
    this.typeAheadTimeout = 700;
    this.selectionFollowsFocus = false;
    this.announceFilterResults = false;
    this.announcementDebounce = 150;
    this.disableAnnouncements = false;
    this.focusFallback = 'next';
    this.motion = 'system';
    this.disableCharacterKeyShortcuts = false;
    this.a11yCheck = 'off';
    this.scrollPaddingTop = 0;
    this.scrollPaddingBottom = 0;
    this.stickyOffsetsAuto = false;
    this.deriveDirFromLocale = false;
    this.resortOnLocaleChange = false;
    this.bidiIsolation = false;
    this.editable = false;
    this.editTrigger = 'dblclick';
    this.editMode = 'inline';
    this.validateOn = 'commit';
    this.asyncDebounceMs = 300;
    this.addPosition = 'end';
    this.removeOnCancelIfNew = true;
    this.undoToastMs = 0;
    this.deleteKey = 'Delete';
    this.historyLimit = 0;
    this.reorderable = false;
    this.dragHandle = false;
    this.keyboardMove = false;
    this.insertShortcuts = false;
    this.dropIndicator = true;
    this.autoScroll = true;
    this.autoScrollEdgePx = 48;
    this.autoScrollMaxSpeed = 20;
    this.multiDrag = false;
    this.dropEffect = 'move';
    this.commitMode = 'immediate';
    this.optimistic = true;
    this.dirtyIndicator = false;
    this.acceptExternal = false;
    this.pagingMode = 'none';
    this.showPageSizeSelector = false;
    this.showRangeSummary = false;
    this.showPageJump = false;
    this.rangeSummaryTemplate = '{from}-{to} of {total}';
    this.pagerPosition = 'bottom';
    this.pagerMaxButtons = 7;
    this.followOutput = false;
    this.atBottomThreshold = 1;
    this.persistScroll = 'none';
    this.emptyGroupLabel = 'Ungrouped';
    this.emptyGroupPosition = 'last';
    this.groupOrder = 'none';
    this.stickyGroupHeaders = true;
    this.collapsibleGroups = false;
    this.showGroupCount = false;
    this.indexBar = false;
    this.treeMaxDepth = 32;
    this.defaultExpandLevel = 0;
    this.groupSelection = false;
    this.treeFilterKeepDescendants = false;
    this.selectionControlled = false;
    this.allowDeselect = false;
    this.additiveModifier = 'auto';
    this.selectionBehavior = 'replace';
    this.autoToggleOnTouch = true;
    this.rangeSelection = true;
    this.checkboxSelection = false;
    this.checkboxPosition = 'start';
    this.checkboxPlaceholder = false;
    this.bodyClickSelects = true;
    this.disabledFocusable = false;
    this.preserveSelectionOnDataChange = true;
    this.pruneMissingKeys = 'never';
    this.selectAllScope = 'page';
    this.showSelectAllCheckbox = false;
    this.selectAllLabel = 'Select all';
    this.selectionModel = 'include';
    this.maxSelection = 0;
    this.minSelection = 0;
    this.doubleClickSelects = false;
    this.activationMode = 'none';
    this.activateOnEnter = true;
    this.longPressDelay = 500;
    this.longPressEntersSelection = true;
    this.contextMenuSelects = 'auto';
    this.disableNativeContextMenu = true;
    this.typeahead = true;
    this.keyboardSelectAll = true;
    this.selectionBarPosition = 'top';
    this.announceSelectionChanges = false;
    this.swipeThreshold = 72;
    this.fullSwipeAction = false;
    this.multipleSwipeOpen = false;
    this.swipeMouse = false;
    this.swipeEnabled = true;
    this.wrapNavigation = false;
    this.textField = 'text';
    this.valueField = 'value';
    this.trackingMode = 'immutable';
    this.observeMutations = false;
    this.observationDepth = 4;
    this.animateChanges = false;
    this.announceChanges = false;
    this.diffStrategy = 'reference';
    this.selectedKeys = [];
    this.loadingTemplate = 'Loading';
    this.loadingDelay = 200;
    this.timeout = 0;
    this.keepStaleOnError = false;
    this.cancelPolicy = 'latest';
    this.patchMode = false;
    this.patchUpsert = false;
    this.start = 0;
    this.count = 50;
    this.loadMode = 'none';
    this.loadThreshold = 5;
    this.pageSize = 0;
    this.mode = 'server';
    this.autoThreshold = 1000;
    this.virtualize = false;
    this.pageCacheSize = 3;
    this.scrollDebounce = 0;
    this.preserveState = { scroll: true, focus: true, selection: true };
    this.scrollAnchor = 'key';
    this.viewportStart = 0;
    this.viewportCount = 30;
  }

  get items(): WarDataListItem[] {
    if (
      this.trackingMode !== 'mutable' ||
      !this.observeMutations ||
      Object.isFrozen(this.rawItems)
    )
      return this.rawItems;
    if (!this.proxyItems || this.proxyDepth !== this.observationDepth) {
      this.proxyDepth = this.observationDepth;
      const proxies = new WeakMap<object, object>();
      const wrap = (value: object, depth: number): object => {
        if (depth > this.observationDepth || Object.isFrozen(value))
          return value;
        const existing = proxies.get(value);
        if (existing) return existing;
        const proxy = new Proxy(value, {
          get: (target, key, receiver): unknown => {
            const result: unknown = Reflect.get(target, key, receiver);
            const descriptor = Reflect.getOwnPropertyDescriptor(target, key);
            if (
              descriptor &&
              !descriptor.configurable &&
              'writable' in descriptor &&
              !descriptor.writable
            )
              return result;
            return result && typeof result === 'object'
              ? wrap(result, depth + 1)
              : result;
          },
          set: (target, key, value: unknown) => {
            const changed = Reflect.get(target, key) !== value;
            const ok = Reflect.set(target, key, value);
            if (ok && changed && this.observeMutations) this.refresh();
            return ok;
          },
          deleteProperty: (target, key) => {
            const ok = Reflect.deleteProperty(target, key);
            if (ok && this.observeMutations) this.refresh();
            return ok;
          },
        });
        proxies.set(value, proxy);
        return proxy;
      };
      this.proxyItems = wrap(this.rawItems, 0) as WarDataListItem[];
    }
    return this.proxyItems;
  }
  set items(value: WarDataListItem[] | WarDataListSource) {
    if (!Array.isArray(value)) {
      this.sourceFromItems = value;
      this.requestUpdate('items');
      return;
    }
    if (value === this.rawItems || value === this.proxyItems) {
      this.checkMutations();
      return;
    }
    if (this.sourceFromItems) {
      this.cancel('superseded');
      this.state('idle');
    }
    this.sourceFromItems = undefined;
    this.setItems(value);
  }

  private event(name: string, detail: unknown): void {
    this.dispatchEvent(
      new CustomEvent(name, { detail, bubbles: true, composed: true }),
    );
    this.emit(
      name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`),
      detail,
    );
  }
  private setItems(items: WarDataListItem[]): void {
    this.rawItems = items;
    this.proxyItems = undefined;
    this.dirty = true;
    this.hasSnapshot = true;
    this.requestUpdate('items');
  }
  /** Reads a dotted path, bracket-quoted property, or function; errors yield empty text. */
  fieldAccessor(
    item: WarDataListItem,
    accessor: WarDataListAccessor | undefined,
    index = 0,
  ): unknown {
    try {
      if (typeof accessor === 'function') return accessor(item, index) ?? '';
      if (!accessor) return '';
      const parts = [
        ...accessor.matchAll(
          /([^.[\]]+)|\[\s*(?:"([^"]*)"|'([^']*)'|(\d+))\s*\]/g,
        ),
      ].map((match) => match[1] ?? match[2] ?? match[3] ?? match[4] ?? '');
      let value: unknown = item;
      for (const part of parts) {
        if (
          value == null ||
          (typeof value !== 'object' && typeof value !== 'string')
        )
          return '';
        value = (Object(value) as Record<string, unknown>)[part];
      }
      return value ?? '';
    } catch (error) {
      if ((import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV)
        console.warn('WarDataList accessor failed', error);
      return '';
    }
  }
  getKey(
    item: WarDataListItem,
    index = this.rawItems.indexOf(item),
  ): WarDataListKey {
    if (isPlaceholder(item)) return `placeholder-${item.__placeholder}`;
    if (this.itemKey === undefined) return index;
    const key = this.fieldAccessor(item, this.itemKey, index);
    return typeof key === 'number' || typeof key === 'string' ? key : index;
  }
  getItemByKey(key: WarDataListKey): WarDataListItem {
    return this.rawItems.find(
      (item, index) => this.getKey(item, index) === key,
    );
  }
  /**
   * Re-runs the data source and restores scroll, focus and selection by key.
   * Without a source it only re-renders every row. A refresh during active
   * user scrolling waits until scrolling is idle.
   */
  refresh(options?: { preserve?: WarDataListPreserveState }): void {
    this.pruneNext = true;
    const hasSource = !!(
      this.dataProvider ??
      this.dataSource ??
      this.sourceFromItems
    );
    if (!hasSource) {
      this.forceAll = true;
      this.dirty = true;
      this.requestUpdate();
      return;
    }
    const idle = 150 - (Date.now() - this.lastUserScroll);
    if (idle > 0) {
      setTimeout(() => this.refresh(options), idle);
      return;
    }
    this.captureState(options?.preserve);
    this.load();
  }
  /** Clears the cache, then refreshes. */
  reload(): void {
    this.cacheStore?.invalidate();
    this.refresh();
  }
  private get rangeMode(): boolean {
    return (
      this.virtualize && this.rangeBuffer !== undefined && !!this.dataProvider
    );
  }
  private initRange(): void {
    this.rangeLoader?.clear();
    const provider = this.dataProvider!;
    const size = this.pageSize || this.count;
    this.total = undefined;
    this.rangeLoader = new WarDataListRangeLoader({
      pageSize: size,
      pageCacheSize: this.pageCacheSize,
      fetchPage: async (page, signal) => {
        const request: WarDataListRequest = {
          start: page * size,
          count: size,
          sort: this.sort,
          filter: this.filter,
          cursor: undefined,
          signal,
        };
        this.event('dataRequest', { request, attempt: 1 });
        const result = await (typeof provider === 'function'
          ? provider(request)
          : provider.getData(request));
        const response = this.validateResponse(result, size);
        if (response.total !== undefined && response.total !== this.total) {
          this.total = response.total;
          queueMicrotask(() => this.syncRange(true));
        }
        this.event('dataLoad', { request, response, attempt: 1 });
        return response;
      },
      onChange: () => {
        this.syncRange(false);
        this.state('ready');
      },
      onError: (error) => {
        this.loadError = error;
        this.state('error');
      },
    });
    this.state('loading');
    this.syncRange(true);
  }
  /** Moves the window so `index` is its first row; unloaded rows show placeholders at once. */
  jumpTo(index: number): void {
    const max = Math.max(
      0,
      (this.total ?? this.viewportCount) - this.viewportCount,
    );
    this.viewportStart = Math.max(0, Math.min(max, Math.trunc(index) || 0));
  }
  private scheduleRange(): void {
    this.syncRange(false);
    clearTimeout(this.rangeTimer);
    this.rangeTimer = setTimeout(
      () => this.syncRange(true),
      this.scrollDebounce,
    );
  }
  /** Rebuilds the window rows and optionally requests the pages that cover it. */
  private syncRange(fetch: boolean): void {
    const loader = this.rangeLoader;
    if (!loader) return;
    const total = this.total ?? this.viewportCount;
    if (fetch)
      loader.request(
        this.viewportStart,
        this.viewportCount,
        this.rangeBuffer ?? 0,
        total,
      );
    const end = Math.min(total, this.viewportStart + this.viewportCount);
    const window: WarDataListItem[] = [];
    for (let i = this.viewportStart; i < end; i++)
      window.push(loader.isLoaded(i) ? loader.itemAt(i) : { __placeholder: i });
    this.setItems(window);
  }
  private listElement(): HTMLElement | null {
    return this.shadowRoot?.querySelector<HTMLElement>('.scroller') ?? null;
  }
  private captureState(override?: WarDataListPreserveState): void {
    const preserve = { ...this.preserveState, ...override };
    const list = this.listElement();
    const snapshot: ViewSnapshot = {
      scrollTop: list?.scrollTop ?? 0,
      anchorOffset: 0,
      focusKey:
        this.shadowRoot?.activeElement
          ?.getAttribute('role')
          ?.endsWith('item') === true
          ? this.focusedKey
          : undefined,
      focusIndex: this.rows.findIndex((row) => row.key === this.focusedKey),
      selected: [...this.selectedKeys],
      preserve,
    };
    if (list && this.scrollAnchor === 'key') {
      for (const element of list.querySelectorAll<HTMLElement>(ITEM_SELECTOR)) {
        if (element.offsetTop + element.offsetHeight > list.scrollTop) {
          const row = this.rows[Number(element.dataset.index)];
          snapshot.anchorKey = row?.key;
          snapshot.anchorOffset = element.offsetTop - list.scrollTop;
          break;
        }
      }
    }
    this.snapshot = snapshot;
  }
  private applySnapshot(): void {
    const snapshot = this.snapshot;
    if (!snapshot) return;
    this.snapshot = undefined;
    const present = new Set(this.rows.map((row) => row.key));
    const detail: WarDataListStateRestore = {
      restoredKeys: [],
      droppedKeys: [],
      focusMoved: false,
    };
    if (snapshot.preserve.selection !== false) {
      detail.restoredKeys = snapshot.selected.filter((key) => present.has(key));
      detail.droppedKeys = snapshot.selected.filter((key) => !present.has(key));
      this.selectedKeys = detail.restoredKeys;
    }
    const list = this.listElement();
    if (list && snapshot.preserve.scroll !== false) {
      this.restoring = true;
      const anchor =
        snapshot.anchorKey === undefined
          ? undefined
          : this.rows.findIndex((row) => row.key === snapshot.anchorKey);
      const element =
        anchor !== undefined && anchor >= 0
          ? list.querySelector<HTMLElement>(`[data-index="${anchor}"]`)
          : null;
      list.scrollTop = element
        ? element.offsetTop - snapshot.anchorOffset
        : snapshot.scrollTop;
      detail.scrollTop = list.scrollTop;
      setTimeout(() => {
        this.restoring = false;
      }, 0);
    }
    if (snapshot.preserve.focus !== false && snapshot.focusKey !== undefined) {
      let index = this.rows.findIndex((row) => row.key === snapshot.focusKey);
      if (index < 0 && this.rows.length) {
        index = Math.max(
          0,
          Math.min(this.rows.length - 1, snapshot.focusIndex),
        );
        detail.focusMoved = true;
        this.announcement =
          'The focused item was removed, focus moved to a neighbour';
        this.announcementAt = Date.now();
      }
      if (index >= 0) {
        detail.focusKey = this.rows[index]?.key;
        this.focusedKey = detail.focusKey;
        this.shadowRoot
          ?.querySelector<HTMLElement>(`[data-index="${index}"]`)
          ?.focus({ preventScroll: true });
      }
    }
    this.event('stateRestore', detail);
  }
  refreshItem(key: WarDataListKey): void {
    this.forced.add(key);
    this.dirty = true;
    this.requestUpdate();
  }
  private checksum(item: unknown): string | undefined {
    try {
      return JSON.stringify(item);
    } catch {
      return undefined;
    }
  }
  private checkMutations(): void {
    if (
      this.trackingMode !== 'immutable' ||
      !(import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV
    )
      return;
    if (
      this.rows
        .slice(0, 20)
        .some((row) => row.checksum !== this.checksum(row.item))
    ) {
      console.warn(
        'WarDataList immutable mode requires new item and array references.',
      );
    }
  }
  protected override willUpdate(changes: PropertyValues): void {
    this.layoutWillUpdate(changes);
    if (!this.sortModel && this.defaultSort)
      this.sortModel = [...this.defaultSort];
    if (
      changes.has('sortModel') ||
      changes.has('filterModel') ||
      changes.has('searchTerm')
    ) {
      this.forceAll = true;
      this.dirty = true;
    }
    if (
      changes.has('defaultSelectedKeys') &&
      this.defaultSelectedKeys &&
      !this.selectionControlled
    )
      this.selectedKeys = [...this.defaultSelectedKeys];
    if (changes.has('selectedKeys') && !this.allMode)
      this.anchorKey ??= this.selectedKeys[0];
    if (changes.has('mode') && this.hasUpdated) this.switchMode();
    else if (changes.has('mode'))
      this.activeMode = this.mode === 'client' ? 'client' : 'server';
    if (changes.has('cache') || changes.has('dataProvider'))
      this.cacheStore = this.cache
        ? new WarDataListCache(this.cache)
        : undefined;
    const query = ['start', 'count', 'sort', 'filter', 'cursor'].some((name) =>
      changes.has(name),
    );
    const localQuery =
      this.activeMode === 'client' && this.hasSnapshot && !!this.dataProvider;
    if (query && localQuery) this.dirty = true;
    if (
      query &&
      this.loadMode !== 'none' &&
      this.dataProvider &&
      !changes.has('start') &&
      !changes.has('cursor')
    ) {
      this.rawItems = [];
      this.proxyItems = undefined;
      this.hasSnapshot = false;
      this.fillCount = 0;
    }
    if (this.rangeMode) {
      if (
        changes.has('dataProvider') ||
        changes.has('rangeBuffer') ||
        changes.has('pageCacheSize') ||
        changes.has('sort') ||
        changes.has('filter') ||
        changes.has('virtualize')
      )
        this.initRange();
      else if (changes.has('viewportStart') || changes.has('viewportCount'))
        this.scheduleRange();
    } else if (
      changes.has('dataSource') ||
      changes.has('dataProvider') ||
      (changes.has('items') && this.sourceFromItems) ||
      (this.dataProvider && query && !localQuery)
    ) {
      if (changes.has('dataProvider')) this.modeSettled = false;
      if (
        this.hasSnapshot &&
        this.hasUpdated &&
        !this.snapshot &&
        (changes.has('dataSource') || changes.has('dataProvider'))
      )
        this.captureState();
      this.load();
    }
    if (
      this.activeMode === 'client' &&
      !this.dataProvider &&
      (query || changes.has('clientSort') || changes.has('clientFilter'))
    )
      this.dirty = true;
    const presentation = [
      'textField',
      'descriptionField',
      'itemTemplate',
      'itemKey',
      'itemSlots',
      'cardTemplate',
      'templates',
      'templateSelector',
      'layoutTemplates',
      'layout',
      'defaultLayout',
      'responsiveLayout',
      'mediaFallback',
      'mediaAspectRatio',
      'mediaLoading',
    ];
    if (presentation.some((name) => changes.has(name))) {
      this.forceAll = true;
      this.dirty = true;
    }
    if (
      changes.has('pagingMode') ||
      changes.has('pageSize') ||
      changes.has('page')
    ) {
      if (changes.has('pagingMode')) {
        if (this.pagingMode === 'loadMore') this.loadMode = 'button';
        else if (this.pagingMode === 'infinite') this.loadMode = 'scroll';
      }
      this.forceAll = true;
      this.dirty = true;
    }
    const grouping = [
      'groupBy',
      'emptyGroupLabel',
      'emptyGroupPosition',
      'groupOrder',
      'groupComparator',
      'itemComparator',
      'groupLocale',
      'groupCollation',
      'groupHeaderLabel',
      'groupInitialCollapse',
      'treeChildren',
      'treeParentField',
      'treeHasChildren',
      'treeMaxDepth',
      'defaultExpandLevel',
      'treeFilterKeepDescendants',
      'groupHeaderTemplate',
      'groupSummary',
      'showGroupCount',
      'collapsibleGroups',
      'groupSelection',
      'detailTemplate',
      'indexBar',
    ];
    if (grouping.some((name) => changes.has(name))) {
      if (changes.has('groupBy') || changes.has('groupInitialCollapse'))
        this.seenGroups.clear();
      this.forceAll = true;
      this.dirty = true;
    }
    if (changes.has('groupingPersistKey')) this.restoreGrouping();
    if (changes.has('stateKey')) this.restoreState();
    if (this.dirty) {
      const started =
        typeof performance === 'undefined' ? 0 : performance.now();
      if (this.profile && typeof performance !== 'undefined')
        performance.mark('war-data-list:reconcile:start');
      this.reconcile();
      this.lastReconcileMs =
        (typeof performance === 'undefined' ? 0 : performance.now()) - started;
      if (this.profile && typeof performance !== 'undefined') {
        performance.mark('war-data-list:reconcile:end');
        performance.measure(
          'war-data-list:reconcile',
          'war-data-list:reconcile:start',
          'war-data-list:reconcile:end',
        );
      }
    } else this.checkMutations();
  }
  private reconcile(): void {
    const previous = this.byKey;
    const next = new Map<WarDataListKey, Row>();
    const diff: WarDataListDiff = {
      inserted: [],
      updated: [],
      removed: [],
      moved: [],
    };
    this.restoreFocus =
      this.shadowRoot?.activeElement?.getAttribute('role')?.endsWith('item') ===
      true;
    this.rows = this.viewItems().map((item, index) => {
      const key = this.getKey(item, index);
      const duplicate = next.get(key);
      if (duplicate)
        this.event('keyCollision', {
          key,
          indices: [duplicate.index, index],
          firstIndex: duplicate.index,
          secondIndex: index,
        });
      const old = duplicate ? undefined : previous.get(key);
      const row: Row = {
        key,
        token: old?.token ?? {},
        item,
        index,
        content: old?.content,
        ctxKey: old?.ctxKey,
        checksum: old?.checksum,
      };
      const changed =
        !old ||
        old.item !== item ||
        this.forceAll ||
        this.forced.has(key) ||
        (this.diffStrategy === 'shallow' &&
          old.checksum !== this.checksum(item));
      if (!duplicate) {
        if (!old) diff.inserted.push(key);
        else {
          if (changed) diff.updated.push(key);
          if (old.index !== index)
            diff.moved.push({ key, from: old.index, to: index });
        }
        next.set(key, row);
      }
      if (changed || old?.index !== index) row.content = undefined;
      if (
        (import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV ||
        this.diffStrategy === 'shallow'
      )
        row.checksum = this.checksum(item);
      return row;
    });
    for (const key of previous.keys())
      if (!next.has(key)) {
        diff.removed.push(key);
        this.renderCount.delete(key);
      }
    this.byKey = next;
    for (const row of this.rows) row.node = this.treeIndex?.get(row.key);
    this.buildDisplay();
    this.lastDiff = diff;
    this.dirty = false;
    this.forceAll = false;
    this.forced.clear();
    this.event('itemsChange', { items: this.rawItems, diff });
    if (
      this.announceChanges &&
      (!this.patchMode || Date.now() - this.announcementAt >= 5000)
    ) {
      this.announcement = `${diff.inserted.length} added, ${diff.updated.length} updated, ${diff.removed.length} removed`;
      this.announcementAt = Date.now();
    }
  }
  /** Client mode filters then sorts the loaded items locally; server mode never does. */
  private viewItems(): WarDataListItem[] {
    const base = this.baseItems();
    this.baseList = base;
    this.plan = undefined;
    this.display = undefined;
    this.treeRoots = undefined;
    this.treeIndex = undefined;
    this.groupTree = [];
    if (this.pagingMode === 'pages' && this.pageSize <= 0) this.pageSize = 20;
    let result = base;
    if (this.treeActive()) result = this.treeItems(base);
    else if (this.groupActive()) result = this.groupItems(base);
    this.unfilteredCount = result.length;
    if (this.localBatching()) {
      if (!this.localLimit) this.localLimit = this.pageSize;
      this.hasMore = this.localLimit < result.length;
      return result.slice(0, this.localLimit);
    }
    if (
      this.pagingMode === 'pages' &&
      !this.treeActive() &&
      !this.groupActive()
    ) {
      this.page = clampPage(this.page ?? 1, result.length, this.pageSize);
      return pageSlice(result, this.page, this.pageSize);
    }
    return result;
  }
  private baseItems(): WarDataListItem[] {
    if (
      this.executionMode === 'client' &&
      !this.dataProvider &&
      (this.queryActive() || this.facets?.length)
    ) {
      const hit = this.runQuery(this.rawItems);
      this.lastResultCount = hit.length;
      return hit;
    }
    if (
      this.activeMode !== 'client' ||
      (!this.dataProvider && this.mode !== 'client')
    )
      return this.rawItems;
    let result = this.rawItems;
    if (this.filter !== undefined && this.filter !== '' && this.filter !== null)
      result = this.clientFilter
        ? this.clientFilter(result, this.filter)
        : result.filter((item, index) =>
            String(
              typeof item === 'object'
                ? this.fieldAccessor(item, this.textField, index)
                : item,
            )
              .toLowerCase()
              .includes(String(this.filter).toLowerCase()),
          );
    const sort = this.sort as
      { field?: string; direction?: string } | undefined;
    if (this.clientSort) return this.clientSort([...result], this.sort);
    if (sort?.field) {
      const sign = sort.direction === 'desc' ? -1 : 1;
      result = [...result].sort((a, b) => {
        const x = this.fieldAccessor(a, sort.field, 0);
        const y = this.fieldAccessor(b, sort.field, 0);
        return (
          sign *
          (typeof x === 'number' && typeof y === 'number'
            ? x - y
            : String(x).localeCompare(String(y)))
        );
      });
    }
    return result;
  }
  private setMode(mode: 'client' | 'server', reason: string): void {
    const previous = this.activeMode;
    this.activeMode = mode;
    if (previous !== mode) this.event('modeChange', { mode, previous, reason });
  }
  private switchMode(): void {
    const target = this.mode === 'auto' ? this.activeMode : this.mode;
    if (this.mode === 'auto') this.modeSettled = false;
    this.setMode(target, 'mode');
    if (this.dataProvider) {
      this.cancel('superseded');
      this.load();
    } else this.dirty = true;
  }
  private context(row: Row): WarDataListTemplateContext {
    return {
      item: row.item,
      index: row.index,
      first: row.index === 0,
      last: row.index === this.rows.length - 1,
      even: row.index % 2 === 0,
      odd: row.index % 2 === 1,
      layout: this.currentLayout(),
      fmt: this.fmt,
      locale: this.getLocale(),
      dir: this.getDirection(),
    };
  }
  private content(row: Row): WarDataListTemplateResult | string {
    if (this.editing?.key === row.key) return this.editorView(row);
    if (isPlaceholder(row.item))
      return (
        this.placeholderTemplate ??
        html`<span class="placeholder">Loading</span>`
      );
    const ctxKey = `${row.index === 0}${row.index === this.rows.length - 1}${row.index % 2}`;
    if (row.content === undefined || row.ctxKey !== ctxKey) {
      row.ctxKey = ctxKey;
      this.renderCount.set(row.key, (this.renderCount.get(row.key) ?? 0) + 1);
      try {
        row.content = this.templateFor(row, this.context(row));
      } catch (error) {
        this.event('templateError', { key: row.key, index: row.index, error });
        row.content = html`<span class="template-error"
          >${this.label(row)}</span
        >`;
      }
    }
    return row.content;
  }
  private templateFor(
    row: Row,
    ctx: WarDataListTemplateContext,
  ): WarDataListTemplateResult | string {
    const layout = this.currentLayout();
    const chosen = this.templateSelector?.(row.item, row.index);
    const definition =
      chosen === undefined ? undefined : this.templates?.[chosen];
    if (
      definition &&
      (!definition.layouts || definition.layouts.includes(layout))
    )
      return definition.render(row.item, row.index, ctx);
    const byLayout = this.layoutTemplates?.[layout];
    if (byLayout) return byLayout(row.item, row.index, ctx);
    if (layout !== 'list' && this.cardTemplate)
      return this.cardTemplate(row.item, row.index, ctx);
    if (this.itemTemplate) return this.itemTemplate(row.item, row.index, ctx);
    if (this.itemSlots) return this.slotContent(row, layout !== 'list');
    if (this.highlightMatches && this.searchTerm && !this.itemSlots)
      return html`${this.highlighted(this.label(row))}${this.descriptionField ? html`<span class="description">${this.highlighted(String(this.fieldAccessor(row.item, this.descriptionField, row.index)))}</span>` : nothing}`;
    return html`${this.label(row)}${this.descriptionField ? html`<span class="description">${this.fieldAccessor(row.item, this.descriptionField, row.index)}</span>` : nothing}`;
  }
  private failedMedia = new Set<WarDataListKey>();
  private slotValue(row: Row, name: keyof WarDataListItemSlots): unknown {
    const accessor = this.itemSlots?.[name];
    return accessor === undefined
      ? undefined
      : this.fieldAccessor(row.item, accessor, row.index);
  }
  private picture(value: unknown, row: Row, cls: string) {
    const text = String(value);
    if (/^(https?:|\/|data:image)/.test(text))
      return this.failedMedia.has(row.key)
        ? (this.mediaFallback ??
            html`<span
              class="fallback"
              role="img"
              aria-label="Image unavailable"
            ></span>`)
        : html`<img
            class=${cls}
            src=${text}
            alt=""
            loading=${this.mediaLoading}
            @error=${() => {
              this.failedMedia.add(row.key);
              row.content = undefined;
              this.requestUpdate();
            }}
          />`;
    return html`<span class=${cls}>${text}</span>`;
  }
  private slotContent(row: Row, card: boolean): WarDataListTemplateResult {
    const bd = this.bidiIsolation ? 'auto' : nothing;
    const avatar = this.slotValue(row, 'avatar');
    const media = this.slotValue(row, 'media');
    const title = this.slotValue(row, 'title') ?? this.label(row);
    const subtitle = this.slotValue(row, 'subtitle');
    const meta = this.slotValue(row, 'meta');
    const actions = this.slotValue(row, 'actions');
    const list = Array.isArray(actions)
      ? actions
      : actions === undefined
        ? []
        : [actions];
    return html`${media === undefined ? nothing : html`<div class="slot media" part="media" style=${styleMap({ 'aspect-ratio': String(this.mediaAspectRatio) })}>${this.picture(media, row, 'media-img')}</div>`}${avatar === undefined || card ? nothing : html`<div class="slot avatar" part="avatar">${this.picture(avatar, row, 'avatar-img')}</div>`}
      <div class="slot body">
        <div class="slot title" part="title" dir=${bd}>${toText(title)}</div>
        ${subtitle === undefined ? nothing : html`<div class="slot subtitle" part="subtitle" dir=${bd}>${toText(subtitle)}</div>`}
      </div>
      ${meta === undefined ? nothing : html`<div class="slot meta" part="meta" dir=${bd}>${toText(meta)}</div>`}${
        list.length
          ? html`<div class="slot actions" part="actions">
              ${list.map((action) => {
                const id =
                  typeof action === 'object' && action
                    ? toText((action as { id?: unknown }).id)
                    : String(action);
                const label =
                  typeof action === 'object' && action
                    ? toText((action as { label?: unknown }).label ?? id)
                    : String(action);
                return html`<button
                  type="button"
                  @click=${(event: Event) => {
                    event.stopPropagation();
                    this.event('itemAction', {
                      key: row.key,
                      item: row.item,
                      index: row.index,
                      action: id,
                    });
                  }}
                >
                  ${label}
                </button>`;
              })}
            </div>`
          : nothing
      }`;
  }
  private label(row: Row): string {
    return String(
      typeof row.item === 'object'
        ? this.fieldAccessor(row.item, this.textField, row.index)
        : (row.item ?? ''),
    );
  }
  protected override updated(): void {
    this.followUpdated();
    this.applyTheme();
    this.stateTick();
    this.announceStates();
    if (this.a11yCheck !== 'off' && !this.auditing) {
      this.auditing = true;
      const report = this.runA11yCheck();
      if (this.a11yCheck === 'warn')
        report.issues.forEach((issue) =>
          this.warnGrouping(`a11y ${issue.rule}: ${issue.message}`),
        );
      this.lastReport = report;
      this.auditing = false;
    }
    this.layoutUpdated();
    this.selectionUpdated();
    if (this.snapshot && this.dataState === 'ready' && this.runs.size === 0)
      this.applySnapshot();
    if (
      this.loadMode === 'scroll' &&
      this.dataState === 'ready' &&
      this.hasMore !== false &&
      !this.loadingMore &&
      this.fillCount < 10
    ) {
      const list = this.listElement();
      if (
        list &&
        list.clientHeight > 0 &&
        list.scrollHeight <= list.clientHeight
      ) {
        this.fillCount += 1;
        this.loadMore();
      }
    }
    if (this.restoreFocus && this.focusedKey !== undefined) {
      const index = this.rows.findIndex((row) => row.key === this.focusedKey);
      this.shadowRoot
        ?.querySelector<HTMLElement>(`[data-index="${index}"]`)
        ?.focus({ preventScroll: true });
    }
    this.restoreFocus = false;
  }
  private keyboard(event: KeyboardEvent, row: Row): void {
    if (!this.keyboardNavigation) return;
    if (event.target !== event.currentTarget) return;
    if (this.editorKeys(event, row)) return;
    if (this.a11yKeys(event, row)) return;
    if (this.selectionKeys(event, row)) return;
    if (this.treeKeys(event, row)) return;
    const layout = this.currentLayout();
    if (layout !== 'list' || this.wrapNavigation) {
      const columns = layout === 'list' ? 1 : this.columns();
      const strategy = getLayoutStrategy(layout);
      const target =
        strategy?.navigate?.(row.index, event.key, columns, this.rows.length) ??
        navigateIndex(
          row.index,
          event.key,
          columns,
          this.rows.length,
          this.wrapNavigation,
          this.direction === 'rtl',
        );
      const simpleList =
        layout === 'list' && !this.virtualize && !this.rangeMode;
      if (target !== undefined && (layout !== 'list' || simpleList)) {
        event.preventDefault();
        this.focusIndex(target);
        return;
      }
    }
    const delta =
      event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    if (delta || event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      const index =
        event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? this.rows.length - 1
            : this.moveFocusSkipping(row, delta);
      if (this.rangeMode && delta) {
        const target = row.index + delta;
        if (target < 0 || target >= this.rows.length) {
          this.jumpTo(this.viewportStart + delta);
          const edge = delta > 0 ? this.rows.length - 1 : 0;
          void this.updateComplete.then(() =>
            this.shadowRoot
              ?.querySelector<HTMLElement>(`[data-index="${edge}"]`)
              ?.focus(),
          );
          return;
        }
      }
      if (this.virtualize && !this.rangeMode)
        this.viewportStart = Math.max(
          0,
          index - Math.floor(this.viewportCount / 2),
        );
      this.followFocus(index);
      void this.updateComplete.then(() =>
        this.shadowRoot
          ?.querySelector<HTMLElement>(`[data-index="${index}"]`)
          ?.focus(),
      );
    }
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      if (this.disabled(row)) return;
      if (this.activateOnEnter)
        this.event('itemActivate', {
          key: row.key,
          item: row.item,
          index: row.index,
          trigger: 'enter',
        });
      if (this.selectionMode !== 'none') this.userSelect(row, event);
      this.event('valueChange', {
        value: this.fieldAccessor(row.item, this.valueField, row.index),
        key: row.key,
      });
    }
  }
  /** The layout in effect after controlled, user and responsive sources. */
  currentLayout(): WarDataListLayoutName {
    const responsive = this.responsiveLayout
      ? responsiveLayoutFor(
          this.hostWidth,
          this.responsiveLayout,
          this.layout ?? this.defaultLayout ?? 'list',
        )
      : undefined;
    const base = this.layout ?? this.defaultLayout ?? 'list';
    if (this.layoutPrecedence === 'property' && this.layout !== undefined)
      return this.layout;
    if (this.layoutPrecedence === 'responsive')
      return responsive ?? this.userLayout ?? base;
    return this.userLayout ?? responsive ?? base;
  }
  getLayout(): WarDataListLayoutName {
    return this.currentLayout();
  }
  setLayout(
    layout: WarDataListLayoutName,
    reason: WarDataListLayoutReason = 'api',
  ): void {
    if (this.layout !== undefined) {
      this.event('layoutChange', {
        previous: this.currentLayout(),
        layout,
        reason,
        controlled: true,
      });
      return;
    }
    this.layoutReason = reason;
    this.userLayout = layout;
    this.persist();
    this.requestUpdate();
  }
  currentDensity(): WarDataListDensity {
    return (
      this.density ?? this.userDensity ?? this.defaultDensity ?? 'comfortable'
    );
  }
  setDensity(density: WarDataListDensity): void {
    if (this.density !== undefined) {
      this.event('densityChange', {
        previous: this.currentDensity(),
        density,
        controlled: true,
      });
      return;
    }
    this.userDensity = density;
    this.persist();
    this.requestUpdate();
  }
  private userDensity?: WarDataListDensity;
  private appliedDensity?: WarDataListDensity;
  private layoutReason: WarDataListLayoutReason = 'property';
  private transitionTimer?: ReturnType<typeof setTimeout>;
  private transitioning = false;
  private mutationWatch?: MutationObserver;
  private restored = false;
  private columns(): number {
    const layout = this.currentLayout();
    const strategy = getLayoutStrategy(layout);
    if (strategy?.measure)
      return strategy.measure(this.hostWidth, this.rows.length).columns;
    if (layout === 'masonry')
      return masonryColumns(this.hostWidth, this.masonryOptions);
    if (layout === 'grid') return gridColumns(this.hostWidth, this.gridOptions);
    return 1;
  }
  private storage():
    | {
        getItem(key: string): string | null;
        setItem(key: string, value: string): void;
      }
    | undefined {
    if (!this.stateStorage) return undefined;
    try {
      return this.stateStorage.adapter ?? globalThis.localStorage;
    } catch {
      return undefined;
    }
  }
  private persist(): void {
    const store = this.storage();
    if (!store || !this.stateStorage) return;
    try {
      store.setItem(
        this.stateStorage.key,
        JSON.stringify({ layout: this.userLayout, density: this.userDensity }),
      );
    } catch {
      /* storage may be full or blocked */
    }
  }
  private restoreLayoutState(): void {
    const store = this.storage();
    if (!store || !this.stateStorage || this.restored) return;
    this.restored = true;
    let saved: { layout?: string; density?: WarDataListDensity } = {};
    try {
      saved = JSON.parse(
        store.getItem(this.stateStorage.key) ?? '{}',
      ) as typeof saved;
    } catch {
      saved = {};
    }
    const densities = ['compact', 'comfortable', 'spacious'];
    if (typeof saved.layout === 'string' && this.layout === undefined) {
      this.layoutReason = 'restore';
      this.userLayout = saved.layout;
    }
    if (
      saved.density &&
      densities.includes(saved.density) &&
      this.density === undefined
    )
      this.userDensity = saved.density;
    this.event('stateRestored', {
      layout: this.userLayout,
      density: this.userDensity,
    });
  }
  private layoutWillUpdate(changes: PropertyValues): void {
    if (changes.has('stateStorage')) {
      this.restored = false;
      this.restoreLayoutState();
    }
    if (changes.has('layout') && this.hasUpdated)
      this.layoutReason = 'property';
    if (
      changes.has('layout') ||
      changes.has('density') ||
      changes.has('responsiveLayout') ||
      changes.has('masonryOptions') ||
      changes.has('gridOptions')
    ) {
      this.forceAll = true;
      this.dirty = true;
    }
  }
  private layoutUpdated(): void {
    const layout = this.currentLayout();
    if (this.appliedLayout === undefined) this.appliedLayout = layout;
    else if (this.appliedLayout !== layout) {
      const previous = this.appliedLayout;
      this.appliedLayout = layout;
      const reason: WarDataListLayoutReason =
        this.layoutReason === 'api' ||
        this.layoutReason === 'user' ||
        this.layoutReason === 'restore'
          ? this.layoutReason
          : this.responsiveLayout &&
              this.layout === undefined &&
              this.userLayout === undefined
            ? 'responsive'
            : this.layoutReason;
      this.layoutReason = 'property';
      this.forceAll = true;
      this.dirty = true;
      this.requestUpdate();
      this.event('layoutChange', {
        previous,
        layout,
        reason,
      } satisfies WarDataListLayoutChange);
      this.runTransition(layout);
    }
    const density = this.currentDensity();
    if (this.appliedDensity === undefined) this.appliedDensity = density;
    else if (this.appliedDensity !== density) {
      const previous = this.appliedDensity;
      this.appliedDensity = density;
      this.event('densityChange', { previous, density });
    }
    const columns = this.columns();
    if (layout !== 'list' && this.lastColumns !== columns) {
      const previous = this.lastColumns;
      this.lastColumns = columns;
      if (previous !== 0)
        this.event('columnCountChange', { previous, columns });
    } else if (layout === 'list') this.lastColumns = 0;
    if (layout === 'masonry')
      this.event('layoutComplete', {
        layout,
        columns,
        count: this.rows.length,
      });
    const direction = this.direction;
    if (this.appliedDirection === undefined) this.appliedDirection = direction;
    else if (this.appliedDirection !== direction) {
      const previous = this.appliedDirection;
      this.appliedDirection = direction;
      this.event('directionChange', { previous, direction });
      this.requestUpdate();
    }
    this.applyItemAttributes();
    this.observeItems();
  }
  private runTransition(layout: WarDataListLayoutName): void {
    if (!this.transitions) return;
    const duration = this.transitions.duration ?? 200;
    const reduced = globalThis.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    clearTimeout(this.transitionTimer);
    this.transitioning = !reduced && duration > 0;
    this.requestUpdate();
    this.transitionTimer = setTimeout(
      () => {
        this.transitioning = false;
        this.requestUpdate();
        this.event('transitionEnd', { layout });
      },
      reduced ? 0 : duration,
    );
  }
  private applyItemAttributes(): void {
    if (!this.itemAttributes && !this.itemState) return;
    for (const element of this.shadowRoot?.querySelectorAll<HTMLElement>(
      ITEM_SELECTOR,
    ) ?? []) {
      const row = this.rows[Number(element.dataset.index)];
      if (!row || isPlaceholder(row.item)) continue;
      const attributes = this.itemAttributes?.(row.item, row.index) ?? {};
      for (const [name, value] of Object.entries(attributes))
        if (!/^(on|role$|aria-setsize|aria-posinset|data-index)/i.test(name))
          element.setAttribute(name, value);
      const state = this.itemState?.(row.item, row.index);
      if (state === undefined) element.removeAttribute('data-state');
      else element.setAttribute('data-state', state);
    }
  }
  private observeItems(): void {
    if (typeof ResizeObserver === 'undefined') return;
    this.resizer ??= new ResizeObserver((entries) => {
      let changed = false;
      for (const entry of entries) {
        const element = entry.target as HTMLElement;
        const row = this.rows[Number(element.dataset.index)];
        if (!row) continue;
        const size = Math.round(entry.contentRect.height);
        const previous = this.sizes.get(row.key);
        if (previous === size) continue;
        this.sizes.set(row.key, size);
        changed = true;
        if (previous !== undefined)
          this.event('itemResized', {
            key: row.key,
            index: row.index,
            size,
            previous,
          });
      }
      if (changed && this.currentLayout() === 'masonry') this.requestUpdate();
    });
    this.resizer.disconnect();
    for (const element of this.shadowRoot?.querySelectorAll(ITEM_SELECTOR) ??
      [])
      this.resizer.observe(element);
  }
  /** Re-reads every rendered item size and reports the ones that changed. */
  remeasure(): void {
    for (const element of this.shadowRoot?.querySelectorAll<HTMLElement>(
      ITEM_SELECTOR,
    ) ?? []) {
      const row = this.rows[Number(element.dataset.index)];
      if (!row) continue;
      const size = Math.round(element.getBoundingClientRect().height);
      const previous = this.sizes.get(row.key);
      this.sizes.set(row.key, size);
      if (previous !== size)
        this.event('itemResized', {
          key: row.key,
          index: row.index,
          size,
          previous,
        });
    }
    if (this.currentLayout() === 'masonry') this.requestUpdate();
  }
  private followFocus(index: number): void {
    const row = this.rows[index];
    if (
      this.selectionFollowsFocus &&
      row &&
      this.selectableRow(row) &&
      !this.isSelected(row.key)
    ) {
      this.anchorKey = row.key;
      this.commitSelection([row.key], 'focus', 'user');
    }
  }
  private focusIndex(index: number): void {
    this.followFocus(index);
    if (this.virtualize && !this.rangeMode)
      this.viewportStart = Math.max(
        0,
        index - Math.floor(this.viewportCount / 2),
      );
    void this.updateComplete.then(() =>
      this.shadowRoot
        ?.querySelector<HTMLElement>(`[data-index="${index}"]`)
        ?.focus(),
    );
  }
  /** Moves keyboard focus to the item with the given key. */
  focusItem(key: WarDataListKey): boolean {
    const index = this.rows.findIndex((row) => row.key === key);
    if (index < 0) return false;
    this.focusIndex(index);
    return true;
  }
  private renderBody(
    row: Row,
    previous: Row | undefined,
    layout: WarDataListLayoutName,
  ) {
    const item = row.item;
    const placeholder = isPlaceholder(item);
    const sizeValue =
      typeof this.itemSize === 'function'
        ? this.itemSize(item, row.index)
        : this.itemSize;
    const styles: Record<string, string> = {
      ...(placeholder ? {} : this.itemStyle?.(item, row.index)),
    };
    if (typeof sizeValue === 'number' && this.sizeMode === 'fixed') {
      styles['block-size'] = `${sizeValue}px`;
      styles['overflow'] = 'hidden';
    } else if (this.sizeMode === 'variable' && layout === 'list')
      styles['contain-intrinsic-block-size'] =
        `auto ${this.estimatedItemSize}px`;
    const strategy = getLayoutStrategy(layout);
    if (strategy?.place) {
      const spot = strategy.place(row.index, this.columns());
      styles['grid-column'] = String(spot.column + 1);
      styles['grid-row'] = String(spot.row + 1);
    }
    const custom = placeholder ? '' : (this.itemClass?.(item, row.index) ?? '');
    const changed =
      this.animateChanges &&
      (this.lastDiff.inserted.includes(row.key) ||
        this.lastDiff.updated.includes(row.key) ||
        this.lastDiff.moved.some((move) => move.key === row.key));
    const animated =
      this.transitioning &&
      row.index < (this.transitions?.maxAnimatedItems ?? 50);
    const divider =
      previous && layout === 'list' && this.dividers !== 'none' && !placeholder
        ? this.dividers === 'custom' && this.dividerTemplate
          ? html`<div class="divider custom" aria-hidden="true">
              ${this.dividerTemplate({ previous: previous.item, next: item })}
            </div>`
          : html`<div
              class=${`divider ${this.dividers}`}
              aria-hidden="true"
              style=${styleMap(this.dividers === 'inset' ? { 'margin-inline-start': `${this.dividerInset}px` } : {})}
            ></div>`
        : nothing;
    return html`${this.dropIndicatorFor(row)}${divider}
      <div
        part="item"
        role=${this.itemRoleName()}
        aria-level=${row.node ? row.node.level + 1 : nothing}
        aria-expanded=${row.node?.hasChildren ? String(this.expandedNodes.has(row.key)) : nothing}
        data-match=${this.matchedKeys.has(row.key) ? 'true' : nothing}
        class=${['item', changed ? 'changed' : '', animated ? 'animated' : '', custom, this.partClass('item') ?? ''].filter(Boolean).join(' ')}
        style=${styleMap(styles)}
        tabindex=${placeholder || (this.disabled(row) && !this.disabledFocusable) ? '-1' : '0'}
        data-selected=${String(this.isSelected(row.key))}
        aria-disabled=${this.disabled(row) && !placeholder ? 'true' : nothing}
        data-index=${row.index}
        aria-label=${this.ariaLabelField ? String(this.fieldAccessor(item, this.ariaLabelField, row.index)) : this.label(row)}
        aria-busy=${String(this.pendingKeys.has(row.key) || placeholder)}
        aria-current=${this.selectedKeys.includes(row.key) ? 'true' : 'false'}
        aria-setsize=${this.unknownTotal ? -1 : (this.total ?? (this.dataProvider ? -1 : this.rows.length))}
        aria-posinset=${(this.rangeMode ? this.viewportStart : this.start) + row.index + 1}
        @focus=${() => {
          if (this.focusedKey !== row.key) {
            this.focusedKey = row.key;
            this.event('focusChange', { key: row.key, item });
          }
        }}
        @click=${(event: MouseEvent) => this.onItemClick(event, row)}
        @dblclick=${(event: MouseEvent) => this.onItemDoubleClick(event, row)}
        @pointerdown=${(event: PointerEvent) => this.onPointerDown(event, row)}
        @pointermove=${(event: PointerEvent) => this.onPointerMove(event)}
        @pointerup=${() => this.onPointerEnd(row)}
        @pointercancel=${() => this.onPointerEnd(row)}
        @contextmenu=${(event: MouseEvent) => this.onContextMenu(event, row)}
        draggable=${this.reorderable && !this.dragHandle ? 'true' : nothing}
        @dragstart=${(event: DragEvent) => this.onDragStart(event, row)}
        @dragover=${(event: DragEvent) => this.onDragOver(event)}
        @drop=${(event: DragEvent) => this.onDrop(event)}
        @dragend=${() => this.onDragEnd()}
        @keydown=${(event: KeyboardEvent) => this.keyboard(event, row)}
      >
        ${
          this.reorderable && this.dragHandle
            ? html`<span
                class="drag-handle"
                part="drag-handle"
                draggable="true"
                role="button"
                aria-label="Drag to reorder"
                @pointerdown=${() => {
                  this.handleDrag = true;
                }}
                @pointerup=${() => {
                  this.handleDrag = false;
                }}
                @dragstart=${(event: DragEvent) => {
                  this.onDragStart(event, row);
                  this.handleDrag = false;
                }}
                @dragend=${() => this.onDragEnd()}
                >☰</span
              >`
            : nothing
        }${this.renderTreeAffordances(row)}${this.checkboxPosition === 'start' ? this.checkboxTemplate(row) : nothing}${this.content(row)}${
          this.detailTemplate
            ? html`<button
                type="button"
                class="detail-toggle"
                tabindex="-1"
                aria-expanded=${String(this.detailOpen.has(row.key))}
                aria-label=${`Details for ${this.label(row)}`}
                @click=${(event: Event) => {
                  event.stopPropagation();
                  this.toggleDetail(row.key);
                }}
              >
                ${this.detailOpen.has(row.key) ? '\u2212' : '+'}
              </button>`
            : nothing
        }${this.checkboxPosition === 'end' ? this.checkboxTemplate(row) : nothing}${this.pendingKeys.has(row.key) && this.pendingTemplate ? html`<span class="pending">${this.pendingTemplate}</span>` : nothing}${this.renderSwipe(row)}
      </div>`;
  }
  private skeletons(layout: WarDataListLayoutName) {
    const count = this.skeletonCount || (this.loading ? 3 : 0);
    if (typeof this.loadingTemplate === 'function')
      return Array.from(
        { length: Math.max(1, count) },
        (_, index) =>
          html`<div class="skeleton" aria-hidden="true">
            ${(this.loadingTemplate as WarDataListSkeletonTemplate)({ index, layout })}
          </div>`,
      );
    if (!count) return [html`${this.loadingTemplate}`];
    return Array.from(
      { length: count },
      () =>
        html`<div class=${`skeleton ${this.skeletonShape}`} aria-hidden="true">
          <span class="bone avatar-bone"></span
          ><span class="bone line-bone"></span>
        </div>`,
    );
  }
  protected override render() {
    const layout = this.currentLayout();
    const strategy = getLayoutStrategy(layout);
    const grouped = !!this.display && layout !== 'masonry';
    const visible =
      this.virtualize && !this.rangeMode && !grouped
        ? this.rows.slice(
            this.viewportStart,
            this.viewportStart + this.viewportCount,
          )
        : this.rows;
    const errored = this.dataState === 'error' || this.error != null;
    const errorValue = this.error ?? this.loadError;
    const hideRows =
      errored && this.errorPlacement === 'replace' && !this.keepStaleOnError;
    const showSkeleton =
      (this.dataState === 'loading' && this.showLoading && !this.loadingMore) ||
      (this.loading && !this.rows.length);
    const retry = () => {
      this.event('retry', { error: errorValue });
      this.error = undefined;
      this.retry();
    };
    const errorView = errored
      ? html`<div role="alert" class=${`error ${this.errorPlacement}`}>
          ${this.errorTemplate?.(errorValue, retry) ?? html`${errorValue instanceof Error ? errorValue.message : 'Unable to load items'} <button @click=${retry}>Retry</button>`}
        </div>`
      : nothing;
    const context = {
      total: this.total ?? this.rows.length,
      visibleCount: visible.length,
      layout,
    };
    const columns = this.columns();
    const gap =
      layout === 'masonry' ? this.masonryOptions.gap : this.gridOptions.gap;
    const trackStyle: Record<string, string> =
      layout === 'list' && !strategy?.measure
        ? {}
        : {
            'grid-template-columns': `repeat(${columns}, minmax(0, 1fr))`,
            ...(gap === undefined ? {} : { gap: `${gap}px` }),
          };
    if (layout === 'grid' && this.gridOptions.tileAspectRatio)
      trackStyle['--_tile-ratio'] = String(this.gridOptions.tileAspectRatio);
    const stateView = this.emptyStateView();
    const empty =
      stateView !== undefined
        ? stateView
        : typeof this.emptyTemplate === 'function'
          ? this.emptyTemplate({
              reason:
                this.emptyReason || (this.filter ? 'no-results' : 'no-data'),
              query: this.filter,
            })
          : this.emptyTemplate;
    const bodyAt = (index: number) =>
      html`${this.renderBody(visible[index]!, visible[index - 1], layout)}${this.renderAfterRow(visible[index]!)}`;
    const renderRow = (row: Row, previous: Row | undefined) =>
      html`${this.renderBody(row, previous, layout)}${this.renderAfterRow(row)}`;
    let body: unknown;
    if (hideRows) body = nothing;
    else if (grouped) {
      const entries =
        this.virtualize && !this.rangeMode
          ? this.display!.slice(
              this.viewportStart,
              this.viewportStart + this.viewportCount,
            )
          : this.display!;
      const sections: {
        header?: Extract<DisplayEntry, { type: 'header' }>;
        parts: unknown[];
      }[] = [];
      let previousRow: Row | undefined;
      for (const entry of entries) {
        if (entry.type === 'header' && entry.group.level === 0)
          sections.push({
            header: entry,
            parts: [this.renderGroupHeader(entry.group, entry.collapsed)],
          });
        else {
          if (!sections.length) sections.push({ parts: [] });
          const section = sections[sections.length - 1]!;
          if (entry.type === 'header') {
            section.parts.push(
              this.renderGroupHeader(entry.group, entry.collapsed),
            );
            previousRow = undefined;
          } else {
            section.parts.push(renderRow(entry.row, previousRow));
            previousRow = entry.row;
          }
        }
      }
      body = sections.map(
        (section) =>
          html`<div
            role="group"
            class="group"
            aria-labelledby=${section.header ? this.headerId(section.header.group) : nothing}
          >
            ${section.parts}
          </div>`,
      );
    } else if (layout === 'masonry') {
      const heights = visible.map(
        (row) => this.sizes.get(row.key) ?? this.estimatedItemSize,
      );
      const placed = masonryPlace(
        heights,
        columns,
        this.masonryOptions.placement ?? 'shortest',
      );
      body = placed.map(
        (indices) =>
          html`<div class="mcol">
            ${repeat(indices, (index) => visible[index]!.token, bodyAt)}
          </div>`,
      );
    } else
      body = repeat(
        visible,
        (row) => row.token,
        (_row, index) => bodyAt(index),
      );
    const listRole = this.treeActive()
      ? 'tree'
      : this.ariaRole === 'listbox' || this.ariaRole === 'feed'
        ? this.ariaRole
        : strategy?.role === 'grid'
          ? 'grid'
          : strategy?.role === 'none'
            ? 'presentation'
            : 'list';
    return html` ${(import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV && this.itemKey === undefined ? html`<small>Index keys: set itemKey to preserve identity when reordering.</small>` : nothing}
      <div
        class="scroller"
        data-density=${this.currentDensity()}
        data-layout=${layout}
        data-sized=${this.sizeMode}
        data-motion=${this.isReducedMotion() ? 'reduce' : 'full'}
        style=${styleMap(this.transitions ? { '--_dur': `${this.transitions.duration ?? 200}ms`, '--_ease': this.transitions.easing ?? 'ease' } : {})}
        @scroll=${(event: Event) => this.onListScroll(event)}
      >
        ${this.searchable || this.showSortSelector || this.showActiveFilters || this.facets?.length ? this.queryToolbar() : nothing}
        ${this.pagerView('top')}
        ${this.showSelectAllCheckbox ? this.renderSelectAll() : nothing}
        ${this.selectionBarPosition !== 'bottom' ? this.selectionBarTemplate() : nothing}
        ${this.headerTemplate ? html`<div class=${`header${this.stickyHeader ? ' sticky' : ''}`} id="header" part="header">${this.headerTemplate(context)}</div>` : nothing}
        ${errored && this.errorPlacement === 'banner' ? errorView : nothing}
        <div
          role=${listRole}
          class=${`list ${layout}`}
          style=${styleMap(trackStyle)}
          aria-label=${this.headerTemplate ? nothing : (this.getAttribute('aria-label') ?? 'Items')}
          aria-multiselectable=${this.ariaRole === 'listbox' && this.selectionMode === 'multiple' ? 'true' : nothing}
          aria-orientation=${this.orientation === 'horizontal' ? 'horizontal' : nothing}
          aria-activedescendant=${this.focusModel === 'activedescendant' && this.activeKey !== undefined ? `item-${String(this.activeKey)}` : nothing}
          aria-labelledby=${this.headerTemplate ? 'header' : nothing}
          aria-busy=${String(this.dataState === 'loading' || (this.loading && !this.rows.length))}
          @scroll=${(event: Event) => this.onListScroll(event)}
        >
          ${showSkeleton ? html`<div role="status" class="skeletons"><span class="sr-only">Loading</span>${this.skeletons(layout)}</div>` : nothing}
          ${errored && this.errorPlacement === 'replace' ? errorView : nothing}
          ${errored && this.errorPlacement === 'inline' ? errorView : nothing}
          ${body} ${this.renderIndexBar()}
          ${!this.rows.length && !showSkeleton && !errored ? html`<div class="empty">${empty}</div>` : nothing}
        </div>
        ${this.footerTemplate ? html`<div class=${`footer-template${this.stickyFooter ? ' sticky' : ''}`} part="footer">${this.footerTemplate(context)}</div>` : nothing}
      </div>
      ${
        this.loadMode === 'none'
          ? nothing
          : html`<div class="footer">
              ${this.loadingMore ? html`<div role="status">Loading more</div>` : nothing}
              ${this.moreFailed ? html`<div role="alert">Could not load more items. <button @click=${() => this.loadMore()}>Retry</button></div>` : nothing}
              ${this.hasMore === false && this.rows.length && !this.loadingMore ? html`<div role="status">End of list</div>` : nothing}
              ${this.hasMore !== false && !this.loadingMore && !this.moreFailed && this.rows.length ? html`<button class="load-more" @click=${() => this.loadMore()}>${this.loadMoreTemplate ?? 'Load more'}</button>` : nothing}
            </div>`
      }
      ${
        this.virtualize
          ? html`<button
                ?disabled=${this.viewportStart === 0}
                @click=${() => {
                  this.viewportStart = Math.max(
                    0,
                    this.viewportStart - this.viewportCount,
                  );
                }}
              >
                Previous items</button
              ><button
                ?disabled=${this.viewportStart + this.viewportCount >= (this.rangeMode ? (this.total ?? 0) : this.rows.length)}
                @click=${() => {
                  this.viewportStart += this.viewportCount;
                }}
              >
                Next items
              </button>`
          : nothing
      }
      ${this.pagerView('bottom')} ${this.newItemsIndicator()}
      ${this.selectionBarPosition === 'bottom' ? this.selectionBarTemplate() : nothing}
      ${this.renderMenu()}
      ${this.layoutToggle ? html`<div class="toggle" role="group" aria-label="Layout">${this.layoutToggle.options.map((option) => html`<button type="button" aria-pressed=${String(option === layout)} @click=${() => this.setLayout(option, 'user')}>${option}</button>`)}</div>` : nothing}
      ${this.revalidating ? html`<span class="revalidating" role="status" aria-label="Refreshing in background"></span>` : nothing}
      <span class="sr-only" aria-live="polite">${this.announcement}</span>
      <span class="sr-only" aria-live="polite">${this.groupAnnouncement}</span>
      <span class="sr-only" aria-live="polite">${this.editAnnouncement}</span>
      <span class="sr-only" aria-live="polite" data-announcer
        >${this.liveText}</span
      >
      <span class="sr-only" aria-live="assertive">${this.liveAssertive}</span>
      ${this.helpView()} ${this.perfOverlayView()}
      ${this.undoToastView()}${this.conflictView()}${this.dirtyIndicator && this.isDirty ? html`<span class="dirty" role="status">Unsaved changes</span>` : nothing}
      <span class="sr-only" aria-live="polite"
        >${this.selectionAnnouncement}</span
      >`;
  }

  // ---- A12 performance ----
  private frameMeter = new WarDataListFrameMeter();
  private frameHandle = 0;
  private lastReconcileMs = 0;
  private scrollSpeed = new WarDataListScrollVelocity();
  private deferred = false;
  private measuredMode?: WarDataListPerfMode;
  getPerformanceMode(): WarDataListPerfMode {
    if (this.performanceMode !== 'auto') return this.performanceMode;
    if (this.measuredMode) return this.measuredMode;
    const nav = (globalThis.navigator ?? {}) as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    return choosePerfMode({
      deviceMemory: nav.deviceMemory,
      hardwareConcurrency: nav.hardwareConcurrency,
      saveData: nav.connection?.saveData,
    });
  }
  getPerfSettings(): {
    overscan: number;
    animations: boolean;
    images: 'eager' | 'lazy';
  } {
    return PERF_MODE_SETTINGS[this.getPerformanceMode()];
  }
  /** Starts sampling animation frames for fps and jank reporting. */
  startFrameMeter(): void {
    if (this.frameHandle || typeof requestAnimationFrame === 'undefined')
      return;
    this.frameMeter.reset();
    const tick = (time: number) => {
      this.frameMeter.tick(time);
      this.frameHandle = requestAnimationFrame(tick);
    };
    this.frameHandle = requestAnimationFrame(tick);
  }
  stopFrameMeter(): void {
    if (this.frameHandle && typeof cancelAnimationFrame !== 'undefined')
      cancelAnimationFrame(this.frameHandle);
    this.frameHandle = 0;
    if (this.performanceMode === 'auto') {
      const fps = this.frameMeter.report().fps;
      if (fps > 0) this.measuredMode = choosePerfMode({ fps });
    }
  }
  getPerfMetrics(): WarDataListPerfMetrics {
    return {
      renderMs: this.lastReconcileMs,
      domNodes: this.shadowRoot?.querySelectorAll('*').length ?? 0,
      ...this.frameMeter.report(),
    };
  }
  checkPerfBudget(): ReturnType<typeof evaluateBudget> {
    const result = evaluateBudget(this.getPerfMetrics(), this.perfBudget ?? {});
    if (!result.passed) this.event('perfBudgetExceeded', result);
    return result;
  }
  /** Applies a burst of upserts, removals and moves with a single render. */
  applyOps(ops: WarDataListDeltaOp<WarDataListItem>[]): {
    added: number;
    updated: number;
    removed: number;
  } {
    const existing = new Set(
      this.rawItems.map((item, i) => this.getKey(item, i)),
    );
    const merged = coalesceOps(ops, (item) => this.getKey(item, 0), existing);
    const result = applyDeltaOps(this.rawItems, merged, (item) =>
      this.getKey(item, 0),
    );
    if (
      result.added ||
      result.updated ||
      result.removed ||
      merged.some((op) => op.op === 'move')
    )
      this.items = result.items;
    return {
      added: result.added,
      updated: result.updated,
      removed: result.removed,
    };
  }
  /** Runs several changes as one history step and one render. */
  transaction(change: () => void): void {
    this.beginTransaction('Transaction');
    try {
      change();
    } finally {
      this.endTransaction();
    }
  }
  getHydrationSignature(count = 20): string {
    return hydrationSignature(
      this.rawItems,
      (item) => this.getKey(item, 0),
      count,
    );
  }
  checkHydration(
    serverSignature: string,
    count = 20,
  ): ReturnType<typeof hydrationMismatch> {
    const result = hydrationMismatch(
      serverSignature,
      this.getHydrationSignature(count),
    );
    if (result.mismatch) this.event('hydrationMismatch', result);
    return result;
  }
  /** Sorts or filters off the main thread when a worker is available. */
  runOffThread<A, R>(
    task: (arg: A) => R,
    arg: A,
    signal?: AbortSignal,
  ): Promise<R> {
    return runInWorker(task, arg, {
      signal,
      useWorker: this.performanceMode !== 'lite',
    });
  }
  private perfOverlayView() {
    if (!this.perfOverlay) return nothing;
    const m = this.getPerfMetrics();
    return html`<div
      class="perf-overlay"
      role="status"
      aria-label="Performance metrics"
    >
      render ${m.renderMs.toFixed(1)}ms · nodes ${m.domNodes} · ${m.fps} fps ·
      mode ${this.getPerformanceMode()}
    </div>`;
  }
  // ---- A10 theming ----
  private tokenStyleKeys: string[] = [];
  getTheme(): WarDataListThemeName {
    return this.theme;
  }
  setTheme(theme: WarDataListThemeName): void {
    const previous = this.theme;
    if (theme === previous) return;
    this.theme = theme;
    this.event('themeChange', {
      theme,
      previous,
      scheme: this.resolvedScheme(),
    });
  }
  private resolvedScheme(): 'light' | 'dark' | 'high-contrast' {
    const dark =
      typeof matchMedia === 'function' &&
      matchMedia('(prefers-color-scheme: dark)').matches;
    return resolveScheme(this.theme, dark);
  }
  /** Tokens in effect: documented defaults, density and size scales, then overrides. */
  getTokens(): Record<string, string> {
    return { ...sanitizeTokens(this.tokens) };
  }
  exportTokens(format: 'json' | 'css' = 'json'): string {
    return exportThemeTokens(this.getTokens(), format);
  }
  getPartNames(): string[] {
    return [...PART_NAMES];
  }
  private applyTheme(): void {
    this.setAttribute('data-scheme', this.resolvedScheme());
    this.setAttribute('data-size', this.size);
    const next = sanitizeTokens(this.tokens);
    for (const key of this.tokenStyleKeys)
      if (!(key in next)) this.style.removeProperty(key);
    for (const [key, value] of Object.entries(next))
      this.style.setProperty(key, value);
    this.tokenStyleKeys = Object.keys(next);
  }
  private partClass(part: string): string | undefined {
    return sanitizePartClasses(this.partClasses)[part as WarDataListPartName];
  }
  // ---- A11 state, persistence and export ----
  private stateTimer = new WarDataListDebouncer(0);
  private lastStateText = '';
  private applyingState = false;
  private stateViews = new WarDataListViews();
  private stateTrail = new WarDataListHistory(50);
  private channel?: BroadcastChannel;
  getState(): WarDataListStateSnapshot {
    const full: WarDataListStateSnapshot = {
      version: this.stateVersion,
      sort: this.sortModel,
      filter: this.filterModel,
      search: this.searchTerm,
      selection: [...this.selectedKeys] as (string | number)[],
      layout: this.currentLayout(),
      density: this.currentDensity(),
      page: this.pagingMode === 'pages' ? this.page : undefined,
      pageSize: this.pageSize || undefined,
      collapsedGroups: [...this.collapsedGroups],
      expandedNodes: [...this.expandedNodes] as (string | number)[],
    };
    return pickSlices(full, this.stateSlices);
  }
  /** Restores a snapshot; older versions migrate first. Returns false when it cannot be used. */
  setState(
    snapshot: WarDataListStateSnapshot | Record<string, unknown>,
  ): boolean {
    const result = migrateState(
      snapshot,
      this.stateVersion,
      this.stateMigrations,
    );
    if (!result) {
      this.event('stateRestoreFailed', {
        version: (snapshot as { version?: unknown }).version,
      });
      return false;
    }
    const state = pickSlices(result.state, this.stateSlices);
    this.applyingState = true;
    try {
      if ('sort' in state)
        this.sortModel = state.sort as WarDataListQuerySortEntry[] | undefined;
      if ('filter' in state)
        this.filterModel = state.filter as
          WarDataListQueryFilterModel | undefined;
      if (typeof state.search === 'string') this.searchTerm = state.search;
      if (Array.isArray(state.selection))
        this.selectedKeys = [...state.selection];
      if (typeof state.layout === 'string')
        this.setLayout(state.layout, 'user');
      if (typeof state.density === 'string')
        this.setDensity(state.density as WarDataListDensity);
      if (typeof state.page === 'number') this.page = state.page;
      if (typeof state.pageSize === 'number') this.pageSize = state.pageSize;
      if (Array.isArray(state.collapsedGroups))
        this.collapsedGroups = new Set(state.collapsedGroups);
      if (Array.isArray(state.expandedNodes)) {
        this.expandedNodes = new Set(state.expandedNodes);
        this.treeInitialised = true;
      }
      this.dirty = true;
      this.forceAll = true;
      this.requestUpdate();
    } finally {
      this.applyingState = false;
    }
    this.event('stateRestore', { state, migrated: result.migrated });
    return true;
  }
  private stateStore() {
    return (
      this.stateAdapter ??
      (() => {
        try {
          return globalThis.localStorage;
        } catch {
          return undefined;
        }
      })()
    );
  }
  private restoreState(): void {
    if (!this.stateKey) return;
    try {
      const stored = decodeState(this.stateStore()?.getItem(this.stateKey));
      if (stored) this.setState(stored);
    } catch {
      /* storage unavailable */
    }
  }
  private stateTick(): void {
    if (!this.stateKey && !this.stateHistory && !this.crossTabSync) return;
    if (this.applyingState) return;
    const text = encodeState(this.getState());
    if (text === this.lastStateText) return;
    const previous = this.lastStateText;
    this.lastStateText = text;
    if (!previous) return;
    this.stateTimer = new WarDataListDebouncer(this.stateDebounceMs);
    this.stateTimer.run(() => {
      if (this.stateKey) {
        try {
          this.stateStore()?.setItem(this.stateKey, text);
        } catch {
          /* storage may be full */
        }
      }
      if (this.stateHistory && !this.stateReplaying) {
        const before = decodeState(previous);
        const after = decodeState(text);
        if (before && after)
          this.stateTrail.push({
            label: 'State',
            undo: () => this.replayState(before),
            redo: () => this.replayState(after),
          });
      }
      if (
        this.crossTabSync &&
        this.stateKey &&
        typeof BroadcastChannel !== 'undefined'
      ) {
        this.channel ??= new BroadcastChannel(`war-data-list:${this.stateKey}`);
        this.channel.onmessage = (message: MessageEvent<string>) => {
          const incoming = decodeState(message.data);
          if (
            incoming &&
            encodeState(incoming as WarDataListStateSnapshot) !==
              this.lastStateText
          )
            this.replayState(incoming);
        };
        this.channel.postMessage(text);
      }
      this.event('stateChange', { state: decodeState(text) });
    });
  }
  private stateReplaying = false;
  private replayState(state: Record<string, unknown>): void {
    this.stateReplaying = true;
    this.setState(state);
    this.lastStateText = encodeState(this.getState());
    this.stateReplaying = false;
  }
  undoState(): boolean {
    return !!this.stateTrail.undo();
  }
  redoState(): boolean {
    return !!this.stateTrail.redo();
  }
  resetState(): void {
    this.applyingState = true;
    this.sortModel = this.defaultSort ? [...this.defaultSort] : undefined;
    this.filterModel = undefined;
    this.searchTerm = '';
    this.selectedKeys = [];
    this.collapsedGroups = new Set();
    this.expandedNodes = new Set();
    this.treeInitialised = false;
    this.applyingState = false;
    this.dirty = true;
    this.forceAll = true;
    this.requestUpdate();
    this.event('stateReset', {});
  }
  clearPersistedState(): void {
    this.clearStoredState();
    if (!this.stateKey) return;
    try {
      this.stateStore()?.setItem(this.stateKey, '');
    } catch {
      /* ignore */
    }
  }
  saveView(name: string): { id: string; name: string } {
    const view = this.stateViews.save(name, this.getState());
    this.event('viewSave', { id: view.id });
    return { id: view.id, name: view.name };
  }
  applyView(id: string): boolean {
    const view = this.stateViews.get(id);
    return view ? this.setState(view.state) : false;
  }
  removeView(id: string): boolean {
    return this.stateViews.remove(id);
  }
  listViews(): { id: string; name: string }[] {
    return this.stateViews
      .list()
      .map((view) => ({ id: view.id, name: view.name }));
  }
  private exportColumns(
    items: unknown[],
    fields?: string[],
  ): WarDataListExportColumn[] {
    const names =
      fields ??
      this.exportFields ??
      Object.keys(items.find((item) => item && typeof item === 'object') ?? {});
    return names.map((field) => ({ field }));
  }
  private exportSource(scope: 'all' | 'visible' | 'selected'): unknown[] {
    if (scope === 'all') return [...this.rawItems];
    if (scope === 'selected') {
      const chosen = new Set(this.selectedKeys);
      return this.rawItems.filter((item, i) =>
        chosen.has(this.getKey(item, i)),
      );
    }
    return this.rows.map((row) => row.item);
  }
  /** Serialises items to CSV, JSON or an Excel-readable HTML table. */
  exportData(
    options: {
      format?: 'csv' | 'json' | 'excel';
      scope?: 'all' | 'visible' | 'selected';
      fields?: string[];
      bom?: boolean;
      header?: boolean;
    } = {},
  ): string {
    const items = this.exportSource(options.scope ?? 'visible');
    const columns = this.exportColumns(items, options.fields);
    this.event('beforeExport', {
      format: options.format ?? 'csv',
      count: items.length,
    });
    if (options.format === 'json')
      return toJson(items, options.fields ? columns : undefined);
    if (options.format === 'excel') return toExcelHtml(items, columns);
    return toCsv(items, columns, { bom: options.bom, header: options.header });
  }
  downloadExport(
    options: Parameters<WarDataList['exportData']>[0] & {
      filename?: string;
    } = {},
  ): void {
    const text = this.exportData(options);
    const type =
      options.format === 'json'
        ? 'application/json'
        : options.format === 'excel'
          ? 'application/vnd.ms-excel'
          : 'text/csv';
    const link = this.ownerDocument.createElement('a');
    const url = URL.createObjectURL(new Blob([text], { type }));
    link.href = url;
    link.download =
      options.filename ??
      `export.${options.format === 'json' ? 'json' : options.format === 'excel' ? 'xls' : 'csv'}`;
    link.click();
    URL.revokeObjectURL(url);
    this.event('exportComplete', {
      format: options.format ?? 'csv',
      bytes: text.length,
    });
  }
  /** Exports a large or server-side dataset in chunks with progress and cancellation. */
  async exportAll(options: {
    format?: 'csv' | 'json';
    total: number;
    chunkSize?: number;
    load: (offset: number, limit: number) => Promise<unknown[]>;
    signal?: AbortSignal;
    onProgress?: (done: number, total: number) => void;
    fields?: string[];
  }): Promise<{ text: string; cancelled: boolean }> {
    const { items, cancelled } = await exportChunked(
      options.total,
      options.chunkSize ?? 1000,
      options.load,
      {
        signal: options.signal,
        onProgress: (done, total) => {
          options.onProgress?.(done, total);
          this.event('exportProgress', { done, total });
        },
      },
    );
    const columns = this.exportColumns(items, options.fields);
    return {
      text:
        options.format === 'json'
          ? toJson(items, options.fields ? columns : undefined)
          : toCsv(items, columns),
      cancelled,
    };
  }
  async copySelected(): Promise<string> {
    const items = this.exportSource('selected');
    const text = toClipboardText(items, this.exportColumns(items));
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* clipboard may be unavailable; the text is still returned */
    }
    this.event('copy', { count: items.length });
    return text;
  }
  // ---- A08 accessibility and A09 internationalisation ----
  private static readonly catalogs = new WarDataListMessages();
  private announcer = new WarDataListAnnouncer();
  private auditing = false;
  lastReport?: WarDataListA11yReport;
  private liveText = '';
  private liveAssertive = '';
  private liveTimer?: ReturnType<typeof setTimeout>;
  private typeAheadBuffer = new WarDataListTypeAhead();
  private customShortcuts = new Map<
    string,
    { binding: ReturnType<typeof parseBinding>; action: () => void }
  >();
  private helpOpen = false;
  private loadedLocales = new Set<string>();
  private lastDataState: string = 'idle';
  private lastAnnouncedResults = -1;
  private pseudo = false;
  /** Registers a message catalog for every list (merged per locale). */
  static registerMessages(locale: string, catalog: WarDataListCatalog): void {
    WarDataList.catalogs.register(locale, catalog);
  }
  registerMessages(locale: string, catalog: WarDataListCatalog): void {
    WarDataList.registerMessages(locale, catalog);
    this.requestUpdate();
  }
  static get defaultMessages(): WarDataListCatalog {
    return defaultMessages;
  }
  getMessageKeys(): string[] {
    return getMessageKeys();
  }
  /** Effective locale: property, then the closest lang attribute, then the document. */
  getLocale(): string {
    if (this.locale) return this.locale;
    const scoped =
      this.closest('[lang]')?.getAttribute('lang') ??
      this.ownerDocument.documentElement.lang;
    return scoped || 'en';
  }
  getDirection(): 'ltr' | 'rtl' {
    const own =
      this.getAttribute('dir') ?? this.closest('[dir]')?.getAttribute('dir');
    if (own === 'rtl' || own === 'ltr') return own;
    return this.deriveDirFromLocale ? localeDirection(this.getLocale()) : 'ltr';
  }
  /** Resolves a message key with fallbacks and formats placeholders and plurals. */
  resolveMessage(key: string, params: Record<string, unknown> = {}): string {
    const locale = this.getLocale();
    const resolved = WarDataList.catalogs.resolve(key, locale, {
      fallbackLocale: this.fallbackLocale,
      overrides: this.messages,
    });
    if (resolved.missing && resolved.locale === undefined) {
      this.event('missingMessage', { key, locale });
      this.missingMessageHandler?.(key, locale);
    }
    let template = resolved.text;
    if (this.pseudoLocale)
      template = pseudoLocalize(
        template,
        this.pseudoLocale === true ? {} : this.pseudoLocale,
      );
    return formatMessage(template, params, locale);
  }
  get fmt(): WarDataListFormatters {
    return createFormatters(this.getLocale(), {
      numberingSystem: this.numberingSystem,
      timeZone: this.timeZone,
      calendar: this.calendar,
      hourCycle: this.hourCycle,
    });
  }
  getI18nDiagnostics(): {
    locale: string;
    direction: 'ltr' | 'rtl';
    chain: string[];
    missing: string[];
  } {
    return {
      locale: this.getLocale(),
      direction: this.getDirection(),
      chain: localeChain(this.getLocale(), this.fallbackLocale),
      missing: [...WarDataList.catalogs.missing],
    };
  }
  /** Switches locale, loading its catalog first when a loader is configured. */
  async setLocale(locale: string): Promise<boolean> {
    if (
      this.messageLoader &&
      !WarDataList.catalogs.has(locale) &&
      !this.loadedLocales.has(locale)
    ) {
      try {
        WarDataList.registerMessages(locale, await this.messageLoader(locale));
        this.loadedLocales.add(locale);
      } catch (error) {
        this.event('localeLoadError', { locale, error });
        return false;
      }
    }
    const previous = this.getLocale();
    this.locale = locale;
    if (this.deriveDirFromLocale)
      this.setAttribute('dir', localeDirection(locale));
    this.event('localeChange', {
      locale,
      previous,
      direction: this.getDirection(),
    });
    if (this.resortOnLocaleChange) {
      this.dirty = true;
      this.forceAll = true;
    }
    this.requestUpdate();
    return true;
  }
  isReducedMotion(): boolean {
    if (this.motion === 'reduce') return true;
    if (this.motion === 'full') return false;
    return (
      typeof matchMedia === 'function' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }
  getAriaRole(): WarDataListAriaRole {
    return this.ariaRole;
  }
  getItemPosition(
    key: WarDataListKey,
  ): { posinset: number; setsize: number } | undefined {
    const row = this.byKey.get(key);
    if (!row) return undefined;
    return itemPosition(
      (this.rangeMode ? this.viewportStart : this.start) + row.index,
      this.total ?? (this.dataProvider ? undefined : this.rows.length),
      this.unknownTotal,
    );
  }
  /** Queues a live-region announcement (debounced, de-duplicated). */
  announce(
    message: string,
    politeness: 'polite' | 'assertive' = 'polite',
  ): void {
    this.announcer.debounce = this.announcementDebounce;
    this.announcer.disabled = this.disableAnnouncements;
    this.announcer.announce(message, politeness);
    clearTimeout(this.liveTimer);
    this.liveTimer = setTimeout(
      () => {
        const out = this.announcer.flush(Date.now(), true);
        if (!out) return;
        if (out.politeness === 'assertive') this.liveAssertive = out.message;
        else this.liveText = out.message;
        this.event('announce', out);
        this.requestUpdate();
      },
      Math.min(this.announcementDebounce, 50),
    );
  }
  private announceStates(): void {
    if (this.lastDataState !== this.dataState) {
      const was = this.lastDataState;
      this.lastDataState = this.dataState;
      if (this.dataState === 'loading')
        this.announce(this.resolveMessage('loading'));
      else if (this.dataState === 'ready' && was === 'loading')
        this.announce(this.resolveMessage('loaded'));
      else if (this.dataState === 'error')
        this.announce(this.resolveMessage('error'), 'assertive');
    }
    if (
      this.announceFilterResults &&
      this.queryActive() &&
      this.lastResultCount !== this.lastAnnouncedResults
    ) {
      this.lastAnnouncedResults = this.lastResultCount;
      this.announce(
        this.resolveMessage('filter.results', { count: this.lastResultCount }),
      );
    }
  }
  registerShortcut(binding: string, action: () => void): boolean {
    const parsed = parseBinding(binding);
    const id = bindingId(parsed);
    if (this.disableCharacterKeyShortcuts && isCharacterShortcut(parsed))
      return false;
    if (this.customShortcuts.has(id))
      this.event('shortcutConflict', { binding: id });
    this.customShortcuts.set(id, { binding: parsed, action });
    return true;
  }
  showKeyboardHelp(open = true): void {
    this.helpOpen = open;
    this.requestUpdate();
  }
  private helpView() {
    if (!this.helpOpen) return nothing;
    const entries = [...this.customShortcuts.keys()];
    const rows = [
      ['ArrowUp / ArrowDown', 'Move focus'],
      ['Home / End', 'First / last item'],
      ['Space', 'Select'],
      ...Object.entries(this.keymap ?? {}).map(([action, binding]) => [
        binding,
        action,
      ]),
      ...entries.map((id) => [id, 'Custom']),
    ];
    return html`<div
      class="keyboard-help"
      role="dialog"
      aria-label="Keyboard shortcuts"
    >
      <table>
        <tbody>
          ${rows.map(
            ([keys, label]) =>
              html`<tr>
                <th scope="row">${keys}</th>
                <td>${label}</td>
              </tr>`,
          )}
        </tbody>
      </table>
      <button type="button" @click=${() => this.showKeyboardHelp(false)}>
        Close
      </button>
    </div>`;
  }
  /** Audits the rendered items for common WCAG 2.2 failures. */
  runA11yCheck(): WarDataListA11yReport {
    const items = [
      ...(this.shadowRoot?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? []),
    ].map((el) => {
      const rect = el.getBoundingClientRect();
      return {
        role: el.getAttribute('role'),
        name: el.getAttribute('aria-label') ?? el.textContent ?? '',
        tabindex: el.getAttribute('tabindex'),
        width: rect.width,
        height: rect.height,
        label: el.getAttribute('data-index') ?? '',
      };
    });
    const report = auditItems(items, { expectRole: this.itemRoleName() });
    report.issues.forEach((issue) => this.event('a11yIssue', issue));
    return report;
  }
  private itemRoleName(): string {
    return this.treeActive() ? 'treeitem' : itemRoleFor(this.ariaRole);
  }
  private a11yKeys(event: KeyboardEvent, row: Row): boolean {
    for (const { binding, action } of this.customShortcuts.values())
      if (matchesBinding(binding, event)) {
        event.preventDefault();
        action();
        return true;
      }
    if (event.key === '?' && this.keymap?.['help'] !== undefined) {
      event.preventDefault();
      this.showKeyboardHelp(!this.helpOpen);
      return true;
    }
    const rtl = this.getDirection() === 'rtl';
    const horizontal =
      this.orientation === 'horizontal' && this.currentLayout() === 'list';
    if (
      (horizontal || (rtl && this.currentLayout() !== 'list')) &&
      (event.key === 'ArrowLeft' || event.key === 'ArrowRight') &&
      !this.treeActive()
    ) {
      event.preventDefault();
      const target = horizontal
        ? navigate(row.index, event.key, {
            count: this.rows.length,
            orientation: 'horizontal',
            dir: rtl ? 'rtl' : 'ltr',
            wrap: this.wrapNavigation,
          })
        : navigate(
            row.index,
            rtl
              ? event.key === 'ArrowLeft'
                ? 'ArrowRight'
                : 'ArrowLeft'
              : event.key,
            {
              count: this.rows.length,
              orientation: 'horizontal',
              wrap: this.wrapNavigation,
            },
          );
      this.focusRowAt(target);
      return true;
    }
    if (event.key === 'PageDown' || event.key === 'PageUp') {
      event.preventDefault();
      const step =
        this.pageStep === 'viewport'
          ? viewportPageStep(
              this.scroller()?.clientHeight ?? 0,
              this.rowHeightGuess(),
            )
          : this.pageStep;
      this.focusRowAt(
        navigate(row.index, event.key, {
          count: this.rows.length,
          pageStep: step,
        }),
      );
      this.event('pageNavigate', { key: event.key, from: row.index });
      return true;
    }
    if (
      this.typeAhead &&
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      event.key !== ' '
    ) {
      this.typeAheadBuffer.timeout = this.typeAheadTimeout;
      this.typeAheadBuffer.push(event.key);
      const texts = this.rows.map((r) =>
        toText(
          this.fieldAccessor(
            r.item,
            this.typeAheadTextField ?? this.textField,
            r.index,
          ),
        ),
      );
      const at = this.typeAheadBuffer.match(
        texts,
        row.index,
        this.typeAheadMatcher,
      );
      if (at >= 0) {
        this.focusRowAt(at);
        this.event('typeAheadMatch', { index: at, key: this.rows[at]?.key });
        return true;
      }
    }
    return false;
  }
  private rowHeightGuess(): number {
    return (
      this.shadowRoot?.querySelector<HTMLElement>(ITEM_SELECTOR)
        ?.offsetHeight || 32
    );
  }
  private focusRowAt(index: number): void {
    const target = this.rows[index];
    if (!target) return;
    this.followFocus(target.index);
    this.activeKey = target.key;
    this.event('activeItemChange', { key: target.key, index });
    void this.updateComplete.then(() =>
      this.shadowRoot
        ?.querySelector<HTMLElement>(`[data-index="${target.index}"]`)
        ?.focus(),
    );
  }
  focusFirst(): void {
    this.focusRowAt(0);
  }
  focusLast(): void {
    this.focusRowAt(this.rows.length - 1);
  }
  // ---- A07 editing, reordering and sync ----
  private history?: WarDataListHistory;
  private editing?: {
    key: WarDataListKey;
    draft: Record<string, unknown>;
    original: unknown;
    isNew: boolean;
    field?: string;
    errors: WarDataListValidationErrors;
    pending: boolean;
  };
  private validateTimer?: ReturnType<typeof setTimeout>;
  private validateAbort?: AbortController;
  private baseline?: WarDataListItem[];
  private conflict?: WarDataListConflict<WarDataListItem>;
  private conflictRetry?: () => Promise<void>;
  private undoToast?: {
    keys: WarDataListKey[];
    timer: ReturnType<typeof setTimeout>;
  };
  private dragState?: {
    keys: WarDataListKey[];
    from: number[];
    group?: string;
    source: WarDataList;
  };
  private dropState?: { index: number; allowed: boolean; message?: string };
  private autoScrollTimer?: ReturnType<typeof setInterval>;
  private handleDrag = false;
  private editAnnouncement = '';
  private static activeDrag?: WarDataList['dragState'];
  private ensureHistory(): WarDataListHistory {
    this.history ??= new WarDataListHistory(this.historyLimit);
    this.history.limit = this.historyLimit;
    return this.history;
  }
  get canUndo(): boolean {
    return !!this.history?.canUndo;
  }
  get canRedo(): boolean {
    return !!this.history?.canRedo;
  }
  get isDirty(): boolean {
    return (
      this.commitMode === 'batch' &&
      this.baseline !== undefined &&
      isDirtySet(this.getChanges())
    );
  }
  private current(): WarDataListItem[] {
    return this.rawItems;
  }
  private itemKeyOf(item: WarDataListItem, index: number): WarDataListKey {
    return this.getKey(item, index);
  }
  /** Replaces the list, records history and syncs according to the commit mode. */
  private applyList(
    next: WarDataListItem[],
    label: string,
    sync?: {
      type: string;
      key?: WarDataListKey;
      item?: WarDataListItem;
      keys?: WarDataListKey[];
    },
  ): void {
    const previous = this.current();
    if (this.commitMode === 'batch') this.baseline ??= previous;
    const restore = (list: WarDataListItem[]) => {
      this.items = list;
      this.markDirtyState();
    };
    this.items = next;
    if (this.history || this.historyEnabled)
      this.ensureHistory().push({
        label,
        undo: () => restore(previous),
        redo: () => restore(next),
      });
    this.markDirtyState();
    this.event('historyChange', {
      canUndo: this.canUndo,
      canRedo: this.canRedo,
      label,
    });
    if (sync && this.commitMode === 'immediate' && this.syncHandler)
      void this.runSync(sync, previous);
  }
  private lastDirty = false;
  private markDirtyState(): void {
    if (this.commitMode !== 'batch') return;
    const dirty = this.isDirty;
    if (dirty !== this.lastDirty) {
      this.lastDirty = dirty;
      this.event('dirtyChange', { dirty, changes: this.getChanges() });
    }
    this.requestUpdate();
  }
  private async runSync(
    change: {
      type: string;
      key?: WarDataListKey;
      item?: WarDataListItem;
      keys?: WarDataListKey[];
    },
    rollback: WarDataListItem[],
  ): Promise<void> {
    const handler = this.syncHandler;
    if (!handler) return;
    const keys = change.keys ?? (change.key !== undefined ? [change.key] : []);
    keys.forEach((key) => this.pendingKeys.add(key));
    this.event('itemSyncing', change);
    if (!this.optimistic) this.requestUpdate();
    const attempt = async (item: WarDataListItem): Promise<void> => {
      const result = await handler({ ...change, item });
      const server = (result as { conflict?: WarDataListItem } | undefined)
        ?.conflict;
      if (server !== undefined && this.versionField && item !== undefined) {
        const key = change.key as string | number;
        const conflict = detectConflict(
          key,
          item,
          server,
          this.versionField,
        ) ?? {
          key,
          local: item,
          server,
          localVersion: undefined,
          serverVersion: undefined,
        };
        this.event('syncConflict', conflict);
        if (this.conflictResolver) {
          const resolved = resolveConflict(
            conflict,
            await this.conflictResolver(conflict),
            this.versionField,
          );
          this.replaceByKey(key, resolved);
          await attempt(resolved);
          return;
        }
        this.conflict = conflict;
        this.conflictRetry = async () => attempt(this.findByKey(key));
        this.requestUpdate();
        throw new Error('conflict');
      }
      const saved = (result as { item?: WarDataListItem } | undefined)?.item;
      if (saved !== undefined && change.key !== undefined)
        this.replaceByKey(change.key, saved);
    };
    try {
      await attempt(change.item);
      keys.forEach((key) => this.pendingKeys.delete(key));
      this.event('syncSuccess', change);
    } catch (error) {
      keys.forEach((key) => this.pendingKeys.delete(key));
      if ((error as Error).message !== 'conflict') {
        this.items = rollback;
        this.event('rollback', { change, error });
      }
      this.event('syncError', { change, error });
    }
    this.requestUpdate();
  }
  private findByKey(key: WarDataListKey): WarDataListItem {
    return this.current().find((item, i) => this.itemKeyOf(item, i) === key);
  }
  private replaceByKey(key: WarDataListKey, next: WarDataListItem): void {
    this.items = this.current().map((item, i) =>
      this.itemKeyOf(item, i) === key ? next : item,
    );
  }
  /** Retries the sync that ended in a conflict, optionally with a resolution. */
  async retrySync(
    resolution?: 'keep-local' | 'keep-server' | 'merge',
  ): Promise<void> {
    const conflict = this.conflict;
    if (conflict && resolution && this.versionField) {
      this.replaceByKey(
        conflict.key,
        resolveConflict(conflict, resolution, this.versionField),
      );
      this.conflict = undefined;
    }
    const retry = this.conflictRetry;
    this.conflictRetry = undefined;
    if (retry) {
      try {
        await retry();
        this.conflict = undefined;
        this.event('syncSuccess', { key: conflict?.key });
      } catch (error) {
        this.event('syncError', { error });
      }
    }
    this.requestUpdate();
  }
  // batch commit
  getChanges(): WarDataListChangeSet<WarDataListItem> {
    return diffItems(
      this.baseline ?? this.current(),
      this.current(),
      (item, i) => this.itemKeyOf(item, i),
    );
  }
  async saveChanges(): Promise<boolean> {
    if (!this.batchSyncHandler) return false;
    const changes = this.getChanges();
    if (!isDirtySet(changes)) return true;
    try {
      await this.batchSyncHandler(changes);
      this.baseline = this.current();
      this.lastDirty = false;
      this.event('dirtyChange', { dirty: false, changes: this.getChanges() });
      this.event('syncSuccess', { changes });
      this.requestUpdate();
      return true;
    } catch (error) {
      this.event('syncError', { error });
      return false;
    }
  }
  discardChanges(): void {
    if (this.baseline) this.items = this.baseline;
    this.history?.clear();
    this.markDirtyState();
  }
  // history
  undo(): boolean {
    const entry = this.history?.undo();
    if (entry)
      this.event('historyChange', {
        canUndo: this.canUndo,
        canRedo: this.canRedo,
        label: entry.label,
        action: 'undo',
      });
    return !!entry;
  }
  redo(): boolean {
    const entry = this.history?.redo();
    if (entry)
      this.event('historyChange', {
        canUndo: this.canUndo,
        canRedo: this.canRedo,
        label: entry.label,
        action: 'redo',
      });
    return !!entry;
  }
  beginTransaction(label?: string): void {
    this.ensureHistory().begin(label);
  }
  endTransaction(): void {
    this.history?.end();
    this.event('historyChange', {
      canUndo: this.canUndo,
      canRedo: this.canRedo,
    });
  }
  clearHistory(): void {
    this.history?.clear();
    this.event('historyChange', { canUndo: false, canRedo: false });
  }
  private get historyEnabled(): boolean {
    return this.historyLimit > 0;
  }
  // editing
  isEditing(key?: WarDataListKey): boolean {
    return key === undefined ? !!this.editing : this.editing?.key === key;
  }
  get draftItem(): WarDataListItem {
    return this.editing ? this.editing.draft : undefined;
  }
  beginEdit(key: WarDataListKey, field?: string): boolean {
    if (!this.editable) return false;
    const item = this.findByKey(key);
    if (item === undefined || typeof item !== 'object') return false;
    if (this.editing && this.editing.key !== key && !this.finishEdit())
      return false;
    const detail = {
      key,
      item,
      cancelable: true,
      defaultPrevented: false,
      preventDefault() {
        this.defaultPrevented = true;
      },
    };
    this.event('itemEditStart', detail);
    if (detail.defaultPrevented) return false;
    this.editing = {
      key,
      draft: { ...(item as Record<string, unknown>) },
      original: item,
      isNew: false,
      field,
      errors: {},
      pending: false,
    };
    this.requestUpdate();
    void this.updateComplete.then(() =>
      this.shadowRoot
        ?.querySelector<HTMLElement>(
          '.editor input, .editor textarea, .editor select',
        )
        ?.focus(),
    );
    return true;
  }
  /** Commits the active edit when valid; resolves false when validation fails. */
  async commitEdit(): Promise<boolean> {
    const edit = this.editing;
    if (!edit) return false;
    this.validateAbort?.abort();
    const controller = new AbortController();
    this.validateAbort = controller;
    edit.pending = true;
    this.event('validationPending', { key: edit.key, pending: true });
    this.requestUpdate();
    const errors = await validateAll(
      edit.draft,
      this.validators,
      controller.signal,
    );
    if (controller.signal.aborted || this.editing !== edit) return false;
    edit.pending = false;
    edit.errors = errors;
    this.event('validationPending', { key: edit.key, pending: false });
    if (Object.keys(errors).length) {
      this.event('itemValidationError', { key: edit.key, errors });
      this.requestUpdate();
      return false;
    }
    const next = edit.draft as WarDataListItem;
    const index = this.current().findIndex(
      (item, i) => this.itemKeyOf(item, i) === edit.key,
    );
    this.editing = undefined;
    if (edit.isNew) {
      this.event('itemEditCommit', { key: edit.key, item: next, isNew: true });
      this.event('itemAdded', { key: edit.key, item: next, index });
      this.applyList(
        this.current().map((item, i) => (i === index ? next : item)),
        'Add item',
        { type: 'add', key: edit.key, item: next },
      );
    } else {
      this.event('itemEditCommit', {
        key: edit.key,
        item: next,
        previous: edit.original,
        isNew: false,
      });
      this.applyList(
        this.current().map((item, i) => (i === index ? next : item)),
        'Edit item',
        { type: 'update', key: edit.key, item: next },
      );
    }
    this.editAnnouncement = 'Saved';
    this.requestUpdate();
    return true;
  }
  private finishEdit(): boolean {
    const edit = this.editing;
    if (!edit) return true;
    if (Object.keys(validateSync(edit.draft, this.validators).errors).length)
      return false;
    void this.commitEdit();
    return true;
  }
  cancelEdit(): void {
    const edit = this.editing;
    if (!edit) return;
    this.validateAbort?.abort();
    this.editing = undefined;
    if (edit.isNew && this.removeOnCancelIfNew)
      this.items = this.current().filter(
        (item, i) => this.itemKeyOf(item, i) !== edit.key,
      );
    this.event('itemEditCancel', { key: edit.key, isNew: edit.isNew });
    this.requestUpdate();
  }
  validateItem(item?: WarDataListItem): WarDataListValidationErrors {
    const target = item ?? this.editing?.draft;
    return validateSync(target, this.validators).errors;
  }
  private setDraftField(field: string, value: unknown): void {
    const edit = this.editing;
    if (!edit) return;
    edit.draft = writePath(edit.draft, field, value);
    if (this.validateOn === 'input') this.liveValidate(field);
    this.requestUpdate();
  }
  private liveValidate(field: string): void {
    const edit = this.editing;
    if (!edit) return;
    const { errors, asyncFields } = validateSync(edit.draft, this.validators, [
      field,
    ]);
    if (errors[field]) edit.errors = { ...edit.errors, [field]: errors[field] };
    else {
      const rest = { ...edit.errors };
      delete rest[field];
      edit.errors = rest;
    }
    if (!asyncFields.includes(field) || errors[field]) return;
    clearTimeout(this.validateTimer);
    this.validateAbort?.abort();
    const controller = new AbortController();
    this.validateAbort = controller;
    edit.pending = true;
    this.event('validationPending', { key: edit.key, pending: true });
    this.validateTimer = setTimeout(() => {
      void validateAll(
        edit.draft,
        this.validators && { [field]: this.validators[field]! },
        controller.signal,
      ).then((result) => {
        if (controller.signal.aborted || this.editing !== edit) return;
        edit.pending = false;
        if (result[field])
          edit.errors = { ...edit.errors, [field]: result[field] };
        this.event('validationPending', { key: edit.key, pending: false });
        this.requestUpdate();
      });
    }, this.asyncDebounceMs);
    this.requestUpdate();
  }
  private editorView(row: Row): WarDataListTemplateResult | string {
    const edit = this.editing!;
    const commit = () => void this.commitEdit();
    const cancel = () => this.cancelEdit();
    if (this.editTemplate)
      return this.editTemplate(edit.draft, {
        key: row.key,
        errors: edit.errors,
        pending: edit.pending,
        isNew: edit.isNew,
        commit,
        cancel,
        setField: (field, value) => this.setDraftField(field, value),
      });
    const field =
      edit.field ??
      (typeof this.editField === 'string'
        ? this.editField
        : typeof this.textField === 'string'
          ? this.textField
          : 'name');
    const message = edit.errors[field];
    return html`<span class="editor" part="editor">
      <input
        type="text"
        aria-label=${`Edit ${field}`}
        aria-invalid=${message ? 'true' : 'false'}
        .value=${toText(readPath(edit.draft, field))}
        @input=${(event: Event) => this.setDraftField(field, (event.target as HTMLInputElement).value)}
        @blur=${() => {
          if (this.validateOn === 'blur') this.liveValidate(field);
        }}
        @keydown=${(event: KeyboardEvent) => {
          event.stopPropagation();
          if (event.key === 'Enter') {
            event.preventDefault();
            commit();
          } else if (event.key === 'Escape') {
            event.preventDefault();
            cancel();
          }
        }}
      />
      ${edit.pending ? html`<span class="edit-pending" role="status">Validating</span>` : nothing}
      ${message ? (this.errorTemplate ? html`<span class="edit-error" role="alert">${message}</span>` : html`<span class="edit-error" role="alert">${message}</span>`) : nothing}
    </span>`;
  }
  // add, insert, delete
  addItem(
    initial?: Partial<Record<string, unknown>>,
    position?: 'start' | 'end',
  ): WarDataListKey | undefined {
    const at =
      (position ?? this.addPosition) === 'start' ? 0 : this.current().length;
    return this.insertItem(at, initial);
  }
  /** Inserts a new item at an index and opens it for editing. */
  insertItem(
    index: number,
    initial?: Partial<Record<string, unknown>>,
  ): WarDataListKey | undefined {
    if (this.editing && !this.finishEdit()) return undefined;
    const made = {
      ...(this.newItemFactory?.() ?? {}),
      ...(initial ?? {}),
    } as Record<string, unknown>;
    const detail = {
      item: made,
      index,
      defaultPrevented: false,
      preventDefault() {
        this.defaultPrevented = true;
      },
    };
    this.event('itemAdding', detail);
    if (detail.defaultPrevented) return undefined;
    const item = made as WarDataListItem;
    const list = insertAt(this.current(), index, item);
    const key = this.itemKeyOf(
      item,
      Math.min(Math.max(0, index), list.length - 1),
    );
    this.items = list;
    this.editing = {
      key,
      draft: { ...made },
      original: item,
      isNew: true,
      errors: {},
      pending: false,
    };
    this.requestUpdate();
    void this.updateComplete.then(() =>
      this.shadowRoot
        ?.querySelector<HTMLElement>(
          '.editor input, .editor textarea, .editor select',
        )
        ?.focus(),
    );
    return key;
  }
  /** Deletes items; asks the confirmation callback first and offers an undo window. */
  async deleteItems(keys: WarDataListKey[]): Promise<boolean> {
    if (!keys.length) return false;
    const detail = {
      keys,
      defaultPrevented: false,
      preventDefault() {
        this.defaultPrevented = true;
      },
    };
    this.event('itemsDeleting', detail);
    if (detail.defaultPrevented) return false;
    if (
      typeof this.deleteConfirmation === 'function' &&
      !(await this.deleteConfirmation(keys))
    )
      return false;
    const set = new Set(keys);
    const before = this.current();
    const removed = before.filter((item, i) =>
      set.has(this.itemKeyOf(item, i)),
    );
    const next = before.filter((item, i) => !set.has(this.itemKeyOf(item, i)));
    this.applyList(next, 'Delete items', { type: 'delete', keys });
    this.selectedKeys = this.selectedKeys.filter((key) => !set.has(key));
    this.event('itemsDeleted', { keys, items: removed });
    if (this.undoToastMs > 0) {
      clearTimeout(this.undoToast?.timer);
      this.undoToast = {
        keys,
        timer: setTimeout(() => {
          this.undoToast = undefined;
          this.requestUpdate();
        }, this.undoToastMs),
      };
    }
    this.editAnnouncement = `${keys.length} deleted`;
    this.requestUpdate();
    return true;
  }
  private undoToastView() {
    if (!this.undoToast) return nothing;
    return html`<div class="undo-toast" role="status">
      ${this.undoToast.keys.length} deleted
      <button
        type="button"
        @click=${() => {
          clearTimeout(this.undoToast?.timer);
          this.undoToast = undefined;
          this.undo();
          this.requestUpdate();
        }}
      >
        Undo
      </button>
    </div>`;
  }
  // moving
  /** Moves an item to an index; the order change fires itemReorder. */
  moveItem(key: WarDataListKey, toIndex: number): boolean {
    const list = this.current();
    const from = list.findIndex((item, i) => this.itemKeyOf(item, i) === key);
    if (from < 0) return false;
    const to = Math.min(Math.max(0, toIndex), list.length - 1);
    if (to === from) return false;
    const verdict = evaluateDrop(
      [list[from]!],
      to,
      { canDrop: this.canDrop, maxItems: undefined, currentCount: list.length },
      undefined,
      true,
    );
    if (!verdict.allowed) {
      this.event('dropRejected', {
        key,
        reason: verdict.reason,
        message: verdict.message ?? this.rejectionMessage,
      });
      return false;
    }
    this.applyList(moveInArray(list, from, to), 'Move item', {
      type: 'move',
      key,
      item: list[from],
    });
    this.event('itemReorder', { key, from, to, item: list[from] });
    this.editAnnouncement =
      this.announcements?.({ key, from, to, total: list.length }) ??
      `Moved to position ${to + 1} of ${list.length}`;
    void this.updateComplete.then(() => this.focusItem(key));
    return true;
  }
  private editorKeys(event: KeyboardEvent, row: Row): boolean {
    const mod = event.ctrlKey || event.metaKey;
    if (this.historyEnabled && mod && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      if (event.shiftKey) this.redo();
      else this.undo();
      return true;
    }
    if (this.historyEnabled && mod && event.key.toLowerCase() === 'y') {
      event.preventDefault();
      this.redo();
      return true;
    }
    if (
      this.keyboardMove &&
      event.altKey &&
      (event.key === 'ArrowUp' || event.key === 'ArrowDown')
    ) {
      event.preventDefault();
      this.moveItem(row.key, row.index + (event.key === 'ArrowUp' ? -1 : 1));
      return true;
    }
    if (this.editable) {
      const trigger = this.editTrigger;
      if (
        event.key === 'F2' ||
        (trigger === 'enter' && event.key === 'Enter')
      ) {
        event.preventDefault();
        this.beginEdit(row.key);
        return true;
      }
      if (event.key === this.deleteKey && !this.editing) {
        event.preventDefault();
        const keys =
          this.isSelected(row.key) && this.selectedKeys.length
            ? [...this.selectedKeys]
            : [row.key];
        void this.deleteItems(keys);
        return true;
      }
      if (this.insertShortcuts && mod && event.key === 'Enter') {
        event.preventDefault();
        this.insertItem(row.index + (event.shiftKey ? 0 : 1));
        return true;
      }
    }
    return false;
  }
  // drag and drop
  private rowRects(): { top: number; bottom: number }[] {
    return [
      ...(this.shadowRoot?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? []),
    ].map((el) => {
      const rect = el.getBoundingClientRect();
      return { top: rect.top, bottom: rect.bottom };
    });
  }
  private onDragStart(event: DragEvent, row: Row): void {
    if (!this.reorderable && !this.dragGroup) return;
    if (this.dragHandle && !this.handleDrag) {
      event.preventDefault();
      return;
    }
    if (this.canDragItem && !this.canDragItem(row.item, row.index)) {
      event.preventDefault();
      return;
    }
    const keys =
      this.multiDrag && this.isSelected(row.key) && this.selectedKeys.length > 1
        ? [...this.selectedKeys]
        : [row.key];
    const indexes = keys
      .map((key) =>
        this.current().findIndex((item, i) => this.itemKeyOf(item, i) === key),
      )
      .filter((i) => i >= 0);
    this.dragState = {
      keys,
      from: indexes,
      group: this.dragGroup,
      source: this,
    };
    WarDataList.activeDrag = this.dragState;
    const items = indexes.map((i) => this.current()[i]);
    const transfer = event.dataTransfer;
    if (transfer) {
      transfer.effectAllowed = 'copyMove';
      transfer.setData('application/x-war-data-list', JSON.stringify(keys));
      for (const format of this.dragExportFormats ?? [])
        transfer.setData(
          format === 'json'
            ? 'application/json'
            : format === 'csv'
              ? 'text/csv'
              : 'text/plain',
          exportItems(
            items,
            format,
            typeof this.textField === 'string' ? this.textField : 'name',
          ),
        );
    }
    this.event('dragStart', { keys });
    this.requestUpdate();
  }
  private onDragOver(event: DragEvent): void {
    const session = WarDataList.activeDrag;
    const external = !session && this.acceptExternal;
    if (!session && !external) return;
    if (
      session &&
      session.source !== this &&
      !(this.dragGroup && session.group === this.dragGroup)
    )
      return;
    const slot = dropSlot(event.clientY, this.rowRects());
    const index = slot?.index ?? 0;
    const items = session
      ? session.from.map((i) => session.source.current()[i])
      : [];
    const verdict = evaluateDrop(
      items,
      index,
      {
        canDrop: this.canDrop,
        maxItems: this.maxItems,
        acceptGroups: this.dragGroup ? [this.dragGroup] : undefined,
        currentCount: this.current().length,
      },
      session?.group,
      session?.source === this,
    );
    this.dropState = {
      index,
      allowed: verdict.allowed,
      message: verdict.allowed
        ? undefined
        : (verdict.message ?? this.rejectionMessage),
    };
    if (verdict.allowed) {
      event.preventDefault();
      if (event.dataTransfer)
        event.dataTransfer.dropEffect =
          session?.source === this ? 'move' : this.dropEffect;
    }
    this.event('dragOver', { index, allowed: verdict.allowed });
    if (this.autoScroll) this.scrollWhileDragging(event.clientY);
    this.requestUpdate();
  }
  private scrollWhileDragging(pointerY: number): void {
    const scroller = this.scroller();
    if (!scroller) return;
    const rect = scroller.getBoundingClientRect();
    const delta = autoScrollDelta(
      pointerY,
      rect,
      this.autoScrollEdgePx,
      this.autoScrollMaxSpeed,
    );
    clearInterval(this.autoScrollTimer);
    if (!delta) return;
    this.autoScrollTimer = setInterval(() => {
      scroller.scrollTop += delta;
    }, 16);
    setTimeout(() => clearInterval(this.autoScrollTimer), 120);
  }
  private onDrop(event: DragEvent): void {
    const session = WarDataList.activeDrag;
    const drop = this.dropState;
    this.dropState = undefined;
    clearInterval(this.autoScrollTimer);
    if (!drop?.allowed) {
      if (drop)
        this.event('dropRejected', {
          index: drop.index,
          message: drop.message,
        });
      this.requestUpdate();
      return;
    }
    event.preventDefault();
    if (session && session.source === this) {
      const list = this.current();
      const next = moveMany(list, session.from, drop.index);
      const moved = session.from.map((i) => list[i]);
      this.applyList(
        next,
        session.from.length > 1 ? 'Move items' : 'Move item',
        { type: 'move', keys: session.keys },
      );
      this.event(session.from.length > 1 ? 'itemsReorder' : 'itemReorder', {
        keys: session.keys,
        key: session.keys[0],
        from: session.from[0],
        to: next.indexOf(moved[0]),
        items: moved,
      });
      this.editAnnouncement = `Moved ${session.keys.length} item${session.keys.length > 1 ? 's' : ''}`;
    } else if (session) {
      const source = session.source;
      const result = transferItems(
        source.current(),
        this.current(),
        session.keys as (string | number)[],
        (item, i) => source.itemKeyOf(item, i),
        {
          at: drop.index,
          transform: this.transformOnTransfer,
          maxItems: this.maxItems,
          copy: this.dropEffect === 'copy',
        },
      );
      this.applyList(result.target, 'Transfer in', {
        type: 'transfer-in',
        keys: session.keys,
      });
      if (this.dropEffect !== 'copy')
        source.applyList(result.source, 'Transfer out', {
          type: 'transfer-out',
          keys: session.keys,
        });
      source.event('itemTransferOut', {
        keys: session.keys,
        items: result.moved,
      });
      this.event('itemTransferIn', {
        keys: session.keys,
        items: result.moved,
        index: drop.index,
      });
      if (result.rejected.length)
        this.event('dropRejected', {
          reason: 'max',
          count: result.rejected.length,
        });
    } else if (event.dataTransfer && this.acceptExternal) {
      const items = parseExternalDrop<WarDataListItem>(
        event.dataTransfer,
        this.externalDropParser,
      );
      if (items.length) {
        this.applyList(
          insertAt(this.current(), drop.index, items[0]).concat(items.slice(1)),
          'External drop',
          { type: 'external', keys: [] },
        );
        this.event('externalDrop', { items, index: drop.index });
      }
    }
    WarDataList.activeDrag = undefined;
    this.dragState = undefined;
    this.requestUpdate();
  }
  private onDragEnd(): void {
    this.dragState = undefined;
    this.dropState = undefined;
    WarDataList.activeDrag = undefined;
    clearInterval(this.autoScrollTimer);
    this.event('dragEnd', {});
    this.requestUpdate();
  }
  private dropIndicatorFor(row: Row) {
    if (
      !this.dropState ||
      !this.dropIndicator ||
      this.dropState.index !== row.index
    )
      return nothing;
    return (
      this.dropIndicatorTemplate?.({
        index: row.index,
        allowed: this.dropState.allowed,
      }) ??
      html`<div
        class=${`drop-indicator ${this.dropState.allowed ? 'allowed' : 'denied'}`}
        role="presentation"
      ></div>`
    );
  }
  /** Moves the selected keys (or all) to the paired list. */
  moveSelected(): number {
    return this.moveToPair(this.selectedKeys);
  }
  moveAll(): number {
    return this.moveToPair(
      this.current().map((item, i) => this.itemKeyOf(item, i)),
    );
  }
  private moveToPair(keys: WarDataListKey[]): number {
    const pair = this.transferPair;
    if (!pair || !keys.length) return 0;
    const result = transferItems(
      this.current(),
      pair.current(),
      keys as (string | number)[],
      (item, i) => this.itemKeyOf(item, i),
      { transform: this.transformOnTransfer, maxItems: pair.maxItems },
    );
    if (!result.moved.length) return 0;
    this.applyList(result.source, 'Transfer out', {
      type: 'transfer-out',
      keys,
    });
    pair.applyList(result.target, 'Transfer in', { type: 'transfer-in', keys });
    this.selectedKeys = [];
    this.event('transferChange', {
      keys,
      direction: 'out',
      count: result.moved.length,
    });
    pair.event('transferChange', {
      keys,
      direction: 'in',
      count: result.moved.length,
    });
    return result.moved.length;
  }
  private conflictView() {
    if (!this.conflict) return nothing;
    const conflict = this.conflict;
    return (
      this.conflictTemplate?.(
        conflict,
        (resolution) => void this.retrySync(resolution),
      ) ??
      html`<div class="conflict" role="alert">
        Conflict on item ${String(conflict.key)}
        <button type="button" @click=${() => void this.retrySync('keep-local')}>
          Keep mine
        </button>
        <button
          type="button"
          @click=${() => void this.retrySync('keep-server')}
        >
          Keep server
        </button>
        <button type="button" @click=${() => void this.retrySync('merge')}>
          Merge
        </button>
      </div>`
    );
  }
  // ---- A06 paging, virtualization and scrolling ----
  private localLimit = 0;
  private localBatching(): boolean {
    return (
      !this.dataProvider &&
      (this.pagingMode === 'loadMore' || this.pagingMode === 'infinite') &&
      this.pageSize > 0
    );
  }
  /** Current 1-based page and derived paging information. */
  getPageInfo(): {
    page: number;
    pageSize: number;
    pageCount: number;
    total: number;
    from: number;
    to: number;
  } {
    const total = this.unfilteredCount;
    const size = this.pageSize > 0 ? this.pageSize : total || 1;
    const page = clampPage(this.page ?? 1, total, size);
    const range = rangeSummary(page, size, total);
    return {
      page,
      pageSize: size,
      pageCount: pageCount(total, size),
      total,
      from: range.from,
      to: range.to,
    };
  }
  goToPage(page: number): void {
    if (this.pagingMode !== 'pages') return;
    const info = this.getPageInfo();
    const next = clampPage(page, info.total, info.pageSize);
    if (next === info.page) return;
    this.page = next;
    this.event('pageChange', {
      page: next,
      previousPage: info.page,
      pageSize: info.pageSize,
    });
    this.persistPaging();
    this.dirty = true;
    this.forceAll = true;
    this.requestUpdate();
    void this.updateComplete.then(() => this.scrollToTop());
  }
  nextPage(): void {
    this.goToPage(this.getPageInfo().page + 1);
  }
  previousPage(): void {
    this.goToPage(this.getPageInfo().page - 1);
  }
  setPageSize(size: number): void {
    if (!(size > 0) || size === this.pageSize) return;
    const info = this.getPageInfo();
    const first = (info.page - 1) * info.pageSize;
    const previous = this.pageSize;
    this.pageSize = size;
    this.page = pageForFirstItem(first, size);
    this.event('pageSizeChange', {
      pageSize: size,
      previousPageSize: previous,
      page: this.page,
    });
    this.persistPaging();
    this.dirty = true;
    this.forceAll = true;
    this.requestUpdate();
  }
  private pagerView(position: 'top' | 'bottom') {
    if (this.pagingMode !== 'pages') return nothing;
    if (this.pagerPosition !== 'both' && this.pagerPosition !== position)
      return nothing;
    const info = this.getPageInfo();
    const labels = this.pagerLabels ?? {};
    const options = this.pageSizeOptions ?? [10, 20, 50, 100];
    return html`<nav
      class="pager"
      part="pager"
      aria-label=${labels.page ?? 'Pagination'}
    >
      ${
        this.showRangeSummary
          ? html`<span class="range-summary" role="status"
              >${formatRangeSummary(
                { from: info.from, to: info.to, total: info.total },
                this.rangeSummaryTemplate,
                this.groupLocale,
              )}</span
            >`
          : nothing
      }
      <button
        type="button"
        ?disabled=${info.page <= 1}
        @click=${() => this.previousPage()}
      >
        ${labels.previous ?? 'Previous'}
      </button>
      ${pagerButtons(info.page, info.pageCount, this.pagerMaxButtons).map(
        (button) =>
          button.type === 'ellipsis'
            ? html`<span class="ellipsis" aria-hidden="true">…</span>`
            : html`<button
                type="button"
                aria-current=${button.current ? 'page' : nothing}
                aria-label=${`Page ${button.page}`}
                @click=${() => this.goToPage(button.page!)}
              >
                ${button.page}
              </button>`,
      )}
      <button
        type="button"
        ?disabled=${info.page >= info.pageCount}
        @click=${() => this.nextPage()}
      >
        ${labels.next ?? 'Next'}
      </button>
      ${
        this.showPageSizeSelector
          ? html`<label
              >${labels.pageSize ?? 'Per page'}
              <select
                @change=${(event: Event) => this.setPageSize(Number((event.target as HTMLSelectElement).value))}
              >
                ${options.map((option) => html`<option value=${option} ?selected=${option === info.pageSize}>${option}</option>`)}
              </select></label
            >`
          : nothing
      }
      ${
        this.showPageJump
          ? html`<label
              >${labels.jump ?? 'Go to page'}
              <input
                type="number"
                min="1"
                max=${info.pageCount}
                .value=${String(info.page)}
                @change=${(event: Event) => this.goToPage(Number((event.target as HTMLInputElement).value))}
            /></label>`
          : nothing
      }
    </nav>`;
  }
  // scrolling
  private scroller(): HTMLElement | null {
    return this.shadowRoot?.querySelector<HTMLElement>('.scroller') ?? null;
  }
  /** Scrolls an item (by key or index) into view; resolves false when it does not exist. */
  scrollToItem(
    target: WarDataListKey | number,
    options: WarDataListScrollOptions = {},
  ): boolean {
    const byKey = this.rows.findIndex((row) => row.key === target);
    const index =
      byKey >= 0
        ? byKey
        : typeof target === 'number' && target >= 0 && target < this.rows.length
          ? target
          : -1;
    if (index < 0) return false;
    if (this.virtualize && !this.rangeMode)
      this.viewportStart = Math.max(
        0,
        index - Math.floor(this.viewportCount / 2),
      );
    const reach = () => {
      const element = this.shadowRoot?.querySelector<HTMLElement>(
        `[data-index="${index}"]`,
      );
      const scroller = this.scroller();
      if (!element || !scroller) return;
      const top =
        element.getBoundingClientRect().top -
        scroller.getBoundingClientRect().top +
        scroller.scrollTop;
      const size = element.getBoundingClientRect().height;
      const view = scroller.clientHeight;
      const align = options.align ?? 'start';
      let next = top;
      if (align === 'center') next = top - (view - size) / 2;
      else if (align === 'end') next = top + size - view;
      else if (align === 'auto') {
        if (top < scroller.scrollTop) next = top;
        else if (top + size > scroller.scrollTop + view)
          next = top + size - view;
        else next = scroller.scrollTop;
      }
      scroller.scrollTo?.({
        top: Math.max(0, next + (options.offset ?? 0)),
        behavior: options.behavior ?? 'auto',
      });
      if (options.highlight) {
        element.setAttribute('data-highlight', 'true');
        setTimeout(() => element.removeAttribute('data-highlight'), 1200);
      }
      this.event('scrollTargetReached', { key: this.rows[index]!.key, index });
    };
    this.requestUpdate();
    void this.updateComplete.then(reach);
    return true;
  }
  scrollToIndex(index: number, options?: WarDataListScrollOptions): boolean {
    return this.scrollToItem(index, options);
  }
  scrollToTop(behavior: ScrollBehavior = 'auto'): void {
    this.scroller()?.scrollTo?.({ top: 0, behavior });
  }
  scrollToBottom(behavior: ScrollBehavior = 'auto'): void {
    const scroller = this.scroller();
    scroller?.scrollTo?.({ top: scroller.scrollHeight, behavior });
  }
  getScrollState(): WarDataListScrollState {
    const scroller = this.scroller();
    const top = scroller?.scrollTop ?? 0;
    const first = [
      ...(this.shadowRoot?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? []),
    ].find(
      (element) =>
        element.getBoundingClientRect().bottom >
        (scroller?.getBoundingClientRect().top ?? 0),
    );
    const index = Number(first?.dataset['index'] ?? 0);
    const row = this.rows[index];
    return {
      version: 1,
      anchorKey: row?.key,
      anchorIndex: index,
      anchorOffset:
        first && scroller
          ? scroller.getBoundingClientRect().top -
            first.getBoundingClientRect().top
          : 0,
      scrollTop: top,
      page: this.pagingMode === 'pages' ? this.page : undefined,
    };
  }
  /** Restores a state object or its serialized string. */
  restoreScrollState(state: WarDataListScrollState | string): boolean {
    const parsed = typeof state === 'string' ? parseScrollState(state) : state;
    if (!parsed) return false;
    if (parsed.page !== undefined && this.pagingMode === 'pages')
      this.goToPage(parsed.page);
    void this.updateComplete.then(() => {
      const row =
        parsed.anchorKey === undefined
          ? undefined
          : this.byKey.get(parsed.anchorKey);
      if (row)
        this.scrollToItem(row.key, {
          align: 'start',
          offset: parsed.anchorOffset,
        });
      else this.scroller()?.scrollTo?.({ top: parsed.scrollTop });
      this.event('scrollRestored', { state: parsed, exact: !!row });
    });
    return true;
  }
  serializeScrollState(): string {
    const { version, ...rest } = this.getScrollState();
    void version;
    return serializeScrollState(rest);
  }
  /** Serialized pager state for deep links, for example `page=3&pageSize=25`. */
  serializePagingState(): string {
    return serializePagingState(
      { page: this.page, pageSize: this.pageSize || undefined },
      this.pagingUrlSync?.paramNames,
    );
  }
  applyPagingState(query: string): void {
    const state = parsePagingState(query, this.pagingUrlSync?.paramNames, {
      pageSizes: this.pageSizeOptions,
    });
    if (state.pageSize) this.pageSize = state.pageSize;
    if (state.page) this.page = state.page;
    this.dirty = true;
    this.forceAll = true;
    this.requestUpdate();
    this.event('urlStateApplied', state);
  }
  private persistPaging(): void {
    if (!this.pagingUrlSync || typeof history === 'undefined') return;
    try {
      const url = new URL(globalThis.location.href);
      const names = this.pagingUrlSync.paramNames ?? {};
      for (const name of [names.page ?? 'page', names.pageSize ?? 'pageSize'])
        url.searchParams.delete(name);
      const query = this.serializePagingState();
      for (const [key, value] of new URLSearchParams(query))
        url.searchParams.set(key, value);
      history[
        this.pagingUrlSync.historyMode === 'push' ? 'pushState' : 'replaceState'
      ](history.state, '', url);
    } catch {
      /* history may be unavailable */
    }
  }
  /** Whether the viewport sits at the bottom, with the unseen-item counter. */
  get atBottom(): boolean {
    return this.atBottomState;
  }
  get unseenCount(): number {
    return this.unseen;
  }
  private trackBottom(): void {
    const scroller = this.scroller();
    if (!scroller) return;
    const bottom =
      scroller.scrollHeight - (scroller.scrollTop + scroller.clientHeight) <=
      this.atBottomThreshold;
    if (bottom !== this.atBottomState) {
      this.atBottomState = bottom;
      if (bottom) this.unseen = 0;
      this.event('atBottomChange', { atBottom: bottom });
      this.requestUpdate();
    }
  }
  private followUpdated(): void {
    const count = this.rows.length;
    const added = count - this.lastItemCount;
    this.lastItemCount = count;
    if (!this.followOutput || added <= 0 || this.lastItemCount === added)
      return;
    if (this.atBottomState)
      this.scrollToBottom(this.followOutput === 'smooth' ? 'smooth' : 'auto');
    else {
      this.unseen += added;
      this.requestUpdate();
    }
  }
  private newItemsIndicator() {
    if (!this.followOutput || this.atBottomState || this.unseen <= 0)
      return nothing;
    return html`<button
      type="button"
      class="new-items"
      @click=${() => {
        this.unseen = 0;
        this.scrollToBottom('smooth');
      }}
    >
      ${this.newItemsIndicatorTemplate?.(this.unseen) ?? `${this.unseen} new`}
    </button>`;
  }
  // ---- A05 grouping, sections and hierarchy ----
  private warnGrouping(message: string): void {
    if ((import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV)
      console.warn(`WarDataList: ${message}`);
  }
  private groupActive(): boolean {
    const spec = this.groupBy;
    return Array.isArray(spec) ? spec.length > 0 : !!spec;
  }
  private treeActive(): boolean {
    return !!(this.treeChildren || this.treeParentField);
  }
  private markGrouping(): void {
    this.dirty = true;
    this.forceAll = true;
    this.requestUpdate();
    this.persistGrouping();
  }
  private groupItems(base: WarDataListItem[]): WarDataListItem[] {
    const groups = buildGroups(base, {
      groupBy: this.groupBy,
      field: (item, name, index) => this.fieldAccessor(item, name, index),
      emptyLabel: this.emptyGroupLabel,
      order: this.groupOrder,
      comparator: this.groupComparator,
      itemComparator: this.itemComparator,
      emptyPosition: this.emptyGroupPosition,
      locale: this.groupLocale,
      collation: this.groupCollation,
      labelFor: this.groupHeaderLabel
        ? (key, field) => this.groupHeaderLabel?.(key, field)
        : undefined,
      warn: (message) => this.warnGrouping(message),
    });
    this.groupTree = groups;
    const flat = flatGroups(groups);
    const fresh = flat.filter((group) => !this.seenGroups.has(group.id));
    if (fresh.length) {
      const initial = initialCollapsed(groups, this.groupInitialCollapse);
      for (const group of fresh) {
        this.seenGroups.add(group.id);
        if (initial.has(group.id)) this.collapsedGroups.add(group.id);
      }
    }
    this.plan = planGroups(groups, this.collapsedGroups);
    const ids = groups.map((group) => group.id).join('|');
    if (ids !== this.lastGroupIds) {
      this.lastGroupIds = ids;
      this.event('groupsChange', {
        keys: groups.map((group) => group.key),
        groups: flat.map((group) => ({
          id: group.id,
          key: group.key,
          label: group.label,
          level: group.level,
          count: group.count,
        })),
      });
    }
    return this.plan
      .filter((entry) => entry.type === 'item')
      .map((entry) => base[(entry as { index: number }).index]!);
  }
  private treeItems(base: WarDataListItem[]): WarDataListItem[] {
    const childrenField = this.treeChildren;
    const parentField = this.treeParentField;
    const filtered =
      this.executionMode === 'client' &&
      !this.dataProvider &&
      (this.queryActive() || !!this.facets?.length);
    const source = filtered ? this.rawItems : base;
    let roots = buildTree(source, {
      getKey: (item, index) => this.getKey(item, index),
      childrenOf: childrenField
        ? (item) => {
            const value =
              typeof childrenField === 'function'
                ? childrenField(item)
                : this.fieldAccessor(item, childrenField);
            return Array.isArray(value) ? value : undefined;
          }
        : undefined,
      parentOf: parentField
        ? (item) => {
            const value = this.fieldAccessor(item, parentField);
            return isEmptyKey(value) ? undefined : (value as string | number);
          }
        : undefined,
      hasChildren: this.treeHasChildren,
      loaded: this.loadedChildren,
      maxDepth: this.treeMaxDepth,
      warn: (message) => this.warnGrouping(message),
    });
    let expanded: Set<WarDataListKey> = this.expandedNodes;
    if (!this.treeInitialised && roots.length) {
      this.treeInitialised = true;
      for (const key of expandToLevel(roots, this.defaultExpandLevel))
        this.expandedNodes.add(key);
    }
    this.matchedKeys = new Set();
    if (filtered) {
      const everything: unknown[] = [];
      const collect = (list: WarDataListTreeNode[]) =>
        list.forEach((node) => {
          everything.push(node.item);
          collect(node.children);
        });
      collect(roots);
      const hits = new Set(this.runQuery(everything));
      const result = filterTree(
        roots,
        (item) => hits.has(item),
        this.treeFilterKeepDescendants,
      );
      roots = result.nodes;
      this.matchedKeys = result.matched;
      expanded = new Set([...expanded, ...result.ancestors]);
    }
    this.treeRoots = roots;
    const visible = flattenTree(roots, expanded);
    this.treeIndex = new Map(visible.map((node) => [node.key, node]));
    return visible.map((node) => node.item);
  }
  private buildDisplay(): void {
    if (!this.plan) {
      this.display = undefined;
      return;
    }
    let at = 0;
    this.display = this.plan.map((entry) =>
      entry.type === 'header'
        ? entry
        : { type: 'row' as const, row: this.rows[at++]! },
    );
  }
  /** Ordered groups with ids, labels and counts. */
  getGroups(): WarDataListGroup[] {
    return this.groupTree;
  }
  isGroupCollapsed(id: string): boolean {
    return this.collapsedGroups.has(id);
  }
  toggleGroup(id: string, collapsed?: boolean): void {
    const next = collapsed ?? !this.collapsedGroups.has(id);
    if (next === this.collapsedGroups.has(id)) return;
    if (next) this.collapsedGroups.add(id);
    else this.collapsedGroups.delete(id);
    const group = flatGroups(this.groupTree).find((g) => g.id === id);
    this.groupAnnouncement = `${group?.label ?? id} ${next ? 'collapsed' : 'expanded'}`;
    this.event('groupToggle', { id, key: group?.key, collapsed: next });
    this.markGrouping();
  }
  collapseAllGroups(): void {
    for (const group of flatGroups(this.groupTree))
      this.collapsedGroups.add(group.id);
    this.event('groupToggle', { id: undefined, collapsed: true });
    this.markGrouping();
  }
  expandAllGroups(): void {
    this.collapsedGroups.clear();
    this.event('groupToggle', { id: undefined, collapsed: false });
    this.markGrouping();
  }
  private groupKeys(group: WarDataListGroup): WarDataListKey[] {
    const keys: WarDataListKey[] = [];
    const walk = (g: WarDataListGroup) => {
      for (const index of g.indexes)
        keys.push(this.getKey(this.baseList[index], index));
      g.children.forEach(walk);
    };
    walk(group);
    return keys;
  }
  private groupItemsOf(group: WarDataListGroup): unknown[] {
    return this.groupKeys(group).map(
      (key) =>
        this.byKey.get(key)?.item ??
        this.baseList.find((item, i) => this.getKey(item, i) === key),
    );
  }
  /** Tri-state of a group's selection. */
  getGroupSelectionState(id: string): WarDataListTriState {
    const group = flatGroups(this.groupTree).find((g) => g.id === id);
    return group
      ? groupTriState(
          this.groupKeys(group),
          new Set(this.selectedKeys as (string | number)[]),
        )
      : 'unchecked';
  }
  toggleGroupSelection(id: string): void {
    const group = flatGroups(this.groupTree).find((g) => g.id === id);
    if (!group) return;
    const keys = this.groupKeys(group);
    if (this.getGroupSelectionState(id) === 'checked') this.deselectKeys(keys);
    else this.selectKeys(keys);
  }
  /** Tri-state of a tree node derived from its descendants (or itself for leaves). */
  getNodeSelectionState(key: WarDataListKey): WarDataListTriState {
    const node = this.findNode(key);
    if (!node) return 'unchecked';
    const leaves = node.children.length
      ? descendantKeys(node, true)
      : [node.key];
    return groupTriState(
      leaves,
      new Set(this.selectedKeys as (string | number)[]),
    );
  }
  toggleNodeSelection(key: WarDataListKey): void {
    const node = this.findNode(key);
    if (!node) return;
    const leaves = node.children.length
      ? descendantKeys(node, true)
      : [node.key];
    if (this.getNodeSelectionState(key) === 'checked')
      this.deselectKeys(leaves);
    else this.selectKeys(leaves);
  }
  private findNode(key: WarDataListKey): WarDataListTreeNode | undefined {
    const walk = (
      list: WarDataListTreeNode[],
    ): WarDataListTreeNode | undefined => {
      for (const node of list) {
        if (node.key === key) return node;
        const hit = walk(node.children);
        if (hit) return hit;
      }
      return undefined;
    };
    return walk(this.treeRoots ?? []);
  }
  isNodeExpanded(key: WarDataListKey): boolean {
    return this.expandedNodes.has(key);
  }
  toggleNode(key: WarDataListKey, expanded?: boolean): void {
    const node = this.findNode(key);
    if (!node?.hasChildren) return;
    const next = expanded ?? !this.expandedNodes.has(key);
    if (next === this.expandedNodes.has(key)) return;
    if (next) {
      this.expandedNodes.add(key);
      if (node.lazy && this.treeLoadChildren) this.loadChildren(key);
    } else this.expandedNodes.delete(key);
    this.event('nodeToggle', { key, expanded: next, item: node.item });
    this.markGrouping();
  }
  expandAllNodes(): void {
    for (const key of allTreeKeys(this.treeRoots ?? []))
      this.expandedNodes.add(key);
    this.markGrouping();
  }
  collapseAllNodes(): void {
    this.expandedNodes.clear();
    this.markGrouping();
  }
  /** Expands every ancestor of a key so it becomes visible, then scrolls to it. */
  revealKey(key: WarDataListKey): boolean {
    const path = ancestorsOf(this.treeRoots ?? [], key);
    if (!path.length && !this.findNode(key)) return false;
    path.forEach((ancestor) => this.expandedNodes.add(ancestor));
    this.markGrouping();
    void this.updateComplete.then(() => this.scrollToKey(key));
    return true;
  }
  private loadChildren(key: WarDataListKey, more = false): void {
    const node = this.findNode(key);
    const loader = this.treeLoadChildren;
    if (!node || !loader) return;
    const previous = this.childState.get(key);
    if (previous?.status === 'loading') return;
    const page = more ? (previous?.page ?? 0) + 1 : 0;
    this.childAborts.get(key)?.abort();
    const controller = new AbortController();
    this.childAborts.set(key, controller);
    this.childState.set(key, { status: 'loading', page, hasMore: false });
    this.requestUpdate();
    void Promise.resolve()
      .then(() => loader(node.item, { page, signal: controller.signal }))
      .then((result) => {
        if (controller.signal.aborted) return;
        const items = Array.isArray(result) ? result : result.items;
        const hasMore = Array.isArray(result) ? false : !!result.hasMore;
        this.loadedChildren.set(
          key,
          more ? [...(this.loadedChildren.get(key) ?? []), ...items] : items,
        );
        this.childState.set(key, { status: 'done', page, hasMore });
        this.event('childrenLoad', { key, count: items.length, page, hasMore });
        this.markGrouping();
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        this.childState.set(key, {
          status: 'error',
          error,
          page: Math.max(0, page - (more ? 1 : 0)),
          hasMore: false,
        });
        this.event('childrenError', { key, error });
        this.requestUpdate();
      });
  }
  retryChildren(key: WarDataListKey): void {
    const state = this.childState.get(key);
    this.childState.delete(key);
    this.loadChildren(
      key,
      !!state && state.page > 0 && this.loadedChildren.has(key),
    );
  }
  loadMoreChildren(key: WarDataListKey): void {
    this.loadChildren(key, true);
  }
  isDetailOpen(key: WarDataListKey): boolean {
    return this.detailOpen.has(key);
  }
  toggleDetail(key: WarDataListKey, open?: boolean): void {
    const next = open ?? !this.detailOpen.has(key);
    if (next === this.detailOpen.has(key)) return;
    if (next) this.detailOpen.add(key);
    else this.detailOpen.delete(key);
    this.event('detailToggle', { key, open: next });
    this.requestUpdate();
  }
  // ---- A05 state serialization ----
  getGroupingState(): string {
    return serializeGrouping({
      groupBy: (Array.isArray(this.groupBy)
        ? this.groupBy
        : [this.groupBy]
      ).filter((v): v is string => typeof v === 'string'),
      collapsed: [...this.collapsedGroups],
      expanded: [...this.expandedNodes] as (string | number)[],
      groupOrder: this.groupOrder,
    });
  }
  setGroupingState(state: string): boolean {
    const parsed = deserializeGrouping(state, (m) => this.warnGrouping(m));
    if (!parsed) return false;
    if (parsed.groupBy?.length)
      this.groupBy =
        parsed.groupBy.length === 1 ? parsed.groupBy[0] : parsed.groupBy;
    if (parsed.groupOrder) this.groupOrder = parsed.groupOrder;
    this.collapsedGroups = new Set(parsed.collapsed);
    this.seenGroups = new Set(parsed.collapsed);
    this.expandedNodes = new Set(parsed.expanded);
    this.treeInitialised = true;
    this.dirty = true;
    this.forceAll = true;
    this.requestUpdate();
    return true;
  }
  private groupingStore() {
    try {
      return this.stateStorage?.adapter ?? globalThis.localStorage;
    } catch {
      return undefined;
    }
  }
  private persistGrouping(): void {
    if (!this.groupingPersistKey) return;
    try {
      this.groupingStore()?.setItem(
        this.groupingPersistKey,
        this.getGroupingState(),
      );
    } catch {
      /* storage may be blocked */
    }
  }
  private restoreGrouping(): void {
    if (!this.groupingPersistKey) return;
    try {
      const text = this.groupingStore()?.getItem(this.groupingPersistKey);
      if (text) this.setGroupingState(text);
    } catch {
      /* ignore */
    }
  }
  /** Scrolls to the first group whose label starts with the letter. */
  jumpToLetter(letter: string): boolean {
    const entry = buildIndex(this.groupTree, {
      locale: this.groupLocale,
      alphabet: this.indexAlphabet,
    }).find((candidate) => candidate.letter === letter && candidate.groupId);
    if (!entry?.groupId) return false;
    const target = [
      ...(this.shadowRoot?.querySelectorAll<HTMLElement>('[data-group-id]') ??
        []),
    ].find((el) => el.dataset['groupId'] === entry.groupId);
    if (!target) return false;
    target.scrollIntoView?.({ block: 'start' });
    target.querySelector<HTMLElement>('button')?.focus();
    this.event('indexJump', { letter, groupId: entry.groupId });
    return true;
  }
  private headerId(group: WarDataListGroup): string {
    return `gh-${group.id.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
  }
  private renderGroupHeader(group: WarDataListGroup, collapsed: boolean) {
    const context: WarDataListGroupHeaderContext = {
      key: group.key,
      label: group.label,
      count: group.count,
      collapsed,
      level: group.level,
    };
    let custom: WarDataListTemplateResult | string | undefined;
    if (this.groupHeaderTemplate) {
      try {
        custom = this.groupHeaderTemplate(context);
      } catch (error) {
        this.warnGrouping(`groupHeaderTemplate threw: ${String(error)}`);
      }
    }
    let summary: WarDataListTemplateResult | string | undefined;
    if (this.groupSummary) {
      try {
        summary = this.groupSummary({
          ...context,
          items: this.groupItemsOf(group),
        });
      } catch (error) {
        this.warnGrouping(`groupSummary threw: ${String(error)}`);
      }
    }
    const id = this.headerId(group);
    const body =
      custom ?? html`<span class="group-label">${group.label}</span>`;
    const state = this.groupSelection
      ? this.getGroupSelectionState(group.id)
      : undefined;
    return html`<div
      role="heading"
      aria-level=${group.level + 2}
      class=${`group-header${this.stickyGroupHeaders ? ' sticky' : ''}`}
      id=${id}
      part="group-header"
      data-group-id=${group.id}
      data-level=${group.level}
      data-collapsed=${String(collapsed)}
      style=${styleMap({ '--_glevel': String(group.level) })}
    >
      ${
        state
          ? html`<input
              type="checkbox"
              class="group-check"
              aria-label=${`Select group ${group.label}`}
              .checked=${state === 'checked'}
              .indeterminate=${state === 'indeterminate'}
              @change=${() => this.toggleGroupSelection(group.id)}
            />`
          : nothing
      }
      ${
        this.collapsibleGroups
          ? html`<button
              type="button"
              class="group-toggle"
              aria-expanded=${String(!collapsed)}
              @click=${() => this.toggleGroup(group.id)}
              @keydown=${(event: KeyboardEvent) => this.onHeaderKey(event)}
            >
              ${body}
            </button>`
          : html`<span class="group-toggle static">${body}</span>`
      }
      ${
        this.showGroupCount
          ? html`<span class="group-count" aria-label=${`${group.count} items`}
              >${group.count}</span
            >`
          : nothing
      }
      ${summary !== undefined ? html`<span class="group-summary">${summary}</span>` : nothing}
    </div>`;
  }
  private onHeaderKey(event: KeyboardEvent): void {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const all = [
      ...(this.shadowRoot?.querySelectorAll<HTMLElement>(
        `.group-toggle, ${ITEM_SELECTOR}`,
      ) ?? []),
    ];
    const at = all.indexOf(event.currentTarget as HTMLElement);
    const next = all[at + (event.key === 'ArrowDown' ? 1 : -1)];
    if (next) {
      event.preventDefault();
      next.focus();
    }
  }
  private renderIndexBar() {
    if (!this.indexBar || !this.groupTree.length) return nothing;
    const entries = buildIndex(this.groupTree, {
      locale: this.groupLocale,
      alphabet:
        this.indexAlphabet ??
        (this.groupTree.length > 0 ? undefined : LATIN_ALPHABET),
    });
    return html`<nav class="index-bar" aria-label="Index">
      ${entries.map(
        (entry) =>
          html`<button
            type="button"
            class="index-letter"
            ?disabled=${entry.disabled}
            aria-label=${`Jump to ${entry.letter}`}
            @click=${() => this.jumpToLetter(entry.letter)}
          >
            ${entry.letter}
          </button>`,
      )}
    </nav>`;
  }
  private renderTreeAffordances(row: Row) {
    const node = row.node;
    if (!node) return nothing;
    const expanded = this.expandedNodes.has(row.key);
    const state = this.groupSelection
      ? this.getNodeSelectionState(row.key)
      : undefined;
    return html`<span
        class="indent"
        aria-hidden="true"
        style=${styleMap({ '--_depth': String(node.level) })}
      ></span
      >${
        node.hasChildren
          ? html`<button
              type="button"
              class="expander"
              tabindex="-1"
              aria-label=${expanded ? 'Collapse' : 'Expand'}
              data-expanded=${String(expanded)}
              @click=${(event: Event) => {
                event.stopPropagation();
                this.toggleNode(row.key);
              }}
            >
              ${expanded ? (this.icons?.collapse ?? '▾') : (this.icons?.expand ?? '▸')}
            </button>`
          : html`<span class="expander spacer" aria-hidden="true"></span>`
      }${
        state
          ? html`<input
              type="checkbox"
              class="node-check"
              tabindex="-1"
              aria-label=${`Select ${this.label(row)}`}
              .checked=${state === 'checked'}
              .indeterminate=${state === 'indeterminate'}
              @click=${(event: Event) => event.stopPropagation()}
              @change=${() => this.toggleNodeSelection(row.key)}
            />`
          : nothing
      }`;
  }
  private renderAfterRow(row: Row) {
    const state = this.childState.get(row.key);
    const open = this.detailTemplate && this.detailOpen.has(row.key);
    return html`${
      open
        ? html`<div
            class="detail"
            role="region"
            id=${`detail-${String(row.key)}`}
            aria-label=${`Details for ${this.label(row)}`}
          >
            ${this.detailTemplate!(row.item, { key: row.key, index: row.index })}
          </div>`
        : nothing
    }${
      state?.status === 'loading'
        ? html`<div
            class="child-status"
            role="status"
            data-level=${row.node ? row.node.level + 1 : 0}
          >
            Loading children
          </div>`
        : nothing
    }${
      state?.status === 'error'
        ? html`<div class="child-status" role="alert">
            Could not load children
            <button type="button" @click=${() => this.retryChildren(row.key)}>
              Retry
            </button>
          </div>`
        : nothing
    }${
      state?.status === 'done' &&
      state.hasMore &&
      this.expandedNodes.has(row.key)
        ? html`<div class="child-status">
            <button
              type="button"
              @click=${() => this.loadMoreChildren(row.key)}
            >
              Load more children
            </button>
          </div>`
        : nothing
    }`;
  }
  private treeKeys(event: KeyboardEvent, row: Row): boolean {
    const node = row.node;
    if (!node) return false;
    const expanded = this.expandedNodes.has(row.key);
    const focusRow = (target?: Row) => {
      if (!target) return;
      this.followFocus(target.index);
      void this.updateComplete.then(() =>
        this.shadowRoot
          ?.querySelector<HTMLElement>(`[data-index="${target.index}"]`)
          ?.focus(),
      );
    };
    switch (event.key) {
      case 'ArrowRight':
        event.preventDefault();
        if (node.hasChildren && !expanded) this.toggleNode(row.key, true);
        else if (node.hasChildren) focusRow(this.rows[row.index + 1]);
        return true;
      case 'ArrowLeft':
        event.preventDefault();
        if (node.hasChildren && expanded) this.toggleNode(row.key, false);
        else if (node.parentKey !== undefined)
          focusRow(this.byKey.get(node.parentKey));
        return true;
      case '*':
        event.preventDefault();
        for (const sibling of this.rows.filter(
          (r) =>
            r.node &&
            r.node.level === node.level &&
            r.node.parentKey === node.parentKey,
        ))
          if (sibling.node!.hasChildren) this.toggleNode(sibling.key, true);
        return true;
      default:
        return false;
    }
  }
  // ---- A03 selection ----
  private anchorKey?: WarDataListKey;
  private lastPointer = 'mouse';
  private exceptions = new Set<WarDataListKey>();
  private allMode = false;
  private typeBuffer = '';
  private typeTimer?: ReturnType<typeof setTimeout>;
  private pruneNext = false;
  private press?: {
    key: WarDataListKey;
    x: number;
    y: number;
    timer: ReturnType<typeof setTimeout>;
  };
  private suppressClick = false;
  touchSelection = false;
  private menu?: {
    key: WarDataListKey;
    x: number;
    y: number;
    targets: WarDataListKey[];
  };
  private swipeOpen?: { key: WarDataListKey; side: 'leading' | 'trailing' };
  private swipeStart?: {
    key: WarDataListKey;
    x: number;
    y: number;
    width: number;
  };
  private swipeDx = 0;
  private selectionAnnouncement = '';

  private disabled(row: Row): boolean {
    if (isPlaceholder(row.item)) return true;
    return (
      !!this.disabledKeys?.includes(row.key) ||
      !!this.isItemDisabled?.(row.item)
    );
  }
  private selectableRow(row: Row): boolean {
    return (
      !this.disabled(row) &&
      this.selectionMode !== 'none' &&
      (this.isItemSelectable?.(row.item) ?? true)
    );
  }
  private selectableKeys(
    scope: 'page' | 'loaded' | 'dataset' = 'loaded',
  ): WarDataListKey[] {
    let pool = this.rows;
    if (
      scope === 'page' &&
      this.pagingMode !== 'pages' &&
      this.pageSize > 0 &&
      this.page !== undefined
    )
      pool = pool.slice(
        this.page * this.pageSize,
        (this.page + 1) * this.pageSize,
      );
    return pool.filter((row) => this.selectableRow(row)).map((row) => row.key);
  }
  isSelected(key: WarDataListKey): boolean {
    return this.allMode
      ? !this.exceptions.has(key)
      : this.selectedKeys.includes(key);
  }
  getSelectedKeys(): WarDataListKey[] {
    return [...this.selectedKeys];
  }
  getSelectedItems(): WarDataListItem[] {
    return this.rows
      .filter((row) => this.isSelected(row.key))
      .map((row) => row.item);
  }
  get selectedCount(): number {
    return this.allMode
      ? Math.max(
          0,
          (this.totalCount ?? this.total ?? this.rows.length) -
            this.exceptions.size,
        )
      : this.selectedKeys.length;
  }
  getSelectionAnchor(): WarDataListKey | undefined {
    return this.anchorKey;
  }
  getHiddenSelectedCount(): number {
    const shown = new Set(this.rows.map((row) => row.key));
    return this.selectedKeys.filter((key) => !shown.has(key)).length;
  }
  getSelectionDescriptor(): WarDataListSelectionDescriptor {
    return {
      all: this.allMode,
      keys: this.allMode ? [] : [...this.selectedKeys],
      exceptions: [...this.exceptions],
      filter: this.filter,
      count: this.selectedCount,
    };
  }
  /** Commits a selection through limits and the veto hook; false when blocked. */
  private commitSelection(
    proposed: WarDataListKey[],
    reason: string,
    source: WarDataListSelectionSource,
  ): boolean {
    const current = this.selectedKeys;
    let keys = [...new Set(proposed)];
    const limited = applyLimits(
      keys,
      current,
      this.minSelection,
      this.maxSelection,
    );
    if (limited.limited) {
      this.event('selectionLimit', {
        limit: limited.limited,
        requested: keys,
        kept: limited.keys,
      });
      keys = limited.keys;
    }
    if (this.beforeSelectionChange) {
      const verdict = this.beforeSelectionChange({
        current: [...current],
        proposed: keys,
        reason,
      });
      if (verdict === false) return false;
      if (Array.isArray(verdict)) keys = verdict;
    }
    if (sameKeys(keys, current)) return false;
    const { added, removed } = diffKeys(current, keys);
    if (!this.selectionControlled) this.selectedKeys = keys;
    this.event('selectionChange', {
      keys,
      added,
      removed,
      reason,
      source,
    } satisfies WarDataListSelectionChange);
    this.announceSelection(keys.length);
    if (this.selectionControlled) this.requestUpdate();
    return true;
  }
  private announceSelection(count: number): void {
    if (!this.announceSelectionChanges) return;
    const total = this.totalCount ?? this.total ?? this.rows.length;
    this.selectionAnnouncement = this.selectionAnnouncementFormatter
      ? this.selectionAnnouncementFormatter({
          count,
          total,
          locale: this.lang || 'en',
        })
      : `${new Intl.NumberFormat(this.lang || 'en').format(count)} of ${new Intl.NumberFormat(this.lang || 'en').format(total)} selected`;
  }
  selectKeys(
    keys: WarDataListKey[],
    options: { additive?: boolean } = {},
  ): void {
    const valid = keys.filter(
      (key) => this.byKey.has(key) && this.selectableRow(this.byKey.get(key)!),
    );
    this.commitSelection(
      options.additive ? [...this.selectedKeys, ...valid] : valid,
      'api',
      'api',
    );
  }
  deselectKeys(keys: WarDataListKey[]): void {
    this.commitSelection(
      this.selectedKeys.filter((key) => !keys.includes(key)),
      'api',
      'api',
    );
  }
  toggleKey(key: WarDataListKey): void {
    if (this.isSelected(key)) this.deselectKeys([key]);
    else this.selectKeys([key], { additive: true });
  }
  selectRange(from: WarDataListKey, to: WarDataListKey): void {
    const order = this.rows.map((row) => row.key);
    this.commitSelection(
      [
        ...this.selectedKeys,
        ...rangeBetween(order, from, to, (key) =>
          this.selectableRow(this.byKey.get(key)!),
        ),
      ],
      'api',
      'api',
    );
  }
  selectAll(): void {
    this.userSelectAll('api');
  }
  clearSelection(): void {
    this.allMode = false;
    this.exceptions.clear();
    this.commitSelection([], 'api', 'api');
  }
  private userSelectAll(source: WarDataListSelectionSource): void {
    if (this.selectionMode !== 'multiple') return;
    const keys = this.selectableKeys(this.selectAllScope);
    const all =
      this.selectAllScope === 'dataset' && this.selectionModel === 'exclude';
    if (all) {
      this.allMode = true;
      this.exceptions.clear();
      this.event('selectAllDataset', { count: this.selectedCount });
    }
    this.commitSelection(keys, 'select-all', source);
    this.event('selectAllChange', {
      scope: this.selectAllScope,
      count: this.selectedCount,
      checked: true,
    });
  }
  /** Selects the whole dataset using the exclusion model. */
  selectAllDataset(): void {
    this.allMode = true;
    this.exceptions.clear();
    this.commitSelection(
      this.selectableKeys('loaded'),
      'select-all-dataset',
      'user',
    );
    this.event('selectAllDataset', { count: this.selectedCount });
  }
  scrollToKey(key: WarDataListKey): boolean {
    const index = this.rows.findIndex((row) => row.key === key);
    if (index < 0) return false;
    if (this.virtualize && !this.rangeMode)
      this.viewportStart = Math.max(
        0,
        index - Math.floor(this.viewportCount / 2),
      );
    void this.updateComplete.then(() =>
      this.shadowRoot
        ?.querySelector<HTMLElement>(`[data-index="${index}"]`)
        ?.scrollIntoView?.({ block: 'nearest' }),
    );
    return true;
  }
  private additive(event: MouseEvent | KeyboardEvent): boolean {
    return this.additiveModifier === 'ctrl'
      ? event.ctrlKey
      : this.additiveModifier === 'meta'
        ? event.metaKey
        : event.ctrlKey || event.metaKey;
  }
  private userSelect(
    row: Row,
    event: MouseEvent | KeyboardEvent,
    forceToggle = false,
  ): void {
    if (!this.selectableRow(row)) return;
    const touch = this.lastPointer === 'touch' || this.lastPointer === 'pen';
    const behavior =
      forceToggle || this.touchSelection || (touch && this.autoToggleOnTouch)
        ? 'toggle'
        : this.selectionBehavior;
    const result = applyClick({
      key: row.key,
      order: this.rows.map((r) => r.key),
      selected: this.allMode
        ? this.rows.filter((r) => this.isSelected(r.key)).map((r) => r.key)
        : this.selectedKeys,
      anchor: this.anchorKey,
      mode: this.selectionMode === 'single' ? 'single' : 'multiple',
      behavior,
      modifiers: { shift: event.shiftKey, additive: this.additive(event) },
      allowDeselect: this.allowDeselect,
      rangeSelection: this.rangeSelection,
      selectable: (key) => this.selectableRow(this.byKey.get(key)!),
    });
    this.anchorKey = result.anchor;
    if (this.allMode) {
      if (this.selectedKeys.includes(row.key) || this.isSelected(row.key)) {
        if (result.reason === 'toggle') this.exceptions.add(row.key);
      } else this.exceptions.delete(row.key);
    }
    this.commitSelection(result.keys, result.reason, 'user');
    if (this.touchSelection && this.selectedKeys.length === 0)
      this.exitTouchSelection();
  }
  exitTouchSelection(): void {
    if (!this.touchSelection) return;
    this.touchSelection = false;
    this.event('touchSelectionModeChange', { active: false });
    this.requestUpdate();
  }
  private onItemClick(event: MouseEvent, row: Row): void {
    if (this.suppressClick) {
      this.suppressClick = false;
      return;
    }
    if (this.clickTargetFilter && !this.clickTargetFilter(event.target)) return;
    this.event('itemClick', { item: row.item, key: row.key, event });
    if (this.disabled(row)) return;
    if (this.itemHref && this.additive(event)) {
      const href = this.itemHref(row.item, row.index);
      if (href) {
        globalThis.open?.(href, '_blank', 'noopener');
        return;
      }
    }
    const target = event.target as HTMLElement | null;
    const fromCheckbox = !!target?.closest?.('.select');
    if (this.activationMode === 'single-click' && !fromCheckbox)
      this.event('itemActivate', {
        item: row.item,
        key: row.key,
        index: row.index,
        trigger: 'single-click',
      });
    if (target?.closest?.('button,a,input:not(.select),select,textarea'))
      return;
    if (!fromCheckbox && this.checkboxSelection && !this.bodyClickSelects)
      return;
    if (!fromCheckbox && this.selectionMode === 'none') return;
    this.userSelect(row, event, fromCheckbox && !event.shiftKey);
  }
  private onItemDoubleClick(event: MouseEvent, row: Row): void {
    if (this.clickTargetFilter && !this.clickTargetFilter(event.target)) return;
    this.event('itemDoubleClick', { item: row.item, key: row.key, event });
    if (this.editable && this.editTrigger === 'dblclick')
      this.beginEdit(row.key);
    if (this.disabled(row)) return;
    if (this.activationMode === 'double-click')
      this.event('itemActivate', {
        item: row.item,
        key: row.key,
        index: row.index,
        trigger: 'double-click',
      });
    if (this.doubleClickSelects)
      this.commitSelection([row.key], 'double-click', 'user');
  }
  private onPointerDown(event: PointerEvent, row: Row): void {
    this.lastPointer = event.pointerType || 'mouse';
    if (this.disabled(row)) return;
    if (this.press) clearTimeout(this.press.timer);
    if (
      event.pointerType === 'touch' ||
      event.pointerType === 'pen' ||
      this.longPressDelay > 0
    ) {
      const key = row.key;
      this.press = {
        key,
        x: event.clientX,
        y: event.clientY,
        timer: setTimeout(() => {
          this.press = undefined;
          this.suppressClick = true;
          this.event('itemLongPress', { item: row.item, key, event });
          if (this.longPressEntersSelection && this.selectionMode !== 'none') {
            if (!this.touchSelection) {
              this.touchSelection = true;
              this.event('touchSelectionModeChange', { active: true });
            }
            if (!this.isSelected(key))
              this.commitSelection(
                [...this.selectedKeys, key],
                'long-press',
                'user',
              );
            this.requestUpdate();
          }
        }, this.longPressDelay),
      };
    }
    this.swipeStart = undefined;
    if (
      (event.pointerType === 'touch' || this.swipeMouse) &&
      this.swipeEnabled &&
      (this.leadingSwipeActions || this.trailingSwipeActions)
    )
      this.swipeStart = {
        key: row.key,
        x: event.clientX,
        y: event.clientY,
        width: (event.currentTarget as HTMLElement).offsetWidth || 1,
      };
  }
  private onPointerMove(event: PointerEvent): void {
    if (
      this.press &&
      Math.hypot(event.clientX - this.press.x, event.clientY - this.press.y) >
        10
    ) {
      clearTimeout(this.press.timer);
      this.press = undefined;
    }
    if (this.swipeStart) {
      const dx = event.clientX - this.swipeStart.x;
      const dy = event.clientY - this.swipeStart.y;
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8)
        this.swipeStart = undefined;
      else this.swipeDx = dx;
    }
  }
  private onPointerEnd(row: Row): void {
    if (this.press) {
      clearTimeout(this.press.timer);
      this.press = undefined;
    }
    const start = this.swipeStart;
    this.swipeStart = undefined;
    if (!start) return;
    const dx = this.swipeDx;
    this.swipeDx = 0;
    const side = dx > 0 ? 'leading' : 'trailing';
    const actions =
      side === 'leading' ? this.leadingSwipeActions : this.trailingSwipeActions;
    if (!actions?.length || Math.abs(dx) < this.swipeThreshold) {
      if (this.swipeOpen?.key === row.key && Math.abs(dx) > 0)
        this.closeSwipe();
      return;
    }
    if (this.fullSwipeAction && Math.abs(dx) > start.width * 0.6) {
      this.event('swipeAction', {
        action: actions[0]!.id,
        item: row.item,
        key: row.key,
        full: true,
      });
      this.closeSwipe();
      return;
    }
    if (!this.multipleSwipeOpen) this.swipeOpen = { key: row.key, side };
    else this.swipeOpen = { key: row.key, side };
    this.suppressClick = true;
    this.requestUpdate();
  }
  closeSwipe(): void {
    this.swipeOpen = undefined;
    this.requestUpdate();
  }
  private onContextMenu(event: MouseEvent, row: Row): void {
    const selected = this.isSelected(row.key);
    let targets: WarDataListKey[];
    if (this.contextMenuSelects === 'never')
      targets = selected ? [...this.selectedKeys] : [row.key];
    else if (this.contextMenuSelects === 'always' || !selected) {
      if (this.selectableRow(row))
        this.commitSelection([row.key], 'context-menu', 'user');
      targets = [row.key];
    } else targets = [...this.selectedKeys];
    const detail = {
      item: row.item,
      key: row.key,
      selectedKeys: [...this.selectedKeys],
      targetKeys: targets,
      event,
    };
    this.event('itemContextMenu', detail);
    if (this.renderContextMenu) {
      if (this.disableNativeContextMenu) event.preventDefault();
      const rect = (
        event.currentTarget as HTMLElement
      ).getBoundingClientRect?.();
      this.menu = {
        key: row.key,
        x: event.clientX || rect?.left || 0,
        y: event.clientY || rect?.top || 0,
        targets,
      };
      this.requestUpdate();
    }
  }
  closeContextMenu(): void {
    const key = this.menu?.key;
    this.menu = undefined;
    this.requestUpdate();
    if (key !== undefined) this.focusItem(key);
  }
  private moveFocusSkipping(row: Row, delta: number): number {
    let index = row.index;
    for (let guard = 0; guard < this.rows.length; guard++) {
      const next = index + delta;
      if (next < 0 || next >= this.rows.length) return index;
      index = next;
      if (this.disabledFocusable || !this.disabled(this.rows[index]!))
        return index;
    }
    return index;
  }
  private selectionKeys(event: KeyboardEvent, row: Row): boolean {
    const mod = event.ctrlKey || event.metaKey;
    if (
      mod &&
      event.key.toLowerCase() === 'a' &&
      this.keyboardSelectAll &&
      this.selectionMode === 'multiple'
    ) {
      event.preventDefault();
      this.userSelectAll('user');
      return true;
    }
    if (event.key === 'Escape') {
      if (this.menu) {
        this.closeContextMenu();
        return true;
      }
      if (this.selectedKeys.length) {
        this.allMode = false;
        this.exceptions.clear();
        this.commitSelection([], 'escape', 'user');
        return true;
      }
    }
    if (
      (event.key === 'ContextMenu' ||
        (event.shiftKey && event.key === 'F10')) &&
      this.renderContextMenu
    ) {
      event.preventDefault();
      const rect = (
        event.currentTarget as HTMLElement
      ).getBoundingClientRect?.();
      this.menu = {
        key: row.key,
        x: rect?.left ?? 0,
        y: rect?.bottom ?? 0,
        targets: this.isSelected(row.key) ? [...this.selectedKeys] : [row.key],
      };
      this.requestUpdate();
      return true;
    }
    if (
      event.shiftKey &&
      (event.key === 'ArrowDown' || event.key === 'ArrowUp') &&
      this.selectionMode === 'multiple'
    ) {
      event.preventDefault();
      const target = this.moveFocusSkipping(
        row,
        event.key === 'ArrowDown' ? 1 : -1,
      );
      const targetRow = this.rows[target]!;
      this.anchorKey ??= row.key;
      this.commitSelection(
        rangeBetween(
          this.rows.map((r) => r.key),
          this.anchorKey,
          targetRow.key,
          (key) => this.selectableRow(this.byKey.get(key)!),
        ),
        'range',
        'user',
      );
      this.focusIndex(target);
      return true;
    }
    if (event.key === ' ' && this.selectionMode !== 'none') {
      event.preventDefault();
      this.userSelect(row, event, true);
      if (this.isSelected(row.key))
        this.event('valueChange', {
          value: this.fieldAccessor(row.item, this.valueField, row.index),
          key: row.key,
        });
      return true;
    }
    if (this.typeahead && event.key.length === 1 && !mod && event.key !== ' ') {
      this.typeBuffer += event.key;
      clearTimeout(this.typeTimer);
      this.typeTimer = setTimeout(() => (this.typeBuffer = ''), 700);
      const index = typeaheadMatch(
        this.rows.map((r) => this.label(r)),
        this.typeBuffer,
        row.index - (this.typeBuffer.length > 1 ? 1 : 0),
      );
      if (index >= 0) this.focusIndex(index);
      return true;
    }
    return false;
  }
  private pruneMissing(reason: 'immediate' | 'refresh'): void {
    if (!this.selectedKeys.length || this.allMode) return;
    const shown = new Set(this.rows.map((row) => row.key));
    const keep = this.selectedKeys.filter((key) => shown.has(key));
    if (keep.length !== this.selectedKeys.length) {
      const removed = this.selectedKeys.filter((key) => !shown.has(key));
      this.selectedKeys = keep;
      this.event('selectionChange', {
        keys: keep,
        added: [],
        removed,
        reason: 'data-removed',
        source: 'data',
      } satisfies WarDataListSelectionChange);
      void reason;
    }
  }
  private selectionUpdated(): void {
    if (this.pruneMissingKeys === 'immediate' && this.dataState !== 'loading')
      this.pruneMissing('immediate');
    else if (
      this.pruneNext &&
      this.pruneMissingKeys === 'onRefresh' &&
      this.dataState === 'ready'
    ) {
      this.pruneNext = false;
      this.pruneMissing('refresh');
    }
    if (!this.preserveSelectionOnDataChange && this.selectedKeys.length) {
      /* selection does not survive data changes */
    }
  }
  private checkboxTemplate(row: Row) {
    if (!this.checkboxSelection) return nothing;
    const selectable = this.selectableRow(row);
    if (!selectable && !this.checkboxPlaceholder) return nothing;
    if (this.renderCheckbox)
      return this.renderCheckbox(row.item, this.isSelected(row.key));
    return html`<input
      type="checkbox"
      class="select"
      part="checkbox"
      .checked=${this.isSelected(row.key)}
      ?disabled=${!selectable}
      aria-label=${`Select ${this.label(row)}`}
      aria-disabled=${String(!selectable || (this.maxSelection > 0 && this.selectedKeys.length >= this.maxSelection && !this.isSelected(row.key)))}
      tabindex="-1"
    />`;
  }
  private renderSelectAll() {
    const keys = this.selectableKeys(
      this.selectAllScope === 'page' ? 'page' : 'loaded',
    );
    const state = triState(keys, this.selectedKeys);
    const total = this.totalCount ?? this.total;
    return html`<div class="selectall">
      <label
        ><input
          type="checkbox"
          class="select-all"
          .checked=${state === 'all'}
          .indeterminate=${state === 'some'}
          @change=${(event: Event) => {
            if ((event.target as HTMLInputElement).checked)
              this.userSelectAll('user');
            else {
              this.allMode = false;
              this.exceptions.clear();
              this.commitSelection(
                this.selectedKeys.filter((k) => !keys.includes(k)),
                'select-all',
                'user',
              );
              this.event('selectAllChange', {
                scope: this.selectAllScope,
                count: this.selectedCount,
                checked: false,
              });
            }
          }}
        />${this.selectAllLabel}</label
      ><span class="count" role="status">${this.selectedCount} selected</span
      >${this.selectAllScope === 'dataset' && state === 'all' && total !== undefined && total > keys.length && !this.allMode ? html`<button type="button" class="banner" @click=${() => this.selectAllDataset()}>Select all ${total}</button>` : nothing}
    </div>`;
  }
  private selectionBarTemplate() {
    if (!this.selectedCount) return nothing;
    const total = this.totalCount ?? this.total ?? this.rows.length;
    const context = {
      count: this.selectedCount,
      total,
      keys: [...this.selectedKeys],
      clear: () => this.clearSelection(),
    };
    return html`<div
      class=${`selection-bar ${this.selectionBarPosition}`}
      role="region"
      aria-label="Selection"
    >
      ${
        this.renderSelectionBar
          ? this.renderSelectionBar(context)
          : html`${context.count} selected
              <button
                type="button"
                @click=${() => {
                  this.clearSelection();
                  this.focusIndex(0);
                }}
              >
                Clear
              </button>`
      }
    </div>`;
  }
  private renderMenu() {
    if (!this.menu || !this.renderContextMenu) return nothing;
    const menu = this.menu;
    const row = this.byKey.get(menu.key);
    return html`<div
      class="context-menu"
      role="menu"
      style=${styleMap({ position: 'fixed', left: `${menu.x}px`, top: `${menu.y}px` })}
      @keydown=${(event: KeyboardEvent) => {
        if (event.key === 'Escape') this.closeContextMenu();
      }}
    >
      ${this.renderContextMenu({ item: row?.item, key: menu.key, targetKeys: menu.targets, close: () => this.closeContextMenu() })}
    </div>`;
  }
  private renderSwipe(row: Row) {
    const open =
      this.swipeOpen?.key === row.key ? this.swipeOpen.side : undefined;
    if (!open) return nothing;
    const actions =
      open === 'leading' ? this.leadingSwipeActions : this.trailingSwipeActions;
    return html`<span class=${`swipe ${open}`}
      >${actions?.map(
        (action) =>
          html`<button
            type="button"
            @click=${(event: Event) => {
              event.stopPropagation();
              this.event('swipeAction', {
                action: action.id,
                item: row.item,
                key: row.key,
              });
              this.closeSwipe();
            }}
          >
            ${action.label}
          </button>`,
      )}</span
    >`;
  }

  // ---- A04 sorting, search and filtering ----
  private lastResultCount = 0;
  private searchTimer?: ReturnType<typeof setTimeout>;
  private draftSearch = '';
  searchPending = false;
  private queryRequestId = 0;
  private queryAbort?: AbortController;
  private queryInit = false;
  private serverError: unknown;
  facetCountsState: Record<string, { value: unknown; count: number }[]> = {};
  private facetSelection: Record<string, unknown[]> = {};

  private queryActive(): boolean {
    return (
      !!this.sortModel?.length ||
      !!this.searchTerm ||
      (Array.isArray(this.filterModel)
        ? this.filterModel.length > 0
        : !!this.filterModel?.children.length) ||
      Object.values(this.facetSelection).some((v) => v.length > 0)
    );
  }
  private facetModel(): WarDataListQueryCondition[] {
    return Object.entries(this.facetSelection)
      .filter(([, values]) => values.length)
      .map(([field, values]) => ({ field, operator: 'in', value: values }));
  }
  private runQuery(items: WarDataListItem[]): WarDataListItem[] {
    let result = items;
    const fields = this.filterFields ?? [];
    if (this.filterModel)
      result = filterItems(result, this.filterModel, fields);
    const facet = this.facetModel();
    if (facet.length) result = filterItems(result, facet);
    if (this.searchTerm && this.searchTerm.length >= this.searchMinLength) {
      const names =
        this.searchFields ?? (this.sortFields ?? []).map((f) => f.field);
      result = searchItems(
        result,
        this.searchTerm,
        names.length
          ? names
          : typeof this.textField === 'string'
            ? [this.textField]
            : [],
        this.searchNormalize,
        this.fuzzy,
      );
    }
    if (this.sortModel?.length)
      result = sortItems(
        result,
        this.sortModel,
        this.sortFields,
        this.collation,
      );
    if (this.facets?.length) {
      this.facetCountsState = facetCounts(
        this.filterModel ? filterItems(items, this.filterModel, fields) : items,
        this.facets,
        this.facetSelection,
      );
    }
    return result;
  }
  getQuery(): {
    sort: WarDataListQuerySortEntry[];
    filter?: WarDataListQueryFilterModel;
    search: string;
    facets: Record<string, unknown[]>;
  } {
    return {
      sort: [...(this.sortModel ?? [])],
      filter: this.filterModel,
      search: this.searchTerm,
      facets: { ...this.facetSelection },
    };
  }
  setQuery(
    query: Partial<ReturnType<WarDataList['getQuery']>>,
    source: 'api' | 'user' | 'restore' | 'url' = 'api',
  ): void {
    if (query.sort !== undefined) this.sortModel = query.sort;
    if (query.filter !== undefined) this.filterModel = query.filter;
    if (query.search !== undefined) this.searchTerm = query.search;
    if (query.facets !== undefined) this.facetSelection = { ...query.facets };
    this.queryChanged(source, Object.keys(query));
  }
  resetQuery(): void {
    this.sortModel = this.defaultSort ? [...this.defaultSort] : [];
    this.filterModel = undefined;
    this.searchTerm = '';
    this.draftSearch = '';
    this.facetSelection = {};
    this.queryChanged('api', ['sort', 'filter', 'search', 'facets']);
  }
  private queryChanged(source: string, changed: string[]): void {
    this.forceAll = true;
    this.dirty = true;
    this.requestUpdate();
    this.event('queryChange', { query: this.getQuery(), source, changed });
    this.persistQuery();
    this.syncUrl();
    if (this.executionMode === 'server') this.requestServer();
    else this.forceAll = true;
  }
  // sorting
  setSort(model: WarDataListQuerySortEntry[], source = 'api'): void {
    const limited = this.multiSort
      ? model.slice(0, this.maxSortFields || undefined)
      : model.slice(0, 1);
    this.sortModel = limited;
    this.event('sortChange', { sort: limited, source });
    this.queryChanged(source, ['sort']);
  }
  clearSort(): void {
    this.setSort([], 'api');
  }
  toggleSort(field: string, additive = false): void {
    const current = this.sortModel ?? [];
    const found = current.find((entry) => entry.field === field);
    const cycle =
      this.sortCycle ??
      (this.allowUnsorted ? ['asc', 'desc', 'none'] : ['asc', 'desc']);
    const state = found ? found.direction : 'none';
    const next = cycle[(cycle.indexOf(state) + 1) % cycle.length]!;
    const others =
      additive && this.multiSort
        ? current.filter((entry) => entry.field !== field)
        : [];
    this.setSort(
      next === 'none' ? others : [...others, { field, direction: next }],
      'user',
    );
  }
  addSortField(
    field: string,
    direction: WarDataListQueryDirection = 'asc',
  ): void {
    if (!this.multiSort) return this.setSort([{ field, direction }]);
    const rest = (this.sortModel ?? []).filter(
      (entry) => entry.field !== field,
    );
    this.setSort([...rest, { field, direction }]);
  }
  removeSortField(field: string): void {
    this.setSort(
      (this.sortModel ?? []).filter((entry) => entry.field !== field),
    );
  }
  moveSortField(field: string, toIndex: number): void {
    const list = [...(this.sortModel ?? [])];
    const from = list.findIndex((entry) => entry.field === field);
    if (from < 0) return;
    const [entry] = list.splice(from, 1);
    list.splice(Math.max(0, Math.min(list.length, toIndex)), 0, entry!);
    this.setSort(list);
  }
  // search
  setSearchTerm(
    term: string,
    options: { immediate?: boolean; source?: string } = {},
  ): void {
    this.draftSearch = term;
    clearTimeout(this.searchTimer);
    const commit = () => {
      this.searchPending = false;
      const applied =
        term.length >= this.searchMinLength || term === ''
          ? term
          : this.searchTerm;
      if (applied === this.searchTerm) return this.requestUpdate();
      this.searchTerm = applied;
      this.event('searchChange', {
        term: applied,
        source: options.source ?? 'api',
      });
      this.queryChanged(options.source ?? 'api', ['search']);
    };
    if (options.immediate || this.searchDebounceMs <= 0) commit();
    else {
      this.searchPending = true;
      this.requestUpdate();
      this.searchTimer = setTimeout(commit, this.searchDebounceMs);
      this.pendingCommit = commit;
    }
  }
  private pendingCommit?: () => void;
  flushSearch(): void {
    clearTimeout(this.searchTimer);
    const commit = this.pendingCommit;
    this.pendingCommit = undefined;
    if (this.searchPending) commit?.();
  }
  clearSearch(): void {
    this.setSearchTerm('', { immediate: true });
  }
  getHighlightRanges(text: string): [number, number][] {
    return highlightRanges(text, this.searchTerm, this.searchNormalize);
  }
  private highlighted(text: string) {
    const ranges = this.getHighlightRanges(text);
    if (!ranges.length) return text;
    const parts: unknown[] = [];
    let at = 0;
    for (const [start, end] of ranges) {
      parts.push(text.slice(at, start));
      const piece = text.slice(start, end);
      parts.push(
        this.renderHighlight
          ? this.renderHighlight(piece)
          : staticHtml`<${unsafeStatic(this.highlightTag)} class=${this.highlightClass}>${piece}</${unsafeStatic(this.highlightTag)}>`,
      );
      at = end;
    }
    parts.push(text.slice(at));
    return html`${parts}`;
  }
  // filters
  setFilter(
    model: WarDataListQueryFilterModel | undefined,
    source = 'api',
  ): void {
    this.filterModel = model;
    this.event('filterChange', { filter: model, source });
    this.queryChanged(source, ['filter']);
  }
  clearFilter(): void {
    this.setFilter(undefined);
  }
  clearAllFilters(): void {
    this.filterModel = undefined;
    this.facetSelection = {};
    this.searchTerm = '';
    this.draftSearch = '';
    this.event('filterChange', { filter: undefined, source: 'api' });
    this.queryChanged('api', ['filter', 'facets']);
  }
  validateFilterModel(
    model: WarDataListQueryFilterModel = this.filterModel ?? [],
  ): string[] {
    return validateFilterModel(model, {
      maxDepth: this.filterBuilder?.maxDepth,
      allowNot: this.filterBuilder?.allowNot,
      fields: this.filterFields,
    });
  }
  toggleFacet(field: string, value: unknown): void {
    const facet = this.facets?.find((f) => f.field === field);
    const current = this.facetSelection[field] ?? [];
    const has = current.includes(value);
    this.facetSelection = {
      ...this.facetSelection,
      [field]: has
        ? current.filter((v) => v !== value)
        : facet?.multiSelect === false
          ? [value]
          : [...current, value],
    };
    this.event('facetChange', { field, values: this.facetSelection[field] });
    this.queryChanged('user', ['facets']);
  }
  private chips(): { id: string; label: string; remove: () => void }[] {
    const out: { id: string; label: string; remove: () => void }[] = [];
    const flat = Array.isArray(this.filterModel) ? this.filterModel : [];
    flat.forEach((condition, index) => {
      const text = this.activeFilterFormatter
        ? this.activeFilterFormatter(condition)
        : `${this.filterFields?.find((f) => f.field === condition.field)?.label ?? condition.field} ${getFilterOperator(condition.operator)?.label ?? condition.operator} ${toText(condition.value)}`.trim();
      out.push({
        id: `f${index}`,
        label: text,
        remove: () =>
          this.setFilter(
            flat.filter((_, i) => i !== index),
            'user',
          ),
      });
    });
    for (const [field, values] of Object.entries(this.facetSelection))
      for (const value of values)
        out.push({
          id: `${field}:${String(value)}`,
          label: `${field}: ${String(value)}`,
          remove: () => this.toggleFacet(field, value),
        });
    if (this.searchTerm)
      out.push({
        id: 'search',
        label: `Search: ${this.searchTerm}`,
        remove: () => this.clearSearch(),
      });
    return out;
  }
  // persistence and URL
  private persistQuery(): void {
    if (!this.persistState) return;
    const config = this.persistState;
    const store =
      config.adapter ??
      (config.storage === 'session'
        ? globalThis.sessionStorage
        : globalThis.localStorage);
    try {
      const query = this.getQuery() as unknown as Record<string, unknown>;
      const picked = config.include
        ? Object.fromEntries(
            Object.entries(query).filter(([k]) => config.include!.includes(k)),
          )
        : query;
      store?.setItem(
        config.key,
        JSON.stringify({ version: config.version ?? 1, query: picked }),
      );
    } catch {
      /* storage unavailable */
    }
  }
  clearStoredState(): void {
    const config = this.persistState;
    if (!config) return;
    try {
      (
        config.adapter ??
        (config.storage === 'session'
          ? globalThis.sessionStorage
          : globalThis.localStorage)
      )?.removeItem?.(config.key);
    } catch {
      /* ignore */
    }
  }
  private restoreQuery(): void {
    const config = this.persistState;
    if (config) {
      const store =
        config.adapter ??
        (config.storage === 'session'
          ? globalThis.sessionStorage
          : globalThis.localStorage);
      try {
        const saved = JSON.parse(store?.getItem(config.key) ?? 'null') as {
          version: number;
          query: Partial<ReturnType<WarDataList['getQuery']>>;
        } | null;
        if (saved && saved.version === (config.version ?? 1)) {
          this.applyRestored(saved.query);
          this.event('stateRestored', {
            query: saved.query,
            source: 'storage',
          });
        }
      } catch {
        /* corrupt state is ignored */
      }
    }
    if (this.urlSync && globalThis.location) {
      const raw = this.urlSync.deserialize
        ? this.urlSync.deserialize(globalThis.location.search)
        : deserializeQuery(
            globalThis.location.search,
            this.urlSync.paramPrefix ?? '',
          );
      if (Object.keys(raw).length) {
        this.applyRestored(raw);
        this.event('stateRestored', { query: raw, source: 'url' });
      }
    }
  }
  private applyRestored(
    query: Partial<ReturnType<WarDataList['getQuery']>>,
  ): void {
    if (query.sort) this.sortModel = query.sort;
    if (query.filter) this.filterModel = query.filter;
    if (query.search !== undefined) this.searchTerm = query.search;
    if (query.facets) this.facetSelection = query.facets;
    this.forceAll = true;
    this.dirty = true;
  }
  private syncUrl(): void {
    if (!this.urlSync || !globalThis.history || !globalThis.location) return;
    const include = this.urlSync.include;
    let state: Partial<ReturnType<WarDataList['getQuery']>> = this.getQuery();
    if (include)
      state = Object.fromEntries(
        Object.entries(state).filter(([k]) => include.includes(k)),
      );
    const text = this.urlSync.serialize
      ? this.urlSync.serialize(state)
      : serializeQuery(state, this.urlSync.paramPrefix ?? '');
    const url = `${globalThis.location.pathname}${text ? `?${text}` : ''}${globalThis.location.hash}`;
    if (this.urlSync.historyMode === 'push')
      globalThis.history.pushState(null, '', url);
    else globalThis.history.replaceState(null, '', url);
  }
  // server execution
  private requestServer(): void {
    this.queryAbort?.abort('superseded');
    this.queryAbort = new AbortController();
    const requestId = ++this.queryRequestId;
    this.loading = true;
    this.serverError = undefined;
    this.error = undefined;
    this.event('queryRequest', {
      requestId,
      signal: this.queryAbort.signal,
      sort: this.sortModel,
      filter: this.filterModel,
      search: this.searchTerm,
      facets: this.facetSelection,
    });
  }
  setServerResult(result: {
    items: WarDataListItem[];
    total?: number;
    facetCounts?: Record<string, { value: unknown; count: number }[]>;
    requestId?: number;
  }): boolean {
    if (
      result.requestId !== undefined &&
      result.requestId < this.queryRequestId &&
      this.staleResponsePolicy === 'ignore'
    )
      return false;
    this.loading = false;
    this.items = result.items;
    if (result.total !== undefined) this.total = result.total;
    if (result.facetCounts) this.facetCountsState = result.facetCounts;
    return true;
  }
  setServerError(error: unknown, requestId?: number): void {
    if (requestId !== undefined && requestId < this.queryRequestId) return;
    this.loading = false;
    this.error = error as WarDataListErrorType;
    this.serverError = error;
  }
  retryQuery(): void {
    this.error = undefined;
    this.requestServer();
  }
  private queryToolbar() {
    const sortable = this.sortFields ?? [];
    const first = this.sortModel?.[0];
    const chips = this.showActiveFilters ? this.chips() : [];
    const shown = chips.slice(0, this.maxVisibleChips || chips.length);
    return html`<div class="toolbar" part="toolbar">
      ${
        this.showSortSelector && sortable.length
          ? html`<label class="sort-select"
              >${this.sortSelectorLabel}<select
                @change=${(event: Event) => {
                  const field = (event.target as HTMLSelectElement).value;
                  this.setSort(
                    field
                      ? [{ field, direction: first?.direction ?? 'asc' }]
                      : [],
                    'user',
                  );
                }}
              >
                <option value="">None</option>
                ${sortable.map((f) => html`<option value=${f.field} ?selected=${first?.field === f.field}>${f.label ?? f.field}</option>`)}
              </select></label
            >`
          : nothing
      }
      ${this.sortDirectionToggle && first ? html`<button type="button" class="sort-direction" aria-label=${`Sort direction: ${first.direction}`} @click=${() => this.toggleSort(first.field)}>${first.direction === 'asc' ? 'Ascending' : 'Descending'}</button>` : nothing}
      ${
        this.searchable
          ? html`<input
                type="search"
                class="search"
                .value=${this.draftSearch || this.searchTerm}
                placeholder=${this.searchPlaceholder}
                aria-label=${this.searchPlaceholder}
                @input=${(event: Event) => {
                  if (!this.searchOnEnter)
                    this.setSearchTerm(
                      (event.target as HTMLInputElement).value,
                      { source: 'user' },
                    );
                  else
                    this.draftSearch = (event.target as HTMLInputElement).value;
                }}
                @keydown=${(event: KeyboardEvent) => {
                  if (event.key === 'Enter')
                    this.setSearchTerm(
                      (event.target as HTMLInputElement).value,
                      { immediate: true, source: 'user' },
                    );
                }}
              />${this.searchPending ? html`<span class="search-pending" role="status" aria-label="Searching"></span>` : nothing}`
          : nothing
      }
      ${
        this.facets?.length
          ? html`<div class="facets">
              ${this.facets.map(
                (facet) =>
                  html`<fieldset class="facet">
                    <legend>${facet.field}</legend>
                    ${(this.facetCountsState[facet.field] ?? [])
                      .filter(
                        (e) => !(this.hideZeroCountFacets && e.count === 0),
                      )
                      .slice(0, facet.maxVisible ?? 8)
                      .map(
                        (entry) =>
                          html`<label
                            ><input
                              type="checkbox"
                              .checked=${(this.facetSelection[facet.field] ?? []).includes(entry.value)}
                              @change=${() => this.toggleFacet(facet.field, entry.value)}
                            />${String(entry.value)} (${entry.count})</label
                          >`,
                      )}
                  </fieldset>`,
              )}
            </div>`
          : nothing
      }
      ${chips.length ? html`<div class="chips" role="group" aria-label="Active filters">${shown.map((chip) => html`<span class="chip">${chip.label}<button type="button" aria-label=${`Remove ${chip.label}`} @click=${chip.remove}>x</button></span>`)}${chips.length > shown.length ? html`<span class="chip more">+${chips.length - shown.length}</span>` : nothing}<button type="button" class="clear-all" @click=${() => this.clearAllFilters()}>Clear all</button></div>` : nothing}
    </div>`;
  }
  private emptyStateView() {
    const hasQuery = this.queryActive();
    if (hasQuery && this.noResultsTemplate)
      return typeof this.noResultsTemplate === 'function'
        ? this.noResultsTemplate({
            query: this.getQuery(),
            reset: () => this.resetQuery(),
          })
        : this.noResultsTemplate;
    if (!hasQuery && this.noDataTemplate) return this.noDataTemplate;
    if (!hasQuery) return undefined;
    const hints = this.suggestRelaxation
      ? this.chips()
          .slice(0, 3)
          .map(
            (chip) =>
              html`<button type="button" class="relax" @click=${chip.remove}>
                Remove ${chip.label}
              </button>`,
          )
      : [];
    return html`<div class="no-results">
      No results match your
      query.${(this.emptyStateActions ?? []).map(
        (action) =>
          html`<button
            type="button"
            @click=${() => {
              if (action.id === 'reset') this.resetQuery();
              this.event('emptyAction', { action: action.id });
            }}
          >
            ${action.label}
          </button>`,
      )}${hints}
    </div>`;
  }

  private state(state: WarDataListState): void {
    if (this.dataState === state) return;
    const previous = this.dataState;
    this.dataState = state;
    this.event('dataStateChange', { previous, state });
    this.requestUpdate();
  }
  private cancel(reason: 'superseded' | 'manual' | 'unmount'): void {
    for (const run of this.runs) {
      run.controller.abort(reason);
      for (const cleanup of run.cleanups) cleanup();
      run.cleanups.clear();
      this.event('dataAbort', { reason });
    }
    this.runs.clear();
  }
  abortPending(): void {
    this.cancel('manual');
    this.state(this.hasSnapshot ? 'ready' : 'idle');
  }
  override disconnectedCallback(): void {
    this.resizer?.disconnect();
    this.resizer = undefined;
    this.mutationWatch?.disconnect();
    this.mutationWatch = undefined;
    this.hostWatch?.disconnect();
    this.hostWatch = undefined;
    clearTimeout(this.transitionTimer);
    clearTimeout(this.liveTimer);
    this.cancel('unmount');
    super.disconnectedCallback();
  }
  private hostWatch?: ResizeObserver;
  override connectedCallback(): void {
    super.connectedCallback();
    this.restoreLayoutState();
    if (!this.queryInit) {
      this.queryInit = true;
      this.restoreQuery();
    }
    this.hostWidth = this.getBoundingClientRect?.().width ?? 0;
    if (typeof ResizeObserver !== 'undefined') {
      this.hostWatch = new ResizeObserver((entries) => {
        const width = Math.round(entries[0]?.contentRect.width ?? 0);
        if (width !== this.hostWidth) {
          this.hostWidth = width;
          this.requestUpdate();
        }
      });
      this.hostWatch.observe(this);
    }
    if (typeof MutationObserver !== 'undefined') {
      this.mutationWatch = new MutationObserver(() => this.requestUpdate());
      this.mutationWatch.observe(this, {
        attributes: true,
        attributeFilter: ['dir'],
      });
      this.mutationWatch.observe(this.ownerDocument.documentElement, {
        attributes: true,
        attributeFilter: ['dir'],
      });
    }
    if (
      this.hasUpdated &&
      (this.dataSource || this.dataProvider || this.sourceFromItems)
    )
      this.load();
  }
  retry(): void {
    this.cancel('superseded');
    this.load();
  }
  private load(append = false): void {
    const source = this.dataProvider ?? this.dataSource ?? this.sourceFromItems;
    if (!source) {
      this.cancel('superseded');
      this.state(this.hasSnapshot ? 'ready' : 'idle');
      return;
    }
    if (!this.isConnected) return;
    // Streams always have exactly one subscription, even with cancelPolicy=none.
    if (append) {
      // keep loaded items; no cancellation of unrelated runs
    } else if (
      this.cancelPolicy === 'latest' ||
      (this.activeSource &&
        typeof this.activeSource === 'object' &&
        ('subscribe' in this.activeSource ||
          Symbol.asyncIterator in this.activeSource))
    )
      this.cancel('superseded');
    this.activeSource = this.dataSource ?? this.sourceFromItems;
    const run: RequestRun = {
      source,
      provider: !!this.dataProvider,
      append,
      controller: new AbortController(),
      cleanups: new Set(),
    };
    run.request = this.request(run);
    this.latestRun = run;
    this.runs.add(run);
    this.showLoading = false;
    this.state('loading');
    const timer = setTimeout(() => {
      if (this.runs.has(run) && this.dataState === 'loading') {
        this.showLoading = true;
        this.requestUpdate();
      }
    }, this.loadingDelay);
    run.cleanups.add(() => clearTimeout(timer));
    void this.attempt(run, 1);
  }
  private request(run: RequestRun): WarDataListRequest {
    const client =
      run.provider && this.activeMode === 'client' && this.mode !== 'server';
    return {
      start: client ? 0 : run.append ? this.rawItems.length : this.start,
      count: client ? this.clientCount() : this.pageSize || this.count,
      sort: client ? undefined : this.sort,
      filter: client ? undefined : this.filter,
      cursor: run.append ? this.nextCursor : this.cursor,
      signal: run.controller.signal,
    };
  }
  private clientCount(): number {
    return this.mode === 'auto' && this.total !== undefined
      ? this.total
      : Number.MAX_SAFE_INTEGER;
  }
  /** Auto mode decides from the first response total; unknown totals use the server. */
  private decideMode(response: WarDataListResponse, run: RequestRun): boolean {
    if (this.mode !== 'auto' || this.modeSettled) return false;
    this.modeSettled = true;
    const client =
      response.total !== undefined && response.total <= this.autoThreshold;
    this.setMode(client ? 'client' : 'server', 'auto');
    if (client && response.items.length < response.total!) {
      this.total = response.total;
      this.finish(run);
      this.load();
      return true;
    }
    return false;
  }
  private finish(run: RequestRun): void {
    for (const cleanup of run.cleanups) cleanup();
    run.cleanups.clear();
    this.runs.delete(run);
  }
  private accept(value: unknown): void {
    if (!Array.isArray(value))
      throw new TypeError('WarDataList source must return an array.');
    this.setItems(value);
    this.state('ready');
    if (this.pendingPatches.length) {
      const patches = this.pendingPatches.splice(0);
      this.applyPatch(patches);
    }
  }
  private async attempt(run: RequestRun, attempt: number): Promise<void> {
    if (!this.runs.has(run)) return;
    try {
      const source = run.source;
      const request = run.request!;
      if (
        !run.provider &&
        source &&
        typeof source === 'object' &&
        ('subscribe' in source || Symbol.asyncIterator in source)
      ) {
        this.stream(run, source as WarDataListSource, attempt);
        return;
      }
      this.event('dataRequest', { request, attempt });
      let result: unknown;
      if (run.provider) {
        const provider = source as WarDataListProvider;
        result = this.cacheStore
          ? this.cached(run, provider, request)
          : typeof provider === 'function'
            ? provider(request)
            : provider.getData(request);
      } else result = typeof source === 'function' ? source(request) : source;
      if (this.timeout > 0)
        result = Promise.race([
          Promise.resolve(result),
          new Promise((_, reject) => {
            const timer = setTimeout(
              () => reject(new Error('WarDataList request timeout')),
              this.timeout,
            );
            run.cleanups.add(() => clearTimeout(timer));
          }),
        ]);
      result = await result;
      if (!this.runs.has(run)) return;
      if (run.provider) {
        const response = this.validateResponse(result, request.count);
        this.total = response.total;
        if (this.decideMode(response, run)) return;
        this.nextCursor = response.nextCursor;
        this.hasMore = response.hasMore;
        if (run.append) this.acceptMore(response, request);
        else this.accept(response.items);
        this.event('dataLoad', { request, response, attempt });
      } else {
        this.accept(result);
        this.event('dataLoad', {
          request,
          response: { items: result },
          attempt,
        });
      }
      this.finish(run);
    } catch (error) {
      this.failure(run, error, attempt);
    }
  }
  private async cached(
    run: RequestRun,
    provider: WarDataListProvider,
    request: WarDataListRequest,
  ): Promise<WarDataListResponse> {
    const store = this.cacheStore!;
    const result = await store.get(provider, request);
    if (result.status !== 'miss')
      this.event('cacheHit', {
        request,
        stale: result.status === 'stale',
        hits: store.hits,
        misses: store.misses,
      });
    if (result.revalidation) {
      this.revalidating = true;
      void result.revalidation.then((fresh) => {
        this.revalidating = false;
        if (
          fresh &&
          this.latestRun === run &&
          !this.runs.has(run) &&
          !run.append &&
          this.cacheStore === store
        ) {
          this.total = fresh.total;
          this.nextCursor = fresh.nextCursor;
          this.hasMore = fresh.hasMore;
          this.accept(fresh.items);
          this.event('dataLoad', {
            request,
            response: fresh,
            attempt: 1,
            revalidated: true,
          });
        }
        this.requestUpdate();
      });
    }
    return result.response;
  }
  /**
   * Applies a change at once and runs `commit`. If commit rejects, exactly that
   * change is reverted. Mutations on one key run in order; different keys are independent.
   */
  mutate(mutation: WarDataListMutation): Promise<WarDataListMutationResult> {
    const previous = this.mutationQueues.get(mutation.key) ?? Promise.resolve();
    const run = previous.then(() => this.runMutation(mutation));
    this.mutationQueues.set(mutation.key, run);
    void run.finally(() => {
      if (this.mutationQueues.get(mutation.key) === run)
        this.mutationQueues.delete(mutation.key);
    });
    return run;
  }
  private indexOfKey(key: WarDataListKey): number {
    return this.rawItems.findIndex((item, i) => this.getKey(item, i) === key);
  }
  private async runMutation(
    mutation: WarDataListMutation,
  ): Promise<WarDataListMutationResult> {
    const { type, key } = mutation;
    const index = this.indexOfKey(key);
    const before = index >= 0 ? this.rawItems[index] : undefined;
    const wasSelected = this.selectedKeys.includes(key);
    const next = [...this.rawItems];
    if (type === 'add') {
      const at = Math.max(
        0,
        Math.min(next.length, mutation.index ?? next.length),
      );
      next.splice(at, 0, mutation.item);
    } else if (index >= 0) {
      if (type === 'remove') next.splice(index, 1);
      else next[index] = mutation.item;
    }
    this.pendingKeys.add(key);
    this.setItems(next);
    this.selectedKeys =
      type === 'remove'
        ? this.selectedKeys.filter((k) => k !== key)
        : this.selectedKeys;
    try {
      const result = await mutation.commit();
      this.pendingKeys.delete(key);
      if (
        type !== 'remove' &&
        result !== undefined &&
        result !== null &&
        typeof result === 'object'
      ) {
        const at = this.indexOfKey(key);
        const replaced = [...this.rawItems];
        if (at >= 0) replaced[at] = result;
        this.setItems(replaced);
      } else this.requestUpdate();
      return this.settleMutation({ status: 'committed', type, key });
    } catch (error) {
      this.pendingKeys.delete(key);
      const items = [...this.rawItems];
      const at = this.indexOfKey(key);
      if (type === 'add') {
        if (at >= 0) items.splice(at, 1);
      } else if (type === 'update') {
        if (at >= 0) items[at] = before;
      } else {
        items.splice(Math.min(index, items.length), 0, before);
        if (wasSelected) this.selectedKeys = [...this.selectedKeys, key];
      }
      this.setItems(items);
      this.announcement = `Could not save, change reverted`;
      this.announcementAt = Date.now();
      return this.settleMutation({ status: 'rolledBack', type, key, error });
    }
  }
  private settleMutation(
    result: WarDataListMutationResult,
  ): WarDataListMutationResult {
    this.event('mutationSettled', result);
    return result;
  }
  /** Removes cached pages; with a predicate only entries whose params match. */
  invalidateCache(
    predicate?: (params: unknown, key: string) => boolean,
  ): number {
    return this.cacheStore?.invalidate(predicate) ?? 0;
  }
  private acceptMore(
    response: WarDataListResponse,
    request: WarDataListRequest,
  ): void {
    const known = new Set(
      this.rawItems.map((item, index) => this.getKey(item, index)),
    );
    const fresh = response.items.filter((item, index) => {
      const key = this.getKey(item, this.rawItems.length + index);
      if (this.itemKey !== undefined && known.has(key)) {
        console.warn(
          `WarDataList skipped an already loaded key: ${String(key)}`,
        );
        return false;
      }
      return true;
    });
    this.loadingMore = false;
    this.moreFailed = false;
    this.hasMore =
      response.hasMore ??
      (response.total !== undefined
        ? this.rawItems.length + fresh.length < response.total
        : response.items.length >= request.count);
    if (response.items.length === 0) this.hasMore = false;
    this.setItems([...this.rawItems, ...fresh]);
    this.state('ready');
    this.moreAnnouncement = `${fresh.length} more items loaded`;
    this.announcement = this.moreAnnouncement;
  }
  /** Loads the next chunk; concurrent calls and calls after the end are ignored. */
  loadMore(): void {
    if (this.localBatching()) {
      if (this.localLimit >= this.unfilteredCount) return;
      this.localLimit += this.pageSize;
      this.event('loadMoreRequested', { limit: this.localLimit });
      this.dirty = true;
      this.forceAll = true;
      this.requestUpdate();
      return;
    }
    if (
      !this.dataProvider ||
      this.loadingMore ||
      this.dataState === 'loading' ||
      this.hasMore === false
    )
      return;
    this.loadingMore = true;
    this.moreFailed = false;
    this.load(true);
  }
  private onListScroll(event: Event): void {
    if (!this.restoring) this.lastUserScroll = Date.now();
    this.trackBottom();
    if (this.loadMode !== 'scroll') return;
    const list = event.currentTarget as HTMLElement;
    const row = list.querySelector<HTMLElement>(ITEM_SELECTOR);
    const height = row?.offsetHeight || 32;
    const remaining =
      (list.scrollHeight - list.scrollTop - list.clientHeight) / height;
    if (remaining <= this.loadThreshold) this.loadMore();
  }
  private validateResponse(value: unknown, count: number): WarDataListResponse {
    if (
      !value ||
      typeof value !== 'object' ||
      !('items' in value) ||
      !Array.isArray(value.items)
    )
      throw new TypeError('Provider response.items must be an array.');
    const response = value as WarDataListResponse;
    if (
      response.total !== undefined &&
      (!Number.isFinite(response.total) ||
        !Number.isInteger(response.total) ||
        response.total < response.items.length)
    )
      throw new TypeError(
        'Provider total must be a non-negative integer at least as large as items.length.',
      );
    if (response.hasMore !== undefined && typeof response.hasMore !== 'boolean')
      throw new TypeError('Provider hasMore must be boolean.');
    if (response.items.length > count) {
      console.warn(
        'WarDataList provider returned more items than requested; truncating.',
      );
      return {
        ...response,
        items: response.items.slice(0, Math.max(0, count)),
      };
    }
    return response;
  }
  private failure(run: RequestRun, error: unknown, attempt: number): void {
    if (!this.runs.has(run)) return;
    const policy = this.retryPolicy;
    const status =
      error && typeof error === 'object' && 'status' in error
        ? error.status
        : undefined;
    let allowed = status !== 404;
    try {
      allowed = policy?.retryOn?.(error) ?? allowed;
    } catch {
      allowed = false;
    }
    const willRetry = !!policy && attempt < policy.maxAttempts && allowed;
    if (run.append) {
      this.loadingMore = false;
      this.moreFailed = true;
      this.loadError = error;
      this.runs.delete(run);
      for (const cleanup of run.cleanups) cleanup();
      run.cleanups.clear();
      this.state('ready');
      this.event('dataError', { error, attempt, willRetry: false });
      return;
    }
    this.loadError = error;
    const hadFocus = !!this.shadowRoot?.activeElement;
    this.state('error');
    this.event('dataError', { error, attempt, willRetry });
    if (hadFocus)
      void this.updateComplete.then(() =>
        this.shadowRoot
          ?.querySelector<HTMLButtonElement>('[role="alert"] button')
          ?.focus(),
      );
    for (const cleanup of run.cleanups) cleanup();
    run.cleanups.clear();
    if (!willRetry) {
      this.runs.delete(run);
      return;
    }
    const jitter = Math.max(0, Math.min(1, policy.jitter ?? 0));
    const delay =
      Math.min(
        policy.maxDelay ?? 30000,
        (policy.baseDelay ?? 500) * 2 ** (attempt - 1),
      ) *
      (1 + jitter * (Math.random() * 2 - 1));
    const schedule = () => {
      const timer = setTimeout(() => {
        if (!this.runs.has(run)) return;
        this.state('loading');
        void this.attempt(run, attempt + 1);
      }, delay);
      run.cleanups.add(() => clearTimeout(timer));
    };
    if (policy.waitForOnline && !navigator.onLine) {
      window.addEventListener('online', schedule, { once: true });
      run.cleanups.add(() => window.removeEventListener('online', schedule));
    } else schedule();
  }
  private stream(
    run: RequestRun,
    source: WarDataListSource,
    attempt: number,
  ): void {
    let completed = false;
    let frame: number | undefined;
    let snapshot: unknown;
    let patches: WarDataListPatch[] = [];
    const flush = () => {
      frame = undefined;
      if (!this.runs.has(run)) return;
      try {
        if (this.patchMode) {
          this.applyPatch(patches);
          patches = [];
        } else this.accept(snapshot);
      } catch (error) {
        fail(error);
        return;
      }
      if (completed) {
        this.state('complete');
        this.finish(run);
      }
    };
    const next = (value: unknown) => {
      if (completed || !this.runs.has(run)) return;
      if (this.patchMode) {
        if (!Array.isArray(value)) {
          fail(new TypeError('Patch stream must emit arrays.'));
          return;
        }
        patches.push(...(value as WarDataListPatch[]));
      } else snapshot = value;
      frame ??= requestAnimationFrame(flush);
    };
    const fail = (error: unknown) => {
      if (completed || !this.runs.has(run)) return;
      completed = true;
      this.failure(run, error, attempt);
    };
    const complete = () => {
      if (completed || !this.runs.has(run)) return;
      completed = true;
      if (frame === undefined) {
        this.state('complete');
        this.finish(run);
      }
    };
    run.cleanups.add(() => {
      if (frame !== undefined) cancelAnimationFrame(frame);
    });
    if (typeof source === 'object' && 'subscribe' in source) {
      const subscription = source.subscribe({ next, error: fail, complete });
      const cleanup = () => {
        if (typeof subscription === 'function') subscription();
        else subscription?.unsubscribe();
      };
      if (!this.runs.has(run) || completed) cleanup();
      else run.cleanups.add(cleanup);
    } else if (typeof source === 'object' && Symbol.asyncIterator in source) {
      const iterator = source[Symbol.asyncIterator]();
      run.cleanups.add(() => {
        void iterator.return?.().catch(() => undefined);
      });
      void (async () => {
        try {
          while (this.runs.has(run) && !completed) {
            const result = await iterator.next();
            if (result.done) {
              complete();
              break;
            }
            next(result.value);
          }
        } catch (error) {
          fail(error);
        }
      })();
    }
  }

  applyPatch(ops: WarDataListPatch[]): void {
    if (!Array.isArray(ops)) {
      this.event('patchError', {
        error: new TypeError('Patches must be an array'),
        ops,
      });
      return;
    }
    if (!this.hasSnapshot && this.dataState === 'loading') {
      this.pendingPatches.push(...ops);
      return;
    }
    const next = [...this.rawItems];
    for (const op of ops) {
      try {
        if (!op || !['add', 'update', 'remove', 'move'].includes(op.type))
          throw new Error('Invalid patch type');
        const index = next.findIndex(
          (item, i) => this.getKey(item, i) === op.key,
        );
        const destination = Math.max(
          0,
          Math.min(
            next.length,
            Number.isFinite(op.index) ? Math.trunc(op.index!) : next.length,
          ),
        );
        if (op.type === 'add') {
          if (op.item === undefined) throw new Error('Add requires an item');
          if (this.getKey(op.item, destination) !== op.key)
            throw new Error('Patch key must match item key');
          if (index >= 0 && !this.patchUpsert)
            throw new Error('Duplicate patch key');
          if (index >= 0) next[index] = op.item;
          else next.splice(destination, 0, op.item);
        } else {
          if (index < 0) throw new Error('Unknown patch key');
          if (op.type === 'remove') next.splice(index, 1);
          if (op.type === 'move') {
            const [item] = next.splice(index, 1);
            next.splice(Math.min(destination, next.length), 0, item);
          }
          if (op.type === 'update') {
            const item =
              op.item ??
              (op.changes &&
              typeof next[index] === 'object' &&
              next[index] !== null
                ? { ...next[index], ...op.changes }
                : undefined);
            if (item === undefined || this.getKey(item, index) !== op.key)
              throw new Error(
                'Update requires an item with the same key or object changes',
              );
            next[index] = item;
          }
        }
      } catch (error) {
        this.event('patchError', { op, error });
      }
    }
    this.setItems(next);
  }
}

defineWarElement('data-list', WarDataList);
