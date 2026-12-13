import {
  html,
  nothing,
  type PropertyDeclarations,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { devWarn } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import {
  transferCanon,
  transferNormalize,
  transferPath,
  transferPlanMove,
  transferText,
  transferRange,
  type TransferEntry,
  type TransferFieldNames,
  type TransferIssue,
  type TransferKey,
  type TransferKeyEquality,
  type TransferSkipped,
} from './transfer-model.js';
import {
  transferFormat,
  transferListMessages,
  type TransferMessages,
} from './transfer-messages.js';
import {
  transferListStyles,
  transferStructuralStyles,
} from './transfer-styles.js';
import {
  transferParts,
  transferTokenInventory,
  transferTokenName,
  type TransferClassName,
  type TransferPartState,
  type WarTransferTokenKey,
  type WarTransferTokenOverrides,
} from './transfer-theme.js';
import {
  transferBuiltinLoaders,
  transferIsRtlLocale,
  transferLocaleChain,
  transferLocaleLoaded,
  transferLocalePack,
  transferPseudo,
  transferRegisterLocale,
  transferStripBidi,
  type TransferMessageBundle,
} from './transfer-i18n.js';
import {
  TransferHistory,
  transferDefaultStorage,
  transferEnvelopeParse,
  transferSerialize,
  transferSignature,
  type TransferSnapshot,
  type TransferStorage,
} from './transfer-state.js';
import {
  TransferCache,
  transferDynamicWindow,
  transferWindow,
} from './transfer-load.js';
import { cssomStyle } from '../../base/cssom-style.js';
import {
  transferAutoScrollSpeed,
  transferReorder,
  transferShift,
} from './transfer-dnd.js';
import {
  transferMatchEntry,
  transferMatchRanges,
  transferSortEntries,
  type TransferRange,
  type TransferSearchOptions,
  type TransferSortKey,
} from './transfer-search.js';

export type WarTransferListTemplateResult = TemplateResult;
export type WarTransferListAnnouncements = Record<
  string,
  string | ((vars: Record<string, string | number>) => string)
>;

export type TransferSide = string;
export type TransferTrigger =
  'button' | 'doubleClick' | 'keyboard' | 'api' | 'remove' | 'reset' | 'prune';
export type TransferDirection = 'toTarget' | 'toSource';
export interface TransferBucket {
  id: string;
  title?: string;
  allowDuplicates?: boolean;
}
export interface TransferChangeDetail {
  value: unknown;
  previousValue: unknown;
  direction: TransferDirection | undefined;
  from: string;
  to: string;
  movedKeys: TransferKey[];
  movedItems: unknown[];
  skippedKeys: TransferSkipped[];
  targetKeys: TransferKey[];
  trigger: TransferTrigger;
}
export interface TransferBeforeDetail {
  direction: TransferDirection | undefined;
  from: string;
  to: string;
  keys: TransferKey[];
  source: TransferTrigger;
  action: string;
}
export type TransferResult = TransferChangeDetail & {
  cancelled: boolean;
  reason?: string;
  skipped?: TransferSkipped[];
};
export const TRANSFER_API_VERSION = '1.0.0';
export const TRANSFER_TEST_ID_PARTS = [
  'root',
  'pane-source',
  'pane-target',
  'list-source',
  'list-target',
  'search-source',
  'search-target',
  'select-all-source',
  'select-all-target',
  'button-moveToTarget',
  'button-moveToSource',
  'button-moveAllToTarget',
  'button-moveAllToSource',
  'live',
] as const;
export type TransferTestIdPart = (typeof TRANSFER_TEST_ID_PARTS)[number];
export const TRANSFER_WARNING_CODES: Readonly<Record<string, string>> = {
  'WTL-W001': 'A transfer was attempted against the configured direction.',
  'WTL-W002': 'A classNames key does not match a documented part.',
  'WTL-W003': 'The API was used after the element was destroyed.',
  'WTL-W004': 'A middleware stage did not call next().',
  'WTL-W005': 'Duplicate or missing item keys were found.',
};
export const transferWarningUrl = (code: string): string =>
  `https://ui.warlockcode.com/components/transfer-list/warnings#${code.toLowerCase()}`;
export interface TransferMiddlewareContext {
  items: TransferKey[];
  from: string;
  to: string;
  meta: Record<string, unknown>;
  aborted?: string;
  next(): void;
  abort(reason?: string): void;
}
export type TransferMiddleware = (ctx: TransferMiddlewareContext) => unknown;
export interface TransferPluginContext {
  api: TransferApi;
  on(event: string, handler: (...args: unknown[]) => void): () => void;
  registerSlot(name: string, render: () => WarTransferListTemplateResult | string): void;
}
export interface TransferListPlugin {
  name: string;
  version?: string;
  setup(ctx: TransferPluginContext): void | (() => void);
  teardown?: () => void;
}
export interface TransferApi {
  version: string;
  isReady(): boolean;
  moveTo(
    ids: readonly TransferKey[],
    target: string,
    options?: { index?: number; silent?: boolean; source?: string },
  ): Promise<TransferResult>;
  moveAll(
    direction: TransferDirection,
    options?: { scope?: 'all' | 'visible'; includeDisabled?: boolean },
  ): Promise<TransferResult>;
  select(
    ids: readonly TransferKey[],
    options?: { list?: string; mode?: 'replace' | 'add' | 'toggle' },
  ): TransferKey[];
  clear(scope?: 'left' | 'right' | 'all'): void;
  getSelection(): { left: TransferKey[]; right: TransferKey[] };
  scrollToItem(
    id: TransferKey,
    options?: {
      align?: 'start' | 'center' | 'end' | 'nearest';
      behavior?: 'auto' | 'smooth';
    },
  ): Promise<boolean>;
  focusItem(
    id: TransferKey,
    options?: { preventScroll?: boolean; select?: boolean },
  ): Promise<boolean>;
  focusList(list: string): boolean;
  getFocusedItem(): { id: TransferKey; list: string } | undefined;
  refresh(options?: {
    preserveSelection?: boolean;
    preserveScroll?: boolean;
    reload?: boolean;
  }): Promise<void>;
  getState(): Record<string, unknown>;
  setState(
    partial: Record<string, unknown>,
    options?: { silent?: boolean; merge?: boolean },
  ): void;
  moveWithin(ids: readonly TransferKey[], index: number): boolean;
  on(event: string, handler: (...args: unknown[]) => void): () => void;
  off(event: string, handler: (...args: unknown[]) => void): void;
  once(event: string, handler: (...args: unknown[]) => void): () => void;
  transaction<T>(fn: (api: TransferApi) => T | Promise<T>): Promise<T>;
  use(plugin: TransferListPlugin): void;
  unuse(name: string): boolean;
  addMiddleware(
    stage: 'validate' | 'transform' | 'commit',
    fn: TransferMiddleware,
  ): () => void;
}
/** The nine documented core methods of the handle. */
export const transferApiMethods = [
  'moveTo',
  'moveAll',
  'select',
  'clear',
  'scrollToItem',
  'focusItem',
  'refresh',
  'getState',
  'setState',
] as const;
export interface TransferCustomButton {
  id: string;
  label: string;
  icon?: string;
  onClick?: (api: WarTransferList) => void;
  isDisabled?: (api: WarTransferList) => boolean;
}
export type TransferSelection = Record<string, TransferKey[]>;
export interface TransferViewState {
  query: string;
  options: Partial<TransferSearchOptions>;
  chips: Record<string, unknown[]>;
  sort?: { field?: string; direction: 'asc' | 'desc' };
}
export interface TransferValidity {
  valueMissing: boolean;
  rangeUnderflow: boolean;
  rangeOverflow: boolean;
  customError: boolean;
  validatorError: boolean;
  valid: boolean;
}
export interface TransferValidatorContext {
  value: unknown;
  keys: TransferSnapshot;
  count: number;
  name: string;
}
export type TransferValidatorResult =
  string | null | undefined | false | { message: string; type?: string };
export type TransferValidator = (
  ctx: TransferValidatorContext,
) => TransferValidatorResult;
export type TransferAsyncValidator = (
  ctx: TransferValidatorContext,
) => TransferValidatorResult | Promise<TransferValidatorResult>;
export interface TransferFilterState {
  version: 1;
  [side: string]: TransferViewState | 1;
}
export interface TransferDropContext {
  items: TransferKey[];
  from: string;
  to: string;
  index: number;
}
export type TransferDropVerdict =
  boolean | { allowed: boolean; reason?: string };
interface DragState {
  side: string;
  keys: TransferKey[];
  label: string;
  x: number;
  y: number;
  pointerType: string;
  active: boolean;
  timer?: ReturnType<typeof setTimeout>;
  type: unknown;
}
interface DragOver {
  host: WarTransferList;
  side: string;
  index: number;
  row: number;
  before: boolean;
  allowed: boolean;
  reason?: string;
}
interface SharedDrag {
  group: string;
  keys: TransferKey[];
  items: unknown[];
  origin: WarTransferList;
  type: unknown;
}
let sharedDrag: SharedDrag | undefined;
export interface TransferColumn {
  field: string;
  title?: string;
  width?: string;
  align?: 'start' | 'center' | 'end';
  format?: (value: unknown, item: unknown) => string;
  cellTemplate?: (ctx: {
    value: unknown;
    item: unknown;
  }) => WarTransferListTemplateResult | string;
  headerTemplate?: (column: TransferColumn) => WarTransferListTemplateResult | string;
}
export interface TransferWorkerLike {
  postMessage(message: { id: number; query: string; labels: string[] }): void;
  terminate?(): void;
  onmessage:
    ((event: { data: { id: number; matches: number[] } }) => void) | null;
  onerror: ((event: unknown) => void) | null;
}
export interface TransferLoadRequest {
  signal: AbortSignal;
  offset: number;
  limit: number;
  page: number;
  filter: string;
  requestId: number;
}
export type TransferDataSource = (
  req: TransferLoadRequest,
) => Promise<
  | readonly unknown[]
  | { items: readonly unknown[]; total?: number; hasMore?: boolean }
>;
export interface TransferChip {
  field: string;
  label?: string;
  values: ReadonlyArray<unknown>;
  multiple?: boolean;
}
export interface TransferSortField {
  field: string;
  label?: string;
  type?: 'string' | 'number' | 'date' | 'natural';
}
export interface TransferProviderQuery {
  query: string;
  chips: Record<string, unknown[]>;
  sort: TransferViewState['sort'];
  offset: number;
  limit: number;
  signal: AbortSignal;
}
export type TransferProvider = (
  list: string,
  query: TransferProviderQuery,
) => Promise<{ items: readonly unknown[]; total?: number }>;
export interface TransferFilterContext {
  list: string;
  normalizedQuery: string;
  terms: string[];
  locale: string | undefined;
  fields: unknown;
}
type Buckets = Record<string, TransferKey[]>;
type Move = TransferDirection | { from: string; to: string };

const MODEL_PROPS = [
  'textField',
  'valueField',
  'itemDisabledField',
  'treeMode',
  'childrenField',
  'parentField',
  'items',
  'fieldNames',
  'getItemKey',
  'getItemLabel',
  'keyEquality',
  'isItemDisabled',
  'isItemLocked',
  'disabledField',
  'lockedField',
  'disabledReasonField',
  'lockedReasonField',
];
const isObject = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === 'object';

/**
 * A dual-list transfer control: move items between a source and one or more
 * target lists by checkbox, click, keyboard, button or API.
 *
 * @tag war-transfer-list
 * @fires {CustomEvent} war-change - A transfer was committed.
 * @fires {CustomEvent} war-selectionchange - The checked keys changed.
 * @fires {CustomEvent} war-beforetransfer - Cancelable; a transfer is about to happen.
 * @fires {CustomEvent} war-aftertransfer - A transfer was committed.
 * @fires {CustomEvent} war-limitreached - A min or max target count stopped a move.
 * @fires {CustomEvent} war-dataerror - The items had duplicate or invalid keys.
 * @csspart pane - One list pane.
 * @csspart list - The listbox.
 * @csspart item - One option.
 * @csspart buttons - The transfer button group.
 */
export class WarTransferList extends WarElement {
  static formAssociated = true;
  static override styles = [WarElement.styles, ...transferListStyles];
  static override properties: PropertyDeclarations = {
    items: { attribute: false },
    fieldNames: { attribute: false },
    getItemKey: { attribute: false },
    getItemLabel: { attribute: false },
    keyEquality: { attribute: 'key-equality' },
    sourceTitle: { attribute: 'source-title' },
    targetTitle: { attribute: 'target-title' },
    value: { attribute: false },
    defaultValue: { attribute: false },
    selectedKeys: { attribute: false },
    defaultSelectedKeys: { attribute: false },
    valueFormat: { attribute: 'value-format' },
    targetOrder: { attribute: 'target-order' },
    insertPosition: { attribute: 'insert-position' },
    missingKeyPolicy: { attribute: 'missing-key-policy' },
    renderMissingItem: { attribute: false },
    loading: { type: Boolean, reflect: true },
    targets: { attribute: false },
    membership: { attribute: false },
    sourceRetainsItems: { type: Boolean, attribute: 'source-retains-items' },
    name: { reflect: true },
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    selectionMode: { attribute: 'selection-mode' },
    selectOnRowClick: { type: Boolean, attribute: 'select-on-row-click' },
    rowClickBehavior: { attribute: 'row-click-behavior' },
    rangeSelection: { type: Boolean, attribute: 'range-selection' },
    showCheckboxes: { type: Boolean, attribute: 'show-checkboxes' },
    showSelectAll: { type: Boolean, attribute: 'show-select-all' },
    showSelectionCount: { type: Boolean, attribute: 'show-selection-count' },
    selectAllScope: { attribute: 'select-all-scope' },
    clearSelectionAfterMove: {
      type: Boolean,
      attribute: 'clear-selection-after-move',
    },
    showMoveAll: { type: Boolean, attribute: 'show-move-all' },
    showMoveFiltered: { type: Boolean, attribute: 'show-move-filtered' },
    filterText: { attribute: false },
    virtualization: { type: Boolean },
    itemHeight: { attribute: 'item-height' },
    listHeight: { type: Number, attribute: 'list-height' },
    overscan: { type: Number },
    estimatedItemHeight: { type: Number, attribute: 'estimated-item-height' },
    getItemHeight: { attribute: false },
    scrollingPlaceholder: { type: Boolean, attribute: 'scrolling-placeholder' },
    scrollDebounceMs: { type: Number, attribute: 'scroll-debounce-ms' },
    onScrollStateChange: { attribute: false },
    onFocusChange: { attribute: false },
    onItemMeasured: { attribute: false },
    focusedKey: { attribute: false },
    transferChunkSize: { type: Number, attribute: 'transfer-chunk-size' },
    transferCommitMode: { attribute: 'transfer-commit-mode' },
    onTransferProgress: { attribute: false },
    onTransferCancel: { attribute: false },
    filterFn: { attribute: false },
    filterStrategy: { attribute: 'filter-strategy' },
    workerFilterFactory: { attribute: false },
    workerFallback: { type: Boolean, attribute: 'worker-fallback' },
    onWorkerError: { attribute: false },
    incrementalFilter: { type: Boolean, attribute: 'incremental-filter' },
    dataSource: { attribute: false },
    loadingDelay: { type: Number, attribute: 'loading-delay' },
    loadingContent: { attribute: false },
    emptyContent: { attribute: false },
    errorContent: { attribute: false },
    onLoadStart: { attribute: false },
    onLoadEnd: { attribute: false },
    onLoadError: { attribute: false },
    onLoadAbort: { attribute: false },
    onLoadMore: { attribute: false },
    onPageChange: { attribute: false },
    skeleton: { type: Boolean },
    renderSkeleton: { attribute: false },
    skeletonCount: { type: Number, attribute: 'skeleton-count' },
    loadMode: { attribute: 'load-mode' },
    hasMore: { type: Boolean, attribute: 'has-more' },
    loadThreshold: { type: Number, attribute: 'load-threshold' },
    batchSize: { type: Number, attribute: 'batch-size' },
    endContent: { attribute: false },
    page: { type: Number },
    pageSize: { type: Number, attribute: 'page-size' },
    pageSizeOptions: { attribute: false },
    prefetchAdjacentPages: {
      type: Boolean,
      attribute: 'prefetch-adjacent-pages',
    },
    maxCachedPages: { type: Number, attribute: 'max-cached-pages' },
    measurementCacheLimit: {
      type: Number,
      attribute: 'measurement-cache-limit',
    },
    evictionPolicy: { attribute: 'eviction-policy' },
    onEvict: { attribute: false },
    cancelOnFilterChange: {
      type: Boolean,
      attribute: 'cancel-on-filter-change',
    },
    retryPolicy: { attribute: 'retry-policy' },
    maxRetries: { type: Number, attribute: 'max-retries' },
    minFilterLength: { type: Number, attribute: 'min-filter-length' },
    filterDebounceMs: { type: Number, attribute: 'filter-debounce-ms' },
    selectAllMode: { attribute: 'select-all-mode' },
    scrollAlign: { attribute: 'scroll-align' },
    preserveScrollOnPrepend: {
      type: Boolean,
      attribute: 'preserve-scroll-on-prepend',
    },
    onItemsChange: { attribute: false },
    perfOverlay: { type: Boolean, attribute: 'perf-overlay' },
    perfSampleRate: { type: Number, attribute: 'perf-sample-rate' },
    onPerfSample: { attribute: false },
    textField: { attribute: 'text-field' },
    valueField: { attribute: 'value-field' },
    itemDisabledField: { attribute: 'item-disabled-field' },
    itemTemplate: { attribute: false },
    iconField: { attribute: 'icon-field' },
    avatarField: { attribute: 'avatar-field' },
    avatarFallback: { attribute: 'avatar-fallback' },
    avatarShape: { attribute: 'avatar-shape' },
    leadingVisualSize: { attribute: 'leading-visual-size' },
    secondaryTextField: { attribute: 'secondary-text-field' },
    secondaryTextLines: { type: Number, attribute: 'secondary-text-lines' },
    badgeField: { attribute: 'badge-field' },
    badgeVariantField: { attribute: 'badge-variant-field' },
    badgeTemplate: { attribute: false },
    badgeStyle: { attribute: 'badge-style' },
    titles: { attribute: false },
    showCounter: { type: Boolean, attribute: 'show-counter' },
    counterFormat: { attribute: false },
    headerTemplate: { attribute: false },
    footerTemplate: { attribute: false },
    showFooter: { type: Boolean, attribute: 'show-footer' },
    emptyText: { attribute: false },
    buttonTemplate: { attribute: false },
    buttonLayout: { attribute: 'button-layout' },
    density: { reflect: true },
    viewMode: { attribute: 'view-mode' },
    columns: { attribute: false },
    showColumnHeaders: { type: Boolean, attribute: 'show-column-headers' },
    groupBy: { attribute: 'group-by' },
    collapsibleGroups: { type: Boolean, attribute: 'collapsible-groups' },
    groupsCollapsed: { attribute: false },
    groupSort: { attribute: false },
    groupHeaderTemplate: { attribute: false },
    groupSelectable: { type: Boolean, attribute: 'group-selectable' },
    treeMode: { type: Boolean, attribute: 'tree-mode' },
    childrenField: { attribute: 'children-field' },
    parentField: { attribute: 'parent-field' },
    expandedKeys: { attribute: false },
    targetTreeDisplay: { attribute: 'target-tree-display' },
    cascadeCheck: { attribute: 'cascade-check' },
    treeTransferMode: { attribute: 'tree-transfer-mode' },
    checkStrictly: { type: Boolean, attribute: 'check-strictly' },
    responsive: { type: Boolean },
    collapseBreakpoint: { type: Number, attribute: 'collapse-breakpoint' },
    collapseMode: { attribute: 'collapse-mode' },
    activeTab: { attribute: 'active-tab', reflect: true },
    textOverflow: { attribute: 'text-overflow' },
    showOverflowTooltip: { type: Boolean, attribute: 'show-overflow-tooltip' },
    tooltipTemplate: { attribute: false },
    onGroupToggle: { attribute: false },
    onTabChange: { attribute: false },
    onExpand: { attribute: false },
    onCollapse: { attribute: false },
    dragDrop: { attribute: false },
    transferMode: { attribute: 'transfer-mode' },
    reorderable: { attribute: false },
    dropPosition: { attribute: 'drop-position' },
    showMoveButtons: { type: Boolean, attribute: 'show-move-buttons' },
    moveButtons: { attribute: false },
    dropIndicator: { attribute: 'drop-indicator', reflect: true },
    renderDropIndicator: { attribute: false },
    multiDrag: { type: Boolean, attribute: 'multi-drag' },
    dragBadge: { attribute: false },
    dragHandle: { type: Boolean, attribute: 'drag-handle' },
    renderDragPreview: { attribute: false },
    autoScroll: { attribute: false },
    dragThreshold: { type: Number, attribute: 'drag-threshold' },
    cancelOnEscape: { type: Boolean, attribute: 'cancel-on-escape' },
    revertAnimation: { type: Boolean, attribute: 'revert-animation' },
    keyboardDrag: { attribute: false },
    announcements: { attribute: false },
    touch: { attribute: false },
    pointerTypes: { attribute: false },
    canDrop: { attribute: false },
    dropRules: { attribute: false },
    isItemDraggable: { attribute: false },
    pinnedField: { attribute: 'pinned-field' },
    onBeforeDrop: { attribute: false },
    dropValidation: { attribute: false },
    dragGroup: { attribute: false },
    acceptsTypes: { attribute: false },
    itemType: { attribute: false },
    controlled: { type: Boolean },
    onDragStart: { attribute: false },
    onDragEnd: { attribute: false },
    onDragCancel: { attribute: false },
    onReorder: { attribute: false },
    onDropRejected: { attribute: false },
    onDrop: { attribute: false },
    onTransfer: { attribute: false },
    onExternalDrop: { attribute: false },
    onExternalDragOut: { attribute: false },
    onOrderChange: { attribute: false },
    sourceSearch: { attribute: false },
    targetSearch: { attribute: false },
    searchOptions: { attribute: false },
    searchable: { type: Boolean },
    searchDebounce: { type: Number, attribute: 'search-debounce' },
    clearOnEscape: { type: Boolean, attribute: 'clear-on-escape' },
    showCounts: { type: Boolean, attribute: 'show-counts' },
    countFormat: { attribute: false },
    sortable: { type: Boolean },
    sortFields: { attribute: false },
    sortBy: { attribute: 'sort-by' },
    sortDirection: { attribute: 'sort-direction' },
    sortKeys: { attribute: false },
    sortComparator: { attribute: false },
    nullsPosition: { attribute: 'nulls-position' },
    sortLocale: { attribute: 'sort-locale' },
    sortCollation: { attribute: false },
    keepSourceOrder: { type: Boolean, attribute: 'keep-source-order' },
    orderKey: { attribute: false },
    filterPredicate: { attribute: false },
    filterPredicateMode: { attribute: 'filter-predicate-mode' },
    filterChips: { attribute: false },
    highlightMatches: { type: Boolean, attribute: 'highlight-matches' },
    highlightClass: { attribute: 'highlight-class' },
    renderHighlight: { attribute: false },
    preserveHiddenSelection: {
      type: Boolean,
      attribute: 'preserve-hidden-selection',
    },
    transferScope: { attribute: 'transfer-scope' },
    hiddenSelectionNotice: {
      type: Boolean,
      attribute: 'hidden-selection-notice',
    },
    onTransferIntoFiltered: { attribute: 'on-transfer-into-filtered' },
    pinnedDuration: { type: Number, attribute: 'pinned-duration' },
    filterState: { attribute: false },
    defaultFilterState: { attribute: false },
    filterMode: { attribute: 'filter-mode' },
    dataProvider: { attribute: false },
    noResultsTemplate: { attribute: false },
    emptyTemplate: { attribute: false },
    noResultsActions: { attribute: false },
    onSearchChange: { attribute: false },
    onSearchInput: { attribute: false },
    onSearchClear: { attribute: false },
    onCountChange: { attribute: false },
    onSortChange: { attribute: false },
    onChipFilterChange: { attribute: false },
    onFilterStateChange: { attribute: false },
    onTransferFeedback: { attribute: false },
    transferOnDoubleClick: {
      type: Boolean,
      attribute: 'transfer-on-double-click',
    },
    doubleClickScope: { attribute: 'double-click-scope' },
    keyboardShortcuts: { type: Boolean, attribute: 'keyboard-shortcuts' },
    transferOnEnter: { type: Boolean, attribute: 'transfer-on-enter' },
    transferDirection: { attribute: 'transfer-direction' },
    showItemRemove: { type: Boolean, attribute: 'show-item-remove' },
    buttons: { attribute: false },
    buttonLabels: { attribute: false },
    showButtonTooltips: { type: Boolean, attribute: 'show-button-tooltips' },
    buttonPosition: { attribute: 'button-position', reflect: true },
    orientation: { reflect: true },
    disabledReasonField: { attribute: 'disabled-reason-field' },
    disabledField: { attribute: 'disabled-field' },
    lockedField: { attribute: 'locked-field' },
    lockedReasonField: { attribute: 'locked-reason-field' },
    isItemDisabled: { attribute: false },
    isItemLocked: { attribute: false },
    lockedSelectable: { type: Boolean, attribute: 'locked-selectable' },
    maxTargetItems: { type: Number, attribute: 'max-target-items' },
    minTargetItems: { type: Number, attribute: 'min-target-items' },
    serializeMode: { attribute: 'serialize-mode' },
    delimiter: {},
    valueKey: { attribute: 'value-key' },
    serializer: { attribute: false },
    minItems: { type: Number, attribute: 'min-items' },
    maxItems: { type: Number, attribute: 'max-items' },
    maxBehavior: { attribute: 'max-behavior' },
    showErrors: { type: Boolean, attribute: 'show-errors' },
    errorPlacement: { attribute: 'error-placement' },
    errorTemplate: { attribute: false },
    validators: { attribute: false },
    asyncValidators: { attribute: false },
    asyncDebounce: { type: Number, attribute: 'async-debounce' },
    validateOn: { attribute: 'validate-on' },
    showErrorsWhen: { attribute: 'show-errors-when' },
    initialValue: { attribute: false },
    dirtyCompare: { attribute: false },
    resetScope: { attribute: 'reset-scope' },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    history: { type: Boolean },
    maxHistory: { type: Number, attribute: 'max-history' },
    coalesceMs: { type: Number, attribute: 'coalesce-ms' },
    showHistoryControls: { type: Boolean, attribute: 'show-history-controls' },
    undoShortcut: { type: Boolean, attribute: 'undo-shortcut' },
    stateKey: { attribute: 'state-key' },
    persist: { type: Boolean },
    persistFields: { attribute: false },
    storage: { attribute: false },
    scrollAnchor: { attribute: 'scroll-anchor' },
    restoreScroll: { type: Boolean, attribute: 'restore-scroll' },
    stateVersion: { type: Number, attribute: 'state-version' },
    migrate: { attribute: false },
    reconcile: {},
    restoreValidation: { type: Boolean, attribute: 'restore-validation' },
    stateTtl: { type: Number, attribute: 'state-ttl' },
    storeKeysOnly: { type: Boolean, attribute: 'store-keys-only' },
    stateTransform: { attribute: false },
    clearOnSubmit: { type: Boolean, attribute: 'clear-on-submit' },
    stateLoading: { type: Boolean, attribute: 'state-loading', reflect: true },
    sourceLabel: { attribute: 'source-label' },
    targetLabel: { attribute: 'target-label' },
    sourceLabelledBy: { attribute: 'source-labelledby' },
    targetLabelledBy: { attribute: 'target-labelledby' },
    buttonLabelTemplate: { attribute: false },
    showButtonText: { type: Boolean, attribute: 'show-button-text' },
    focusMemory: { type: Boolean, attribute: 'focus-memory' },
    initialFocus: { attribute: 'initial-focus' },
    navPageSize: { type: Number, attribute: 'nav-page-size' },
    wrapFocus: { type: Boolean, attribute: 'wrap-focus' },
    selectionFollowsFocus: {
      type: Boolean,
      attribute: 'selection-follows-focus',
    },
    typeAhead: { type: Boolean, attribute: 'type-ahead' },
    typeAheadTimeout: { type: Number, attribute: 'type-ahead-timeout' },
    typeAheadMatcher: { attribute: false },
    itemTextValue: { attribute: false },
    focusAfterTransfer: { attribute: 'focus-after-transfer' },
    announcementPoliteness: { attribute: 'announcement-politeness' },
    announceCounts: { type: Boolean, attribute: 'announce-counts' },
    focusVisibleOnly: {
      type: Boolean,
      attribute: 'focus-visible-only',
      reflect: true,
    },
    minTargetSize: { type: Number, attribute: 'min-target-size' },
    focusableWhenDisabled: {
      type: Boolean,
      attribute: 'focusable-when-disabled',
    },
    prefersContrast: { attribute: 'prefers-contrast', reflect: true },
    reducedMotion: { attribute: 'reduced-motion', reflect: true },
    animationDuration: { type: Number, attribute: 'animation-duration' },
    highlightMoved: { type: Boolean, attribute: 'highlight-moved' },
    itemMoveButton: { type: Boolean, attribute: 'item-move-button' },
    doubleClickToMove: { type: Boolean, attribute: 'double-click-to-move' },
    filterable: { type: Boolean },
    filterLabel: { attribute: 'filter-label' },
    filterPlaceholder: { attribute: 'filter-placeholder' },
    filterAnnouncement: { attribute: 'filter-announcement' },
    reorderShortcuts: { type: Boolean, attribute: 'reorder-shortcuts' },
    groupLabel: { attribute: false },
    locale: { reflect: false },
    showMessageKeys: { type: Boolean, attribute: 'show-message-keys' },
    onMissingMessage: { attribute: false },
    pluralRules: { attribute: false },
    numberFormatOptions: { attribute: false },
    numberingSystem: { attribute: 'numbering-system' },
    compactCounts: { type: Boolean, attribute: 'compact-counts' },
    messageOverrides: { attribute: false },
    inheritDir: { type: Boolean, attribute: 'inherit-dir' },
    icons: { attribute: false },
    mirrorIcons: { type: Boolean, attribute: 'mirror-icons' },
    keyboardMap: { attribute: false },
    searchSensitivity: { attribute: 'search-sensitivity' },
    searchLocale: { attribute: 'search-locale' },
    collatorOptions: { attribute: false },
    itemDir: { attribute: 'item-dir' },
    isolateItemText: { type: Boolean, attribute: 'isolate-item-text' },
    stripBidiControls: { type: Boolean, attribute: 'strip-bidi-controls' },
    itemLang: { attribute: 'item-lang' },
    getItemLang: { attribute: false },
    announcementMessages: { attribute: false },
    announcementVerbosity: { attribute: 'announcement-verbosity' },
    fallbackLocales: { attribute: false },
    showFallbackOverlay: { type: Boolean, attribute: 'show-fallback-overlay' },
    localeLoader: { attribute: false },
    pseudoOptions: { attribute: false },
    labelOverflow: { attribute: 'label-overflow' },
    hyphenate: { type: Boolean },
    itemOverflow: { attribute: 'item-overflow' },
    minPanelWidth: { type: Number, attribute: 'min-panel-width' },
    showSelectionSummary: {
      type: Boolean,
      attribute: 'show-selection-summary',
    },
    summaryMaxItems: { type: Number, attribute: 'summary-max-items' },
    listFormatOptions: { attribute: false },
    panelDir: { attribute: false },
    dropIndicatorPosition: { attribute: 'drop-indicator-position' },
    theme: { reflect: true },
    size: { reflect: true },
    tokens: { attribute: false },
    classNames: { attribute: false },
    unstyled: { type: Boolean, reflect: true },
    animation: { reflect: true },
    animationStagger: { type: Number, attribute: 'animation-stagger' },
    forceState: { attribute: 'force-state', reflect: true },
    testIdPrefix: { attribute: 'test-id-prefix' },
    testIds: { attribute: false },
    testMode: { type: Boolean, attribute: 'test-mode', reflect: true },
    idPrefix: { attribute: 'id-prefix' },
    devWarnings: { attribute: 'dev-warnings' },
    onDevWarning: { attribute: false },
    onReady: { attribute: false },
    plugins: { attribute: false },
    middleware: { attribute: false },
    transferTimeout: { type: Number, attribute: 'transfer-timeout' },
    overflowPolicy: { attribute: 'overflow-policy' },
    showCapacity: { type: Boolean, attribute: 'show-capacity' },
    transferPending: {
      type: Boolean,
      reflect: true,
      attribute: 'transfer-pending',
    },
    pendingIndicator: { type: Boolean, attribute: 'pending-indicator' },
    preserveSelectionOnFilter: {
      type: Boolean,
      attribute: 'preserve-selection-on-filter',
    },
    showHiddenSelectionHint: {
      type: Boolean,
      attribute: 'show-hidden-selection-hint',
    },
    moveHiddenSelected: { type: Boolean, attribute: 'move-hidden-selected' },
    messages: { attribute: false },
    beforeTransfer: { attribute: false },
    onValueChange: { attribute: false },
    onSelectionChange: { attribute: false },
    onBeforeTransfer: { attribute: false },
    onAfterTransfer: { attribute: false },
    onLimitReached: { attribute: false },
    onDataError: { attribute: false },
    onMissingKeys: { attribute: false },
    onItemDoubleClick: { attribute: false },
    onItemRemove: { attribute: false },
    onValidityChange: { attribute: false },
    onTransferRejected: { attribute: false },
    onKeyboardTransfer: { attribute: false },
    onDisabledItemClick: { attribute: false },
  };

  declare items: readonly unknown[];
  declare fieldNames: TransferFieldNames | undefined;
  declare getItemKey: ((item: unknown) => TransferKey) | undefined;
  declare getItemLabel: ((item: unknown) => string) | undefined;
  declare keyEquality: TransferKeyEquality;
  declare sourceTitle: string | undefined;
  declare targetTitle: string | undefined;
  declare value: unknown;
  declare defaultValue: unknown;
  declare selectedKeys: TransferSelection | undefined;
  declare defaultSelectedKeys: TransferSelection | undefined;
  declare valueFormat: 'keys' | 'items';
  declare targetOrder: 'append' | 'prepend' | 'source';
  declare insertPosition: 'start' | 'end' | undefined;
  declare missingKeyPolicy: 'retain' | 'prune';
  declare renderMissingItem: ((key: TransferKey) => string) | undefined;
  declare loading: boolean;
  declare targets: readonly TransferBucket[] | undefined;
  declare membership: 'exclusive' | 'shared';
  declare sourceRetainsItems: boolean | undefined;
  declare name: string;
  declare required: boolean;
  declare disabled: boolean;
  declare selectionMode: 'multiple' | 'single';
  declare selectOnRowClick: boolean;
  declare rowClickBehavior: 'toggle' | 'replace';
  declare rangeSelection: boolean;
  declare showCheckboxes: boolean;
  declare showSelectAll: boolean;
  declare showSelectionCount: boolean;
  declare selectAllScope: 'all' | 'filtered';
  declare clearSelectionAfterMove: boolean;
  declare showMoveAll: boolean;
  declare showMoveFiltered: boolean;
  declare filterText: string | Record<string, string> | undefined;
  declare onFocusChange: ((key: TransferKey) => void) | undefined;
  declare virtualization: boolean;
  declare itemHeight: number | 'dynamic';
  declare listHeight: number;
  declare overscan: number;
  declare estimatedItemHeight: number;
  declare getItemHeight: ((item: unknown) => number) | undefined;
  declare scrollingPlaceholder: boolean;
  declare scrollDebounceMs: number;
  declare onScrollStateChange: ((scrolling: boolean) => void) | undefined;
  declare onItemMeasured:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare focusedKey: unknown;
  declare transferChunkSize: number;
  declare transferCommitMode: 'perChunk' | 'atEnd';
  declare onTransferProgress:
    ((p: { processed: number; total: number }) => void) | undefined;
  declare onTransferCancel:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare filterFn: ((item: unknown, query: string) => boolean) | undefined;
  declare filterStrategy: 'main' | 'worker';
  declare workerFilterFactory: (() => TransferWorkerLike) | undefined;
  declare workerFallback: boolean;
  declare onWorkerError: ((error: unknown) => void) | undefined;
  declare incrementalFilter: boolean;
  declare dataSource: TransferDataSource | undefined;
  declare loadingDelay: number;
  declare loadingContent: (() => WarTransferListTemplateResult | string) | undefined;
  declare emptyContent: (() => WarTransferListTemplateResult | string) | undefined;
  declare errorContent:
    ((error: unknown) => WarTransferListTemplateResult | string) | undefined;
  declare onLoadStart: ((detail: Record<string, unknown>) => void) | undefined;
  declare onLoadEnd: ((detail: Record<string, unknown>) => void) | undefined;
  declare onLoadError: ((detail: Record<string, unknown>) => void) | undefined;
  declare onLoadAbort: ((detail: Record<string, unknown>) => void) | undefined;
  declare onLoadMore: ((detail: Record<string, unknown>) => void) | undefined;
  declare onPageChange: ((page: number) => void) | undefined;
  declare skeleton: boolean;
  declare renderSkeleton:
    ((index: number) => WarTransferListTemplateResult | string) | undefined;
  declare skeletonCount: number;
  declare loadMode: 'all' | 'infinite' | 'paged';
  declare hasMore: boolean;
  declare loadThreshold: number;
  declare batchSize: number;
  declare endContent: (() => WarTransferListTemplateResult | string) | undefined;
  declare page: number;
  declare pageSizeOptions: readonly number[] | undefined;
  declare prefetchAdjacentPages: boolean;
  declare maxCachedPages: number;
  declare measurementCacheLimit: number;
  declare evictionPolicy: 'lru' | 'fifo';
  declare onEvict: ((detail: Record<string, unknown>) => void) | undefined;
  declare cancelOnFilterChange: boolean;
  declare retryPolicy: 'none' | 'auto';
  declare maxRetries: number;
  declare minFilterLength: number;
  declare filterDebounceMs: number | undefined;
  declare selectAllMode: 'loaded' | 'all-matching';
  declare scrollAlign: 'start' | 'center' | 'end';
  declare preserveScrollOnPrepend: boolean;
  declare onItemsChange: ((items: readonly unknown[]) => void) | undefined;
  declare perfOverlay: boolean;
  declare perfSampleRate: number;
  declare onPerfSample: ((sample: Record<string, unknown>) => void) | undefined;
  declare textField: string | undefined;
  declare valueField: string | undefined;
  declare itemDisabledField: string | undefined;
  declare itemTemplate:
    | ((ctx: {
        item: unknown;
        checked: boolean;
        disabled: boolean;
        panel: string;
        index: number;
        highlightText: string;
      }) => WarTransferListTemplateResult | string)
    | undefined;
  declare iconField: string | undefined;
  declare avatarField: string | undefined;
  declare avatarFallback: 'initials' | 'none';
  declare avatarShape: 'circle' | 'square';
  declare leadingVisualSize: string | undefined;
  declare secondaryTextField: string | undefined;
  declare secondaryTextLines: number;
  declare badgeField: string | undefined;
  declare badgeVariantField: string | undefined;
  declare badgeTemplate:
    | ((ctx: {
        value: unknown;
        variant: string;
        item: unknown;
      }) => WarTransferListTemplateResult | string)
    | undefined;
  declare badgeStyle: 'pill' | 'dot';
  declare titles: readonly string[] | undefined;
  declare showCounter: boolean;
  declare counterFormat:
    | string
    | ((c: { checked: number; total: number; visible: number }) => string)
    | undefined;
  declare headerTemplate:
    | ((ctx: {
        panel: string;
        checkedCount: number;
        totalCount: number;
        filteredCount: number;
      }) => WarTransferListTemplateResult | string)
    | undefined;
  declare footerTemplate:
    | ((ctx: {
        panel: string;
        checkedCount: number;
        totalCount: number;
      }) => WarTransferListTemplateResult | string)
    | Record<
        string,
        (ctx: {
          panel: string;
          checkedCount: number;
          totalCount: number;
        }) => WarTransferListTemplateResult | string
      >
    | undefined;
  declare showFooter: boolean;
  declare emptyText:
    string | Record<string, string | Record<string, string>> | undefined;
  declare buttonTemplate:
    | ((ctx: {
        direction: string;
        disabled: boolean;
        count: number;
        execute: () => void;
      }) => WarTransferListTemplateResult | string)
    | undefined;
  declare buttonLayout: 'stacked' | 'inline';
  declare density: 'compact' | 'standard' | 'comfortable' | 'spacious';
  declare viewMode: 'list' | 'table';
  declare columns: readonly TransferColumn[] | undefined;
  declare showColumnHeaders: boolean;
  declare groupBy: string | ((item: unknown) => string) | undefined;
  declare collapsibleGroups: boolean;
  declare groupsCollapsed: string[] | Record<string, string[]> | undefined;
  declare groupSort: ((a: string, b: string) => number) | undefined;
  declare groupHeaderTemplate:
    | ((ctx: {
        key: string;
        items: unknown[];
        checkedCount: number;
        collapsed: boolean;
      }) => WarTransferListTemplateResult | string)
    | undefined;
  declare groupSelectable: boolean;
  declare treeMode: boolean;
  declare childrenField: string;
  declare parentField: string | undefined;
  declare expandedKeys: TransferKey[] | undefined;
  declare targetTreeDisplay: 'tree' | 'flat';
  declare cascadeCheck: 'none' | 'down' | 'up' | 'both';
  declare treeTransferMode: 'leavesOnly' | 'parentsAndLeaves' | 'topMost';
  declare checkStrictly: boolean;
  declare responsive: boolean;
  declare collapseBreakpoint: number;
  declare collapseMode: 'tabs' | 'stack' | 'none';
  declare activeTab: 'source' | 'target';
  declare textOverflow: 'ellipsis' | 'wrap' | 'middle';
  declare showOverflowTooltip: boolean;
  declare tooltipTemplate: ((item: unknown) => string) | undefined;
  declare onGroupToggle:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onTabChange: ((detail: Record<string, unknown>) => void) | undefined;
  declare onExpand: ((detail: Record<string, unknown>) => void) | undefined;
  declare onCollapse: ((detail: Record<string, unknown>) => void) | undefined;
  declare dragDrop:
    | { enabled?: boolean; pointer?: boolean; keyboardGrab?: boolean }
    | undefined;
  declare transferMode: 'move' | 'copy';
  declare reorderable:
    | boolean
    | 'source'
    | 'target'
    | 'both'
    | 'none'
    | { source?: boolean; target?: boolean }
    | undefined;
  declare dropPosition: 'at-pointer' | 'end';
  declare showMoveButtons: boolean;
  declare moveButtons:
    { position?: 'side' | 'bottom'; showEdge?: boolean } | undefined;
  declare dropIndicator: 'line' | 'placeholder' | 'highlight';
  declare renderDropIndicator:
    ((ctx: Record<string, unknown>) => WarTransferListTemplateResult | string) | undefined;
  declare multiDrag: boolean;
  declare dragBadge:
    boolean | { format?: (count: number) => string } | undefined;
  declare dragHandle: boolean;
  declare renderDragPreview:
    | ((ctx: { count: number; label: string }) => WarTransferListTemplateResult | string)
    | undefined;
  declare autoScroll:
    boolean | { edgeSize?: number; maxSpeed?: number } | undefined;
  declare dragThreshold: number;
  declare cancelOnEscape: boolean;
  declare revertAnimation: boolean;
  declare keyboardDrag: { enabled?: boolean; grabKey?: string } | undefined;
  declare announcements:
    | Record<
        string,
        string | ((vars: Record<string, string | number>) => string)
      >
    | undefined;
  declare touch:
    | { activationDelay?: number; tolerance?: number; haptics?: boolean }
    | undefined;
  declare pointerTypes:
    { mouse?: boolean; pen?: boolean; touch?: boolean } | undefined;
  declare canDrop:
    ((ctx: TransferDropContext) => TransferDropVerdict) | undefined;
  declare dropRules:
    | ReadonlyArray<(ctx: TransferDropContext) => TransferDropVerdict>
    | undefined;
  declare isItemDraggable: ((item: unknown) => boolean) | undefined;
  declare pinnedField: string;
  declare onBeforeDrop:
    | ((ctx: TransferDropContext) => boolean | void | Promise<boolean | void>)
    | undefined;
  declare dropValidation: { mode?: 'blocking' | 'optimistic' } | undefined;
  declare dragGroup: string | { name: string } | undefined;
  declare acceptsTypes: readonly unknown[] | undefined;
  declare itemType: string | ((item: unknown) => unknown) | undefined;
  declare controlled: boolean;
  declare onDragStart: ((detail: Record<string, unknown>) => void) | undefined;
  declare onDragEnd: ((detail: Record<string, unknown>) => void) | undefined;
  declare onDragCancel: ((detail: Record<string, unknown>) => void) | undefined;
  declare onReorder: ((detail: Record<string, unknown>) => void) | undefined;
  declare onDropRejected:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onDrop: ((detail: Record<string, unknown>) => void) | undefined;
  declare onTransfer: ((detail: Record<string, unknown>) => void) | undefined;
  declare onExternalDrop:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onExternalDragOut:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onOrderChange:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare sourceSearch: TransferSearchOptions | undefined;
  declare targetSearch: TransferSearchOptions | undefined;
  declare searchOptions: TransferSearchOptions | undefined;
  declare searchable: boolean;
  declare searchDebounce: number;
  declare clearOnEscape: boolean;
  declare showCounts: boolean;
  declare countFormat:
    | string
    | ((counts: Record<string, number | boolean | string>) => string)
    | undefined;
  declare sortable: boolean;
  declare sortFields: readonly TransferSortField[] | undefined;
  declare sortBy: string | undefined;
  declare sortDirection: 'asc' | 'desc';
  declare sortKeys: readonly TransferSortKey[] | undefined;
  declare sortComparator:
    ((a: TransferEntry, b: TransferEntry) => number) | undefined;
  declare nullsPosition: 'first' | 'last';
  declare sortLocale: string | undefined;
  declare sortCollation: Intl.CollatorOptions | undefined;
  declare keepSourceOrder: boolean;
  declare orderKey: string | ((item: unknown) => unknown) | undefined;
  declare filterPredicate:
    | ((item: unknown, query: string, ctx: TransferFilterContext) => boolean)
    | undefined;
  declare filterPredicateMode: 'replace' | 'and' | 'or';
  declare filterChips: readonly TransferChip[] | undefined;
  declare highlightMatches: boolean;
  declare highlightClass: string;
  declare renderHighlight:
    | ((text: string, ranges: TransferRange[]) => WarTransferListTemplateResult | string)
    | undefined;
  declare preserveHiddenSelection: boolean | undefined;
  declare transferScope: 'visibleSelected' | 'allSelected' | undefined;
  declare hiddenSelectionNotice: boolean | undefined;
  declare onTransferIntoFiltered: 'hide' | 'pinVisible' | 'clearFilter';
  declare pinnedDuration: number;
  declare filterState: TransferFilterState | undefined;
  declare defaultFilterState: TransferFilterState | undefined;
  declare filterMode: 'client' | 'server';
  declare dataProvider: TransferProvider | undefined;
  declare pageSize: number;
  declare noResultsTemplate:
    ((ctx: Record<string, unknown>) => WarTransferListTemplateResult | string) | undefined;
  declare emptyTemplate:
    ((ctx: Record<string, unknown>) => WarTransferListTemplateResult | string) | undefined;
  declare noResultsActions: readonly string[] | undefined;
  declare onSearchChange:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onSearchInput:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onSearchClear:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onCountChange:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onSortChange: ((detail: Record<string, unknown>) => void) | undefined;
  declare onChipFilterChange:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onFilterStateChange:
    ((state: TransferFilterState) => void) | undefined;
  declare onTransferFeedback:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare transferOnDoubleClick: boolean;
  declare doubleClickScope: 'item' | 'selection';
  declare keyboardShortcuts: boolean;
  declare transferOnEnter: boolean;
  declare transferDirection: 'both' | TransferDirection;
  declare showItemRemove: boolean;
  declare buttons: ReadonlyArray<string | TransferCustomButton> | undefined;
  declare buttonLabels: Record<string, string> | undefined;
  declare showButtonTooltips: boolean;
  declare buttonPosition: 'center' | 'top' | 'bottom';
  declare orientation: 'horizontal' | 'vertical';
  declare disabledField: string;
  declare disabledReasonField: string;
  declare lockedField: string;
  declare lockedReasonField: string;
  declare isItemDisabled: ((item: unknown) => boolean) | undefined;
  declare isItemLocked: ((item: unknown) => boolean) | undefined;
  declare lockedSelectable: boolean;
  declare maxTargetItems: number | undefined;
  declare minTargetItems: number | undefined;
  declare serializeMode: 'repeat' | 'delimited' | 'json';
  declare delimiter: string;
  declare valueKey: string | undefined;
  declare serializer:
    | ((
        keys: TransferKey[],
        ctx: { name: string; list: string },
      ) => Array<[string, string]>)
    | undefined;
  declare minItems: number | undefined;
  declare maxItems: number | undefined;
  declare maxBehavior: 'block' | 'allow';
  declare showErrors: boolean;
  declare errorPlacement: 'top' | 'bottom';
  declare errorTemplate:
    | ((e: { type: string; message: string }) => WarTransferListTemplateResult | string)
    | undefined;
  declare validators: readonly TransferValidator[] | undefined;
  declare asyncValidators: readonly TransferAsyncValidator[] | undefined;
  declare asyncDebounce: number;
  declare validateOn: 'change' | 'blur' | 'submit' | 'manual';
  declare showErrorsWhen: 'touched' | 'dirty' | 'submitted' | 'always';
  declare initialValue: unknown;
  declare dirtyCompare: ((a: unknown, b: unknown) => boolean) | undefined;
  declare resetScope: 'value' | 'all';
  declare readOnly: boolean;
  declare history: boolean;
  declare maxHistory: number;
  declare coalesceMs: number;
  declare showHistoryControls: boolean;
  declare undoShortcut: boolean;
  declare stateKey: string | undefined;
  declare persist: boolean;
  declare persistFields: readonly string[] | undefined;
  declare storage: TransferStorage | undefined;
  declare scrollAnchor: 'offset' | 'key';
  declare restoreScroll: boolean;
  declare stateVersion: number;
  declare migrate:
    | ((
        data: Record<string, unknown>,
        from: number,
        to: number,
      ) => Record<string, unknown> | Promise<Record<string, unknown>>)
    | undefined;
  declare reconcile: 'drop' | 'keep';
  declare onStaleItems: ((detail: { keys: TransferKey[] }) => void) | undefined;
  declare restoreValidation: boolean;
  declare stateTtl: number | undefined;
  declare storeKeysOnly: boolean;
  declare stateTransform:
    | {
        serialize?: (text: string) => string;
        deserialize?: (text: string) => string;
      }
    | undefined;
  declare clearOnSubmit: boolean;
  declare stateLoading: boolean;
  declare sourceLabel: string | undefined;
  declare targetLabel: string | undefined;
  declare sourceLabelledBy: string | undefined;
  declare targetLabelledBy: string | undefined;
  declare buttonLabelTemplate:
    ((ctx: { id: string; title: string; label: string }) => string) | undefined;
  declare showButtonText: boolean;
  declare focusMemory: boolean;
  declare initialFocus: 'first' | 'selected' | 'none';
  declare navPageSize: number | undefined;
  declare wrapFocus: boolean;
  declare selectionFollowsFocus: boolean;
  declare typeAhead: boolean;
  declare typeAheadTimeout: number;
  declare typeAheadMatcher:
    ((text: string, buffer: string) => boolean) | undefined;
  declare itemTextValue: ((item: unknown) => string) | undefined;
  declare focusAfterTransfer:
    'origin-next' | 'origin-previous' | 'moved' | 'trigger';
  declare announcementPoliteness: 'polite' | 'assertive';
  declare announceCounts: boolean;
  declare focusVisibleOnly: boolean;
  declare minTargetSize: number;
  declare focusableWhenDisabled: boolean;
  declare prefersContrast: 'auto' | 'more' | 'less';
  declare reducedMotion: 'system' | 'auto' | 'always' | 'never';
  declare animationDuration: number;
  declare highlightMoved: boolean;
  declare itemMoveButton: boolean;
  declare doubleClickToMove: boolean;
  declare filterable: boolean | undefined;
  declare filterLabel: string | undefined;
  declare filterPlaceholder: string | undefined;
  declare filterAnnouncement: string | undefined;
  declare reorderShortcuts: boolean;
  declare groupLabel: ((group: string) => string) | undefined;
  declare locale: string | undefined;
  declare onLocaleChange:
    | ((detail: {
        previous: string | undefined;
        next: string | undefined;
      }) => void)
    | undefined;
  declare onKeyAction:
    | ((detail: { action: string; key: string; side: string }) => void)
    | undefined;
  declare showMessageKeys: boolean;
  declare onMissingMessage:
    ((key: string, locale: string | undefined) => void) | undefined;
  declare pluralRules:
    ((n: number, locale: string | undefined) => string) | undefined;
  declare numberFormatOptions: Intl.NumberFormatOptions | undefined;
  declare numberingSystem: string | undefined;
  declare compactCounts: boolean;
  declare messageOverrides:
    Record<string, Partial<Record<string, string>>> | undefined;
  declare inheritDir: boolean;
  declare icons: Partial<Record<string, string | WarTransferListTemplateResult>> | undefined;
  declare mirrorIcons: boolean;
  declare keyboardMap: { nextPanel?: string; prevPanel?: string } | undefined;
  declare searchSensitivity: 'base' | 'accent' | 'case' | 'variant' | undefined;
  declare searchLocale: string | undefined;
  declare collatorOptions: Intl.CollatorOptions | undefined;
  declare itemDir: 'auto' | 'ltr' | 'rtl' | undefined;
  declare isolateItemText: boolean;
  declare stripBidiControls: boolean;
  declare itemLang: string;
  declare getItemLang: ((item: unknown) => string | undefined) | undefined;
  declare announcementMessages: WarTransferListAnnouncements;
  declare announcementVerbosity: 'off' | 'normal' | 'verbose';
  declare fallbackLocales: readonly string[] | undefined;
  declare showFallbackOverlay: boolean;
  declare localeLoader:
    | ((
        locale: string,
      ) => Promise<TransferMessageBundle | { default: TransferMessageBundle }>)
    | undefined;
  declare pseudoOptions: { expansion?: number; forceRtl?: boolean } | undefined;
  declare labelOverflow: 'wrap' | 'ellipsis';
  declare hyphenate: boolean;
  declare itemOverflow: 'wrap' | 'ellipsis' | 'middle' | undefined;
  declare minPanelWidth: number | undefined;
  declare showSelectionSummary: boolean;
  declare summaryMaxItems: number;
  declare listFormatOptions: Intl.ListFormatOptions | undefined;
  declare panelDir:
    | { source?: 'ltr' | 'rtl' | 'auto'; target?: 'ltr' | 'rtl' | 'auto' }
    | undefined;
  declare dropIndicatorPosition: 'block' | 'inline-start';
  declare theme: string | undefined;
  declare size: 'sm' | 'md' | 'lg';
  declare tokens: WarTransferTokenOverrides | undefined;
  declare classNames: Partial<Record<string, TransferClassName>> | undefined;
  declare unstyled: boolean;
  declare animation: 'none' | 'fade' | 'slide' | 'scale';
  declare animationStagger: number;
  declare forceState: string | undefined;
  declare testIdPrefix: string | undefined;
  declare testIds: Partial<Record<TransferTestIdPart, string>> | undefined;
  declare testMode: boolean;
  declare idPrefix: string | undefined;
  declare devWarnings: 'console' | 'silent' | 'throw';
  declare onDevWarning:
    ((w: { code: string; message: string; url: string }) => void) | undefined;
  declare onReady: ((api: TransferApi) => void) | undefined;
  declare plugins: readonly TransferListPlugin[] | undefined;
  declare middleware:
    | Partial<Record<'validate' | 'transform' | 'commit', TransferMiddleware[]>>
    | undefined;
  declare transferTimeout: number;
  declare onThemeChange:
    | ((detail: {
        theme: string | undefined;
        resolved: string | undefined;
      }) => void)
    | undefined;
  declare onTransferAnimationEnd:
    ((detail: { count: number }) => void) | undefined;
  declare overflowPolicy: 'truncate' | 'reject';
  declare showCapacity: boolean;
  declare transferPending: boolean;
  declare pendingIndicator: boolean;
  declare preserveSelectionOnFilter: boolean;
  declare showHiddenSelectionHint: boolean;
  declare moveHiddenSelected: boolean;
  declare messages: Partial<TransferMessages> | undefined;
  declare beforeTransfer: TransferBeforeHook | undefined;
  declare onValueChange:
    ((value: unknown, detail: TransferChangeDetail) => void) | undefined;
  declare onSelectionChange:
    | ((selection: TransferSelection, detail: Record<string, unknown>) => void)
    | undefined;
  declare onBeforeTransfer: TransferBeforeHook | undefined;
  declare onAfterTransfer: ((detail: TransferChangeDetail) => void) | undefined;
  declare onLimitReached:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onDataError:
    ((detail: { issues: TransferIssue[] }) => void) | undefined;
  declare onMissingKeys: ((keys: TransferKey[]) => void) | undefined;
  declare onItemDoubleClick:
    ((key: TransferKey, side: string) => void) | undefined;
  declare onItemRemove: ((key: TransferKey) => void) | undefined;
  declare onValidityChange: ((valid: boolean) => void) | undefined;
  declare onTransferRejected:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onKeyboardTransfer:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onDisabledItemClick:
    ((key: TransferKey, reason: string | undefined) => void) | undefined;

  readonly internals: ElementInternals | undefined;
  #entries: TransferEntry[] = [];
  #byCanon = new Map<unknown, TransferEntry>();
  #stale = true;
  #inited = false;
  #unc: Buckets = {};
  get #uncontrolled(): Buckets {
    return this.#unc;
  }
  set #uncontrolled(v: Buckets) {
    this.#unc = v;
    this.#rev++;
    this.#memo.clear();
  }
  #selection: TransferSelection = {};
  #anchor = new Map<string, unknown>();
  #focus = new Map<string, unknown>();
  #pendingFocus: { side: string; canon: unknown; button?: string } | undefined;
  #moved = new Set<unknown>();
  #lastIssues = '';
  #lastMissing = '';
  #valid = true;
  #live = '';
  #typed = '';
  #typedAt = 0;

  constructor() {
    super();
    this.internals =
      typeof this.attachInternals === 'function'
        ? this.attachInternals()
        : undefined;
    this.items = [];
    this.keyEquality = 'strict';
    this.valueFormat = 'keys';
    this.targetOrder = 'append';
    this.missingKeyPolicy = 'retain';
    this.membership = 'exclusive';
    this.name = '';
    this.selectionMode = 'multiple';
    this.selectOnRowClick = true;
    this.rowClickBehavior = 'toggle';
    this.rangeSelection = true;
    this.showCheckboxes = true;
    this.showSelectAll = true;
    this.showSelectionCount = true;
    this.selectAllScope = 'filtered';
    this.clearSelectionAfterMove = true;
    this.transferOnDoubleClick = true;
    this.doubleClickScope = 'item';
    this.keyboardShortcuts = true;
    this.transferDirection = 'both';
    this.showButtonTooltips = true;
    this.buttonPosition = 'center';
    this.orientation = 'horizontal';
    this.disabledField = 'disabled';
    this.disabledReasonField = 'disabledReason';
    this.lockedField = 'locked';
    this.lockedReasonField = 'lockedReason';
    this.overflowPolicy = 'truncate';
    this.preserveSelectionOnFilter = true;
    this.disabled = false;
    this.required = false;
    this.serializeMode = 'repeat';
    this.delimiter = ',';
    this.maxBehavior = 'block';
    this.showErrors = true;
    this.errorPlacement = 'bottom';
    this.asyncDebounce = 0;
    this.validateOn = 'change';
    this.showErrorsWhen = 'touched';
    this.resetScope = 'value';
    this.readOnly = false;
    this.history = false;
    this.maxHistory = 100;
    this.coalesceMs = 0;
    this.showHistoryControls = false;
    this.undoShortcut = true;
    this.persist = false;
    this.scrollAnchor = 'offset';
    this.restoreScroll = true;
    this.stateVersion = 1;
    this.reconcile = 'drop';
    this.restoreValidation = false;
    this.storeKeysOnly = false;
    this.clearOnSubmit = false;
    this.stateLoading = false;
    this.showButtonText = false;
    this.focusMemory = true;
    this.initialFocus = 'first';
    this.wrapFocus = false;
    this.selectionFollowsFocus = false;
    this.typeAhead = true;
    this.typeAheadTimeout = 700;
    this.focusAfterTransfer = 'origin-next';
    this.announcementPoliteness = 'polite';
    this.announceCounts = false;
    this.focusVisibleOnly = true;
    this.minTargetSize = 24;
    this.focusableWhenDisabled = false;
    this.prefersContrast = 'auto';
    this.reducedMotion = 'system';
    this.animationDuration = 150;
    this.highlightMoved = false;
    this.itemMoveButton = false;
    this.doubleClickToMove = false;
    this.reorderShortcuts = true;
    this.showMessageKeys = false;
    this.compactCounts = false;
    this.inheritDir = true;
    this.mirrorIcons = true;
    this.isolateItemText = true;
    this.stripBidiControls = false;
    this.itemLang = 'lang';
    this.announcementVerbosity = 'normal';
    this.showFallbackOverlay = false;
    this.labelOverflow = 'wrap';
    this.hyphenate = false;
    this.showSelectionSummary = false;
    this.summaryMaxItems = 3;
    this.dropIndicatorPosition = 'block';
    this.theme = 'inherit';
    this.transferTimeout = 10000;
    this.testMode = false;
    this.devWarnings = 'console';
    this.size = 'md';
    this.unstyled = false;
    this.animation = 'none';
    this.animationStagger = 20;
    this.loading = false;
    this.transferPending = false;
    this.transferMode = 'move';
    this.virtualization = false;
    this.itemHeight = 36;
    this.listHeight = 256;
    this.overscan = 3;
    this.estimatedItemHeight = 36;
    this.scrollingPlaceholder = false;
    this.scrollDebounceMs = 150;
    this.transferChunkSize = 0;
    this.transferCommitMode = 'perChunk';
    this.filterStrategy = 'main';
    this.workerFallback = true;
    this.incrementalFilter = false;
    this.loadingDelay = 150;
    this.skeleton = false;
    this.skeletonCount = 5;
    this.loadMode = 'all';
    this.hasMore = false;
    this.loadThreshold = 5;
    this.batchSize = 50;
    this.page = 1;
    this.prefetchAdjacentPages = false;
    this.maxCachedPages = 10;
    this.measurementCacheLimit = 5000;
    this.evictionPolicy = 'lru';
    this.cancelOnFilterChange = true;
    this.retryPolicy = 'none';
    this.maxRetries = 2;
    this.minFilterLength = 0;
    this.selectAllMode = 'loaded';
    this.scrollAlign = 'start';
    this.preserveScrollOnPrepend = false;
    this.perfOverlay = false;
    this.perfSampleRate = 1;
    this.avatarFallback = 'initials';
    this.avatarShape = 'circle';
    this.secondaryTextLines = 1;
    this.badgeStyle = 'pill';
    this.showCounter = false;
    this.buttonLayout = 'stacked';
    this.density = 'standard';
    this.viewMode = 'list';
    this.showColumnHeaders = true;
    this.childrenField = 'children';
    this.targetTreeDisplay = 'flat';
    this.cascadeCheck = 'both';
    this.treeTransferMode = 'leavesOnly';
    this.collapseBreakpoint = 480;
    this.collapseMode = 'tabs';
    this.activeTab = 'source';
    this.textOverflow = 'ellipsis';
    this.dropPosition = 'at-pointer';
    this.dropIndicator = 'line';
    this.multiDrag = true;
    this.dragThreshold = 4;
    this.cancelOnEscape = true;
    this.pinnedField = 'pinned';
    this.controlled = false;
    this.searchDebounce = 0;
    this.sortDirection = 'asc';
    this.nullsPosition = 'last';
    this.filterPredicateMode = 'replace';
    this.highlightClass = 'highlight';
    this.onTransferIntoFiltered = 'hide';
    this.pinnedDuration = 0;
    this.filterMode = 'client';
    this.pageSize = 50;
  }

  // ---- model -------------------------------------------------------------

  #ensure(): void {
    if (!this.#stale) return;
    const fn: TransferFieldNames = { ...this.fieldNames };
    if (this.valueField && !fn.key) fn.key = this.valueField;
    if (this.textField && !fn.label) fn.label = this.textField;
    if (this.itemDisabledField && !fn.disabled)
      fn.disabled = this.itemDisabledField;
    this.#tree.clear();
    const raw = this.treeMode ? this.#flatten(this.items, fn) : this.items;
    const r = transferNormalize(raw, {
      fieldNames: fn,
      getItemKey: this.getItemKey,
      getItemLabel: this.getItemLabel,
      isItemDisabled: this.isItemDisabled,
      isItemLocked: this.isItemLocked,
      keyEquality: this.keyEquality,
      disabledField: this.disabledField,
      lockedField: this.lockedField,
      disabledReasonField: this.disabledReasonField,
      lockedReasonField: this.lockedReasonField,
    });
    this.#entries = r.entries;
    this.#byCanon = new Map(r.entries.map((e) => [e.canon, e]));
    this.#stale = false;
    const sig = JSON.stringify(
      r.issues.map((i) => [i.type, i.keys.map(String)]),
    );
    if (sig !== this.#lastIssues) {
      this.#lastIssues = sig;
      if (r.issues.length)
        this.#fire('dataerror', 'onDataError', { issues: r.issues });
    }
  }

  get #ids(): string[] {
    return this.targets?.length ? this.targets.map((t) => t.id) : ['target'];
  }
  get #multi(): boolean {
    return Boolean(this.targets?.length);
  }
  get #shared(): boolean {
    return this.membership === 'shared';
  }
  #c(key: TransferKey): unknown {
    return transferCanon(key, this.keyEquality);
  }
  #itemKey(v: unknown): TransferKey {
    if (this.getItemKey) return this.getItemKey(v);
    if (isObject(v)) return transferPath(v, this.fieldNames?.key ?? 'key');
    return v;
  }
  #parse(raw: unknown): Buckets {
    const out: Buckets = {};
    for (const id of this.#ids) out[id] = [];
    const take = (id: string, list: unknown): void => {
      if (!Array.isArray(list)) return;
      const seen = new Set<unknown>();
      const bucket = out[id];
      if (!bucket) return;
      for (const v of list as unknown[]) {
        const key = this.valueFormat === 'items' ? this.#itemKey(v) : v;
        const canon = this.#c(key);
        if (seen.has(canon)) continue;
        seen.add(canon);
        bucket.push(key);
      }
    };
    if (Array.isArray(raw)) take(this.#ids[0] ?? 'target', raw);
    else if (isObject(raw)) for (const id of this.#ids) take(id, raw[id]);
    return out;
  }
  #buckets(): Buckets {
    return this.#parse(
      this.value !== undefined ? this.value : this.#uncontrolled,
    );
  }
  #out(buckets: Buckets): unknown {
    const conv = (keys: TransferKey[]): unknown[] =>
      this.valueFormat === 'items'
        ? keys.map((k) => this.#byCanon.get(this.#c(k))?.item ?? k)
        : [...keys];
    if (!this.#multi) return conv(buckets[this.#ids[0] ?? 'target'] ?? []);
    const rec: Record<string, unknown> = {};
    for (const id of this.#ids) rec[id] = conv(buckets[id] ?? []);
    return rec;
  }

  /** The current value: target keys, or one key list per target list. */
  getValue(): unknown {
    this.#ensure();
    return this.#out(this.#buckets());
  }

  /** Replaces the target membership without emitting a change. */
  setValue(value: unknown, options: { emit?: boolean } = {}): void {
    this.#rev++;
    this.#ensure();
    const previous = this.#buckets();
    this.#uncontrolled = this.#parse(value);
    this.requestUpdate();
    if (options.emit) {
      const detail = {
        value: this.getValue(),
        previousValue: this.#out(previous),
        trigger: 'api',
      };
      this.#fire('input', 'onInput', detail, [detail.value, detail]);
      this.#fire('change', 'onValueChange', detail, [detail.value, detail]);
    }
  }

  #entriesFor(side: string): TransferEntry[] {
    const list = this.#entriesRaw(side);
    if (
      !this.treeMode ||
      (side !== 'source' && this.targetTreeDisplay !== 'tree')
    )
      return list;
    const have = new Set(list.map((e) => e.canon));
    const ctx = new Set<unknown>();
    for (const e of list)
      for (
        let p = this.#tree.get(e.canon)?.parent;
        p !== undefined;
        p = this.#tree.get(p)?.parent
      )
        if (!have.has(p)) ctx.add(p);
    if (!ctx.size) return list;
    const more = this.#entries.filter((e) => ctx.has(e.canon));
    const pos = new Map(this.#entries.map((e, i) => [e.canon, i]));
    return [...list, ...more].sort(
      (a, b) => (pos.get(a.canon) ?? 0) - (pos.get(b.canon) ?? 0),
    );
  }
  #entriesRaw(side: string): TransferEntry[] {
    this.#ensure();
    const buckets = this.#buckets();
    if (side === 'source') {
      const base =
        this.filterMode === 'server' && this.#remote.has('source')
          ? (this.#remote.get('source') ?? [])
          : this.#entries;
      let src = base;
      if (!(
        this.#shared ||
        this.sourceRetainsItems ||
        this.transferMode === 'copy'
      )) {
        const taken = new Set<unknown>();
        for (const id of this.#ids)
          for (const k of buckets[id] ?? []) taken.add(this.#c(k));
        src = base.filter((e) => !taken.has(e.canon));
      }
      if (this.#sourceOrder.length) {
        const pos = new Map(this.#sourceOrder.map((c, i) => [c, i]));
        src = [...src].sort(
          (a, b) => (pos.get(a.canon) ?? 1e9) - (pos.get(b.canon) ?? 1e9),
        );
      }
      return src;
    }
    const out: TransferEntry[] = [];
    for (const key of buckets[side] ?? []) {
      const found = this.#byCanon.get(this.#c(key));
      if (found) out.push(found);
      else if (this.missingKeyPolicy === 'retain')
        out.push({
          key,
          canon: this.#c(key),
          item: key,
          label: this.renderMissingItem
            ? this.renderMissingItem(key)
            : String(key),
          description: undefined,
          disabled: false,
          locked: false,
          reason: undefined,
          missing: true,
        });
    }
    return out;
  }
  // ---- view state: search, chips, sort ---------------------------------------

  #view: Record<string, TransferViewState> = {};
  #raw = new Map<string, string>();
  #timers = new Map<string, ReturnType<typeof setTimeout>>();
  #pinned = new Map<string, Set<unknown>>();
  #lastCounts = new Map<string, string>();
  #remote = new Map<string, TransferEntry[]>();
  #remoteTotal = new Map<string, number>();
  #aborts = new Map<string, AbortController>();

  #viewOf(side: string): TransferViewState {
    const src = this.filterState ?? undefined;
    const fromState = src?.[side];
    const v =
      (fromState && typeof fromState === 'object' ? fromState : undefined) ??
      this.#view[side];
    return {
      query: v?.query ?? '',
      options: v?.options ?? {},
      chips: v?.chips ?? {},
      sort: v?.sort,
    };
  }
  #filterOf(side: string): string {
    const q = this.#viewOf(side).query;
    if (q) return q;
    const f = this.filterText;
    if (this.#viewTouched.has(side)) return q;
    if (typeof f === 'string') return f;
    return f?.[side] ?? (side !== 'source' ? f?.['target'] : undefined) ?? '';
  }
  #viewTouched = new Set<string>();
  /** The state of every list's search, chips and sort; versioned. */
  getFilterState(): TransferFilterState {
    const out: TransferFilterState = { version: 1 };
    for (const side of ['source', ...this.#ids]) {
      const v = this.#viewOf(side);
      out[side] = { ...v, query: this.#filterOf(side) };
    }
    return out;
  }
  /** Replaces the filter state (emits only when the state is controlled). */
  setFilterState(state: TransferFilterState): void {
    if (this.filterState === undefined) {
      for (const side of Object.keys(state)) {
        const v = state[side];
        if (v && typeof v === 'object') {
          this.#view[side] = { ...v };
          this.#viewTouched.add(side);
          this.#raw.delete(side);
        }
      }
      this.#afterView();
    }
    this.#fire('filterstatechange', 'onFilterStateChange', { state }, [state]);
  }
  #setView(side: string, patch: Partial<TransferViewState>): void {
    const cur = { ...this.#viewOf(side), query: this.#filterOf(side) };
    const next = { ...cur, ...patch };
    const state = { ...this.getFilterState(), [side]: next };
    if (this.filterState === undefined) {
      this.#view[side] = next;
      this.#viewTouched.add(side);
      this.#pinned.delete(side);
      this.#afterView();
    }
    this.#fire('filterstatechange', 'onFilterStateChange', { state }, [state]);
    this.#queryRemote(side);
  }
  #afterView(): void {
    if (!this.preserveSelectionOnFilter) this.#pruneToVisible();
    this.requestUpdate();
  }
  #searchOpts(side: string): TransferSearchOptions {
    const own = side === 'source' ? this.sourceSearch : this.targetSearch;
    const sens = this.searchSensitivity;
    return {
      locale: this.searchLocale ?? this.sortLocale ?? this.#loc,
      ...(sens
        ? {
            caseSensitive: sens === 'case' || sens === 'variant',
            ignoreDiacritics: sens === 'base' || sens === 'case',
          }
        : {}),
      ...this.searchOptions,
      ...own,
      ...this.#viewOf(side).options,
    };
  }
  #passes(side: string, e: TransferEntry): boolean {
    const q = this.#filterOf(side).trim();
    const opts = this.#searchOpts(side);
    if (q && this.filterStrategy === 'worker') {
      const w = this.#workerResult.get(side);
      if (w && w.query === q)
        return w.keys.has(e.canon) && this.#chipsPass(side, e);
      if (!this.#workerFailed) return true;
    }
    if (q && this.filterFn) {
      this.filterCalls++;
      return this.filterFn(e.item, q) && this.#chipsPass(side, e);
    }
    if (q) {
      const base = transferMatchEntry(e, q, opts);
      const pred = this.filterPredicate;
      if (pred) {
        const terms = q.split(/\s+/).filter(Boolean);
        const ok = pred(e.item, q, {
          list: side,
          normalizedQuery: q.toLowerCase(),
          terms,
          locale: opts.locale,
          fields: opts.fields ?? ['label'],
        });
        const mode = this.filterPredicateMode;
        if (
          !(mode === 'replace' ? ok : mode === 'and' ? base && ok : base || ok)
        )
          return false;
      } else if (!base) return false;
    }
    for (const [field, values] of Object.entries(this.#viewOf(side).chips)) {
      if (!values.length) continue;
      const v = transferPath(e.item, field);
      if (!values.some((x) => this.#c(x) === this.#c(v))) return false;
    }
    return true;
  }
  #chipsPass(side: string, e: TransferEntry): boolean {
    for (const [field, values] of Object.entries(this.#viewOf(side).chips)) {
      if (!values.length) continue;
      const v = transferPath(e.item, field);
      if (!values.some((x) => this.#c(x) === this.#c(v))) return false;
    }
    return true;
  }
  #worker: TransferWorkerLike | undefined;
  #workerFailed = false;
  #workerId = 0;
  #runWorker(side: string, q: string): void {
    if (this.filterStrategy !== 'worker' || !this.workerFilterFactory || !q)
      return;
    try {
      this.#worker ??= this.workerFilterFactory();
      const w = this.#worker;
      const id = ++this.#workerId;
      const entries = this.#entriesFor(side);
      w.onmessage = (ev) => {
        if (ev.data.id !== this.#workerId) return;
        this.#workerResult.set(side, {
          query: q,
          keys: new Set(ev.data.matches.map((i) => entries[i]?.canon)),
        });
        this.#rev++;
        this.requestUpdate();
      };
      w.onerror = (err) => {
        this.#workerFailed = this.workerFallback;
        this.onWorkerError?.(err);
        this.#rev++;
        this.requestUpdate();
      };
      w.postMessage({ id, query: q, labels: entries.map((e) => e.label) });
    } catch (err) {
      this.#workerFailed = this.workerFallback;
      this.onWorkerError?.(err);
    }
  }
  #hasFilter(side: string): boolean {
    const v = this.#viewOf(side);
    return (
      this.#filterOf(side).trim() !== '' ||
      Object.values(v.chips).some((c) => c.length > 0)
    );
  }
  #sortKeys(side: string): TransferSortKey[] {
    const v = this.#viewOf(side).sort;
    const type = (field?: string) =>
      this.sortFields?.find((f) => f.field === field)?.type;
    if (v)
      return [{ field: v.field, direction: v.direction, type: type(v.field) }];
    if (this.sortKeys?.length) return [...this.sortKeys];
    if (this.sortBy)
      return [
        {
          field: this.sortBy,
          direction: this.sortDirection,
          type: type(this.sortBy),
        },
      ];
    return [];
  }
  #visible(side: string): TransferEntry[] {
    const core = this.#visibleCore(side);
    if (!this.treeMode && !(this.groupBy && this.collapsibleGroups))
      return core;
    const collapsed = this.#collapsedGroups(side);
    return core.filter((e) => {
      if (this.treeMode && this.#hiddenByTree(side, e.canon)) return false;
      return !(this.groupBy && collapsed.has(this.#groupOf(e)));
    });
  }
  #isRtl(): boolean {
    if (this.direction === 'rtl') return true;
    if (this.pseudoOptions?.forceRtl && this.locale?.startsWith('qps'))
      return true;
    const own = this.getAttribute('dir');
    if (own === 'rtl' || own === 'ltr') return own === 'rtl';
    if (this.inheritDir) {
      const up = this.parentElement?.closest('[dir=rtl],[dir=ltr]');
      if (up) return up.getAttribute('dir') === 'rtl';
    }
    return transferIsRtlLocale(this.#loc);
  }
  #tree = new Map<
    unknown,
    { depth: number; parent: unknown; children: unknown[] }
  >();
  #expandedInternal: Set<unknown> | undefined;
  #collapsedInternal = new Map<string, Set<string>>();
  #narrow = false;
  #resize: ResizeObserver | undefined;
  #failedImages = new Set<unknown>();
  #flatten(items: readonly unknown[], fn: TransferFieldNames): unknown[] {
    const out: unknown[] = [];
    const keyOf = (it: unknown): unknown =>
      this.#c(
        this.getItemKey
          ? this.getItemKey(it)
          : isObject(it)
            ? transferPath(it, fn.key ?? 'key')
            : it,
      );
    if (this.parentField) {
      const byParent = new Map<unknown, unknown[]>();
      const roots: unknown[] = [];
      for (const it of items) {
        const pv = isObject(it)
          ? transferPath(it, this.parentField)
          : undefined;
        if (pv === undefined || pv === null) roots.push(it);
        else
          byParent.set(this.#c(pv), [...(byParent.get(this.#c(pv)) ?? []), it]);
      }
      const walk = (list: unknown[], parent: unknown, depth: number): void => {
        for (const it of list) {
          const key = keyOf(it);
          const kids = byParent.get(key) ?? [];
          this.#tree.set(key, { depth, parent, children: kids.map(keyOf) });
          out.push(it);
          walk(kids, key, depth + 1);
        }
      };
      walk(roots, undefined, 0);
      return out;
    }
    const walk = (
      list: readonly unknown[],
      parent: unknown,
      depth: number,
    ): void => {
      for (const it of list) {
        const key = keyOf(it);
        const kids =
          isObject(it) && Array.isArray(it[this.childrenField])
            ? (it[this.childrenField] as unknown[])
            : [];
        this.#tree.set(key, { depth, parent, children: kids.map(keyOf) });
        out.push(it);
        walk(kids, key, depth + 1);
      }
    };
    walk(items, undefined, 0);
    return out;
  }
  #descendants(canon: unknown): unknown[] {
    const out: unknown[] = [];
    for (const c of this.#tree.get(canon)?.children ?? [])
      out.push(c, ...this.#descendants(c));
    return out;
  }
  #expanded(): Set<unknown> {
    if (this.expandedKeys)
      return new Set(this.expandedKeys.map((k) => this.#c(k)));
    this.#expandedInternal ??= new Set(
      [...this.#tree].filter(([, m]) => m.children.length).map(([k]) => k),
    );
    return this.#expandedInternal;
  }
  #hiddenByTree(_side: string, canon: unknown): boolean {
    const open = this.#expanded();
    for (
      let p = this.#tree.get(canon)?.parent;
      p !== undefined;
      p = this.#tree.get(p)?.parent
    )
      if (!open.has(p)) return true;
    return false;
  }
  /** Opens or closes one tree node. */
  toggleExpanded(key: TransferKey, open?: boolean): void {
    const canon = this.#c(key);
    const set = this.#expanded();
    const next = new Set(set);
    const will = open ?? !set.has(canon);
    if (will) next.add(canon);
    else next.delete(canon);
    if (!this.expandedKeys) this.#expandedInternal = next;
    this.requestUpdate();
    this.#fire(will ? 'expand' : 'collapse', will ? 'onExpand' : 'onCollapse', {
      key,
      expandedKeys: [...next],
    });
  }
  #groupOf(e: TransferEntry): string {
    const g = this.groupBy;
    const v =
      typeof g === 'function' ? g(e.item) : g ? transferPath(e.item, g) : '';
    return v === undefined || v === null || v === '' ? '' : transferText(v);
  }
  #collapsedGroups(side: string): Set<string> {
    const g = this.groupsCollapsed;
    if (g) return new Set(Array.isArray(g) ? g : (g[side] ?? []));
    return this.#collapsedInternal.get(side) ?? new Set();
  }
  /** Opens or closes one group header of a list. */
  toggleGroup(side: string, group: string, collapse?: boolean): void {
    const set = new Set(this.#collapsedGroups(side));
    const will = collapse ?? !set.has(group);
    if (will) set.add(group);
    else set.delete(group);
    if (!this.groupsCollapsed) this.#collapsedInternal.set(side, set);
    this.requestUpdate();
    this.#fire('grouptoggle', 'onGroupToggle', {
      list: side,
      group,
      collapsed: will,
    });
  }
  expandAllGroups(side?: string): void {
    for (const s of side ? [side] : ['source', ...this.#ids])
      this.#collapsedInternal.set(s, new Set());
    this.requestUpdate();
  }
  collapseAllGroups(side?: string): void {
    for (const s of side ? [side] : ['source', ...this.#ids])
      this.#collapsedInternal.set(
        s,
        new Set(this.#visibleCore(s).map((e) => this.#groupOf(e))),
      );
    this.requestUpdate();
  }
  #visibleCore(side: string): TransferEntry[] {
    const list = this.#visibleBase(side);
    if (!this.groupBy) return list;
    const cmp =
      this.groupSort ?? ((a: string, b: string) => a.localeCompare(b));
    return list
      .map((e, i) => [e, i] as const)
      .sort(
        (x, y) => cmp(this.#groupOf(x[0]), this.#groupOf(y[0])) || x[1] - y[1],
      )
      .map((x) => x[0]);
  }
  #rev = 0;
  #memo = new Map<
    string,
    { sig: string; result: TransferEntry[]; query: string }
  >();
  filterCalls = 0;
  #visibleBase(side: string): TransferEntry[] {
    const q = this.#filterOf(side).trim();
    const view = this.#viewOf(side);
    const sig = `${this.#rev}|${q}|${JSON.stringify(view.chips)}|${JSON.stringify(view.sort)}|${JSON.stringify(view.options)}|${this.#pinned.get(side)?.size ?? 0}|${this.#workerSig(side)}`;
    const hit = this.#memo.get(side);
    if (hit && hit.sig === sig) return hit.result;
    const base =
      hit &&
      this.incrementalFilter &&
      q.startsWith(hit.query) &&
      hit.query !== '' &&
      hit.sig.split('|')[0] === String(this.#rev) &&
      this.#memoInputsSame(hit.sig, sig)
        ? hit.result
        : undefined;
    const result = this.#visibleCompute(side, base);
    this.#memo.set(side, { sig, result, query: q });
    return result;
  }
  #memoInputsSame(a: string, b: string): boolean {
    const pa = a.split('|');
    const pb = b.split('|');
    return pa.slice(2).join('|') === pb.slice(2).join('|');
  }
  #workerResult = new Map<string, { query: string; keys: Set<unknown> }>();
  #workerSig(side: string): string {
    const r = this.#workerResult.get(side);
    return r ? `${r.query}:${r.keys.size}` : '';
  }
  #visibleCompute(side: string, seed?: TransferEntry[]): TransferEntry[] {
    const all = seed ?? this.#entriesFor(side);
    const pinned = this.#pinned.get(side);
    let list =
      this.filterMode === 'server' || !this.#hasFilter(side)
        ? all
        : all.filter((e) => this.#passes(side, e) || pinned?.has(e.canon));
    const keys = this.#sortKeys(side);
    if (keys.length || this.sortComparator)
      list = transferSortEntries(list, keys, {
        locale: this.sortLocale ?? this.#loc,
        collation: this.sortCollation ?? this.collatorOptions,
        nullsPosition: this.nullsPosition,
        comparator: this.sortComparator,
      });
    else if (this.keepSourceOrder && side !== 'source') {
      const pos = (e: TransferEntry): unknown =>
        typeof this.orderKey === 'function'
          ? this.orderKey(e.item)
          : this.orderKey
            ? transferPath(e.item, this.orderKey)
            : this.#entries.indexOf(e);
      list = [...list].sort((a, b) => {
        const x = pos(a);
        const y = pos(b);
        return typeof x === 'number' && typeof y === 'number'
          ? x - y
          : String(x).localeCompare(String(y));
      });
    }
    return list;
  }
  /** Visible, total and checked counts of one list. */
  getCounts(side: string): Record<string, number | boolean> {
    const total =
      this.filterMode === 'server' && this.#remoteTotal.has(side)
        ? (this.#remoteTotal.get(side) ?? 0)
        : this.#entriesFor(side).length;
    const visible = this.#visible(side).length;
    const pinned = [...(this.#pinned.get(side) ?? [])].filter(
      (k) =>
        !this.#passes(
          side,
          this.#byCanon.get(k) ?? ({ label: '', item: k } as TransferEntry),
        ),
    ).length;
    return {
      visible,
      total,
      selected: (this.#sel()[side] ?? []).length,
      pinned,
      filtered: this.#hasFilter(side),
    };
  }
  #countText(side: string): string {
    const c = this.getCounts(side);
    const f = this.countFormat;
    if (typeof f === 'function') return f(c);
    const template = f ?? (c['filtered'] ? '{visible} / {total}' : '{total}');
    return transferFormat(this.messages?.['countTemplate'] ?? template, {
      visible: c['visible'] as number,
      total: c['total'] as number,
      selected: c['selected'] as number,
    });
  }
  /** Ranges of a row's label that match its list's query. */
  getMatchRanges(item: unknown, side = 'source'): TransferRange[] {
    this.#ensure();
    const e = this.#entries.find((x) => x.item === item);
    return e
      ? transferMatchRanges(
          e.label,
          this.#filterOf(side),
          this.#searchOpts(side),
        )
      : [];
  }
  /** Re-runs the filters of one list or of all lists. */
  refilter(side?: string): void {
    void side;
    this.requestUpdate();
  }
  #applyQuery(side: string, text: string): void {
    this.#timers.delete(side);
    this.#setView(side, { query: text });
    this.#fire('searchchange', 'onSearchChange', { list: side, query: text });
    queueMicrotask(() => {
      const vars = {
        count: this.#visible(side).length,
        title: this.#titleOf(side),
      };
      const prevQ = this.#lastQuery.get(side) ?? '';
      if (text.trim() !== prevQ) {
        this.#lastQuery.set(side, text.trim());
        this.#fire('search', '__none', {
          list: side,
          query: text.trim(),
          previousQuery: prevQ,
          matchCount: vars.count,
          source: this.#searchSource,
        });
      }
      if (this.filterAnnouncement)
        this.announce(
          transferFormat(this.filterAnnouncement, vars, this.locale),
        );
      else this.#say('filter', vars);
    });
    this.#runWorker(side, text.trim());
    if (this.dataSource && this.filterMode === 'server' && side === 'source')
      this.#serverFilter(text.trim());
  }
  #input(side: string, text: string): void {
    this.#raw.set(side, text);
    this.#fire('searchinput', 'onSearchInput', { list: side, query: text });
    const wait = this.#searchOpts(side).debounce ?? this.searchDebounce;
    const old = this.#timers.get(side);
    if (old) clearTimeout(old);
    if (wait > 0)
      this.#timers.set(
        side,
        setTimeout(() => this.#applyQuery(side, text), wait),
      );
    else this.#applyQuery(side, text);
    this.requestUpdate();
  }
  /** Applies a pending debounced query now. */
  flushSearch(side = 'source'): void {
    const timer = this.#timers.get(side);
    if (!timer) return;
    clearTimeout(timer);
    this.#applyQuery(side, this.#raw.get(side) ?? '');
  }
  /** Empties the search of one list, or of all of them. */
  clearSearch(side?: string): void {
    for (const id of side ? [side] : ['source', ...this.#ids]) {
      const timer = this.#timers.get(id);
      if (timer) clearTimeout(timer);
      this.#raw.set(id, '');
      this.#applyQuery(id, '');
      this.#fire('searchclear', 'onSearchClear', { list: id });
    }
    void this.updateComplete.then(() => {
      if (side)
        this.renderRoot
          .querySelector<HTMLElement>(`[data-side="${side}"] .search-input`)
          ?.focus();
    });
  }
  /** Sorts one list. */
  setSort(
    side: string,
    field: string | undefined,
    direction: 'asc' | 'desc' = 'asc',
  ): void {
    const previous = this.#viewOf(side).sort;
    this.#setView(side, {
      sort: field === undefined ? undefined : { field, direction },
    });
    this.#fire('sortchange', 'onSortChange', { list: side, field, direction });
    this.#fire('sort', '__none', {
      list: side,
      field,
      direction,
      previous: previous ? { ...previous } : undefined,
      source: this.#sortSource,
    });
  }
  /** Sets the chosen values of one chip field. */
  setChipFilter(side: string, field: string, values: readonly unknown[]): void {
    const chips = { ...this.#viewOf(side).chips, [field]: [...values] };
    this.#setView(side, { chips });
    this.#fire('chipfilterchange', 'onChipFilterChange', {
      list: side,
      field,
      values: [...values],
    });
  }
  #resetAll(side: string): void {
    this.clearSearch(side);
    this.#setView(side, { chips: {}, sort: undefined });
  }
  #queryRemote(side: string): void {
    if (this.filterMode !== 'server' || !this.dataProvider) return;
    this.#aborts.get(side)?.abort();
    const ctl = new AbortController();
    this.#aborts.set(side, ctl);
    const v = this.#viewOf(side);
    void this.dataProvider(side, {
      query: this.#filterOf(side),
      chips: v.chips,
      sort: v.sort,
      offset: 0,
      limit: this.pageSize,
      signal: ctl.signal,
    }).then(
      (r) => {
        if (ctl.signal.aborted || this.#aborts.get(side) !== ctl) return;
        const known = transferNormalize(r.items, this.#normalizeOptions());
        const fresh = known.entries.map((e) => this.#byCanon.get(e.canon) ?? e);
        for (const e of fresh)
          if (!this.#byCanon.has(e.canon)) this.#byCanon.set(e.canon, e);
        this.#remote.set(side, fresh);
        this.#rev++;
        this.#remoteTotal.set(side, r.total ?? fresh.length);
        this.requestUpdate();
      },
      () => undefined,
    );
  }
  #normalizeOptions() {
    return {
      fieldNames: this.fieldNames,
      getItemKey: this.getItemKey,
      getItemLabel: this.getItemLabel,
      isItemDisabled: this.isItemDisabled,
      isItemLocked: this.isItemLocked,
      keyEquality: this.keyEquality,
    };
  }

  #selectable(e: TransferEntry): boolean {
    return (
      !e.disabled && !this.disabled && (!e.locked || this.lockedSelectable)
    );
  }
  #movable(e: TransferEntry): boolean {
    return !e.disabled && !e.locked;
  }
  #titleOf(side: string): string {
    if (this.titles?.length) {
      if (side === 'source') return this.titles[0] ?? this.#t('sourceTitle');
      const own = this.targets?.find((b) => b.id === side)?.title;
      return own ?? this.titles[1] ?? this.#t('targetTitle');
    }
    if (side === 'source') return this.sourceTitle ?? this.#t('sourceTitle');
    const t = this.targets?.find((b) => b.id === side);
    return t?.title ?? this.targetTitle ?? this.#t('targetTitle');
  }
  get #loc(): string | undefined {
    return this.locale ?? (this.lang || undefined);
  }
  #nfCache = new Map<string, Intl.NumberFormat>();
  #nf(n: number): string {
    const loc = this.#loc;
    const tag =
      loc && this.numberingSystem ? `${loc}-u-nu-${this.numberingSystem}` : loc;
    const opts: Intl.NumberFormatOptions = {
      ...(this.compactCounts ? { notation: 'compact' } : {}),
      ...this.numberFormatOptions,
    };
    const id = `${tag ?? ''}|${JSON.stringify(opts)}`;
    let nf = this.#nfCache.get(id);
    if (!nf) {
      try {
        nf = new Intl.NumberFormat(tag, opts);
      } catch {
        nf = new Intl.NumberFormat(undefined, opts);
      }
      this.#nfCache.set(id, nf);
    }
    return nf.format(n);
  }
  #fallbacks = new Map<
    string,
    { key: string; requested: string; from: string }
  >();
  #lookup(key: string): { text: string; from: string } | undefined {
    const loc = this.#loc;
    const ov = this.messageOverrides;
    const primary = loc ? ov?.[loc]?.[key] : undefined;
    if (primary !== undefined) return { text: primary, from: loc ?? 'en' };
    const own = this.messages?.[key];
    if (own !== undefined) return { text: own, from: loc ?? 'en' };
    const global = ov?.['*']?.[key];
    if (global !== undefined) return { text: global, from: loc ?? 'en' };
    for (const l of transferLocaleChain(loc, this.fallbackLocales)) {
      const hit = transferLocalePack(l)?.[key];
      if (hit !== undefined) return { text: hit, from: l };
    }
    const base = transferListMessages[key];
    return base === undefined ? undefined : { text: base, from: 'en' };
  }
  #t(key: string, values: Record<string, string | number> = {}): string {
    if (this.showMessageKeys) return `⟦${key}⟧`;
    const hit = this.#lookup(key);
    const loc = this.#loc;
    if (!hit) {
      this.onMissingMessage?.(key, loc);
      this.#fire('missingmessage', '__none', { key, locale: loc });
      return key;
    }
    let text = hit.text;
    const pseudo = loc?.toLowerCase().startsWith('qps');
    if (
      loc &&
      !pseudo &&
      hit.from.split('-')[0] !== loc.split('-')[0] &&
      loc.split('-')[0] !== 'en'
    ) {
      if (!this.#fallbacks.has(key))
        this.#fallbacks.set(key, { key, requested: loc, from: hit.from });
      if (this.showFallbackOverlay) text = `${text} [${hit.from}]`;
    }
    if (pseudo) text = transferPseudo(text, this.pseudoOptions?.expansion);
    return transferFormat(text, values, loc, {
      number: (n) => this.#nf(n),
      plural: this.pluralRules
        ? (n) => this.pluralRules?.(n, loc) ?? 'other'
        : undefined,
    });
  }
  /** Every message key of the bundle. */
  getMessageKeys(): string[] {
    return Object.keys(transferListMessages);
  }
  /** The unformatted pattern a key resolves to. */
  resolveMessage(key: string): string | undefined {
    const hit = this.#lookup(key);
    if (!hit) this.onMissingMessage?.(key, this.#loc);
    return hit?.text;
  }
  /** Formats a bundle key, or a raw pattern, with the active locale. */
  formatMessage(
    keyOrPattern: string,
    values: Record<string, string | number> = {},
  ): string {
    if (this.#lookup(keyOrPattern)) return this.#t(keyOrPattern, values);
    const loc = this.#loc;
    return transferFormat(keyOrPattern, values, loc, {
      number: (n) => this.#nf(n),
      plural: this.pluralRules
        ? (n) => this.pluralRules?.(n, loc) ?? 'other'
        : undefined,
    });
  }
  /** The keys that fell back to another locale. */
  getFallbackReport(): Array<{ key: string; requested: string; from: string }> {
    return [...this.#fallbacks.values()];
  }
  static registerLocale(locale: string, messages: TransferMessageBundle): void {
    transferRegisterLocale(locale, messages);
  }
  /** Loads a locale pack on demand; resolves false when it cannot load. */
  async loadLocale(locale: string): Promise<boolean> {
    let ok = true;
    for (const l of transferLocaleChain(locale, [])) {
      if (transferLocaleLoaded(l) || l.toLowerCase().startsWith('qps'))
        continue;
      const loader =
        this.localeLoader ?? ((x: string) => transferBuiltinLoaders[x]?.());
      try {
        const pack = await loader(l);
        if (!pack) continue;
        transferRegisterLocale(
          l,
          'default' in pack && typeof pack.default === 'object'
            ? pack.default
            : (pack as TransferMessageBundle),
        );
      } catch (error) {
        ok = false;
        this.#fire('localeloaderror', 'onLocaleLoadError', {
          locale: l,
          error,
        });
      }
    }
    return ok;
  }
  /** Loads the pack, then switches the locale. */
  async setLocale(locale: string): Promise<void> {
    await this.loadLocale(locale);
    this.locale = locale;
    await this.updateComplete;
  }
  #lastLocale: string | undefined;
  #localeInit = false;

  // ---- events ------------------------------------------------------------

  #fire(
    name: string,
    callback: string,
    detail: Record<string, unknown>,
    args: unknown[] = [detail],
    cancelable = false,
  ): boolean {
    if (this.#silent > 0) return true;
    const event = new CustomEvent(`war-${name}`, {
      detail,
      bubbles: true,
      composed: true,
      cancelable,
    });
    this.dispatchEvent(event);
    this.#emitBus(name, detail);
    if (TRANSFER_STATE_EVENTS.has(name)) this.#stateChanged(name);
    const cb = (this as unknown as Record<string, unknown>)[callback];
    if (typeof cb === 'function') (cb as (...a: unknown[]) => void)(...args);
    const alias = TRANSFER_ALIAS[name];
    if (alias) {
      const value =
        name === 'change'
          ? detail['value']
          : name === 'searchchange'
            ? detail['query']
            : this.#sel();
      this.dispatchEvent(
        new CustomEvent(`war-update:${alias}`, {
          detail: { value },
          bubbles: true,
          composed: true,
        }),
      );
    }
    if (this.persist && this.stateKey && TRANSFER_PERSIST.has(name))
      this.#schedulePersist();
    return !event.defaultPrevented;
  }

  // ---- selection ---------------------------------------------------------

  #sel(): TransferSelection {
    return this.selectedKeys ?? this.#selection;
  }
  /** The checked keys of one list, or of every list. */
  getSelection(side?: string): TransferKey[] | TransferSelection {
    const s = this.#sel();
    if (side) return [...(s[side] ?? [])];
    const out: TransferSelection = {};
    for (const id of ['source', ...this.#ids]) out[id] = [...(s[id] ?? [])];
    return out;
  }
  #commitSelection(
    side: string,
    keys: TransferKey[],
    trigger: string,
  ): boolean {
    const prev = this.#sel()[side] ?? [];
    if (
      prev.length === keys.length &&
      prev.every((k, i) => this.#c(k) === this.#c(keys[i]))
    )
      return false;
    const next = {
      ...(this.getSelection() as TransferSelection),
      [side]: keys,
    };
    const had = new Set(prev.map((k) => this.#c(k)));
    const now = new Set(keys.map((k) => this.#c(k)));
    const added = keys.filter((k) => !had.has(this.#c(k)));
    const removed = prev.filter((k) => !now.has(this.#c(k)));
    const selDetail = {
      selection: next,
      side,
      keys,
      trigger,
      list: side,
      selected: keys,
      added,
      removed,
      cause: trigger,
      lastInteracted: this.#lastPick ?? added[added.length - 1],
    };
    if (this.selectedKeys === undefined) this.#selection = next;
    if (this.announceCounts && trigger !== 'transfer')
      this.announce(this.#t('selectedCount', { count: keys.length }));
    this.requestUpdate();
    this.#fire('selectionchange', 'onSelectionChange', selDetail, [
      next,
      selDetail,
    ]);
    return true;
  }
  /** Checks exactly these keys; unknown or disabled keys are reported. */
  setSelection(
    side: string,
    keys: readonly TransferKey[],
    trigger = 'api',
  ): { accepted: TransferKey[]; ignored: TransferSkipped[] } {
    const list = this.#entriesFor(side);
    const map = new Map(list.map((e) => [e.canon, e]));
    const accepted: TransferKey[] = [];
    const ignored: TransferSkipped[] = [];
    for (const key of keys) {
      const e = map.get(this.#c(key));
      if (!e) ignored.push({ key, reason: 'unknown' });
      else if (e.disabled) ignored.push({ key, reason: 'disabled' });
      else if (e.locked && !this.lockedSelectable)
        ignored.push({ key, reason: 'locked' });
      else if (!accepted.some((a) => this.#c(a) === e.canon))
        accepted.push(e.key);
    }
    const next =
      this.selectionMode === 'single' ? accepted.slice(-1) : accepted;
    this.#commitSelection(side, next, trigger);
    return { accepted: next, ignored };
  }
  clearSelection(side?: string): void {
    for (const id of side ? [side] : ['source', ...this.#ids])
      this.#commitSelection(id, [], 'api');
  }
  /** Checks every selectable item of a list (the visible ones by default). */
  selectAll(side = 'source'): void {
    if (this.selectionMode === 'single') return;
    if (this.selectAllMode === 'all-matching' && side === 'source') {
      this.#allMatching = true;
      this.#excluded.clear();
    }
    const pool =
      this.selectAllScope === 'all'
        ? this.#entriesFor(side)
        : this.#visible(side);
    const keep = this.preserveSelectionOnFilter
      ? (this.#sel()[side] ?? [])
      : [];
    const keys = [...keep];
    for (const e of pool)
      if (this.#selectable(e) && !keys.some((k) => this.#c(k) === e.canon))
        keys.push(e.key);
    this.#commitSelection(side, keys, 'api');
  }
  #pick(
    side: string,
    entry: TransferEntry,
    mods: { shift: boolean; additive: boolean; toggle: boolean },
  ): void {
    this.#lastPick = entry.key;
    if (entry.disabled) {
      this.#fire(
        'disableditemclick',
        'onDisabledItemClick',
        { key: entry.key, reason: entry.reason },
        [entry.key, entry.reason],
      );
      return;
    }
    if (!this.#selectable(entry)) return;
    const cur = (this.#sel()[side] ?? []).slice();
    const has = cur.some((k) => this.#c(k) === entry.canon);
    const anchor = this.#anchor.get(side);
    const multi = this.selectionMode === 'multiple';
    let next: TransferKey[];
    if (multi && mods.shift && this.rangeSelection && anchor !== undefined) {
      const range = transferRange(
        this.#visible(side),
        anchor,
        entry.canon,
        (e) => this.#selectable(e),
      );
      next = mods.additive
        ? [
            ...cur,
            ...range.filter((k) => !cur.some((c) => this.#c(c) === this.#c(k))),
          ]
        : range;
    } else if (!multi) next = has ? [] : [entry.key];
    else if (
      this.rowClickBehavior === 'replace' &&
      !mods.additive &&
      !mods.toggle
    )
      next = [entry.key];
    else
      next = has
        ? cur.filter((k) => this.#c(k) !== entry.canon)
        : [...cur, entry.key];
    if (!mods.shift) this.#anchor.set(side, entry.canon);
    this.#focus.set(side, entry.canon);
    if (this.treeMode && multi) next = this.#cascade(side, next, entry);
    this.#commitSelection(side, next, 'user');
  }
  #cascade(
    side: string,
    next: TransferKey[],
    entry: TransferEntry,
  ): TransferKey[] {
    if (this.checkStrictly || this.cascadeCheck === 'none') return next;
    const here = new Map(this.#entriesFor(side).map((e) => [e.canon, e]));
    const on = new Set(next.map((k) => this.#c(k)));
    const checked = on.has(entry.canon);
    const ok = (c: unknown): boolean => {
      const e = here.get(c);
      return Boolean(e && this.#selectable(e));
    };
    if (this.cascadeCheck === 'down' || this.cascadeCheck === 'both')
      for (const d of this.#descendants(entry.canon))
        if (ok(d)) {
          if (checked) on.add(d);
          else on.delete(d);
        }
    if (this.cascadeCheck === 'up' || this.cascadeCheck === 'both')
      for (
        let p = this.#tree.get(entry.canon)?.parent;
        p !== undefined;
        p = this.#tree.get(p)?.parent
      ) {
        const kids = (this.#tree.get(p)?.children ?? []).filter(ok);
        if (!ok(p)) continue;
        if (kids.length && kids.every((c) => on.has(c))) on.add(p);
        else on.delete(p);
      }
    return [...here.values()].filter((e) => on.has(e.canon)).map((e) => e.key);
  }
  #checkState(side: string, e: TransferEntry): 'all' | 'some' | 'none' {
    const kids = this.#descendants(e.canon);
    if (!kids.length) return 'none';
    const here = new Set(this.#entriesFor(side).map((x) => x.canon));
    const sel = new Set((this.#sel()[side] ?? []).map((k) => this.#c(k)));
    const leaves = kids.filter(
      (c) => here.has(c) && !this.#tree.get(c)?.children.length,
    );
    const n = leaves.filter((c) => sel.has(c)).length;
    return n === 0 ? 'none' : n === leaves.length ? 'all' : 'some';
  }

  // ---- transfers ---------------------------------------------------------

  #resolve(move: Move): {
    from: string;
    to: string;
    direction: TransferDirection | undefined;
  } {
    if (typeof move === 'object')
      return {
        ...move,
        direction:
          move.to === 'source'
            ? 'toSource'
            : move.from === 'source'
              ? 'toTarget'
              : undefined,
      };
    const t = this.#ids[0] ?? 'target';
    return move === 'toTarget'
      ? { from: 'source', to: t, direction: move }
      : { from: t, to: 'source', direction: move };
  }
  #allowed(direction: TransferDirection | undefined): boolean {
    return (
      this.transferDirection === 'both' ||
      direction === undefined ||
      direction === this.transferDirection
    );
  }

  /** Moves specific keys; resolves once the hooks have run. */
  moveKeys(
    keys: readonly TransferKey[],
    move: Move,
    trigger: TransferTrigger = 'api',
    action = 'moveKeys',
  ): Promise<TransferResult> {
    this.#ensure();
    if (
      !this.#inMw &&
      (this.#mw.validate?.length ?? 0) + (this.#mw.transform?.length ?? 0) > 0
    ) {
      const r0 = this.#resolve(move);
      return (async () => {
        let ks = [...keys];
        const meta: Record<string, unknown> = {};
        for (const stage of ['validate', 'transform']) {
          const out = await this.#runMw(stage, ks, r0.from, r0.to, meta);
          if (out.aborted !== undefined) {
            const b = this.#buckets();
            this.#fire('transferrejected', 'onTransferRejected', {
              direction: r0.direction,
              from: r0.from,
              to: r0.to,
              keys: ks,
              source: trigger,
              action,
              reason: out.aborted,
            });
            return {
              value: this.#out(b),
              previousValue: this.#out(b),
              direction: r0.direction,
              from: r0.from,
              to: r0.to,
              movedKeys: [],
              movedItems: [],
              skippedKeys: [],
              targetKeys: [...(b[r0.to] ?? [])],
              trigger,
              cancelled: true,
              reason: out.aborted,
            };
          }
          ks = out.items;
        }
        this.#inMw = true;
        try {
          return await this.moveKeys(ks, move, trigger, action);
        } finally {
          this.#inMw = false;
        }
      })();
    }
    const { from, to, direction } = this.#resolve(move);
    const buckets = this.#buckets();
    const empty = (
      cancelled: boolean,
      skipped: TransferSkipped[] = [],
    ): TransferResult => ({
      value: this.#out(buckets),
      previousValue: this.#out(buckets),
      direction,
      from,
      to,
      movedKeys: [],
      movedItems: [],
      skippedKeys: skipped,
      targetKeys: [...(buckets[to] ?? [])],
      trigger,
      cancelled,
    });
    if (
      this.disabled ||
      this.readOnly ||
      (trigger !== 'remove' && !this.#allowed(direction))
    ) {
      if (!this.#allowed(direction))
        this.#warn(
          'WTL-W001',
          `transfer ${String(direction)} is not allowed in ${this.transferDirection} mode`,
        );
      return Promise.resolve(empty(true));
    }
    const origin = new Set<unknown>(this.#entriesFor(from).map((e) => e.canon));
    const destBucket = to === 'source' ? undefined : buckets[to];
    const count = destBucket?.length ?? 0;
    const max =
      to !== 'source' && this.maxBehavior !== 'allow' ? this.#maxN : undefined;
    const min = from !== 'source' ? this.#minN : undefined;
    const plan = transferPlanMove({
      keys,
      byCanon: this.#byCanon,
      equality: this.keyEquality,
      origin,
      room: max === undefined ? Infinity : Math.max(0, max - count),
      leaveRoom:
        min === undefined
          ? Infinity
          : Math.max(0, (buckets[from]?.length ?? 0) - min),
      overflow: this.overflowPolicy,
      destination: destBucket
        ? new Set(destBucket.map((k) => this.#c(k)))
        : undefined,
    });
    if (plan.limited) {
      this.#fire('limitreached', 'onLimitReached', {
        attemptedKeys: plan.limited.attempted,
        acceptedKeys: plan.limited.accepted,
        rejectedKeys: plan.limited.rejected,
        limit: plan.limited.limit === 'max' ? max : min,
        kind: plan.limited.limit,
      });
      if (plan.limited.limit === 'max')
        this.#fire('transferblocked', 'onTransferBlocked', {
          reason: 'maxItems',
          limit: max,
          rejectedKeys: plan.limited.rejected,
        });
    }
    const before: TransferBeforeDetail = {
      direction,
      from,
      to,
      keys: plan.accepted,
      source: trigger,
      action,
    };
    const hook = this.onBeforeTransfer ?? this.beforeTransfer;
    const excluded: TransferSkipped[] = [];
    const waits: Promise<unknown>[] = [];
    const bdetail = {
      ...before,
      items: plan.accepted.map((k) => this.#byCanon.get(this.#c(k))?.item ?? k),
      index: -1,
      exclude: (ids: readonly TransferKey[], reason = 'excluded') => {
        for (const key of ids) excluded.push({ key, reason });
      },
      waitUntil: (p: Promise<unknown>) => {
        waits.push(p);
      },
    };
    const ok = this.#fire('beforetransfer', '__none', bdetail, [], true);
    if (excluded.length) {
      const ex = new Set(excluded.map((x) => this.#c(x.key)));
      plan.accepted = plan.accepted.filter((k) => !ex.has(this.#c(k)));
      plan.skipped.push(...excluded);
    }
    if (!ok || plan.accepted.length === 0) {
      if (!ok)
        this.#fire('transferrejected', 'onTransferRejected', {
          ...before,
          reason: 'vetoed',
        });
      return Promise.resolve(empty(!ok, plan.skipped));
    }
    const finish = (): Promise<TransferResult> => {
      const commit = (allowed: TransferKey[]): TransferResult =>
        this.#commit(allowed, plan.skipped, before, buckets);
      let verdict: ReturnType<TransferBeforeHook> = true;
      if (hook) {
        try {
          verdict = hook(before);
        } catch {
          verdict = false;
        }
      }
      const settle = (v: boolean | TransferKey[] | void): TransferResult => {
        if (v === false) {
          this.#fire('transferrejected', 'onTransferRejected', {
            ...before,
            reason: 'vetoed',
          });
          return empty(true, plan.skipped);
        }
        if (Array.isArray(v)) {
          const set = new Set(v.map((k) => this.#c(k)));
          const keep = plan.accepted.filter((k) => set.has(this.#c(k)));
          const dropped = plan.accepted
            .filter((k) => !set.has(this.#c(k)))
            .map((key) => ({ key, reason: 'vetoed' }));
          plan.skipped.push(...dropped);
          if (!keep.length) return empty(true, plan.skipped);
          return commit(keep);
        }
        return commit(plan.accepted);
      };
      if (verdict && typeof (verdict as Promise<unknown>).then === 'function') {
        this.transferPending = true;
        return (verdict as Promise<boolean | TransferKey[] | void>).then(
          (v) => {
            this.transferPending = false;
            return settle(v);
          },
          () => {
            this.transferPending = false;
            return settle(false);
          },
        );
      }
      const out = settle(verdict as boolean | TransferKey[]);
      return Promise.resolve(out);
    };
    if (ok && waits.length && plan.accepted.length) {
      this.transferPending = true;
      const limit = this.transferTimeout;
      const hit = Promise.all(waits).then(
        () => 'ok',
        () => 'fail',
      );
      const raced =
        limit > 0
          ? Promise.race([
              hit,
              new Promise<string>((r) => setTimeout(() => r('timeout'), limit)),
            ])
          : hit;
      return raced.then((res) => {
        this.transferPending = false;
        if (res !== 'ok') {
          this.#fire('transferrejected', 'onTransferRejected', {
            ...before,
            reason: res,
          });
          return { ...empty(true, plan.skipped), reason: res };
        }
        return finish();
      });
    }
    return this.#mw.commit?.length
      ? this.#runMw('commit', plan.accepted, from, to, {}).then((m) => {
          if (m.aborted !== undefined) {
            this.#fire('transferrejected', 'onTransferRejected', {
              ...before,
              reason: m.aborted,
            });
            return { ...empty(true, plan.skipped), reason: m.aborted };
          }
          return finish();
        })
      : finish();
  }

  #commit(
    keys: TransferKey[],
    skipped: TransferSkipped[],
    before: TransferBeforeDetail,
    previous: Buckets,
  ): TransferResult {
    const { from, to, direction, source: trigger } = before;
    const next: Buckets = {};
    for (const id of this.#ids) next[id] = [...(previous[id] ?? [])];
    const moving = new Set(keys.map((k) => this.#c(k)));
    if (from !== 'source')
      next[from] = (next[from] ?? []).filter((k) => !moving.has(this.#c(k)));
    if (to !== 'source') {
      const dest = next[to] ?? [];
      const have = new Set(dest.map((k) => this.#c(k)));
      const add = keys.filter((k) => !have.has(this.#c(k)));
      const order =
        this.insertPosition === 'start'
          ? 'prepend'
          : this.insertPosition === 'end'
            ? 'append'
            : this.targetOrder;
      let merged = order === 'prepend' ? [...add, ...dest] : [...dest, ...add];
      if (order === 'source') {
        const pos = new Map(this.#entries.map((e, i) => [e.canon, i]));
        merged = merged
          .slice()
          .sort(
            (a, b) =>
              (pos.get(this.#c(a)) ?? 1e9) - (pos.get(this.#c(b)) ?? 1e9),
          );
      }
      next[to] = merged;
    }
    const value = this.#out(next);
    const detail: TransferChangeDetail = {
      value,
      previousValue: this.#out(previous),
      direction,
      from,
      to,
      movedKeys: keys,
      movedItems: keys.map((k) => this.#byCanon.get(this.#c(k))?.item ?? k),
      skippedKeys: skipped,
      targetKeys: [...(next[to === 'source' ? from : to] ?? [])],
      trigger,
    };
    const refocus = this.#focusPlan(from, to, keys, trigger);
    this.#rev++;
    if (this.value === undefined && !this.controlled) this.#uncontrolled = next;
    if (this.highlightMoved) this.#movedMark(to, keys);
    if (this.animation !== 'none') {
      for (const k of keys) this.#entering.add(this.#c(k));
      this.#animEnd(keys.length);
    }
    if (this.clearSelectionAfterMove)
      this.#commitSelection(
        from,
        (this.#sel()[from] ?? []).filter((k) => !moving.has(this.#c(k))),
        'transfer',
      );
    if (to !== 'source' && this.#hasFilter(to)) {
      const hiddenIds = keys.filter((k) => {
        const e = this.#byCanon.get(this.#c(k));
        return e ? !this.#passes(to, e) : false;
      });
      const mode = this.onTransferIntoFiltered;
      if (hiddenIds.length && mode === 'pinVisible') {
        const pin = this.#pinned.get(to) ?? new Set<unknown>();
        for (const k of hiddenIds) pin.add(this.#c(k));
        this.#pinned.set(to, pin);
        if (this.pinnedDuration > 0)
          setTimeout(() => {
            for (const k of hiddenIds) pin.delete(this.#c(k));
            this.requestUpdate();
          }, this.pinnedDuration);
      } else if (hiddenIds.length && mode === 'clearFilter') {
        this.clearSearch(to);
        this.#setView(to, { chips: {} });
      }
      this.#fire('transferfeedback', 'onTransferFeedback', {
        movedIds: keys,
        hiddenIds,
        list: to,
      });
    }
    this.announce(
      this.#t(
        this.announceCounts || this.announcementVerbosity === 'verbose'
          ? 'movedCounts'
          : 'moved',
        {
          count: keys.length,
          title: this.#titleOf(to),
          source: this.#entriesFor('source').length - (to === 'source' ? 0 : 0),
          target: (next[this.#ids[0] ?? 'target'] ?? []).length,
        },
      ),
    );
    if (refocus) {
      this.#pendingFocus = refocus;
      if (!refocus.button) this.#focus.set(refocus.side, refocus.canon);
    }
    this.requestUpdate();
    if (this.history && !this.#replaying) {
      this.#syncHistory();
      this.#hist.record(
        this.#snap(previous),
        this.#snap(next),
        'transfer',
        Date.now(),
      );
      this.#fire('historychange', 'onHistoryChange', this.#historyDetail());
    }
    this.#fire(
      'input',
      'onInput',
      detail as unknown as Record<string, unknown>,
      [value, detail],
    );
    this.#fire(
      'change',
      'onValueChange',
      detail as unknown as Record<string, unknown>,
      [value, detail],
    );
    const at =
      to === 'source'
        ? -1
        : (next[to] ?? []).findIndex(
            (k) => keys[0] !== undefined && this.#c(k) === this.#c(keys[0]),
          );
    this.#fire('transfer', 'onTransfer', {
      moved: keys,
      from,
      to,
      index: at,
      source: trigger,
      targetKeys: [...(next[to === 'source' ? from : to] ?? [])],
      excluded: [...skipped],
      transactionId: this.#tx > 0 ? this.#txId : undefined,
    });
    this.#fire(
      'aftertransfer',
      'onAfterTransfer',
      detail as unknown as Record<string, unknown>,
      [detail],
    );
    return { ...detail, cancelled: false };
  }

  #selectedMovable(from: string): TransferKey[] {
    const pool = this.moveHiddenSelected
      ? this.#entriesFor(from)
      : this.#visible(from);
    const sel = new Set((this.#sel()[from] ?? []).map((k) => this.#c(k)));
    return this.#treeKeys(
      from,
      pool.filter((e) => sel.has(e.canon)).map((e) => e.key),
    );
  }
  #treeKeys(side: string, keys: TransferKey[]): TransferKey[] {
    if (!this.treeMode) return keys;
    const here = new Map(this.#entriesFor(side).map((e) => [e.canon, e]));
    const set = new Set(keys.map((k) => this.#c(k)));
    if (this.treeTransferMode === 'parentsAndLeaves') return keys;
    if (this.treeTransferMode === 'topMost')
      return keys.filter((k) => {
        for (
          let p = this.#tree.get(this.#c(k))?.parent;
          p !== undefined;
          p = this.#tree.get(p)?.parent
        )
          if (set.has(p)) return false;
        return true;
      });
    const out: TransferKey[] = [];
    const seen = new Set<unknown>();
    const add = (c: unknown): void => {
      const kids = this.#tree.get(c)?.children ?? [];
      if (kids.length) kids.forEach(add);
      else if (!seen.has(c) && here.has(c)) {
        seen.add(c);
        out.push(here.get(c)?.key);
      }
    };
    for (const k of keys) add(this.#c(k));
    return out;
  }
  /** Moves the checked items of the origin list. */
  moveSelected(
    move: Move,
    trigger: TransferTrigger = 'api',
  ): Promise<TransferResult> {
    const { from } = this.#resolve(move);
    return this.moveKeys(
      this.#selectedMovable(from),
      move,
      trigger,
      'moveSelected',
    );
  }
  /** Moves every item that is neither disabled nor locked. */
  moveAll(
    move: Move,
    trigger: TransferTrigger = 'api',
  ): Promise<TransferResult> {
    const { from } = this.#resolve(move);
    const keys = this.#treeKeys(
      from,
      this.#entriesFor(from)
        .filter((e) => this.#movable(e))
        .map((e) => e.key),
    );
    if (this.transferChunkSize > 0 && keys.length > this.transferChunkSize)
      return this.#chunked(keys, move, trigger);
    const start = performance.now();
    return this.moveKeys(keys, move, trigger, 'moveAll').then((r) => {
      this.#perf('transfer', performance.now() - start, keys.length);
      return r;
    });
  }
  #cancelled = false;
  /** Stops a chunked move after the chunk in flight. */
  cancelTransfer(): void {
    this.#cancelled = true;
  }
  async #chunked(
    keys: TransferKey[],
    move: Move,
    trigger: TransferTrigger,
  ): Promise<TransferResult> {
    this.#cancelled = false;
    const size = this.transferChunkSize;
    const moved: TransferKey[] = [];
    let last: TransferResult | undefined;
    const atEnd = this.transferCommitMode === 'atEnd';
    for (let i = 0; i < keys.length; i += size) {
      if (this.#cancelled) {
        this.#fire('transfercancel', 'onTransferCancel', {
          processed: i,
          total: keys.length,
        });
        break;
      }
      const chunk = keys.slice(i, i + size);
      if (atEnd) moved.push(...chunk);
      else {
        last = await this.moveKeys(chunk, move, trigger, 'moveAll');
        moved.push(...last.movedKeys);
      }
      const processed = Math.min(keys.length, i + size);
      this.#fire(
        'transferprogress',
        'onTransferProgress',
        { processed, total: keys.length },
        [{ processed, total: keys.length }],
      );
      await new Promise<void>((r) => setTimeout(r, 0));
    }
    if (atEnd && !this.#cancelled)
      last = await this.moveKeys(moved, move, trigger, 'moveAll');
    return last ?? (await this.moveKeys([], move, trigger, 'moveAll'));
  }
  /** Moves the items that match the origin list's filter. */
  moveFiltered(
    move: Move,
    trigger: TransferTrigger = 'api',
  ): Promise<TransferResult> {
    const { from } = this.#resolve(move);
    return this.moveKeys(
      this.#visible(from)
        .filter((e) => this.#movable(e))
        .map((e) => e.key),
      move,
      trigger,
      'moveFiltered',
    );
  }
  moveToTarget(): Promise<TransferResult> {
    return this.moveSelected('toTarget');
  }
  moveToSource(): Promise<TransferResult> {
    return this.moveSelected('toSource');
  }
  /** Restores the default value and clears the checked keys. */
  reset(): void {
    this.#ensure();
    const scope = this.resetScope;
    if (!this.#fire('beforereset', '__none', { scope }, [], true)) return;
    this.#rev++;
    this.#uncontrolled = this.#parse(this.defaultValue ?? []);
    this.#selection = { ...(this.defaultSelectedKeys ?? {}) };
    if (scope === 'all') {
      for (const id of ['source', ...this.#ids]) {
        this.clearSearch(id);
        this.#setView(id, { chips: {}, sort: undefined });
      }
      this.#hist.clear();
      this.#custom = '';
      this.#base = this.#snap();
      this.#touched = false;
      this.#submitted = false;
      this.#shown = undefined;
    }
    this.requestUpdate();
    this.#fire('reset', 'onReset', { scope, value: this.getValue() });
  }
  /** True while the target counts are within the minimum and maximum. */
  get isValid(): boolean {
    return this.validity.valid;
  }

  // ---- lifecycle ---------------------------------------------------------

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('focusout', this.#onFocusOut);
    this.addEventListener('keydown', this.#onHostKey);
    this.addEventListener('keydown', this.#markKbd, true);
    this.addEventListener('pointerdown', this.#markPointer, true);
    if (typeof matchMedia === 'function') {
      this.#schemeQuery = matchMedia('(prefers-color-scheme: dark)');
      this.#schemeQuery.addEventListener?.('change', this.#onScheme);
    }
    if (typeof MutationObserver !== 'undefined' && document.documentElement) {
      this.#themeObserver = new MutationObserver(() => this.requestUpdate());
      this.#themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-war-theme'],
        subtree: true,
      });
    }
    this.#formEl = this.closest('form');
    this.#formEl?.addEventListener('submit', this.#onSubmit);
    if (this.persist && this.stateKey) void this.restoreState();
    if (typeof ResizeObserver !== 'undefined') {
      this.#resize = new ResizeObserver((entries) => {
        const width = entries[0]?.contentRect.width ?? this.clientWidth;
        const narrow =
          this.responsive && width > 0 && width < this.collapseBreakpoint;
        if (narrow !== this.#narrow) {
          this.#narrow = narrow;
          this.requestUpdate();
        }
      });
      this.#resize.observe(this);
    }
  }
  #setTab(tab: 'source' | 'target'): void {
    if (tab === this.activeTab) return;
    this.activeTab = tab;
    this.#fire('tabchange', 'onTabChange', { tab });
  }
  #tooltips(): void {
    if (!this.showOverflowTooltip && this.itemOverflow !== 'ellipsis') return;
    for (const text of this.renderRoot.querySelectorAll<HTMLElement>(
      '.item .text:not(.middle)',
    )) {
      const row = text.closest<HTMLElement>('.item');
      const full =
        row?.getAttribute('aria-label') ?? text.textContent?.trim() ?? '';
      if (text.scrollWidth > text.clientWidth)
        text.title = this.tooltipTemplate ? this.tooltipTemplate(full) : full;
      else text.removeAttribute('title');
    }
  }
  override disconnectedCallback(): void {
    this.#ready = false;
    this.#warned2.clear();
    this.removeEventListener('focusout', this.#onFocusOut);
    this.removeEventListener('keydown', this.#onHostKey);
    this.removeEventListener('keydown', this.#markKbd, true);
    this.removeEventListener('pointerdown', this.#markPointer, true);
    this.#schemeQuery?.removeEventListener?.('change', this.#onScheme);
    this.#themeObserver?.disconnect();
    this.#formEl?.removeEventListener('submit', this.#onSubmit);
    this.#formEl = null;
    clearTimeout(this.#aTimer);
    this.#resize?.disconnect();
    this.#endDrag();
    for (const timer of this.#timers.values()) clearTimeout(timer);
    this.#timers.clear();
    super.disconnectedCallback();
  }

  override willUpdate(changed: PropertyValues): void {
    if (changed.size) this.#rev++;
    if (
      this.testMode &&
      (changed.has('testMode') || changed.has('animationDuration'))
    ) {
      this.animationDuration = 0;
      this.searchDebounce = 0;
      this.animation = 'none';
    }
    if (changed.has('dataSource') && this.dataSource)
      void this.#load('initial');
    if (
      changed.has('page') &&
      this.loadMode === 'paged' &&
      this.dataSource &&
      this.#loadedPage !== this.page
    )
      void this.#load('page');
    if (changed.has('items') && !this.dataSource)
      this.onItemsChange?.(this.items);
    if (!this.#inited) {
      this.#inited = true;
      this.#stale = true;
      this.#uncontrolled = this.#parse(this.defaultValue ?? []);
      this.#selection = { ...(this.defaultSelectedKeys ?? {}) };
    }
    if (MODEL_PROPS.some((p) => changed.has(p))) this.#stale = true;
    this.#ensure();
    if (changed.has('targets') && !this.#multi)
      this.#uncontrolled = this.#parse(this.#uncontrolled['target'] ?? []);
    if (changed.has('items') || changed.has('loading') || changed.has('value'))
      this.#checkMissing();
    if (changed.has('locale')) {
      if (this.#localeInit && this.locale !== this.#lastLocale) {
        this.#fallbacks.clear();
        this.#fire('localechange', 'onLocaleChange', {
          previous: this.#lastLocale,
          next: this.locale,
        });
      }
      this.#lastLocale = this.locale;
      this.#localeInit = true;
    }
    if (changed.has('minPanelWidth'))
      this.style.setProperty(
        '--war-transfer-min-panel-width',
        this.minPanelWidth === undefined ? '' : `${this.minPanelWidth}px`,
      );
    if (changed.has('filterable') && this.filterable !== undefined)
      this.searchable = this.filterable;
    this.#revalidate();
    if (
      (changed.has('items') && !this.dataSource) ||
      changed.has('isItemDisabled')
    )
      this.#pruneSelection();
    if (
      changed.has('preserveHiddenSelection') &&
      this.preserveHiddenSelection !== undefined
    )
      this.preserveSelectionOnFilter = this.preserveHiddenSelection;
    if (changed.has('transferScope') && this.transferScope)
      this.moveHiddenSelected = this.transferScope === 'allSelected';
    if (
      changed.has('hiddenSelectionNotice') &&
      this.hiddenSelectionNotice !== undefined
    )
      this.showHiddenSelectionHint = this.hiddenSelectionNotice;
    if (changed.has('filterText')) {
      this.#viewTouched.clear();
      this.#raw.clear();
      this.#view = {};
    }
    if (
      changed.has('defaultFilterState') &&
      this.defaultFilterState &&
      !this.#filterInited
    ) {
      this.#filterInited = true;
      for (const side of Object.keys(this.defaultFilterState)) {
        const v = this.defaultFilterState[side];
        if (v && typeof v === 'object') {
          this.#view[side] = { ...v };
          this.#viewTouched.add(side);
        }
      }
    }
    if (changed.has('filterState')) this.#raw.clear();
    if (
      (changed.has('filterText') || changed.has('filterState')) &&
      !this.preserveSelectionOnFilter
    )
      this.#pruneToVisible();
    if (
      this.filterMode === 'server' &&
      this.dataProvider &&
      (changed.has('dataProvider') || changed.has('filterMode'))
    )
      for (const side of ['source', ...this.#ids]) this.#queryRemote(side);
  }
  #filterInited = false;
  #checkMissing(): void {
    if (this.loading) return;
    const missing: TransferKey[] = [];
    for (const id of this.#ids)
      for (const k of this.#buckets()[id] ?? [])
        if (
          !this.#byCanon.has(this.#c(k)) &&
          !missing.some((m) => this.#c(m) === this.#c(k))
        )
          missing.push(k);
    const sig = JSON.stringify(missing.map(String));
    if (sig === this.#lastMissing) return;
    this.#lastMissing = sig;
    if (!missing.length) return;
    this.#fire('missingkeys', 'onMissingKeys', { keys: missing }, [missing]);
    if (this.missingKeyPolicy === 'prune' && this.value === undefined) {
      const gone = new Set(missing.map((m) => this.#c(m)));
      const b = this.#buckets();
      for (const id of this.#ids)
        this.#uncontrolled[id] = (b[id] ?? []).filter(
          (k) => !gone.has(this.#c(k)),
        );
    }
  }
  #pruneSelection(): void {
    for (const side of ['source', ...this.#ids]) {
      const cur = this.#sel()[side] ?? [];
      if (!cur.length) continue;
      const ok = new Map(this.#entriesFor(side).map((e) => [e.canon, e]));
      const keep = cur.filter((k) => {
        const e = ok.get(this.#c(k));
        return e && this.#selectable(e);
      });
      if (keep.length !== cur.length) this.#commitSelection(side, keep, 'data');
    }
  }
  #pruneToVisible(): void {
    for (const side of ['source', ...this.#ids]) {
      const vis = new Set(this.#visible(side).map((e) => e.canon));
      const cur = this.#sel()[side] ?? [];
      const keep = cur.filter((k) => vis.has(this.#c(k)));
      if (keep.length !== cur.length)
        this.#commitSelection(side, keep, 'filter');
    }
  }

  override updated(): void {
    if (
      !this.hasAttribute('data-testid') ||
      this.getAttribute('data-testid') === this.#rootId
    )
      this.setAttribute('data-testid', (this.#rootId = this.getTestId('root')));
    if (!this.#ready) {
      this.#ready = true;
      for (const p of this.plugins ?? [])
        if (!this.#pluginMap.has(p.name)) this.#use(p);
      for (const stage of ['validate', 'transform', 'commit'] as const)
        for (const fn of this.middleware?.[stage] ?? [])
          this.getApi().addMiddleware(stage, fn);
      this.#fire('ready', 'onReady', { api: this.getApi() }, [this.getApi()]);
    }
    this.#themeSync();
    this.#tokenSync();
    this.#classSync();
    this.#styleSync();
    this.style.setProperty(
      '--war-transfer-target-size',
      `${this.minTargetSize}px`,
    );
    this.#syncForm();
    this.#tooltips();
    for (const side of ['source', ...this.#ids]) {
      const c = this.getCounts(side);
      const sig = JSON.stringify(c);
      const last = this.#lastCounts.get(side);
      this.#lastCounts.set(side, sig);
      if (last !== undefined && last !== sig)
        this.#fire('countchange', 'onCountChange', { list: side, ...c });
    }
    const pf = this.#pendingFocus;
    if (pf?.button) {
      this.#pendingFocus = undefined;
      const btn = this.renderRoot.querySelector<HTMLButtonElement>(
        `[data-button="${pf.button}"]`,
      );
      if (btn && !btn.disabled) btn.focus();
      else {
        this.#pendingFocus = { side: pf.side, canon: pf.canon };
        this.requestUpdate();
      }
    } else if (pf) {
      this.#pendingFocus = undefined;
      this.#fire(
        'focuschange',
        'onFocusChange',
        { side: pf.side, key: this.#byCanon.get(pf.canon)?.key },
        [this.#byCanon.get(pf.canon)?.key],
      );
      const idx = this.#visible(pf.side).findIndex((e) => e.canon === pf.canon);
      const row = this.renderRoot.querySelector<HTMLElement>(
        `[data-side="${pf.side}"] .item[data-index="${idx}"]`,
      );
      row?.focus();
      row?.scrollIntoView?.({
        block: 'nearest',
        behavior: this.reducedMotionActive ? 'auto' : 'smooth',
      });
    }
  }
  // ---- forms, validation, state (A07) ---------------------------------------

  #touched = false;
  #submitted = false;
  #custom = '';
  #base: TransferSnapshot | undefined;
  #shown: Array<{ type: string; message: string }> | undefined;
  #vErr: Array<{ type: string; message: string }> = [];
  #aErr: Array<{ type: string; message: string }> = [];
  #vSig = '';
  #vState = '';
  #aSeq = 0;
  #aTimer: ReturnType<typeof setTimeout> | undefined;
  #aPending = false;
  #stateSig = '';
  #hist = new TransferHistory();
  #replaying = false;
  #restoring = false;
  #formEl: HTMLFormElement | null = null;
  #pendingScroll: Record<string, unknown> | undefined;

  #snap(b: Buckets = this.#buckets()): TransferSnapshot {
    const out: TransferSnapshot = {};
    for (const id of this.#ids) out[id] = [...(b[id] ?? [])];
    return out;
  }
  #count(): number {
    const b = this.#buckets();
    return this.#ids.reduce((a, id) => a + (b[id]?.length ?? 0), 0);
  }
  get #minN(): number | undefined {
    return this.minItems ?? this.minTargetItems;
  }
  get #maxN(): number | undefined {
    return this.maxItems ?? this.maxTargetItems;
  }
  #fmt(key: string): string {
    return this.#t(key, {
      min: this.#minN ?? '',
      max: this.#maxN ?? '',
      count: this.#count(),
      label: this.getAttribute('aria-label') ?? this.name ?? '',
    });
  }

  /** The `[name, value]` pairs the element submits with its form. */
  getFormEntries(): Array<[string, string]> {
    this.#ensure();
    const name = this.name;
    if (!name) return [];
    const b = this.#buckets();
    const out: Array<[string, string]> = [];
    for (const id of this.#ids) {
      const n = this.#multi ? `${name}[${id}]` : name;
      const keys = (b[id] ?? []).map((k) => {
        if (!this.valueKey) return k;
        const item = this.#byCanon.get(this.#c(k))?.item;
        return item && typeof item === 'object'
          ? (item as Record<string, unknown>)[this.valueKey]
          : k;
      });
      if (this.serializer)
        out.push(...this.serializer(keys, { name: n, list: id }));
      else
        out.push(
          ...transferSerialize(n, keys, this.serializeMode, this.delimiter),
        );
    }
    return out;
  }

  /** Constraint flags, like `ElementInternals.validity`. */
  get validity(): TransferValidity {
    this.#ensure();
    const n = this.#count();
    const min = this.#minN;
    const max = this.#maxN;
    const valueMissing = this.required && n === 0;
    const rangeUnderflow = min !== undefined && n < min;
    const rangeOverflow = max !== undefined && n > max;
    const customError = this.#custom !== '';
    const validatorError = this.#vErr.length + this.#aErr.length > 0;
    return {
      valueMissing,
      rangeUnderflow,
      rangeOverflow,
      customError,
      validatorError,
      valid:
        !valueMissing &&
        !rangeUnderflow &&
        !rangeOverflow &&
        !customError &&
        !validatorError,
    };
  }
  #errors(): Array<{ type: string; message: string }> {
    const v = this.validity;
    const out: Array<{ type: string; message: string }> = [];
    if (v.valueMissing)
      out.push({ type: 'required', message: this.#fmt('requiredError') });
    if (v.rangeUnderflow)
      out.push({ type: 'minItems', message: this.#fmt('minItemsError') });
    if (v.rangeOverflow)
      out.push({ type: 'maxItems', message: this.#fmt('maxItemsError') });
    if (v.customError) out.push({ type: 'custom', message: this.#custom });
    out.push(...this.#vErr, ...this.#aErr);
    return out;
  }
  /** Angular-style error map, or null when valid. */
  getErrors(): Record<string, unknown> | null {
    const v = this.validity;
    if (v.valid) return null;
    const n = this.#count();
    const out: Record<string, unknown> = {};
    if (v.valueMissing) out['required'] = true;
    if (v.rangeUnderflow) out['minItems'] = { required: this.#minN, actual: n };
    if (v.rangeOverflow) out['maxItems'] = { required: this.#maxN, actual: n };
    if (v.customError) out['custom'] = this.#custom;
    for (const e of [...this.#vErr, ...this.#aErr]) out[e.type] = e.message;
    return out;
  }
  get validationMessage(): string {
    return this.#errors()[0]?.message ?? '';
  }
  get willValidate(): boolean {
    return !this.disabled && !this.readOnly;
  }
  get validationState(): 'valid' | 'invalid' | 'pending' {
    if (this.#aPending) return 'pending';
    return this.validity.valid ? 'valid' : 'invalid';
  }
  setCustomValidity(message: string): void {
    this.#custom = message;
    this.#shown = this.#errors();
    this.#syncForm();
    this.requestUpdate();
  }
  checkValidity(): boolean {
    const ok = this.validity.valid;
    if (!ok) this.dispatchEvent(new Event('invalid', { cancelable: true }));
    return ok;
  }
  reportValidity(): boolean {
    const ok = this.checkValidity();
    this.#shown = this.#errors();
    this.#touched = true;
    this.requestUpdate();
    if (!ok) this.focus();
    return ok;
  }
  /** Runs every validator now and resolves with the validity. */
  async validate(): Promise<boolean> {
    this.#ensure();
    this.#runSync();
    await this.#runAsync(true);
    this.#shown = this.#errors();
    this.#syncForm();
    this.requestUpdate();
    return this.validity.valid;
  }
  #ctx(): TransferValidatorContext {
    const value = this.getValue();
    return { value, keys: this.#snap(), count: this.#count(), name: this.name };
  }
  #runSync(): void {
    const ctx = this.#ctx();
    this.#vErr = [];
    for (const fn of this.validators ?? []) {
      const r = fn(ctx);
      const msg =
        typeof r === 'string' ? r : r && typeof r === 'object' ? r.message : '';
      if (msg)
        this.#vErr.push({
          type: typeof r === 'object' && r?.type ? r.type : 'validator',
          message: msg,
        });
    }
  }
  #runAsync(immediate: boolean): Promise<void> {
    const fns = this.asyncValidators ?? [];
    clearTimeout(this.#aTimer);
    if (!fns.length) {
      this.#aPending = false;
      this.#aErr = [];
      return Promise.resolve();
    }
    const seq = ++this.#aSeq;
    this.#aPending = true;
    return new Promise<void>((resolve) => {
      const run = (): void => {
        const ctx = this.#ctx();
        void Promise.all(
          fns.map((f) => Promise.resolve(f(ctx)).catch(() => undefined)),
        ).then((rs) => {
          if (seq === this.#aSeq) {
            this.#aErr = rs.flatMap((r) => {
              const msg =
                typeof r === 'string'
                  ? r
                  : r && typeof r === 'object'
                    ? r.message
                    : '';
              return msg
                ? [
                    {
                      type: typeof r === 'object' && r?.type ? r.type : 'async',
                      message: msg,
                    },
                  ]
                : [];
            });
            this.#aPending = false;
            this.#shown = this.#errors();
            this.#notifyValidation();
            this.requestUpdate();
          }
          resolve();
        });
      };
      if (immediate || !this.asyncDebounce) run();
      else this.#aTimer = setTimeout(run, this.asyncDebounce);
    });
  }
  #notifyValidation(): void {
    const sig = `${this.validationState}|${this.#errors()
      .map((e) => e.message)
      .join('|')}`;
    if (sig === this.#vState) return;
    this.#vState = sig;
    const errors = this.#errors();
    this.#fire('validationchange', 'onValidationChange', {
      state: this.validationState,
      valid: this.validity.valid,
      errors,
    });
  }
  #refreshShown(trigger: 'change' | 'blur' | 'submit'): void {
    const on = this.validateOn;
    if (
      trigger === 'submit' ||
      (trigger === 'blur' && on !== 'submit' && on !== 'manual') ||
      (trigger === 'change' && on === 'change')
    )
      this.#shown = this.#errors();
  }
  #visibleErrors(): Array<{ type: string; message: string }> {
    if (!this.showErrors || !this.#shown?.length) return [];
    const when = this.showErrorsWhen;
    const ok =
      when === 'always' ||
      (when === 'dirty' && this.dirty) ||
      (when === 'submitted' && this.#submitted) ||
      (when === 'touched' && (this.#touched || this.#submitted));
    return ok ? this.#shown : [];
  }
  #renderErrors(place: string): WarTransferListTemplateResult | typeof nothing {
    const errs = this.#visibleErrors();
    if (!errs.length || this.errorPlacement !== place) return nothing;
    return html`<div
      class="error"
      part="error"
      role="alert"
      data-placement=${place}
    >
      ${errs.map((e) =>
        this.errorTemplate
          ? this.errorTemplate(e)
          : html`<span class="error-text" data-type=${e.type}
              >${e.message}</span
            >`,
      )}
    </div>`;
  }

  get dirty(): boolean {
    const base =
      this.initialValue !== undefined
        ? this.#parse(this.initialValue)
        : this.#base;
    if (!base) return false;
    if (this.dirtyCompare)
      return this.dirtyCompare(this.getValue(), this.#out(base));
    return (
      transferSignature(this.#snap()) !== transferSignature(this.#snap(base))
    );
  }
  get touched(): boolean {
    return this.#touched;
  }
  get pristine(): boolean {
    return !this.dirty;
  }
  get submitted(): boolean {
    return this.#submitted;
  }
  markAsTouched(): void {
    this.#touched = true;
    this.requestUpdate();
  }
  markAsPristine(): void {
    this.#ensure();
    this.#base = this.#snap();
    this.#touched = false;
    this.#submitted = false;
    this.requestUpdate();
  }
  /** Marks the form as submitted: shows errors and honours clearOnSubmit. */
  markSubmitted(): void {
    this.#submitted = true;
    this.#refreshShown('submit');
    this.requestUpdate();
    if (this.clearOnSubmit) void this.clearState();
  }
  #onFocusOut = (ev: FocusEvent): void => {
    const to = ev.relatedTarget as Node | null;
    if (to && (this.contains(to) || this.shadowRoot?.contains(to))) return;
    this.#touched = true;
    this.#refreshShown('blur');
    this.requestUpdate();
    this.#fire('blur', 'onBlur', { value: this.getValue() });
  };
  #onSubmit = (): void => this.markSubmitted();
  #onHostKey = (ev: KeyboardEvent): void => {
    if (!this.history || this.undoShortcut === false) return;
    if (!(ev.ctrlKey || ev.metaKey) || this.readOnly || this.disabled) return;
    const k = ev.key.toLowerCase();
    if (k === 'z' && !ev.shiftKey) {
      ev.preventDefault();
      this.undo();
    } else if ((k === 'z' && ev.shiftKey) || k === 'y') {
      ev.preventDefault();
      this.redo();
    }
  };
  #notifyState(): void {
    const s = {
      dirty: this.dirty,
      touched: this.#touched,
      pristine: !this.dirty,
      submitted: this.#submitted,
      valid: this.validity.valid,
    };
    const sig = JSON.stringify(s);
    if (sig === this.#stateSig) return;
    const first = this.#stateSig === '';
    this.#stateSig = sig;
    this.toggleAttribute('data-dirty', s.dirty);
    this.toggleAttribute('data-touched', s.touched);
    this.toggleAttribute('data-invalid', !s.valid);
    if (!first) this.#fire('statechange', 'onStateChange', s);
  }

  // ---- history ---------------------------------------------------------------

  get canUndo(): boolean {
    return this.#hist.canUndo;
  }
  get canRedo(): boolean {
    return this.#hist.canRedo;
  }
  #syncHistory(): void {
    this.#hist.max = this.maxHistory ?? 100;
    this.#hist.coalesceMs = this.coalesceMs ?? 0;
  }
  #apply(snap: TransferSnapshot, trigger: string): void {
    const previous = this.#buckets();
    this.#replaying = true;
    this.#rev++;
    if (!this.controlled && this.value === undefined)
      this.#uncontrolled = { ...snap };
    this.#replaying = false;
    const detail = {
      value: this.#out(snap),
      previousValue: this.#out(previous),
      trigger,
    };
    this.requestUpdate();
    this.#fire('input', 'onInput', detail);
    this.#fire('change', 'onValueChange', detail, [detail.value, detail]);
    this.#fire('historychange', 'onHistoryChange', this.#historyDetail());
  }
  #historyDetail(): Record<string, unknown> {
    return {
      canUndo: this.#hist.canUndo,
      canRedo: this.#hist.canRedo,
      undoCount: this.#hist.past.length,
      redoCount: this.#hist.future.length,
    };
  }
  undo(): boolean {
    if (!this.history || this.readOnly || this.disabled) return false;
    this.#syncHistory();
    const e = this.#hist.undo();
    if (!e) return false;
    this.#apply(e.before, 'undo');
    return true;
  }
  redo(): boolean {
    if (!this.history || this.readOnly || this.disabled) return false;
    this.#syncHistory();
    const e = this.#hist.redo();
    if (!e) return false;
    this.#apply(e.after, 'redo');
    return true;
  }
  beginTransaction(): void {
    this.#ensure();
    this.#syncHistory();
    this.#hist.begin(this.#snap());
  }
  commitTransaction(label = 'transaction'): void {
    if (this.#hist.commit(this.#snap(), label, Date.now()))
      this.#fire('historychange', 'onHistoryChange', this.#historyDetail());
    this.requestUpdate();
  }
  /** Runs `fn` as one undo step. */
  transaction(fn: () => void, label = 'transaction'): void {
    this.beginTransaction();
    try {
      fn();
    } finally {
      this.commitTransaction(label);
    }
  }
  getHistory(): {
    past: Array<{ label: string; time: number }>;
    future: Array<{ label: string; time: number }>;
  } & Record<string, unknown> {
    const pick = (e: {
      label: string;
      time: number;
    }): { label: string; time: number } => ({ label: e.label, time: e.time });
    return {
      past: this.#hist.past.map(pick),
      future: this.#hist.future.map(pick),
      ...this.#historyDetail(),
    };
  }
  clearHistory(): void {
    this.#hist.clear();
    this.#fire('historychange', 'onHistoryChange', this.#historyDetail());
    this.requestUpdate();
  }
  #renderHistory(): WarTransferListTemplateResult | typeof nothing {
    if (!this.history || !this.showHistoryControls) return nothing;
    return html`<div class="history" part="history" role="group">
      <button
        class="history-undo"
        part="history-button history-undo"
        type="button"
        ?disabled=${!this.#hist.canUndo || this.readOnly || this.disabled}
        aria-label=${this.#t('undo')}
        @click=${() => this.undo()}
      >
        ${this.#t('undo')}
      </button>
      <button
        class="history-redo"
        part="history-button history-redo"
        type="button"
        ?disabled=${!this.#hist.canRedo || this.readOnly || this.disabled}
        aria-label=${this.#t('redo')}
        @click=${() => this.redo()}
      >
        ${this.#t('redo')}
      </button>
    </div>`;
  }

  // ---- persisted state ---------------------------------------------------------

  #store(): TransferStorage | undefined {
    return this.storage ?? transferDefaultStorage();
  }
  #sizeOf(): number {
    return typeof this.itemHeight === 'number' ? this.itemHeight : 36;
  }
  #stateData(): Record<string, unknown> {
    this.#ensure();
    const fields = this.storeKeysOnly
      ? ['value']
      : (this.persistFields ?? [
          'value',
          'selection',
          'search',
          'sort',
          'scroll',
        ]);
    const data: Record<string, unknown> = {};
    if (fields.includes('value')) data['value'] = this.#snap();
    if (fields.includes('selection')) data['selection'] = this.getSelection();
    const fs = this.getFilterState();
    if (fields.includes('search')) {
      const s: Record<string, unknown> = {};
      for (const id of ['source', ...this.#ids]) {
        const v = fs[id] as TransferViewState;
        s[id] = { query: v.query, options: v.options, chips: v.chips };
      }
      data['search'] = s;
    }
    if (fields.includes('sort')) {
      const s: Record<string, unknown> = {};
      for (const id of ['source', ...this.#ids])
        s[id] = (fs[id] as TransferViewState).sort;
      data['sort'] = s;
    }
    if (fields.includes('scroll')) {
      const s: Record<string, unknown> = {};
      for (const id of ['source', ...this.#ids]) {
        const ul = this.renderRoot.querySelector<HTMLElement>(
          `[data-side="${id}"] .list`,
        );
        const top = ul?.scrollTop ?? 0;
        if (this.scrollAnchor === 'key') {
          const row = this.#visible(id)[Math.floor(top / this.#sizeOf())];
          s[id] = { key: row?.key };
        } else s[id] = { top };
      }
      data['scroll'] = s;
    }
    return data;
  }
  /** Writes the persisted state to the storage adapter. */
  async saveState(): Promise<boolean> {
    const store = this.#store();
    if (!store || !this.stateKey) return false;
    try {
      let text = JSON.stringify({
        version: this.stateVersion ?? 1,
        savedAt: Date.now(),
        data: this.#stateData(),
      });
      if (this.stateTransform?.serialize)
        text = this.stateTransform.serialize(text);
      await store.set(this.stateKey, text);
      this.#fire('statesaved', 'onStateSaved', {
        key: this.stateKey,
        version: this.stateVersion ?? 1,
      });
      return true;
    } catch (error) {
      this.#fire('storageerror', 'onStorageError', { operation: 'set', error });
      return false;
    }
  }
  async clearState(): Promise<void> {
    const store = this.#store();
    if (!store || !this.stateKey) return;
    try {
      await store.remove(this.stateKey);
      this.#fire('statecleared', 'onStateCleared', { key: this.stateKey });
    } catch (error) {
      this.#fire('storageerror', 'onStorageError', {
        operation: 'remove',
        error,
      });
    }
  }
  /** Reads the persisted state and applies it; resolves false when none applies. */
  async restoreState(): Promise<boolean> {
    const store = this.#store();
    const key = this.stateKey;
    if (!store || !key) return false;
    this.#restoring = true;
    this.stateLoading = true;
    this.toggleAttribute('data-state-loading', true);
    try {
      let raw = await store.get(key);
      if (raw === null || raw === undefined) return false;
      if (this.stateTransform?.deserialize)
        raw = this.stateTransform.deserialize(raw);
      const env = transferEnvelopeParse(raw);
      if (!env) {
        await store.remove(key);
        return false;
      }
      if (this.stateTtl && Date.now() - env.savedAt > this.stateTtl) {
        await store.remove(key);
        this.#fire('statediscarded', 'onStateDiscarded', {
          key,
          reason: 'expired',
        });
        return false;
      }
      const current = this.stateVersion ?? 1;
      let data = env.data;
      if (env.version !== current) {
        if (!this.migrate) {
          await store.remove(key);
          this.#fire('statediscarded', 'onStateDiscarded', {
            key,
            reason: 'version',
          });
          return false;
        }
        data = await this.migrate(data, env.version, current);
      }
      const stale = this.#applyState(data);
      this.#fire('staterestored', 'onStateRestored', {
        key,
        version: current,
        staleKeys: stale,
      });
      await this.updateComplete;
      this.#applyScroll();
      if (this.restoreValidation) await this.validate();
      return true;
    } catch (error) {
      this.#fire('storageerror', 'onStorageError', { operation: 'get', error });
      return false;
    } finally {
      this.#restoring = false;
      this.stateLoading = false;
      this.toggleAttribute('data-state-loading', false);
    }
  }
  #applyState(data: Record<string, unknown>): TransferKey[] {
    this.#ensure();
    const stale: TransferKey[] = [];
    const saved = data['value'] as TransferSnapshot | undefined;
    if (saved && typeof saved === 'object') {
      const next: Buckets = {};
      const known = this.#entries.length > 0;
      for (const id of this.#ids) {
        next[id] = (saved[id] ?? []).filter((k) => {
          if (!known || this.#byCanon.has(this.#c(k))) return true;
          stale.push(k);
          return this.reconcile === 'keep';
        });
      }
      if (this.value === undefined && !this.controlled) {
        this.#rev++;
        this.#uncontrolled = next;
      }
      if (stale.length) {
        this.#fire('staleitems', 'onStaleItems', { keys: stale });
      }
    }
    const sel = data['selection'] as TransferSelection | undefined;
    if (sel && typeof sel === 'object' && this.selectedKeys === undefined)
      this.#selection = { ...sel };
    const search = data['search'] as
      Record<string, Partial<TransferViewState>> | undefined;
    const sort = data['sort'] as
      Record<string, TransferViewState['sort']> | undefined;
    if (search || sort) {
      const fs: TransferFilterState = { version: 1 };
      for (const id of ['source', ...this.#ids]) {
        const cur = this.getFilterState()[id] as TransferViewState;
        fs[id] = {
          ...cur,
          ...(search?.[id] ?? {}),
          ...(sort && sort[id] ? { sort: sort[id] } : {}),
        };
      }
      this.setFilterState(fs);
    }
    this.#pendingScroll = data['scroll'] as Record<string, unknown> | undefined;
    this.requestUpdate();
    return stale;
  }
  #applyScroll(): void {
    const sc = this.#pendingScroll;
    this.#pendingScroll = undefined;
    if (!sc || this.restoreScroll === false) return;
    const positions: Record<string, number> = {};
    for (const [id, pos] of Object.entries(sc)) {
      const ul = this.renderRoot.querySelector<HTMLElement>(
        `[data-side="${id}"] .list`,
      );
      if (!ul || !pos || typeof pos !== 'object') continue;
      const p = pos as { top?: number; key?: TransferKey };
      let top = p.top ?? 0;
      if (p.key !== undefined) {
        const at = this.#visible(id).findIndex(
          (e) => e.canon === this.#c(p.key),
        );
        top = at < 0 ? 0 : at * this.#sizeOf();
      }
      ul.scrollTop = top;
      positions[id] = top;
    }
    this.#fire('scrollrestored', 'onScrollRestored', { positions });
  }
  #schedulePersist(): void {
    if (this.#restoring) return;
    queueMicrotask(() => void this.saveState());
  }

  override focus(options?: FocusOptions): void {
    const side = this.#ids[0] ?? 'target';
    const pane = this.renderRoot.querySelector<HTMLElement>(
      `[data-side="${side}"]`,
    );
    const el =
      pane?.querySelector<HTMLElement>('.item') ??
      pane?.querySelector<HTMLElement>('.list');
    if (el) el.focus(options);
    else super.focus(options);
  }
  // ---- theming (A10) --------------------------------------------------------

  #kbd = false;
  #fvCanon: unknown;
  #fvSide = '';
  #entering = new Set<unknown>();
  #appliedTokens = new Set<string>();
  #appliedClasses = new WeakMap<Element, string[]>();
  #resolvedTheme: string | undefined;
  #themeInit = false;
  #schemeQuery: MediaQueryList | undefined;
  #themeObserver: MutationObserver | undefined;
  #onScheme = (): void => this.requestUpdate();
  #markKbd = (): void => {
    this.#kbd = true;
  };
  #markPointer = (): void => {
    this.#kbd = false;
    this.#fvCanon = undefined;
  };

  /** The theme in effect: the option, else the nearest ancestor scope. */
  get resolvedTheme(): string | undefined {
    const own = this.theme;
    let theme: string | undefined =
      own && own !== 'inherit'
        ? own
        : (this.parentElement
            ?.closest('[data-war-theme]')
            ?.getAttribute('data-war-theme') ?? undefined);
    if (theme === 'auto')
      theme =
        typeof matchMedia === 'function' &&
        matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light';
    return theme;
  }
  #themeSync(): void {
    const resolved = this.resolvedTheme;
    if (resolved === undefined) this.removeAttribute('data-war-theme');
    else if (this.getAttribute('data-war-theme') !== resolved)
      this.setAttribute('data-war-theme', resolved);
    if (this.#themeInit && resolved !== this.#resolvedTheme)
      this.#fire('themechange', 'onThemeChange', {
        theme: this.theme,
        resolved,
      });
    this.#resolvedTheme = resolved;
    this.#themeInit = true;
  }
  /** The documented tokens with their current computed values. */
  getComputedTokens(): Array<{
    name: string;
    value: string;
    fallback: string;
    global: string;
  }> {
    const cs =
      typeof getComputedStyle === 'function'
        ? getComputedStyle(this)
        : undefined;
    return transferTokenInventory.map((t) => ({
      name: t.name,
      global: t.global,
      fallback: t.fallback,
      value:
        this.style.getPropertyValue(t.name) ||
        cs?.getPropertyValue(t.name).trim() ||
        '',
    }));
  }
  static get tokenInventory(): typeof transferTokenInventory {
    return transferTokenInventory;
  }
  /** Sets instance-scoped token overrides. */
  setTokens(tokens: WarTransferTokenOverrides): void {
    this.tokens = { ...this.tokens, ...tokens };
  }
  resetTokens(): void {
    this.tokens = undefined;
  }
  #tokenSync(): void {
    const next = new Set<string>();
    for (const [k, v] of Object.entries(this.tokens ?? {})) {
      if (v === undefined) continue;
      const name = transferTokenName(k as WarTransferTokenKey);
      this.style.setProperty(name, v);
      next.add(name);
    }
    for (const name of this.#appliedTokens)
      if (!next.has(name)) this.style.removeProperty(name);
    this.#appliedTokens = next;
  }
  #partState(el: Element): TransferPartState {
    const row = el.closest('.item');
    const holder = row ?? el;
    return {
      selected: holder.getAttribute('aria-selected') === 'true',
      disabled:
        holder.getAttribute('aria-disabled') === 'true' ||
        (el as HTMLButtonElement).disabled === true,
      focused: holder.hasAttribute('data-focus-visible'),
      side: el.closest('[data-side]')?.getAttribute('data-side') ?? '',
    };
  }
  #classSync(): void {
    const map = this.classNames;
    const root = this.renderRoot;
    for (const el of root.querySelectorAll('[part]')) {
      const prev = this.#appliedClasses.get(el);
      if (prev) el.classList.remove(...prev);
      if (!map) {
        this.#appliedClasses.delete(el);
        continue;
      }
      const added: string[] = [];
      for (const name of (el.getAttribute('part') ?? '').split(/\s+/)) {
        const v = map[name];
        const cls = typeof v === 'function' ? v(this.#partState(el)) : v;
        if (cls) added.push(...cls.split(/\s+/).filter(Boolean));
      }
      if (added.length) el.classList.add(...added);
      this.#appliedClasses.set(el, added);
    }
    if (map)
      for (const k of Object.keys(map))
        if (!(transferParts as readonly string[]).includes(k))
          this.#warn('WTL-W002', `classNames key "${k}" is not a part`);
  }
  /** The stylesheets currently in effect (the structural one when unstyled). */
  getActiveStyles(): string[] {
    const own = (this.constructor as typeof WarTransferList).elementStyles;
    return own
      .filter((x) => !this.unstyled || x === transferStructuralStyles)
      .map((x) => ('cssText' in x ? x.cssText : ''));
  }
  #styleSync(): void {
    const root = this.renderRoot as ShadowRoot;
    const own = (this.constructor as typeof WarTransferList).elementStyles;
    const keep = (x: unknown): boolean =>
      !this.unstyled ||
      x === transferStructuralStyles ||
      x === WarElement.styles;
    const adopted = root.adoptedStyleSheets as CSSStyleSheet[] | undefined;
    if (adopted?.length) {
      root.adoptedStyleSheets = own
        .filter(keep)
        .map((x) =>
          x instanceof CSSStyleSheet ? x : (x.styleSheet as CSSStyleSheet),
        )
        .filter(Boolean);
      return;
    }
    const tags = root.querySelectorAll('style');
    own.forEach((x, i) => {
      const tag = tags[i];
      if (tag) tag.media = keep(x) ? '' : 'not all';
    });
  }
  #animEnd(count: number): void {
    const ms =
      this.animation === 'none' || this.reducedMotionActive
        ? 0
        : this.animationDuration +
          this.animationStagger * Math.max(0, count - 1);
    setTimeout(() => {
      this.#entering.clear();
      this.requestUpdate();
      this.#fire('transferanimationend', 'onTransferAnimationEnd', { count });
    }, ms);
  }

  // ---- programmatic API (A11) -------------------------------------------------

  #bus = new Map<string, Set<(...a: unknown[]) => void>>();
  #api: TransferApi | undefined;
  #ready = false;
  #silent = 0;
  #tx = 0;
  #txId = 0;
  #txDirty = false;
  #txGate: Promise<void> | undefined;
  #txRelease: (() => void) | undefined;
  #pluginMap = new Map<
    string,
    {
      plugin: TransferListPlugin;
      offs: Array<() => void>;
      slots: string[];
      teardown?: () => void;
    }
  >();
  #slots = new Map<string, () => WarTransferListTemplateResult | string>();
  #inMw = false;
  #mw: Record<string, TransferMiddleware[]> = {
    validate: [],
    transform: [],
    commit: [],
  };
  #warned = false;
  #lastQuery = new Map<string, string>();
  #lastPick?: TransferKey;
  #searchSource: 'user' | 'api' = 'user';
  #sortSource: 'user' | 'api' = 'user';

  protected override scheduleUpdate(): void | Promise<unknown> {
    if (this.#tx > 0 && this.#txGate) return this.#txGate;
    return super.scheduleUpdate();
  }
  #evName(event: string): string {
    const n = event.toLowerCase();
    return n === 'statechange' ? 'stateupdate' : n;
  }
  #emitBus(name: string, detail: unknown): void {
    for (const fn of this.#bus.get(name) ?? []) fn(detail);
    for (const fn of this.#bus.get('*') ?? []) fn(name, detail);
  }
  #stateChanged(cause: string): void {
    if (this.#tx > 0) this.#txDirty = true;
    else this.#fire('stateupdate', '__none', { cause });
  }
  #apiGuard<T>(fallback: T, fn: () => T): T {
    if (!this.isConnected) {
      if (!this.#warned) {
        this.#warned = true;
        this.#warn('WTL-W003', 'the API was used on a destroyed instance');
      }
      return fallback;
    }
    return fn();
  }
  #sideOf(list: string | undefined): string {
    if (list === 'left') return 'source';
    if (list === 'right') return this.#ids[0] ?? 'target';
    return list ?? 'source';
  }
  #findSide(key: TransferKey): string | undefined {
    this.#ensure();
    const c = this.#c(key);
    const b = this.#buckets();
    const hit = this.#ids.find((id) =>
      (b[id] ?? []).some((k) => this.#c(k) === c),
    );
    if (hit) return hit;
    return this.#byCanon.has(c) ? 'source' : undefined;
  }
  #moveSpec(from: string, to: string): Move {
    return this.#multi
      ? { from, to }
      : to === 'source'
        ? 'toSource'
        : 'toTarget';
  }
  /** Reorders keys inside their list. */
  moveWithin(ids: readonly TransferKey[], index: number): boolean {
    const first = ids[0];
    if (first === undefined) return false;
    const side = this.#findSide(first);
    return side ? this.#reorder(side, ids, index, 'api') : false;
  }
  async #moveTo(
    ids: readonly TransferKey[],
    target: string,
    o: { index?: number; silent?: boolean; source?: string } = {},
  ): Promise<TransferResult> {
    const to = this.#sideOf(target);
    const first = ids[0];
    const from =
      (first !== undefined ? this.#findSide(first) : undefined) ??
      (to === 'source' ? (this.#ids[0] ?? 'target') : 'source');
    if (o.silent) this.#silent++;
    try {
      const r = await this.moveKeys(
        ids,
        this.#moveSpec(from, to),
        (o.source ?? 'api') as TransferTrigger,
        'moveTo',
      );
      if (o.index !== undefined && to !== 'source' && r.movedKeys.length)
        this.#reorder(to, r.movedKeys, o.index, 'api');
      return { ...r, skipped: r.skippedKeys };
    } finally {
      if (o.silent) this.#silent--;
    }
  }
  #selectBy(
    ids: readonly TransferKey[],
    o: { list?: string; mode?: 'replace' | 'add' | 'toggle' } = {},
  ): TransferKey[] {
    this.#ensure();
    const first = ids[0];
    const side = o.list
      ? this.#sideOf(o.list)
      : ((first !== undefined ? this.#findSide(first) : undefined) ?? 'source');
    const cur = this.#sel()[side] ?? [];
    const has = new Set(cur.map((k) => this.#c(k)));
    let next: TransferKey[];
    if (o.mode === 'add')
      next = [...cur, ...ids.filter((k) => !has.has(this.#c(k)))];
    else if (o.mode === 'toggle') {
      const flip = new Set(ids.map((k) => this.#c(k)));
      next = [
        ...cur.filter((k) => !flip.has(this.#c(k))),
        ...ids.filter((k) => !has.has(this.#c(k))),
      ];
    } else next = [...ids];
    const accepted = this.setSelection(side, next, 'api').accepted;
    return accepted;
  }
  async #scrollTo(
    id: TransferKey,
    o: {
      align?: 'start' | 'center' | 'end' | 'nearest';
      behavior?: 'auto' | 'smooth';
    } = {},
  ): Promise<boolean> {
    const side = this.#findSide(id);
    if (!side) return false;
    const align = o.align ?? 'nearest';
    if (this.virtualization) {
      const i = this.#visible(side).findIndex((e) => e.canon === this.#c(id));
      if (i < 0) return false;
      const h =
        this.itemHeight === 'dynamic'
          ? this.estimatedItemHeight
          : this.itemHeight;
      const top = this.#scrollTop.get(side) ?? 0;
      const a: 'start' | 'center' | 'end' =
        align === 'nearest' ? (i * h < top ? 'start' : 'end') : align;
      await this.scrollToIndex(i, side, a);
      return true;
    }
    await this.updateComplete;
    const idx = this.#visible(side).findIndex((e) => e.canon === this.#c(id));
    const rowEl = this.renderRoot.querySelector<HTMLElement>(
      `[data-side="${side}"] .item[data-index="${idx}"]`,
    );
    rowEl?.scrollIntoView?.({
      block: align,
      behavior: this.reducedMotionActive ? 'auto' : (o.behavior ?? 'auto'),
    });
    await new Promise<void>((r) =>
      setTimeout(r, o.behavior === 'smooth' ? 30 : 0),
    );
    return Boolean(rowEl);
  }
  async #focusId(
    id: TransferKey,
    o: { preventScroll?: boolean; select?: boolean } = {},
  ): Promise<boolean> {
    const side = this.#findSide(id);
    if (!side || !this.focusItem(side, id)) return false;
    if (o.select) this.setSelection(side, [id], 'api');
    await this.updateComplete;
    if (!o.preventScroll) await this.#scrollTo(id, { align: 'nearest' });
    return true;
  }
  #focusedItem(): { id: TransferKey; list: string } | undefined {
    const a = this.#active();
    const row = a?.closest<HTMLElement>('.item');
    const side =
      a?.closest('[data-side]')?.getAttribute('data-side') ?? undefined;
    if (!row || !side) return undefined;
    const e = this.#visible(side)[Number(row.dataset['index'])];
    return e ? { id: e.key, list: side } : undefined;
  }
  /** Reloads derived state after the data changed outside the element. */
  async refresh(
    o: {
      preserveSelection?: boolean;
      preserveScroll?: boolean;
      reload?: boolean;
    } = {},
  ): Promise<void> {
    this.#rev++;
    this.#stale = true;
    this.#ensure();
    const b = this.#buckets();
    const known = this.#byCanon;
    if (this.value === undefined && !this.controlled) {
      const next: Buckets = {};
      for (const id of this.#ids)
        next[id] = (b[id] ?? []).filter((k) => known.has(this.#c(k)));
      this.#uncontrolled = next;
    }
    const sel = this.#sel();
    for (const side of ['source', ...this.#ids]) {
      const keep =
        o.preserveSelection === false
          ? []
          : (sel[side] ?? []).filter((k) => known.has(this.#c(k)));
      this.#commitSelection(side, keep, 'refresh');
    }
    if (o.preserveScroll === false) this.#scrollTop.clear();
    if (o.reload && this.dataSource) await this.reload();
    this.requestUpdate();
    await this.updateComplete;
    if (o.preserveScroll === false)
      for (const ul of this.renderRoot.querySelectorAll<HTMLElement>('.list'))
        ul.scrollTop = 0;
    this.#fire('refresh', '__none', { reload: Boolean(o.reload) });
  }
  /** A JSON-safe snapshot of the value, selection, filters and scroll. */
  getState(): Record<string, unknown> {
    return JSON.parse(
      JSON.stringify({ version: this.stateVersion ?? 1, ...this.#stateData() }),
    ) as Record<string, unknown>;
  }
  /** Applies part of a snapshot in one render and one state event. */
  setState(
    partial: Record<string, unknown>,
    o: { silent?: boolean; merge?: boolean } = {},
  ): void {
    this.#ensure();
    const data: Record<string, unknown> = { ...partial };
    delete data['version'];
    const value = data['value'];
    if (Array.isArray(value))
      data['value'] = { [this.#ids[0] ?? 'target']: value };
    const search = data['search'];
    if (typeof search === 'string')
      data['search'] = { source: { query: search } };
    else if (search && typeof search === 'object')
      data['search'] = Object.fromEntries(
        Object.entries(search).map(([k, v]) => [
          k,
          typeof v === 'string' ? { query: v } : v,
        ]),
      );
    if (o.merge && data['selection']) {
      const cur = this.getSelection() as TransferSelection;
      const inc = data['selection'] as TransferSelection;
      data['selection'] = { ...cur, ...inc };
    }
    if (o.silent) this.#silent++;
    this.#searchSource = 'api';
    this.#sortSource = 'api';
    this.#tx++;
    try {
      this.#applyState(data);
    } finally {
      this.#tx--;
      this.#searchSource = 'user';
      this.#sortSource = 'user';
      if (o.silent) this.#silent--;
    }
    this.#stateChanged('setState');
  }
  async #transaction<T>(fn: (api: TransferApi) => T | Promise<T>): Promise<T> {
    const outer = this.#tx === 0;
    let snap: { value: Buckets; sel: TransferSelection } | undefined;
    if (outer) {
      this.#ensure();
      snap = {
        value: this.#snap(),
        sel: this.getSelection() as TransferSelection,
      };
      this.#txId++;
      this.#txDirty = false;
      this.#txGate = new Promise<void>((r) => (this.#txRelease = r));
      this.#fire('transactionstart', '__none', { id: this.#txId });
    }
    this.#tx++;
    let failed = false;
    try {
      return await fn(this.getApi());
    } catch (error) {
      if (outer && snap) {
        failed = true;
        this.#rev++;
        if (this.value === undefined && !this.controlled)
          this.#uncontrolled = { ...snap.value };
        if (this.selectedKeys === undefined) this.#selection = { ...snap.sel };
      }
      throw error;
    } finally {
      this.#tx--;
      if (outer) {
        const changed = this.#txDirty && !failed;
        this.#txRelease?.();
        this.#txGate = undefined;
        this.requestUpdate();
        this.#fire('transactionend', '__none', {
          id: this.#txId,
          rolledBack: failed,
          changed,
        });
        if (changed)
          this.#fire('stateupdate', '__none', {
            cause: 'transaction',
            id: this.#txId,
          });
      }
    }
  }
  async #runMw(
    stage: string,
    items: TransferKey[],
    from: string,
    to: string,
    meta: Record<string, unknown>,
  ): Promise<{ aborted?: string; items: TransferKey[] }> {
    const known = new Set(items.map((k) => this.#c(k)));
    const ctx: TransferMiddlewareContext = {
      items: [...items],
      from,
      to,
      meta,
      next: () => undefined,
      abort: (reason = 'aborted') => {
        ctx.aborted = reason;
      },
    };
    for (const fn of this.#mw[stage] ?? []) {
      let advanced = false;
      ctx.next = () => {
        advanced = true;
      };
      const timeout = this.transferTimeout;
      const run = Promise.resolve(fn(ctx));
      if (timeout > 0) {
        const hit = await Promise.race([
          run.then(() => 'ok'),
          new Promise<string>((r) => setTimeout(() => r('timeout'), timeout)),
        ]);
        if (hit === 'timeout') return { aborted: 'timeout', items };
      } else await run;
      if (ctx.aborted !== undefined) return { aborted: ctx.aborted, items };
      if (!advanced)
        this.#warn('WTL-W004', `the ${stage} middleware did not call next()`);
    }
    return { items: ctx.items.filter((k) => known.has(this.#c(k))) };
  }
  #use(plugin: TransferListPlugin): void {
    if (this.#pluginMap.has(plugin.name))
      throw new Error(`Duplicate plugin "${plugin.name}"`);
    const entry: {
      plugin: TransferListPlugin;
      offs: Array<() => void>;
      slots: string[];
      teardown?: () => void;
    } = { plugin, offs: [], slots: [] };
    this.#pluginMap.set(plugin.name, entry);
    const api = this.getApi();
    const ctx: TransferPluginContext = {
      api,
      on: (event, handler) => {
        const off = api.on(event, (...a: unknown[]) => {
          try {
            handler(...a);
          } catch (error) {
            this.#fire('pluginerror', '__none', { plugin: plugin.name, error });
          }
        });
        entry.offs.push(off);
        return off;
      },
      registerSlot: (name, render) => {
        this.#slots.set(name, render);
        entry.slots.push(name);
        this.requestUpdate();
      },
    };
    try {
      const out = plugin.setup(ctx);
      entry.teardown = typeof out === 'function' ? out : plugin.teardown;
    } catch (error) {
      this.#fire('pluginerror', '__none', { plugin: plugin.name, error });
    }
  }
  #unuse(name: string): boolean {
    const entry = this.#pluginMap.get(name);
    if (!entry) return false;
    try {
      entry.teardown?.();
    } catch (error) {
      this.#fire('pluginerror', '__none', { plugin: name, error });
    }
    for (const off of entry.offs) off();
    for (const slot of entry.slots) this.#slots.delete(slot);
    this.#pluginMap.delete(name);
    this.requestUpdate();
    return true;
  }
  /** The imperative handle: one stable object per element. */
  getApi(): TransferApi {
    if (this.#api) return this.#api;
    const on = (event: string, fn: (...a: unknown[]) => void): (() => void) => {
      const name = this.#evName(event);
      const set = this.#bus.get(name) ?? new Set();
      set.add(fn);
      this.#bus.set(name, set);
      return () => this.#bus.get(name)?.delete(fn);
    };
    const api: TransferApi = {
      version: TRANSFER_API_VERSION,
      isReady: () => this.#ready && this.isConnected,
      moveTo: (ids, target, o) =>
        this.#apiGuard(Promise.resolve(this.#emptyResult()), () =>
          this.#moveTo(ids, target, o),
        ),
      moveAll: (direction, o = {}) =>
        this.#apiGuard(Promise.resolve(this.#emptyResult()), () => {
          const to =
            direction === 'toTarget' ? (this.#ids[0] ?? 'target') : 'source';
          const from =
            direction === 'toTarget' ? 'source' : (this.#ids[0] ?? 'target');
          const pool =
            o.scope === 'visible'
              ? this.#visible(from)
              : this.#entriesFor(from);
          const keys = pool
            .filter((e) => o.includeDisabled || !e.disabled)
            .map((e) => e.key);
          return this.moveKeys(
            keys,
            this.#moveSpec(from, to),
            'api',
            'moveAll',
          ).then((r) => ({ ...r, skipped: r.skippedKeys }));
        }),
      select: (ids, o) => this.#apiGuard([], () => this.#selectBy(ids, o)),
      clear: (scope = 'all') =>
        this.#apiGuard(undefined, () => {
          const sides =
            scope === 'left'
              ? ['source']
              : scope === 'right'
                ? this.#ids
                : ['source', ...this.#ids];
          for (const side of sides) this.#commitSelection(side, [], 'api');
        }),
      getSelection: () =>
        this.#apiGuard({ left: [], right: [] }, () => {
          const sel = this.#sel();
          return {
            left: [...(sel['source'] ?? [])],
            right: this.#ids.flatMap((id) => sel[id] ?? []),
          };
        }),
      scrollToItem: (id, o) =>
        this.#apiGuard(Promise.resolve(false), () => this.#scrollTo(id, o)),
      focusItem: (id, o) =>
        this.#apiGuard(Promise.resolve(false), () => this.#focusId(id, o)),
      focusList: (list) =>
        this.#apiGuard(false, () => {
          const side = this.#sideOf(list);
          const el = this.renderRoot.querySelector<HTMLElement>(
            `[data-side="${side}"] .item[tabindex="0"], [data-side="${side}"] .list`,
          );
          el?.focus();
          return Boolean(el);
        }),
      getFocusedItem: () =>
        this.#apiGuard(undefined, () => this.#focusedItem()),
      refresh: (o) => this.#apiGuard(Promise.resolve(), () => this.refresh(o)),
      getState: () => this.#apiGuard({}, () => this.getState()),
      setState: (p, o) => this.#apiGuard(undefined, () => this.setState(p, o)),
      moveWithin: (ids, index) =>
        this.#apiGuard(false, () => this.moveWithin(ids, index)),
      on,
      off: (event, fn) => {
        this.#bus.get(this.#evName(event))?.delete(fn);
      },
      once: (event, fn) => {
        const off = on(event, (...a: unknown[]) => {
          off();
          fn(...a);
        });
        return off;
      },
      transaction: (fn) => this.#transaction(fn),
      use: (plugin) => this.#use(plugin),
      unuse: (name) => this.#unuse(name),
      addMiddleware: (stage, fn) => {
        const list = this.#mw[stage] ?? [];
        list.push(fn);
        this.#mw[stage] = list;
        return () => {
          this.#mw[stage] = (this.#mw[stage] ?? []).filter((x) => x !== fn);
        };
      },
    };
    this.#api = api;
    return api;
  }
  #emptyResult(): TransferResult {
    const b = this.#buckets();
    return {
      value: this.#out(b),
      previousValue: this.#out(b),
      direction: undefined,
      from: 'source',
      to: this.#ids[0] ?? 'target',
      movedKeys: [],
      movedItems: [],
      skippedKeys: [],
      targetKeys: [],
      trigger: 'api',
      cancelled: true,
      skipped: [],
    };
  }

  /** The stable data-testid of one part (or of one item when a key is given). */
  getTestId(
    part: TransferTestIdPart | 'item',
    key?: TransferKey,
    side = 'source',
  ): string {
    const prefix = this.testIdPrefix ?? 'transfer';
    if (part === 'item')
      return `${prefix}-${side}-item-${encodeURIComponent(typeof key === 'string' || typeof key === 'number' ? String(key) : JSON.stringify(key ?? ''))}`;
    return this.testIds?.[part] ?? `${prefix}-${part}`;
  }
  #warned2 = new Set<string>();
  #rootId = '';
  #warn(code: string, message: string): void {
    if (
      this.devWarnings === 'silent' ||
      this.#warned2.has(`${code}|${message}`)
    )
      return;
    this.#warned2.add(`${code}|${message}`);
    const w = { code, message, url: transferWarningUrl(code) };
    this.onDevWarning?.(w);
    this.#fire('devwarning', '__none', w);
    if (this.devWarnings === 'throw') throw new Error(`${code} ${message}`);
    devWarn('war-transfer-list', `${code} ${message} (${w.url})`);
  }
  formResetCallback(): void {
    this.reset();
  }
  formDisabledCallback(disabled: boolean): void {
    this.disabled = disabled;
  }
  #revalidate(): void {
    this.#ensure();
    if (this.#base === undefined) this.#base = this.#snap();
    const sig = transferSignature(this.#snap());
    if (sig === this.#vSig) return;
    this.#vSig = sig;
    this.#runSync();
    void this.#runAsync(false);
    this.#refreshShown('change');
  }
  #syncForm(): void {
    const internals = this.internals;
    this.#ensure();
    if (internals?.setFormValue && this.name) {
      const data = new FormData();
      for (const [k, v] of this.getFormEntries()) data.append(k, v);
      internals.setFormValue(data);
    }
    const v = this.validity;
    if (internals?.setValidity) {
      if (v.valid) internals.setValidity({});
      else
        internals.setValidity(
          {
            valueMissing: v.valueMissing,
            rangeUnderflow: v.rangeUnderflow,
            rangeOverflow: v.rangeOverflow,
            customError: v.customError || v.validatorError,
          },
          this.validationMessage || 'Invalid',
        );
    }
    if (v.valid !== this.#valid) {
      this.#valid = v.valid;
      this.#fire('validitychange', 'onValidityChange', { valid: v.valid }, [
        v.valid,
      ]);
    }
    if (this.#vState === '') {
      this.#vState = `${this.validationState}|${this.#errors()
        .map((e) => e.message)
        .join('|')}`;
    } else this.#notifyValidation();
    this.#notifyState();
  }

  // ---- interaction ---------------------------------------------------------

  #dbl(side: string, entry: TransferEntry): void {
    this.#fire(
      'itemdoubleclick',
      'onItemDoubleClick',
      { key: entry.key, side },
      [entry.key, side],
    );
    if (
      !(this.transferOnDoubleClick || this.doubleClickToMove) ||
      entry.disabled
    )
      return;
    const toSource = side !== 'source';
    const move: Move = this.#multi
      ? { from: side, to: toSource ? 'source' : (this.#ids[0] ?? 'target') }
      : toSource
        ? 'toSource'
        : 'toTarget';
    const sel = this.#sel()[side] ?? [];
    const inSel = sel.some((k) => this.#c(k) === entry.canon);
    const keys =
      this.doubleClickScope === 'selection' && inSel
        ? this.#selectedMovable(side)
        : [entry.key];
    void this.moveKeys(keys, move, 'doubleClick', 'doubleClick');
  }
  #focusMove(
    side: string,
    list: TransferEntry[],
    from: number,
    delta: number,
    extend: boolean,
  ): void {
    const ok = (e: TransferEntry | undefined): boolean =>
      Boolean(e) && (this.focusableWhenDisabled || !e?.disabled);
    let i = from + delta;
    if (this.wrapFocus && Math.abs(delta) === 1 && list.length)
      i = (i + list.length) % list.length;
    else i = Math.max(0, Math.min(list.length - 1, i));
    const dir = Math.sign(delta) || (i <= 0 ? 1 : -1);
    let guard = list.length;
    while (guard-- > 0 && list[i] && !ok(list[i])) {
      i += dir;
      if (this.wrapFocus && Math.abs(delta) === 1)
        i = (i + list.length) % list.length;
    }
    const target = list[i];
    if (!target || !ok(target)) return;
    this.#focus.set(side, target.canon);
    this.#pendingFocus = { side, canon: target.canon };
    if (this.virtualization) {
      const h =
        this.itemHeight === 'dynamic'
          ? this.estimatedItemHeight
          : this.itemHeight;
      const top = this.#scrollTop.get(side) ?? 0;
      if (i * h < top) this.#scrollTop.set(side, i * h);
      else if ((i + 1) * h > top + this.listHeight)
        this.#scrollTop.set(side, (i + 1) * h - this.listHeight);
    }
    if (extend && this.selectionMode === 'multiple') {
      const anchor = this.#anchor.get(side) ?? list[from]?.canon;
      this.#anchor.set(side, anchor);
      this.#commitSelection(
        side,
        transferRange(list, anchor, target.canon, (e) => this.#selectable(e)),
        'keyboard',
      );
    } else if (this.selectionFollowsFocus && this.#selectable(target)) {
      this.#anchor.set(side, target.canon);
      this.#commitSelection(side, [target.key], 'keyboard');
    }
    this.requestUpdate();
  }
  #active(): Element | null {
    try {
      return this.shadowRoot?.activeElement ?? null;
    } catch {
      return null;
    }
  }
  /** Moves the roving focus to one item. */
  focusItem(side: string, key: TransferKey): boolean {
    this.#ensure();
    const list = this.#visible(side);
    const at = list.findIndex((e) => e.canon === this.#c(key));
    if (at < 0) return false;
    this.#focusMove(side, list, at, 0, false);
    return true;
  }
  #focusPlan(
    from: string,
    to: string,
    keys: readonly TransferKey[],
    trigger: string,
  ): { side: string; canon: unknown; button?: string } | undefined {
    const active = this.#active();
    if (!active && trigger === 'api') return undefined;
    const moved = new Set(keys.map((k) => this.#c(k)));
    const list = this.#visible(from);
    const idx = list
      .map((e, i) => (moved.has(e.canon) ? i : -1))
      .filter((i) => i >= 0);
    const first = idx[0] ?? 0;
    const last = idx[idx.length - 1] ?? 0;
    const movedFocus =
      keys[0] === undefined ? undefined : { side: to, canon: this.#c(keys[0]) };
    const pick = (
      order: 'next' | 'previous',
    ): { side: string; canon: unknown } | undefined => {
      const after = list
        .slice(last + 1)
        .find((e) => !moved.has(e.canon) && !e.disabled);
      const before = [...list.slice(0, first)]
        .reverse()
        .find((e) => !moved.has(e.canon) && !e.disabled);
      const e = order === 'next' ? (after ?? before) : (before ?? after);
      return e ? { side: from, canon: e.canon } : movedFocus;
    };
    const mode = this.focusAfterTransfer;
    if (mode === 'moved') return movedFocus;
    if (mode === 'trigger') {
      const id = active?.getAttribute('data-button');
      const fallback = pick('next');
      if (id && fallback) return { ...fallback, button: id };
      return fallback;
    }
    return pick(mode === 'origin-previous' ? 'previous' : 'next');
  }
  #movedMark(to: string, keys: readonly TransferKey[]): void {
    void to;
    for (const k of keys) this.#moved.add(this.#c(k));
    setTimeout(() => {
      this.#moved.clear();
      this.requestUpdate();
    }, this.animationDuration + 1000);
  }
  /** True when motion is reduced by the property or the system. */
  get reducedMotionActive(): boolean {
    if (this.reducedMotion === 'always') return true;
    if (this.reducedMotion === 'never') return false;
    return (
      typeof matchMedia === 'function' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }
  /** Moves every movable member of one group out of a list. */
  moveGroup(side: string, group: string): Promise<TransferResult> {
    this.#ensure();
    const keys = this.#entriesFor(side)
      .filter((e) => this.#groupOf(e) === group && this.#movable(e))
      .map((e) => e.key);
    const toSource = side !== 'source';
    const move: Move = this.#multi
      ? { from: side, to: toSource ? 'source' : (this.#ids[0] ?? 'target') }
      : toSource
        ? 'toSource'
        : 'toTarget';
    return this.moveKeys(keys, move, 'api', 'moveGroup');
  }
  /** The documented single-pointer equivalents of drag and drop. */
  getSinglePointerAlternatives(): string[] {
    return [
      'buttons',
      ...(this.transferOnDoubleClick || this.doubleClickToMove
        ? ['doubleClick']
        : []),
      ...(this.itemMoveButton ? ['itemMoveButton'] : []),
      ...(this.showMoveButtons ? ['orderButtons'] : []),
    ];
  }
  /** The type-ahead buffer while its timeout has not passed. */
  getTypeAheadBuffer(): string {
    return Date.now() - this.#typedAt > this.typeAheadTimeout
      ? ''
      : this.#typed;
  }
  /** Checks a range of keys between two items (inclusive). */
  selectRange(
    side: string,
    fromKey: TransferKey,
    toKey: TransferKey,
  ): TransferKey[] {
    this.#ensure();
    const list = this.#visible(side);
    const keys = transferRange(list, this.#c(fromKey), this.#c(toKey), (e) =>
      this.#selectable(e),
    );
    this.#commitSelection(side, keys, 'api');
    return keys;
  }
  #key(e: KeyboardEvent, side: string, index: number): void {
    if (this.#grabKey(e, side, index)) return;
    const list = this.#visible(side);
    const entry = list[index];
    if (!entry || !this.keyboardShortcuts) return;
    const k = e.key;
    const rtlNow = this.#isRtl();
    const nextKey =
      this.keyboardMap?.nextPanel ?? (rtlNow ? 'ArrowLeft' : 'ArrowRight');
    const prevKey =
      this.keyboardMap?.prevPanel ?? (rtlNow ? 'ArrowRight' : 'ArrowLeft');
    if (
      (k === nextKey || k === prevKey) &&
      !this.treeMode &&
      this.viewMode !== 'table' &&
      !e.altKey &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.shiftKey
    ) {
      const panels = ['source', ...this.#ids];
      const to = panels[panels.indexOf(side) + (k === nextKey ? 1 : -1)];
      const dest = to ? this.#visible(to) : [];
      if (to && dest.length) {
        e.preventDefault();
        const remembered = this.focusMemory
          ? dest.findIndex((x) => x.canon === this.#focus.get(to))
          : -1;
        this.#focusMove(to, dest, Math.max(0, remembered), 0, false);
        this.#fire('keyaction', 'onKeyAction', {
          action: 'focusPanel',
          key: k,
          side: to,
        });
      }
      return;
    }
    if ((e.altKey || e.ctrlKey) && (k === 'ArrowLeft' || k === 'ArrowRight')) {
      const rtl = this.#isRtl();
      const toSource = side !== 'source';
      const wants = (k === 'ArrowRight') !== rtl;
      if (wants !== toSource) {
        e.preventDefault();
        const move: Move = this.#multi
          ? { from: side, to: toSource ? 'source' : (this.#ids[0] ?? 'target') }
          : toSource
            ? 'toSource'
            : 'toTarget';
        if (e.shiftKey) void this.moveAll(move, 'keyboard');
        else {
          const sel = this.#selectedMovable(side);
          this.#fire('keyaction', 'onKeyAction', {
            action: 'transfer',
            key: k,
            side,
          });
          void this.moveKeys(
            sel.length ? sel : [entry.key],
            move,
            'keyboard',
            'shortcut',
          );
        }
      }
      return;
    }
    if (
      e.altKey &&
      this.reorderShortcuts &&
      (k === 'ArrowUp' || k === 'ArrowDown') &&
      this.#canReorder(side)
    ) {
      e.preventDefault();
      const up = k === 'ArrowUp';
      this.#reorder(side, [entry.key], up ? index - 1 : index + 2, 'keyboard');
      return;
    }
    if (k === 'ArrowDown' || k === 'ArrowUp') {
      e.preventDefault();
      this.#focusMove(
        side,
        list,
        index,
        k === 'ArrowDown' ? 1 : -1,
        e.shiftKey,
      );
    } else if (k === 'PageUp' || k === 'PageDown') {
      e.preventDefault();
      const h =
        this.itemHeight === 'dynamic'
          ? this.estimatedItemHeight
          : this.itemHeight;
      const page =
        this.navPageSize ?? Math.max(1, Math.floor(this.listHeight / h));
      this.#focusMove(
        side,
        list,
        index,
        k === 'PageDown' ? page : -page,
        e.shiftKey,
      );
    } else if (k === 'Home' || k === 'End') {
      e.preventDefault();
      if (e.shiftKey && this.#anchor.get(side) === undefined)
        this.#anchor.set(side, entry.canon);
      this.#focusMove(
        side,
        list,
        k === 'Home' ? 0 : list.length - 1,
        0,
        e.shiftKey,
      );
    } else if (k === ' ') {
      e.preventDefault();
      this.#pick(side, entry, { shift: false, additive: true, toggle: true });
    } else if ((k === 'a' || k === 'A') && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      this.selectAll(side);
    } else if (k === 'Enter' && this.transferOnEnter) {
      e.preventDefault();
      const toSource = side !== 'source';
      const move: Move = this.#multi
        ? { from: side, to: toSource ? 'source' : (this.#ids[0] ?? 'target') }
        : toSource
          ? 'toSource'
          : 'toTarget';
      const sel = this.#selectedMovable(side);
      const keys = sel.length ? sel : [entry.key];
      this.#fire('keyboardtransfer', 'onKeyboardTransfer', { keys, side });
      void this.moveKeys(keys, move, 'keyboard', 'enter');
    } else if (
      this.typeAhead &&
      k.length === 1 &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey
    ) {
      const now = Date.now();
      this.#typed =
        now - this.#typedAt > this.typeAheadTimeout ? k : this.#typed + k;
      this.#typedAt = now;
      const q = this.#typed.toLowerCase();
      const start = this.#typed.length === 1 ? index + 1 : index;
      const text = (x: TransferEntry): string =>
        this.itemTextValue ? this.itemTextValue(x.item) : x.label;
      const at = [...list.slice(start), ...list.slice(0, start)].find((x) =>
        this.typeAheadMatcher
          ? this.typeAheadMatcher(text(x), q)
          : text(x).toLowerCase().startsWith(q),
      );
      if (at) this.#focusMove(side, list, list.indexOf(at), 0, false);
    }
  }

  // ---- render --------------------------------------------------------------

  #icon(id: string): string | WarTransferListTemplateResult | undefined {
    const alias: Record<string, string> = {
      moveToTarget: 'moveRight',
      moveToSource: 'moveLeft',
      moveAllToTarget: 'moveAllRight',
      moveAllToSource: 'moveAllLeft',
    };
    return this.icons?.[id] ?? this.icons?.[alias[id] ?? ''];
  }
  #iconSlot(id: string): string {
    const slots: Record<string, string> = {
      moveToTarget: 'move-right',
      moveToSource: 'move-left',
      moveAllToTarget: 'move-all-right',
      moveAllToSource: 'move-all-left',
    };
    return slots[id] ?? id.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
  }
  #buttonDefs(): Array<{
    id: string;
    label: string;
    disabled: boolean;
    icon: string | WarTransferListTemplateResult;
    run: () => void;
  }> {
    const vertical = this.orientation === 'vertical';
    const rtl = this.#isRtl();
    const fwd = vertical ? '↓' : rtl ? '‹' : '›';
    const back = vertical ? '↑' : rtl ? '›' : '‹';
    const t = this.#ids[0] ?? 'target';
    const sourceSel = this.#selectedMovable('source').length > 0;
    const targetSel = this.#selectedMovable(t).length > 0;
    const movable = (side: string, filtered: boolean): boolean =>
      (filtered ? this.#visible(side) : this.#entriesFor(side)).some((e) =>
        this.#movable(e),
      );
    const filtered = (side: string): boolean =>
      this.#filterOf(side).trim() !== '';
    const builtin = (
      id: string,
    ):
      | {
          label: string;
          disabled: boolean;
          icon: string | WarTransferListTemplateResult;
          run: () => void;
        }
      | undefined => {
      const to = id.endsWith('ToTarget');
      const dir: TransferDirection = to ? 'toTarget' : 'toSource';
      const from = to ? 'source' : t;
      const title = this.#titleOf(to ? t : 'source');
      const base = this.buttonLabels?.[id] ?? this.#t(id, { title });
      const label = this.buttonLabelTemplate
        ? this.buttonLabelTemplate({ id, title, label: base })
        : base;
      const blocked = this.disabled || !this.#allowed(dir);
      if (id.startsWith('moveAll'))
        return {
          label,
          icon: this.#icon(id) ?? (to ? fwd + fwd : back + back),
          disabled: blocked || !movable(from, false),
          run: () => void this.moveAll(dir, 'button'),
        };
      if (id.startsWith('moveFiltered'))
        return {
          label,
          icon: this.#icon(id) ?? (to ? fwd : back),
          disabled: blocked || !filtered(from) || !movable(from, true),
          run: () => void this.moveFiltered(dir, 'button'),
        };
      if (id === 'moveToTarget' || id === 'moveToSource')
        return {
          label,
          icon: this.#icon(id) ?? (to ? fwd : back),
          disabled: blocked || !(to ? sourceSel : targetSel),
          run: () => void this.moveSelected(dir, 'button'),
        };
      return undefined;
    };
    const ids = this.buttons ?? [
      ...(this.showMoveAll ? ['moveAllToTarget'] : []),
      'moveToTarget',
      'moveToSource',
      ...(this.showMoveAll ? ['moveAllToSource'] : []),
      ...(this.showMoveFiltered
        ? ['moveFilteredToTarget', 'moveFilteredToSource']
        : []),
    ];
    const out: Array<{
      id: string;
      label: string;
      disabled: boolean;
      icon: string | WarTransferListTemplateResult;
      run: () => void;
    }> = [];
    for (const b of ids) {
      if (typeof b === 'string') {
        const def = builtin(b);
        if (!def) continue;
        if (
          !this.#allowed(
            b.endsWith('ToTarget') || b === 'moveToTarget'
              ? 'toTarget'
              : 'toSource',
          )
        )
          continue;
        out.push({ id: b, ...def });
      } else
        out.push({
          id: b.id,
          label: b.label,
          icon: b.icon ?? b.label.slice(0, 1),
          disabled: Boolean(b.isDisabled?.(this)) || this.disabled,
          run: () => b.onClick?.(this),
        });
    }
    return out;
  }

  #renderBody(
    side: string,
    e: TransferEntry,
    index: number,
    selected: boolean,
  ): WarTransferListTemplateResult {
    const item = e.item;
    const get = (f: string | undefined): unknown =>
      f && isObject(item) ? transferPath(item, f) : undefined;
    const q = this.#filterOf(side).trim();
    if (this.viewMode === 'table' && this.columns?.length)
      return html`${this.columns.map((c, ci) => {
        const raw = c.field === 'label' ? e.label : get(c.field);
        const text = c.format
          ? c.format(raw, item)
          : raw === undefined || raw === null
            ? ''
            : transferText(raw);
        return html`<span
          class="cell"
          role="gridcell"
          data-align=${c.align ?? nothing}
          data-col=${ci}
          aria-describedby=${`${this.localName}-${side}-col${ci}`}
          >${c.cellTemplate ? c.cellTemplate({ value: raw, item }) : ci === 0 ? html`<span class="text" part="item-label">${this.#renderLabel(side, e)}</span>` : text}</span
        >`;
      })}`;
    const icon = get(this.iconField);
    const avatar = get(this.avatarField);
    const failed = this.#failedImages.has(e.canon);
    const initials = e.label
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w.charAt(0).toUpperCase())
      .join('');
    const size = this.leadingVisualSize;
    const lead =
      typeof avatar === 'string' && avatar
        ? html`<span
            class="avatar"
            part="avatar"
            data-shape=${this.avatarShape}
            style=${cssomStyle({ '--_lead': size })}
            >${
              failed || (this.avatarFallback === 'none' && failed)
                ? this.avatarFallback === 'initials'
                  ? html`<span class="initials">${initials}</span>`
                  : nothing
                : html`<img
                    src=${avatar}
                    alt=""
                    loading="lazy"
                    @error=${() => {
                      this.#failedImages.add(e.canon);
                      this.requestUpdate();
                    }}
                  />`
            }</span
          >`
        : typeof icon === 'string' && icon
          ? html`<span
              class="icon"
              part="icon"
              aria-hidden="true"
              style=${cssomStyle({ '--_lead': size })}
              >${icon}</span
            >`
          : nothing;
    const secondary = get(this.secondaryTextField);
    const badgeValue = get(this.badgeField);
    const variantRaw = get(this.badgeVariantField);
    const variants = ['neutral', 'info', 'success', 'warning', 'danger'];
    const variant =
      typeof variantRaw === 'string' && variants.includes(variantRaw)
        ? variantRaw
        : 'neutral';
    const badge =
      badgeValue === undefined || badgeValue === null
        ? nothing
        : this.badgeTemplate
          ? this.badgeTemplate({ value: badgeValue, variant, item })
          : html`<span
              class="badge-chip"
              part="badge"
              data-variant=${variant}
              data-style=${this.badgeStyle}
              >${this.badgeStyle === 'dot' ? html`<span class="visually-hidden">${transferText(badgeValue)}</span>` : transferText(badgeValue)}</span
            >`;
    const body = this.itemTemplate
      ? this.itemTemplate({
          item,
          checked: selected,
          disabled: e.disabled,
          panel: side,
          index,
          highlightText: q,
        })
      : html`<span class="main" part="item-main"
          >${
            this.textOverflow === 'middle' && e.label.length > 12
              ? html`<span
                  class="text middle"
                  part="item-label"
                  title=${this.showOverflowTooltip ? e.label : nothing}
                  ><span class="mid-start">${e.label.slice(0, -6)}</span
                  ><span class="mid-end">${e.label.slice(-6)}</span></span
                >`
              : this.#renderText(side, e)
          }${
            secondary !== undefined && secondary !== null
              ? html`<span
                  class="secondary"
                  part="secondary"
                  style=${cssomStyle({ '--_lines': this.secondaryTextLines })}
                  >${transferText(secondary)}</span
                >`
              : nothing
          }${e.description ? html`<span class="description"> ${e.description}</span>` : nothing}</span
        >`;
    const meta = this.treeMode ? this.#tree.get(e.canon) : undefined;
    const open = this.#expanded().has(e.canon);
    return html`${
        meta
          ? html`<span
                class="indent"
                style=${cssomStyle({ '--_depth': meta.depth })}
              ></span
              >${
                meta.children.length
                  ? html`<button
                      class="expander"
                      type="button"
                      aria-expanded=${open ? 'true' : 'false'}
                      aria-label=${e.label}
                      @click=${(ev: MouseEvent) => {
                        ev.stopPropagation();
                        this.toggleExpanded(e.key);
                      }}
                    >
                      ${open ? '▾' : '▸'}
                    </button>`
                  : html`<span class="expander-gap"></span>`
              }`
          : nothing
      }<span class="label" part="label" data-overflow=${this.textOverflow}
        >${lead}${body}${badge}</span
      >`;
  }
  #renderItem(side: string, e: TransferEntry, index: number): WarTransferListTemplateResult {
    const selected = (this.#sel()[side] ?? []).some(
      (k) => this.#c(k) === e.canon,
    );
    const focusKey = this.#focus.get(side);
    const vis = this.#visible(side);
    const chosen = (this.#sel()[side] ?? []).map((k) => this.#c(k));
    const first =
      this.initialFocus === 'selected'
        ? (vis.find((x) => chosen.includes(x.canon)) ?? vis[0])?.canon
        : vis[0]?.canon;
    const tabbable =
      focusKey !== undefined ? focusKey === e.canon : first === e.canon;
    return html`<li
      class="item"
      part="item"
      data-testid=${this.getTestId('item', e.key, side)}
      role=${this.viewMode === 'table' ? 'row' : 'option'}
      aria-level=${this.treeMode ? (this.#tree.get(e.canon)?.depth ?? 0) + 1 : nothing}
      aria-expanded=${this.treeMode && this.#tree.get(e.canon)?.children.length ? (this.#expanded().has(e.canon) ? 'true' : 'false') : nothing}
      data-index=${index}
      aria-selected=${selected ? 'true' : 'false'}
      data-side=${side}
      ?data-selected=${selected}
      ?data-disabled=${e.disabled}
      ?data-focus-visible=${this.#fvCanon === e.canon && this.#fvSide === side}
      @focus=${() => {
        if (this.#kbd) {
          this.#fvCanon = e.canon;
          this.#fvSide = side;
          this.requestUpdate();
        }
      }}
      @blur=${() => {
        if (this.#fvCanon !== undefined) {
          this.#fvCanon = undefined;
          this.requestUpdate();
        }
      }}
      aria-setsize=${this.#visible(side).length}
      aria-posinset=${index + 1}
      aria-describedby=${e.disabled && e.reason ? `${this.localName}-${side}-r${index}` : nothing}
      ?data-moved=${this.#moved.has(e.canon)}
      ?data-entering=${this.#entering.has(e.canon)}
      style=${this.#entering.has(e.canon) ? cssomStyle({ '--_i': index }) : nothing}
      data-drop-style=${this.dropIndicator}
      aria-disabled=${e.disabled || (side === 'source' && this.transferMode === 'copy' && this.#inBucket(e.canon)) ? 'true' : nothing}
      title=${e.disabled && e.reason ? e.reason : nothing}
      ?data-copied=${side === 'source' && this.transferMode === 'copy' && this.#inBucket(e.canon)}
      ?data-locked=${e.locked}
      ?data-missing=${e.missing}
      tabindex=${tabbable ? 0 : -1}
      @click=${(ev: MouseEvent) => {
        if (this.selectOnRowClick || e.disabled)
          this.#pick(side, e, {
            shift: ev.shiftKey,
            additive: ev.ctrlKey || ev.metaKey,
            toggle: false,
          });
      }}
      @dblclick=${() => this.#dbl(side, e)}
      @pointerdown=${this.#dndOn() ? (ev: PointerEvent) => this.#pointerDown(ev, side, e) : undefined}
      aria-grabbed=${this.#grab && this.#grab.canon === e.canon && this.#grab.side === side ? 'true' : nothing}
      data-drop=${this.#over?.host === this && this.#over.side === side && this.#over.row === index ? (this.#over.before ? 'before' : 'after') : nothing}
      ?data-invalid=${this.#over?.host === this && this.#over.side === side && this.#over.row === index && !this.#over.allowed}
      ?data-dragging=${Boolean(this.#drag?.active && this.#drag.side === side && this.#drag.keys.some((k) => this.#c(k) === e.canon))}
      @keydown=${(ev: KeyboardEvent) => this.#key(ev, side, index)}
    >
      ${
        this.showCheckboxes
          ? html`<input
              type="checkbox"
              part="checkbox"
              tabindex="-1"
              aria-label=${e.label}
              .checked=${selected || (this.treeMode && this.#checkState(side, e) === 'all')}
              .indeterminate=${this.treeMode && this.#checkState(side, e) === 'some'}
              ?disabled=${e.disabled || this.disabled || (e.locked && !this.lockedSelectable)}
              @click=${(ev: MouseEvent) => {
                ev.stopPropagation();
                this.#pick(side, e, {
                  shift: ev.shiftKey,
                  additive: ev.ctrlKey || ev.metaKey,
                  toggle: true,
                });
              }}
            />`
          : nothing
      }
      ${
        selected
          ? html`<span class="check" part="item-check" aria-hidden="true"
              ><slot name="icon-check"
                >${this.icons?.['check'] ?? ''}</slot
              ></span
            >`
          : nothing
      }
      ${this.#renderBody(side, e, index, selected)}
      ${
        e.disabled && e.reason
          ? html`<span
              class="sr-only"
              id=${`${this.localName}-${side}-r${index}`}
              >${e.reason}</span
            >`
          : nothing
      }
      ${
        this.itemMoveButton
          ? html`<button
              class="button item-move"
              part="button item-move"
              type="button"
              tabindex="-1"
              ?disabled=${e.disabled || this.disabled || this.readOnly}
              aria-label=${this.#t(side === 'source' ? 'moveItemTo' : 'moveItemTo', { label: e.label, title: this.#titleOf(side === 'source' ? (this.#ids[0] ?? 'target') : 'source') })}
              @click=${(ev: MouseEvent) => {
                ev.stopPropagation();
                const toSource = side !== 'source';
                const move: Move = this.#multi
                  ? {
                      from: side,
                      to: toSource ? 'source' : (this.#ids[0] ?? 'target'),
                    }
                  : toSource
                    ? 'toSource'
                    : 'toTarget';
                void this.moveKeys([e.key], move, 'button', 'itemMove');
              }}
            >
              ${side === 'source' ? '›' : '‹'}
            </button>`
          : nothing
      }
      ${
        this.showItemRemove && side !== 'source'
          ? html`<button
              class="button"
              part="remove"
              type="button"
              aria-label=${this.#t('remove', { label: e.label })}
              @click=${(ev: MouseEvent) => {
                ev.stopPropagation();
                this.#fire('itemremove', 'onItemRemove', { key: e.key }, [
                  e.key,
                ]);
                void this.moveKeys(
                  [e.key],
                  { from: side, to: 'source' },
                  'remove',
                  'remove',
                );
              }}
            >
              ×
            </button>`
          : nothing
      }
    </li>`;
  }

  // ---- drag and drop -------------------------------------------------------

  #drag: DragState | undefined;
  #over: DragOver | undefined;
  #grab:
    | {
        side: string;
        canon: unknown;
        key: TransferKey;
        snapshot: Buckets;
        start: number;
      }
    | undefined;
  #so: unknown[] = [];
  get #sourceOrder(): unknown[] {
    return this.#so;
  }
  set #sourceOrder(v: unknown[]) {
    this.#so = v;
    this.#rev++;
  }
  #announcedAt = 0;
  #scrollFrame = 0;
  #ghostX = 0;
  #ghostY = 0;
  #listeners: Array<[string, EventListener]> = [];

  #dndOn(): boolean {
    return this.dragDrop?.enabled !== false && this.dragDrop?.pointer !== false;
  }
  #canReorder(side: string): boolean {
    const r = this.reorderable;
    if (r === undefined || r === true || r === 'target')
      return side !== 'source';
    if (r === false || r === 'none') return false;
    if (r === 'both') return true;
    if (r === 'source') return side === 'source';
    return side === 'source' ? r.source === true : r.target !== false;
  }
  #isPinned(e: TransferEntry | undefined): boolean {
    return Boolean(
      e && isObject(e.item) && transferPath(e.item, this.pinnedField) === true,
    );
  }
  #pinnedKey = (k: TransferKey): boolean =>
    this.#isPinned(this.#byCanon.get(this.#c(k)));
  #draggable(e: TransferEntry): boolean {
    if (e.disabled || e.locked || this.#isPinned(e) || this.disabled)
      return false;
    if (this.transferMode === 'copy' && this.#inBucket(e.canon)) return false;
    return this.isItemDraggable ? this.isItemDraggable(e.item) : true;
  }
  #inBucket(canon: unknown): boolean {
    const b = this.#buckets();
    return this.#ids.some((id) =>
      (b[id] ?? []).some((k) => this.#c(k) === canon),
    );
  }
  #groupName(): string | undefined {
    return typeof this.dragGroup === 'string'
      ? this.dragGroup
      : this.dragGroup?.name;
  }
  #say(kind: string, vars: Record<string, string | number> = {}): void {
    const custom = (this.announcementMessages ?? this.announcements)?.[kind];
    const text =
      typeof custom === 'function'
        ? custom(vars)
        : custom !== undefined
          ? transferFormat(custom, vars)
          : this.#t('announce_' + kind, vars);
    this.announce(text);
  }
  #log: string[] = [];
  /** Speaks a message through the persistent live region. */
  announce(text: string): void {
    if (this.announcementVerbosity === 'off') return;
    this.#live = text;
    this.#log.push(text);
    if (this.#log.length > 100) this.#log.shift();
    this.requestUpdate();
    this.#fire('announce', 'onAnnounce', { text }, [text]);
  }
  getAnnouncementLog(): string[] {
    return [...this.#log];
  }
  #pointerDown(ev: PointerEvent, side: string, entry: TransferEntry): void {
    if (ev.button !== 0 && ev.button !== undefined) return;
    const type = ev.pointerType || 'mouse';
    const allowed = this.pointerTypes?.[type as 'mouse' | 'pen' | 'touch'];
    if (allowed === false) return;
    if (!this.#draggable(entry)) return;
    const path = ev.composedPath();
    const within = (sel: string): boolean =>
      path.some((n) => n instanceof HTMLElement && n.matches(sel));
    if (within('input,button,a,select,textarea')) return;
    if (this.dragHandle && !within('.handle')) return;
    const sel = this.#sel()[side] ?? [];
    const selected = sel.some((k) => this.#c(k) === entry.canon);
    let keys: TransferKey[] = [entry.key];
    if (this.multiDrag && selected && sel.length > 1)
      keys = this.#entriesFor(side)
        .filter(
          (e) => sel.some((k) => this.#c(k) === e.canon) && this.#draggable(e),
        )
        .map((e) => e.key);
    const it = this.itemType;
    const drag: DragState = {
      side,
      keys,
      label: entry.label,
      x: ev.clientX,
      y: ev.clientY,
      pointerType: type,
      active: false,
      type:
        typeof it === 'function'
          ? it(entry.item)
          : it
            ? transferPath(entry.item, it)
            : undefined,
    };
    this.#drag = drag;
    const on = (name: string, fn: (e: Event) => void): void => {
      const l: EventListener = fn;
      window.addEventListener(name, l);
      this.#listeners.push([name, l]);
    };
    on('pointermove', (e) => this.#pointerMove(e as PointerEvent));
    on('pointerup', (e) => this.#pointerUp(e as PointerEvent));
    on('pointercancel', () => this.cancelDrag('pointer-lost'));
    on('keydown', (e) => {
      if (
        (e as KeyboardEvent).key === 'Escape' &&
        this.cancelOnEscape &&
        this.#drag?.active
      )
        this.cancelDrag('escape');
    });
    if (type === 'touch') {
      const delay = this.touch?.activationDelay ?? 300;
      drag.timer = setTimeout(() => this.#activate(), delay);
    }
  }
  #activate(): void {
    const d = this.#drag;
    if (!d || d.active) return;
    d.active = true;
    d.timer = undefined;
    if (d.pointerType === 'touch' && this.touch?.haptics)
      navigator.vibrate?.(10);
    const group = this.#groupName();
    if (group)
      sharedDrag = {
        group,
        keys: d.keys,
        items: d.keys.map((k) => this.#byCanon.get(this.#c(k))?.item ?? k),
        origin: this,
        type: d.type,
      };
    this.#announcedAt = Date.now();
    if (
      !this.#fire(
        'dragstart',
        'onDragStart',
        {
          list: d.side,
          keys: d.keys,
          pointerType: d.pointerType,
          items: d.keys.map((k) => this.#byCanon.get(this.#c(k))?.item ?? k),
          from: d.side,
          source: d.pointerType,
        },
        [],
        true,
      )
    ) {
      this.#endDrag();
      this.#fire('dragend', 'onDragEnd', {
        list: d.side,
        keys: d.keys,
        items: d.keys,
        from: d.side,
        outcome: 'cancelled',
        cancelled: true,
        source: d.pointerType,
      });
      this.requestUpdate();
      return;
    }
    this.#say('dragStart', { label: d.label, count: d.keys.length });
    this.requestUpdate();
  }
  #hit(ev: PointerEvent): DragOver | undefined {
    let host: WarTransferList | undefined;
    let row: HTMLElement | undefined;
    let pane: HTMLElement | undefined;
    let list: HTMLElement | undefined;
    for (const n of ev.composedPath()) {
      if (!(n instanceof HTMLElement)) continue;
      if (!row && n.classList.contains('item')) row = n;
      if (!list && n.classList.contains('list')) list = n;
      if (!pane && n.classList.contains('pane')) pane = n;
      if (n instanceof WarTransferList) {
        host = n;
        break;
      }
    }
    if (!host || !pane?.dataset['side']) return undefined;
    const side = pane.dataset['side'];
    const count = host.#visible(side).length;
    if (row) {
      const idx = Number(row.dataset['index']);
      const rect = row.getBoundingClientRect();
      const before = ev.clientY < rect.top + rect.height / 2;
      const at = before ? idx : idx + 1;
      return {
        host,
        side,
        index: host.dropPosition === 'end' ? count : at,
        row: idx,
        before,
        allowed: true,
      };
    }
    return {
      host,
      side,
      index: count,
      row: count - 1,
      before: false,
      allowed: true,
    };
  }
  #verdict(
    host: WarTransferList,
    side: string,
    index: number,
  ): { allowed: boolean; reason?: string } {
    const d = this.#drag;
    const shared = sharedDrag;
    const keys = d?.keys ?? shared?.keys ?? [];
    const from = d?.side ?? 'source';
    const external = host !== this;
    const ctx: TransferDropContext = { items: keys, from, to: side, index };
    if (external) {
      const g = host.#groupName();
      if (!g || g !== this.#groupName())
        return { allowed: false, reason: 'group' };
      if (host.acceptsTypes && !host.acceptsTypes.includes(d?.type))
        return { allowed: false, reason: 'type' };
    } else if (from === side) {
      if (!this.#canReorder(side))
        return { allowed: false, reason: 'reorder-disabled' };
    } else {
      const dir: TransferDirection | undefined =
        side === 'source'
          ? 'toSource'
          : from === 'source'
            ? 'toTarget'
            : undefined;
      if (!host.#allowed(dir)) return { allowed: false, reason: 'direction' };
      if (side !== 'source' && host.maxTargetItems !== undefined) {
        const have = host.#buckets()[side]?.length ?? 0;
        if (have + keys.length > host.maxTargetItems)
          return { allowed: false, reason: 'limit' };
      }
    }
    for (const k of keys) {
      const e = this.#byCanon.get(this.#c(k));
      const lists = e && isObject(e.item) ? e.item['allowedLists'] : undefined;
      if (Array.isArray(lists) && !lists.includes(side) && from !== side)
        return { allowed: false, reason: 'not-allowed-list' };
    }
    const rules = [
      ...(host.dropRules ?? []),
      ...(host.canDrop ? [host.canDrop] : []),
    ];
    for (const rule of rules) {
      const r = rule(ctx);
      const ok = typeof r === 'boolean' ? r : r.allowed;
      if (!ok)
        return {
          allowed: false,
          reason: typeof r === 'object' ? (r.reason ?? 'rule') : 'rule',
        };
    }
    return { allowed: true };
  }
  #pointerMove(ev: PointerEvent): void {
    const d = this.#drag;
    if (!d) return;
    const dist = Math.hypot(ev.clientX - d.x, ev.clientY - d.y);
    if (!d.active) {
      if (d.pointerType === 'touch') {
        if (dist > (this.touch?.tolerance ?? 8)) this.#endDrag();
        return;
      }
      if (dist < this.dragThreshold) return;
      this.#activate();
    }
    this.#ghostX = ev.clientX;
    this.#ghostY = ev.clientY;
    const hit = this.#hit(ev);
    const prev = this.#over;
    if (hit) {
      const v = this.#verdict(hit.host, hit.side, hit.index);
      hit.allowed = v.allowed;
      if (v.reason) hit.reason = v.reason;
      this.#over = hit;
      if (prev?.host !== hit.host && prev && prev.host !== this)
        this.#fire('externaldragout', 'onExternalDragOut', { keys: d.keys });
      if (!prev || prev.side !== hit.side || prev.index !== hit.index) {
        this.#fire('dragover', '__none', {
          list: hit.side,
          index: hit.index,
          allowed: v.allowed,
          reason: v.reason,
        });
        const now = Date.now();
        if (now - this.#announcedAt >= 500) {
          this.#announcedAt = now;
          this.#say('dragOver', {
            title: hit.host.#titleOf(hit.side),
            position: hit.index + 1,
            label: d.label,
          });
        }
      }
    } else this.#over = undefined;
    this.#doAutoScroll(ev);
    this.requestUpdate();
  }
  #doAutoScroll(ev: PointerEvent): void {
    if (this.autoScroll === false) return;
    const opts = typeof this.autoScroll === 'object' ? this.autoScroll : {};
    const edge = opts.edgeSize ?? 40;
    const max = opts.maxSpeed ?? 20;
    const list = ev
      .composedPath()
      .find((n) => n instanceof HTMLElement && n.classList.contains('list')) as
      HTMLElement | undefined;
    if (!list) return;
    const rect = list.getBoundingClientRect();
    const up = transferAutoScrollSpeed(ev.clientY - rect.top, edge, max);
    const down = transferAutoScrollSpeed(rect.bottom - ev.clientY, edge, max);
    const speed = up > 0 ? -up : down;
    if (speed !== 0) list.scrollTop += speed;
  }
  #pointerUp(ev: PointerEvent): void {
    const d = this.#drag;
    if (!d) return;
    if (!d.active) {
      this.#endDrag();
      return;
    }
    const hit = this.#hit(ev);
    this.#suppressClick();
    if (!hit) {
      this.cancelDrag('outside');
      return;
    }
    void this.#drop(hit);
  }
  #suppressClick(): void {
    const stop = (e: Event): void => {
      if (e.composedPath().includes(this)) e.stopPropagation();
    };
    window.addEventListener('click', stop, { capture: true, once: true });
    setTimeout(
      () => window.removeEventListener('click', stop, { capture: true }),
      0,
    );
  }
  #endDrag(): void {
    const d = this.#drag;
    if (d?.timer) clearTimeout(d.timer);
    for (const [name, fn] of this.#listeners)
      window.removeEventListener(name, fn);
    this.#listeners = [];
    this.#drag = undefined;
    this.#over = undefined;
    sharedDrag = undefined;
    this.requestUpdate();
  }
  /** Stops the drag in progress without dropping. */
  cancelDrag(
    reason:
      | 'escape'
      | 'outside'
      | 'pointer-lost'
      | 'programmatic'
      | 'rule' = 'programmatic',
  ): void {
    const d = this.#drag;
    const active = d?.active ?? false;
    this.#endDrag();
    if (d && active) {
      this.#fire('dragcancel', 'onDragCancel', {
        reason,
        list: d.side,
        keys: d.keys,
      });
      this.#fire('dragend', 'onDragEnd', {
        list: d.side,
        keys: d.keys,
        items: d.keys,
        from: d.side,
        outcome: 'cancelled',
        cancelled: true,
        source: d.pointerType,
      });
      this.#say('cancel');
    }
  }
  #reject(d: DragState, reason: string, hit: DragOver): void {
    this.#fire('droprejected', 'onDropRejected', {
      reason,
      items: d.keys,
      from: d.side,
      to: hit.side,
      index: hit.index,
    });
    this.#say('rejected', { reason });
    this.#fire('dragend', 'onDragEnd', {
      list: d.side,
      keys: d.keys,
      items: d.keys,
      from: d.side,
      to: hit.side,
      index: hit.index,
      outcome: 'invalid',
      cancelled: true,
      source: d.pointerType,
    });
    this.#endDrag();
  }
  async #drop(hit: DragOver): Promise<void> {
    const d = this.#drag;
    if (!d) return;
    const v = this.#verdict(hit.host, hit.side, hit.index);
    if (!v.allowed) {
      this.#reject(d, v.reason ?? 'rule', hit);
      return;
    }
    const ctx: TransferDropContext = {
      items: d.keys,
      from: d.side,
      to: hit.side,
      index: hit.index,
    };
    this.#fire('beforedrop', '__none', { ...ctx });
    let ok: boolean | void = true;
    const mode = this.dropValidation?.mode ?? 'blocking';
    const pending = this.onBeforeDrop ? this.#guard(ctx) : undefined;
    if (pending && mode === 'blocking') {
      this.transferPending = true;
      ok = await pending;
      this.transferPending = false;
    }
    if (ok === false) {
      this.#reject(d, 'vetoed', hit);
      return;
    }
    const snapshot = this.#buckets();
    await this.#applyDrop(d, hit);
    if (pending && mode === 'optimistic' && (await pending) === false) {
      this.#uncontrolled = snapshot;
      this.requestUpdate();
      this.#fire('droprejected', 'onDropRejected', {
        reason: 'vetoed',
        ...ctx,
      });
    }
    this.#fire('dragend', 'onDragEnd', {
      list: d.side,
      keys: d.keys,
      items: d.keys,
      from: d.side,
      to: hit.side,
      index: hit.index,
      outcome: 'dropped',
      cancelled: false,
      source: d.pointerType,
    });
    this.#endDrag();
  }
  async #guard(ctx: TransferDropContext): Promise<boolean | void> {
    try {
      return await this.onBeforeDrop?.(ctx);
    } catch {
      return false;
    }
  }
  async #applyDrop(d: DragState, hit: DragOver): Promise<void> {
    const host = hit.host;
    const detail = {
      items: d.keys,
      from: d.side,
      to: hit.side,
      index: hit.index,
    };
    if (host === this && d.side === hit.side) {
      this.#reorder(d.side, d.keys, hit.index, 'pointer');
      this.#fire('drop', 'onDrop', detail);
      this.#say('drop', {
        label: d.label,
        title: this.#titleOf(hit.side),
        position: hit.index + 1,
      });
      return;
    }
    if (host === this) {
      const r = await this.moveKeys(
        d.keys,
        { from: d.side, to: hit.side },
        'button',
        'drop',
      );
      if (
        !r.cancelled &&
        hit.side !== 'source' &&
        this.dropPosition === 'at-pointer'
      )
        this.#reorder(hit.side, r.movedKeys, hit.index, 'pointer');
      this.#fire('drop', 'onDrop', detail);
      this.#fire('transfer', 'onTransfer', {
        ...detail,
        movedKeys: r.movedKeys,
      });
      this.#say('drop', {
        label: d.label,
        title: this.#titleOf(hit.side),
        position: hit.index + 1,
      });
      return;
    }
    const shared = sharedDrag;
    if (!shared) return;
    const known = new Set(host.#entries.map((e) => e.canon));
    const fresh = shared.items.filter(
      (it) => !known.has(host.#c(host.#itemKey(it))),
    );
    if (fresh.length) host.items = [...host.items, ...fresh];
    host.#stale = true;
    host.#ensure();
    const r = await host.moveKeys(
      shared.keys,
      { from: 'source', to: hit.side },
      'api',
      'externalDrop',
    );
    if (!r.cancelled && this.transferMode !== 'copy') {
      const origin = this.#buckets();
      const gone = new Set(shared.keys.map((k) => this.#c(k)));
      const side = shared.origin === this ? d.side : d.side;
      if (side === 'source') {
        // source membership is implicit: drop the item from the origin list
        this.items = this.items.filter(
          (it) => !gone.has(this.#c(this.#itemKey(it))),
        );
        this.#stale = true;
      } else {
        origin[side] = (origin[side] ?? []).filter(
          (k) => !gone.has(this.#c(k)),
        );
        if (this.value === undefined) this.#uncontrolled = origin;
      }
      this.requestUpdate();
    }
    host.#fire('externaldrop', 'onExternalDrop', {
      ...detail,
      items: shared.items,
      movedKeys: r.movedKeys,
    });
    this.#fire('drop', 'onDrop', detail);
  }
  /** Reorders keys inside one list to an index of the remaining items. */
  #reorder(
    side: string,
    keys: readonly TransferKey[],
    index: number,
    trigger: string,
  ): boolean {
    this.#ensure();
    const current =
      side === 'source'
        ? this.#entriesFor('source').map((e) => e.key)
        : [...(this.#buckets()[side] ?? [])];
    const from = current.findIndex((k) =>
      keys.some((m) => this.#c(m) === this.#c(k)),
    );
    const before = current
      .slice(0, Math.max(0, index))
      .filter((k) => !keys.some((m) => this.#c(m) === this.#c(k))).length;
    const next = transferReorder(
      current,
      keys,
      before,
      (k) => this.#c(k),
      this.#pinnedKey,
    );
    if (next.every((k, i) => this.#c(k) === this.#c(current[i]))) return false;
    return this.#commitOrder(side, current, next, keys, from, trigger);
  }
  #commitOrder(
    side: string,
    current: TransferKey[],
    next: TransferKey[],
    keys: readonly TransferKey[],
    from: number,
    trigger: string,
  ): boolean {
    const to = next.findIndex((k) =>
      keys.some((m) => this.#c(m) === this.#c(k)),
    );
    const detail = {
      itemIds: [...keys],
      fromIndex: from,
      toIndex: to,
      list: side,
      trigger,
      moved: [...keys],
      fromIndices: keys.map((m) =>
        current.findIndex((k) => this.#c(k) === this.#c(m)),
      ),
      order: next,
      source: trigger,
    };
    if (!this.#fire('beforereorder', '__none', detail, [], true)) return false;
    if (side === 'source') {
      if (!this.controlled) this.#sourceOrder = next.map((k) => this.#c(k));
    } else {
      const buckets = this.#buckets();
      const previous = this.#out(buckets);
      buckets[side] = next;
      if (this.value === undefined && !this.controlled)
        this.#uncontrolled = buckets;
      const value = this.#out(buckets);
      const change: TransferChangeDetail = {
        value,
        previousValue: previous,
        direction: undefined,
        from: side,
        to: side,
        movedKeys: [...keys],
        movedItems: keys.map((k) => this.#byCanon.get(this.#c(k))?.item ?? k),
        skippedKeys: [],
        targetKeys: next,
        trigger: 'api',
      };
      this.#fire(
        'change',
        'onValueChange',
        change as unknown as Record<string, unknown>,
        [value, change],
      );
    }
    void current;
    const moved =
      keys[0] === undefined ? undefined : this.#byCanon.get(this.#c(keys[0]));
    if (moved) {
      this.#say('reorder', {
        label: moved.label,
        position: to + 1,
        total: next.length,
      });
      if (this.#active() || trigger === 'keyboard') {
        this.#pendingFocus = { side, canon: moved.canon };
        this.#focus.set(side, moved.canon);
      }
    }
    this.requestUpdate();
    this.#fire('reorder', 'onReorder', detail);
    this.#fire('orderchange', 'onOrderChange', { list: side, order: next });
    return true;
  }
  #shift(side: string, step: 'up' | 'down' | 'top' | 'bottom'): boolean {
    this.#ensure();
    const current =
      side === 'source'
        ? this.#entriesFor('source').map((e) => e.key)
        : [...(this.#buckets()[side] ?? [])];
    const chosen = (this.#sel()[side] ?? []).filter((k) => !this.#pinnedKey(k));
    if (!chosen.length || !this.#canReorder(side)) return false;
    const next = transferShift(
      current,
      chosen,
      step,
      (k) => this.#c(k),
      this.#pinnedKey,
    );
    if (next.every((k, i) => this.#c(k) === this.#c(current[i]))) return false;
    const from = current.findIndex((k) =>
      chosen.some((m) => this.#c(m) === this.#c(k)),
    );
    return this.#commitOrder(side, current, next, chosen, from, 'button');
  }
  moveUp(side = 'target'): boolean {
    return this.#shift(side, 'up');
  }
  moveDown(side = 'target'): boolean {
    return this.#shift(side, 'down');
  }
  moveToTop(side = 'target'): boolean {
    return this.#shift(side, 'top');
  }
  moveToBottom(side = 'target'): boolean {
    return this.#shift(side, 'bottom');
  }
  /** Moves items to a list and index; the result lists what was applied. */
  async moveItems(
    request: { ids: readonly TransferKey[]; to: string; index?: number },
    options: { validate?: boolean } = {},
  ): Promise<{
    applied: TransferKey[];
    rejected: TransferSkipped[];
    reason?: string;
  }> {
    this.#ensure();
    const first = request.ids[0];
    const buckets = this.#buckets();
    const from =
      this.#ids.find((id) =>
        (buckets[id] ?? []).some(
          (k) => first !== undefined && this.#c(k) === this.#c(first),
        ),
      ) ?? 'source';
    const index = request.index ?? this.#visible(request.to).length;
    if (options.validate !== false) {
      const saved = this.#drag;
      this.#drag = {
        side: from,
        keys: [...request.ids],
        label: '',
        x: 0,
        y: 0,
        pointerType: 'api',
        active: false,
        type: undefined,
      };
      const v = this.#verdict(this, request.to, index);
      this.#drag = saved;
      if (!v.allowed)
        return {
          applied: [],
          rejected: request.ids.map((key) => ({
            key,
            reason: v.reason ?? 'rule',
          })),
          reason: v.reason,
        };
    }
    if (from === request.to) {
      const ok = this.#reorder(from, request.ids, index, 'api');
      return { applied: ok ? [...request.ids] : [], rejected: [] };
    }
    const r = await this.moveKeys(
      request.ids,
      { from, to: request.to },
      'api',
      'moveItems',
    );
    if (request.to !== 'source' && request.index !== undefined)
      this.#reorder(request.to, r.movedKeys, request.index, 'api');
    return {
      applied: r.movedKeys,
      rejected: r.skippedKeys,
      reason: r.cancelled ? 'vetoed' : undefined,
    };
  }
  #grabKey(e: KeyboardEvent, side: string, index: number): boolean {
    const kd = this.keyboardDrag;
    if (
      kd?.enabled === false ||
      this.dragDrop?.enabled === false ||
      this.dragDrop?.keyboardGrab === false
    )
      return false;
    const list = this.#visible(side);
    const entry = list[index];
    if (!entry) return false;
    const grabKey = kd?.grabKey ?? 'Alt+Space';
    const pressed = `${e.altKey ? 'Alt+' : ''}${e.ctrlKey ? 'Ctrl+' : ''}${e.shiftKey ? 'Shift+' : ''}${e.key === ' ' ? 'Space' : e.key}`;
    const g = this.#grab;
    if (!g) {
      if (pressed !== grabKey || !this.#draggable(entry)) return false;
      e.preventDefault();
      this.#grab = {
        side,
        canon: entry.canon,
        key: entry.key,
        snapshot: this.#buckets(),
        start: index,
      };
      this.#say('dragStart', { label: entry.label, count: 1 });
      this.#fire('dragstart', 'onDragStart', {
        list: side,
        keys: [entry.key],
        pointerType: 'keyboard',
        items: [entry.key],
        from: side,
        source: 'keyboard',
      });
      this.requestUpdate();
      return true;
    }
    const rtl = this.#isRtl();
    const done = (): void => {
      this.#grab = undefined;
      this.requestUpdate();
    };
    const focus = (s: string, canon: unknown): void => {
      this.#pendingFocus = { side: s, canon };
      this.#focus.set(s, canon);
    };
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const delta = e.key === 'ArrowDown' ? 1 : -1;
      const keys = [g.key];
      const cur = this.#visible(g.side);
      const at = cur.findIndex((x) => x.canon === g.canon);
      const target = Math.max(0, Math.min(cur.length - 1, at + delta));
      if (this.#canReorder(g.side) && target !== at) {
        this.#reorder(
          g.side,
          keys,
          delta > 0 ? target + 1 : target,
          'keyboard',
        );
        this.#say('dragOver', {
          title: this.#titleOf(g.side),
          position: target + 1,
          label: entry.label,
        });
      }
      focus(g.side, g.canon);
      return true;
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const forward = (e.key === 'ArrowRight') !== rtl;
      const to = forward
        ? g.side === 'source'
          ? (this.#ids[0] ?? 'target')
          : undefined
        : g.side === 'source'
          ? undefined
          : 'source';
      if (to === undefined) return true;
      const from = g.side;
      void this.moveKeys(
        [g.key],
        { from, to },
        'keyboard',
        'keyboardDrag',
      ).then((r) => {
        if (r.cancelled || !r.movedKeys.length) return;
        this.#grab = { ...g, side: to };
        this.#say('dragOver', {
          title: this.#titleOf(to),
          position: this.#entriesFor(to).length,
          label: entry.label,
        });
        focus(to, g.canon);
        this.requestUpdate();
      });
      return true;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      this.#say('drop', {
        label: entry.label,
        title: this.#titleOf(g.side),
        position:
          this.#visible(g.side).findIndex((x) => x.canon === g.canon) + 1,
      });
      this.#fire('dragend', 'onDragEnd', {
        list: g.side,
        keys: [g.key],
        items: [g.key],
        from: g.side,
        to: g.side,
        outcome: 'dropped',
        cancelled: false,
        source: 'keyboard',
      });
      done();
      return true;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      if (this.value === undefined && !this.controlled)
        this.#uncontrolled = g.snapshot;
      this.#say('cancel');
      this.#fire('dragcancel', 'onDragCancel', {
        reason: 'escape',
        list: g.side,
        keys: [g.key],
      });
      focus(g.side, g.canon);
      done();
      return true;
    }
    return false;
  }
  #renderGhost(): WarTransferListTemplateResult | typeof nothing {
    const d = this.#drag;
    if (!d?.active) return nothing;
    const count = d.keys.length;
    const badge = this.dragBadge;
    const format =
      typeof badge === 'object' && badge.format
        ? badge.format(count)
        : String(count);
    const body = this.renderDragPreview
      ? this.renderDragPreview({ count, label: d.label })
      : html`<span class="ghost-label">${d.label}</span>`;
    return html`<div
      class="ghost"
      part="drag-preview"
      aria-hidden="true"
      style=${cssomStyle({ '--_gx': `${this.#ghostX}px`, '--_gy': `${this.#ghostY}px` })}
    >
      ${body}
      ${count > 1 && badge !== false ? html`<span class="badge" part="drag-badge">${format}</span>` : nothing}
    </div>`;
  }
  #renderMoveButtons(side: string): WarTransferListTemplateResult | typeof nothing {
    if (!this.showMoveButtons || !this.#canReorder(side)) return nothing;
    const edge = this.moveButtons?.showEdge === true;
    const list = this.#buckets()[side] ?? [];
    const chosen = (this.#sel()[side] ?? []).filter((k) => !this.#pinnedKey(k));
    const probe = (step: 'up' | 'down' | 'top' | 'bottom'): boolean => {
      if (!chosen.length) return false;
      const next = transferShift(
        list,
        chosen,
        step,
        (k) => this.#c(k),
        this.#pinnedKey,
      );
      return next.some((k, i) => this.#c(k) !== this.#c(list[i]));
    };
    const defs: Array<[string, string, string, () => boolean]> = [
      ...(edge
        ? ([['top', '⇈', 'moveToTop', () => this.moveToTop(side)]] as Array<
            [string, string, string, () => boolean]
          >)
        : []),
      ['up', '↑', 'moveUp', () => this.moveUp(side)],
      ['down', '↓', 'moveDown', () => this.moveDown(side)],
      ...(edge
        ? ([
            ['bottom', '⇊', 'moveToBottom', () => this.moveToBottom(side)],
          ] as Array<[string, string, string, () => boolean]>)
        : []),
    ];
    return html`<div
      class="order-buttons"
      part="order-buttons"
      role="group"
      data-position=${this.moveButtons?.position ?? 'bottom'}
    >
      ${defs.map(([step, icon, msg, run]) => {
        const can = probe(step as 'up');
        return html`<button
          class="button"
          part="button order-button"
          type="button"
          data-order=${step}
          aria-label=${this.#t(msg)}
          aria-disabled=${can ? 'false' : 'true'}
          @click=${() => can && run()}
        >
          ${icon}
        </button>`;
      })}
    </div>`;
  }

  // ---- large data ------------------------------------------------------------

  #scrollTop = new Map<string, number>();
  #scrolling = false;
  #scrollTimer: ReturnType<typeof setTimeout> | undefined;
  #heights: TransferCache<number> | undefined;
  /** Rows currently mounted in a pane (for tests and instrumentation). */
  mountedCount(side = 'source'): number {
    return this.renderRoot.querySelectorAll(`[data-side="${side}"] .item`)
      .length;
  }
  get isScrolling(): boolean {
    return this.#scrolling;
  }
  #onScroll(side: string, ul: HTMLElement): void {
    this.#scrollTop.set(side, ul.scrollTop);
    if (!this.#scrolling) {
      this.#scrolling = true;
      this.onScrollStateChange?.(true);
    }
    clearTimeout(this.#scrollTimer);
    this.#scrollTimer = setTimeout(() => {
      this.#scrolling = false;
      this.onScrollStateChange?.(false);
      this.requestUpdate();
    }, this.scrollDebounceMs);
    if (this.loadMode === 'infinite' && side === 'source') {
      const h =
        this.itemHeight === 'dynamic'
          ? this.estimatedItemHeight
          : this.itemHeight;
      const total = this.#visible(side).length * h;
      if (ul.scrollTop + this.listHeight >= total - this.loadThreshold * h)
        void this.loadMore();
    }
    this.requestUpdate();
  }
  #rowHeight(e: TransferEntry): number {
    if (this.itemHeight !== 'dynamic') return this.itemHeight;
    this.#heights ??= new TransferCache<number>(
      this.measurementCacheLimit,
      this.evictionPolicy,
    );
    return (
      this.#heights.get(e.canon) ??
      this.getItemHeight?.(e.item) ??
      this.estimatedItemHeight
    );
  }
  /** Records a measured row height (dynamic mode). */
  measureItem(key: TransferKey, height: number): void {
    this.#heights ??= new TransferCache<number>(
      this.measurementCacheLimit,
      this.evictionPolicy,
    );
    if (this.#heights.get(this.#c(key)) === height) return;
    this.#heights.set(this.#c(key), height);
    this.onItemMeasured?.({ key, height });
    this.requestUpdate();
  }
  resetMeasurementCache(): void {
    this.#heights?.clear();
    this.requestUpdate();
  }
  #windowOf(
    side: string,
    list: TransferEntry[],
  ): { start: number; end: number; before: number; after: number } {
    const top = this.#scrollTop.get(side) ?? 0;
    if (this.itemHeight === 'dynamic')
      return transferDynamicWindow(
        list.map((e) => this.#rowHeight(e)),
        this.overscan,
        top,
        this.listHeight,
      );
    return transferWindow(
      list.length,
      this.itemHeight,
      this.overscan,
      top,
      this.listHeight,
    );
  }
  #renderRows(side: string, list: TransferEntry[]): WarTransferListTemplateResult {
    const t0 = this.perfOverlay || this.onPerfSample ? performance.now() : 0;
    let result: WarTransferListTemplateResult;
    if (this.#loading && this.skeleton && list.length === 0) {
      const n = this.skeletonCount;
      result = html`${Array.from({ length: n }, (_, i) => html`<li class="skeleton" part="skeleton" role="presentation" aria-hidden="true">${this.renderSkeleton ? this.renderSkeleton(i) : ''}</li>`)}`;
    } else if (!this.virtualization) {
      result = html`${repeat(
        list,
        (e) => e.canon as PropertyKey,
        (e, i) => this.#renderItem(side, e, i),
      )}`;
    } else {
      const w = this.#windowOf(side, list);
      const dynamic = this.itemHeight === 'dynamic';
      const slice = list.slice(w.start, w.end);
      result = html`<li
          class="spacer"
          role="presentation"
          style=${cssomStyle({ height: `${w.before}px` })}
        ></li>
        ${repeat(
          slice,
          (e) => e.canon as PropertyKey,
          (e, i) =>
            this.#scrolling && this.scrollingPlaceholder
              ? html`<li
                  class="item placeholder"
                  role="presentation"
                  data-index=${w.start + i}
                ></li>`
              : this.#renderItem(side, e, w.start + i),
        )}
        <li
          class="spacer"
          role="presentation"
          style=${cssomStyle({ height: `${w.after}px` })}
        ></li>
        ${dynamic ? nothing : nothing}`;
    }
    if (t0) this.#perf('render', performance.now() - t0, list.length);
    return result;
  }
  /** Scrolls a pane so the row at an index is mounted and aligned. */
  async scrollToIndex(
    index: number,
    side = 'source',
    align: 'start' | 'center' | 'end' = this.scrollAlign,
  ): Promise<void> {
    const list = this.#visible(side);
    const i = Math.max(0, Math.min(list.length - 1, index));
    const h =
      this.itemHeight === 'dynamic'
        ? this.estimatedItemHeight
        : this.itemHeight;
    const top =
      align === 'start'
        ? i * h
        : align === 'end'
          ? (i + 1) * h - this.listHeight
          : i * h - (this.listHeight - h) / 2;
    const max = Math.max(0, list.length * h - this.listHeight);
    const value = Math.max(0, Math.min(max, top));
    this.#scrollTop.set(side, value);
    this.requestUpdate();
    await this.updateComplete;
    const ul = this.renderRoot.querySelector<HTMLElement>(
      `[data-side="${side}"] .list`,
    );
    if (ul) ul.scrollTop = value;
  }
  async scrollToKey(
    key: TransferKey,
    side = 'source',
    align: 'start' | 'center' | 'end' = this.scrollAlign,
  ): Promise<boolean> {
    const i = this.#visible(side).findIndex((e) => e.canon === this.#c(key));
    if (i < 0) return false;
    await this.scrollToIndex(i, side, align);
    return true;
  }
  #perfLog: Array<Record<string, unknown>> = [];
  #perfN = 0;
  #perf(type: string, ms: number, count: number): void {
    if (!this.perfOverlay && !this.onPerfSample) return;
    if (
      ++this.#perfN %
        Math.max(1, Math.round(1 / Math.max(0.0001, this.perfSampleRate))) !==
      0
    )
      return;
    const sample = {
      type,
      ms,
      count,
      mounted: this.mountedCount('source'),
      ts: Date.now(),
    };
    this.#perfLog.push(sample);
    if (this.#perfLog.length > 100) this.#perfLog.shift();
    this.onPerfSample?.(sample);
  }
  /** The recorded render, filter and transfer samples. */
  getPerfSnapshot(): {
    samples: Array<Record<string, unknown>>;
    enabled: boolean;
  } {
    return {
      samples: [...this.#perfLog],
      enabled: this.perfOverlay || Boolean(this.onPerfSample),
    };
  }

  // ---- async data ----------------------------------------------------------------

  #loading = false;
  #loadError: unknown;
  #requestId = 0;
  #abort: AbortController | undefined;
  #loadedPage = 0;
  #pages: TransferCache<readonly unknown[]> | undefined;
  #lastParams: TransferLoadRequest | undefined;
  #total: number | undefined;
  #loadTimer: ReturnType<typeof setTimeout> | undefined;
  #delayed = false;
  #excluded = new Set<unknown>();
  #allMatching = false;
  #serverTimer: ReturnType<typeof setTimeout> | undefined;
  get totalCount(): number | undefined {
    return this.#total;
  }
  #serverFilter(q: string): void {
    clearTimeout(this.#serverTimer);
    if (q.length > 0 && q.length < this.minFilterLength) return;
    const wait = this.filterDebounceMs ?? 0;
    const go = (): void => void this.#load('filter');
    if (wait > 0) this.#serverTimer = setTimeout(go, wait);
    else go();
  }
  /** Aborts the request in flight, if any. */
  abortPending(): void {
    if (this.#abort) {
      this.#abort.abort();
      this.#fire('loadabort', 'onLoadAbort', { requestId: this.#requestId });
      this.#abort = undefined;
      this.#loading = false;
    }
  }
  async #load(
    kind: 'initial' | 'page' | 'filter' | 'more' | 'retry',
    attempt = 1,
  ): Promise<void> {
    const ds = this.dataSource;
    if (!ds) return;
    const filter = this.#filterOf('source').trim();
    const limit = this.loadMode === 'paged' ? this.pageSize : this.batchSize;
    const page = this.loadMode === 'paged' ? this.page : 1;
    const params: TransferLoadRequest =
      kind === 'retry' && this.#lastParams
        ? this.#lastParams
        : {
            signal: new AbortController().signal,
            offset: kind === 'more' ? this.items.length : (page - 1) * limit,
            limit,
            page,
            filter,
            requestId: 0,
          };
    if (
      this.loadMode === 'paged' &&
      kind !== 'filter' &&
      this.#pages?.has(page) &&
      kind !== 'retry'
    ) {
      this.#applyPage(page, this.#pages.get(page) ?? []);
      return;
    }
    if (this.#abort && (kind !== 'filter' || this.cancelOnFilterChange)) {
      this.#abort.abort();
      this.#fire('loadabort', 'onLoadAbort', { requestId: this.#requestId });
    }
    const ctl = new AbortController();
    this.#abort = ctl;
    const id = ++this.#requestId;
    const req = { ...params, signal: ctl.signal, requestId: id };
    this.#lastParams = req;
    this.#loading = true;
    this.#loadError = undefined;
    this.#delayed = false;
    clearTimeout(this.#loadTimer);
    this.#loadTimer = setTimeout(() => {
      this.#delayed = true;
      this.requestUpdate();
    }, this.loadingDelay);
    this.#fire('loadstart', 'onLoadStart', { requestId: id, kind });
    this.requestUpdate();
    try {
      const r = await ds(req);
      if (ctl.signal.aborted || id !== this.#requestId) return;
      const items = Array.isArray(r)
        ? (r as readonly unknown[])
        : (r as { items: readonly unknown[] }).items;
      const meta = Array.isArray(r)
        ? {}
        : (r as { total?: number; hasMore?: boolean });
      this.#total = meta.total ?? this.#total;
      if (this.loadMode === 'paged') {
        this.#pages ??= new TransferCache(
          this.maxCachedPages,
          this.evictionPolicy,
          (k, v) => this.onEvict?.({ page: k, items: v }),
        );
        this.#pages.set(req.page, items);
        this.#applyPage(req.page, items);
        if (this.prefetchAdjacentPages)
          for (const n of [req.page - 1, req.page + 1])
            if (n >= 1 && !this.#pages.has(n))
              void ds({
                ...req,
                page: n,
                offset: (n - 1) * limit,
                requestId: ++this.#requestId,
              }).then(
                (x) =>
                  this.#pages?.set(
                    n,
                    Array.isArray(x)
                      ? (x as readonly unknown[])
                      : (x as { items: readonly unknown[] }).items,
                  ),
                () => undefined,
              );
      } else {
        this.items = kind === 'more' ? [...this.items, ...items] : items;
        this.hasMore =
          meta.hasMore ??
          (this.#total !== undefined
            ? this.items.length < this.#total
            : items.length >= limit);
      }
      this.#finish(id, kind, items.length);
    } catch (error) {
      if (ctl.signal.aborted || id !== this.#requestId) return;
      this.#loadError = error;
      this.#fire('loaderror', 'onLoadError', {
        error,
        params: {
          offset: req.offset,
          limit: req.limit,
          page: req.page,
          filter: req.filter,
        },
        attempt,
      });
      this.#finish(id, kind, 0, true);
      if (this.retryPolicy === 'auto' && attempt <= this.maxRetries)
        void this.#load('retry', attempt + 1);
    }
  }
  #applyPage(page: number, items: readonly unknown[]): void {
    this.#loadedPage = page;
    this.items = items;
  }
  #finish(id: number, kind: string, count: number, failed = false): void {
    clearTimeout(this.#loadTimer);
    this.#loading = false;
    this.#delayed = false;
    this.#fire('loadend', 'onLoadEnd', { requestId: id, kind, count, failed });
    this.requestUpdate();
  }
  /** Reloads the data from the first request. */
  reload(): Promise<void> {
    this.#pages?.clear();
    return this.#load('initial');
  }
  /** Re-requests the failed request only. */
  retry(): Promise<void> {
    return this.#load('retry');
  }
  /** Appends the next batch in infinite mode; one request at a time. */
  async loadMore(): Promise<void> {
    if (!this.dataSource || this.#loading || !this.hasMore) return;
    this.#fire('loadmore', 'onLoadMore', { count: this.items.length });
    await this.#load('more');
  }
  /** Shows another page in paged mode. */
  setPage(n: number): void {
    if (n === this.page) return;
    this.page = n;
    this.#fire('pagechange', 'onPageChange', { page: n }, [n]);
  }
  /** How many items a transfer of the current selection covers. */
  get selectedCount(): number {
    if (this.#allMatching)
      return (this.#total ?? this.items.length) - this.#excluded.size;
    return (this.#sel()['source'] ?? []).length;
  }
  /** A payload that describes the selection without listing every key. */
  getSelectionDescriptor(): {
    mode: string;
    filter: string;
    excludedKeys: TransferKey[];
  } {
    return {
      mode: this.#allMatching ? 'all-matching' : 'loaded',
      filter: this.#filterOf('source'),
      excludedKeys: [...this.#excluded],
    };
  }
  #renderStatus(side: string): WarTransferListTemplateResult | typeof nothing {
    if (side !== 'source') return nothing;
    if (this.#loadError !== undefined)
      return html`<li class="status error" role="alert" part="error">
        ${this.errorContent ? this.errorContent(this.#loadError) : this.#t('loadError')}<button
          class="retry"
          type="button"
          @click=${() => void this.retry()}
        >
          ${this.#t('retry')}
        </button>
      </li>`;
    if (this.#loading && this.#delayed && !this.skeleton)
      return html`<li class="status loading" role="status" part="loading">
        ${this.loadingContent ? this.loadingContent() : this.#t('loading')}
      </li>`;
    if (this.loadMode === 'paged' && this.dataSource)
      return html`<li class="status pager" role="presentation">
        <button
          class="prev"
          type="button"
          ?disabled=${this.page <= 1}
          @click=${() => this.setPage(this.page - 1)}
        >
          ‹</button
        ><span class="page">${this.page}</span
        ><button
          class="next"
          type="button"
          @click=${() => this.setPage(this.page + 1)}
        >
          ›
        </button>
      </li>`;
    if (
      this.loadMode === 'infinite' &&
      !this.hasMore &&
      this.items.length > 0 &&
      this.endContent
    )
      return html`<li class="status end" role="presentation">
        ${this.endContent()}
      </li>`;
    return nothing;
  }

  #renderText(side: string, e: TransferEntry): WarTransferListTemplateResult {
    const lang = this.getItemLang
      ? this.getItemLang(e.item)
      : e.item && typeof e.item === 'object'
        ? (e.item as Record<string, unknown>)[this.itemLang]
        : undefined;
    return html`<span
      class="text"
      part="item-label"
      dir=${this.itemDir ?? nothing}
      lang=${typeof lang === 'string' && lang ? lang : nothing}
      ?data-isolate=${this.isolateItemText}
      >${this.#renderLabel(side, e)}</span
    >`;
  }
  #renderSummary(side: string): WarTransferListTemplateResult | typeof nothing {
    if (!this.showSelectionSummary) return nothing;
    const sel = (this.#sel()[side] ?? [])
      .map((k) => this.#byCanon.get(this.#c(k))?.label)
      .filter((x): x is string => x !== undefined);
    if (!sel.length) return nothing;
    const max = Math.max(1, this.summaryMaxItems);
    const shown = sel.slice(0, max);
    if (sel.length > max)
      shown.push(this.#t('summaryMore', { count: sel.length - max }));
    let text: string;
    try {
      text = new Intl.ListFormat(
        this.#loc,
        this.listFormatOptions ?? { style: 'long', type: 'conjunction' },
      ).format(shown);
    } catch {
      text = shown.join(', ');
    }
    return html`<div class="summary" part="summary">${text}</div>`;
  }
  #renderLabel(side: string, e: TransferEntry): WarTransferListTemplateResult | string {
    const q = this.#filterOf(side).trim();
    if (!this.highlightMatches || !q)
      return this.stripBidiControls ? transferStripBidi(e.label) : e.label;
    const ranges = transferMatchRanges(e.label, q, this.#searchOpts(side));
    if (!ranges.length) return e.label;
    if (this.renderHighlight) return this.renderHighlight(e.label, ranges);
    const parts: Array<WarTransferListTemplateResult | string> = [];
    let at = 0;
    for (const [s, en] of ranges) {
      parts.push(e.label.slice(at, s));
      parts.push(
        html`<mark class=${this.highlightClass}>${e.label.slice(s, en)}</mark>`,
      );
      at = en;
    }
    parts.push(e.label.slice(at));
    return html`${parts}`;
  }
  #searchEnabled(side: string): boolean {
    const own = side === 'source' ? this.sourceSearch : this.targetSearch;
    return own?.enabled ?? this.searchOptions?.enabled ?? this.searchable;
  }
  #renderToolbar(side: string): WarTransferListTemplateResult | typeof nothing {
    const opts = this.#searchOpts(side);
    const raw = this.#raw.get(side) ?? this.#filterOf(side);
    const title = this.#titleOf(side);
    const search = this.#searchEnabled(side)
      ? html`<div class="search" part="search">
          <span class="search-icon" part="search-icon" aria-hidden="true"
            ><slot name="icon-search"
              >${this.icons?.['search'] ?? ''}</slot
            ></span
          >
          <input
            class="search-input"
            data-testid=${this.getTestId(side === 'source' ? 'search-source' : 'search-target')}
            type="search"
            part="search-input"
            .value=${raw}
            placeholder=${opts.placeholder ?? this.filterPlaceholder ?? this.#t('search')}
            aria-label=${this.filterLabel ? transferFormat(this.filterLabel, { title }) : this.#t('searchIn', { title })}
            aria-controls=${`${this.localName}-${side}-list`}
            @input=${(ev: Event) => this.#input(side, (ev.target as HTMLInputElement).value)}
            @keydown=${(ev: KeyboardEvent) => {
              if (ev.key === 'Escape' && this.clearOnEscape && raw) {
                ev.stopPropagation();
                this.clearSearch(side);
              } else if (ev.key === 'Enter') this.flushSearch(side);
            }}
          />
          ${
            opts.clearable && raw
              ? html`<button
                  class="clear"
                  part="clear"
                  type="button"
                  aria-label=${this.#t('clearSearch')}
                  @click=${() => this.clearSearch(side)}
                >
                  ×
                </button>`
              : nothing
          }
        </div>`
      : nothing;
    const chips = (this.filterChips ?? []).map((chip) => {
      const chosen = this.#viewOf(side).chips[chip.field] ?? [];
      return html`<div
        class="chips"
        part="chips"
        role="group"
        aria-label=${chip.label ?? chip.field}
      >
        ${chip.values.map((raw) => {
          const o =
            raw !== null && typeof raw === 'object' && 'value' in raw
              ? (raw as { value: unknown; label?: string })
              : { value: raw, label: undefined };
          const on = chosen.some((x) => this.#c(x) === this.#c(o.value));
          return html`<button
            class="chip"
            part="chip"
            type="button"
            data-field=${chip.field}
            aria-pressed=${on ? 'true' : 'false'}
            @click=${() => {
              const next = on
                ? chosen.filter((x) => this.#c(x) !== this.#c(o.value))
                : chip.multiple === false
                  ? [o.value]
                  : [...chosen, o.value];
              this.setChipFilter(side, chip.field, next);
            }}
          >
            ${o.label ?? String(o.value)}
          </button>`;
        })}
      </div>`;
    });
    const sortView = this.#viewOf(side).sort;
    const sort =
      this.sortable && this.sortFields?.length
        ? html`<div class="sort" part="sort">
            <select
              class="sort-field"
              aria-label=${this.#t('sortBy')}
              @change=${(ev: Event) => {
                const field = (ev.target as HTMLSelectElement).value;
                this.setSort(
                  side,
                  field || undefined,
                  sortView?.direction ?? 'asc',
                );
              }}
            >
              <option value="" ?selected=${!sortView}>
                ${this.#t('unsorted')}
              </option>
              ${this.sortFields.map(
                (f) =>
                  html`<option
                    value=${f.field}
                    ?selected=${sortView?.field === f.field}
                  >
                    ${f.label ?? f.field}
                  </option>`,
              )}
            </select>
            <button
              class="sort-dir"
              part="sort-direction"
              type="button"
              aria-label=${this.#t('sortDirection')}
              ?disabled=${!sortView}
              @click=${() => sortView && this.setSort(side, sortView.field, sortView.direction === 'asc' ? 'desc' : 'asc')}
            >
              ${sortView?.direction === 'desc' ? '↓' : '↑'}
            </button>
          </div>`
        : nothing;
    return search === nothing && !chips.length && sort === nothing
      ? nothing
      : html`<div class="toolbar" part="toolbar">
          ${search}${chips}${sort}
        </div>`;
  }
  #emptyReason(side: string, total: number): string {
    if (total > 0) return 'noMatches';
    return side === 'source' && this.items.length > 0
      ? 'allTransferred'
      : 'noData';
  }
  #emptyLabel(side: string, reason: string): string {
    const e = this.emptyText;
    if (typeof e === 'string') return e;
    const own = e?.[side] ?? (side !== 'source' ? e?.['target'] : undefined);
    if (typeof own === 'string') return own;
    if (own)
      return (
        own[reason] ?? this.#t(reason === 'noMatches' ? 'noResults' : 'empty')
      );
    const generic = e?.[reason];
    return typeof generic === 'string'
      ? generic
      : this.#t(reason === 'noMatches' ? 'noResults' : 'empty');
  }
  #counterText(side: string): string {
    const c = {
      checked: (this.#sel()[side] ?? []).length,
      total: this.#entriesFor(side).length,
      visible: this.#visible(side).length,
    };
    const f = this.counterFormat;
    if (typeof f === 'function') return f(c);
    return transferFormat(f ?? '{checked}/{total}', c);
  }
  #renderColumnHeaders(side: string): WarTransferListTemplateResult | typeof nothing {
    if (
      this.viewMode !== 'table' ||
      !this.columns?.length ||
      !this.showColumnHeaders
    )
      return nothing;
    return html`<li class="column-headers" role="row">
      ${this.columns.map((c, i) => html`<span class="column-header" role="columnheader" id=${`${this.localName}-${side}-col${i}`} data-align=${c.align ?? nothing}>${c.headerTemplate ? c.headerTemplate(c) : (c.title ?? c.field)}</span>`)}
    </li>`;
  }
  #renderGrouped(side: string, list: TransferEntry[]): WarTransferListTemplateResult {
    const base = this.#visibleCore(side);
    const groups: string[] = [];
    for (const e of base)
      if (!groups.includes(this.#groupOf(e))) groups.push(this.#groupOf(e));
    const collapsed = this.#collapsedGroups(side);
    const sel = new Set((this.#sel()[side] ?? []).map((k) => this.#c(k)));
    return html`${groups.map((g) => {
      const members = base.filter((e) => this.#groupOf(e) === g);
      const picked = members.filter((e) => sel.has(e.canon)).length;
      const selectable = members.filter((e) => this.#selectable(e));
      const pickedSel = selectable.filter((e) => sel.has(e.canon)).length;
      const isCollapsed = collapsed.has(g);
      const ctx = {
        key: g,
        items: members.map((e) => e.item),
        checkedCount: picked,
        collapsed: isCollapsed,
      };
      return html`<li
          class="group-header"
          part="group-header"
          role="presentation"
          data-group=${g}
        >
          ${
            this.groupSelectable
              ? html`<input
                  type="checkbox"
                  class="group-check"
                  aria-label=${g}
                  .checked=${selectable.length > 0 && pickedSel === selectable.length}
                  .indeterminate=${pickedSel > 0 && pickedSel < selectable.length}
                  @click=${(ev: MouseEvent) => {
                    ev.stopPropagation();
                    const keys = (this.#sel()[side] ?? []).filter(
                      (k) => !selectable.some((s) => s.canon === this.#c(k)),
                    );
                    this.#commitSelection(
                      side,
                      pickedSel === selectable.length
                        ? keys
                        : [...keys, ...selectable.map((s) => s.key)],
                      'group',
                    );
                  }}
                />`
              : nothing
          }
          ${
            this.collapsibleGroups
              ? html`<button
                  class="group-toggle"
                  type="button"
                  id=${`${this.localName}-${side}-g${groups.indexOf(g)}`}
                  aria-expanded=${isCollapsed ? 'false' : 'true'}
                  @click=${() => this.toggleGroup(side, g)}
                >
                  ${isCollapsed ? '▸' : '▾'}
                  ${this.groupHeaderTemplate ? this.groupHeaderTemplate(ctx) : (this.groupLabel?.(g) ?? g)}
                </button>`
              : html`<span
                  class="group-title"
                  id=${`${this.localName}-${side}-g${groups.indexOf(g)}`}
                  >${this.groupHeaderTemplate ? this.groupHeaderTemplate(ctx) : (this.groupLabel?.(g) ?? g)}</span
                >`
          }
          <span class="group-count">${members.length}</span>
        </li>
        ${
          isCollapsed
            ? nothing
            : html`<li role="presentation" class="group-body">
                <ul
                  role="group"
                  aria-labelledby=${`${this.localName}-${side}-g${groups.indexOf(g)}`}
                >
                  ${list.filter((e) => this.#groupOf(e) === g).map((e) => this.#renderItem(side, e, list.indexOf(e)))}
                </ul>
              </li>`
        }`;
    })}`;
  }
  #renderFooter(
    side: string,
    checked: number,
    total: number,
  ): WarTransferListTemplateResult | typeof nothing {
    const f = this.footerTemplate;
    if (!f && !this.showFooter) return nothing;
    const ctx = { panel: side, checkedCount: checked, totalCount: total };
    const fn =
      typeof f === 'function'
        ? f
        : (f?.[side] ?? (side !== 'source' ? f?.['target'] : undefined));
    if (fn) return html`<div class="footer" part="footer">${fn(ctx)}</div>`;
    if (this.showFooter && !f)
      return html`<div class="footer" part="footer">${checked}/${total}</div>`;
    return nothing;
  }
  #renderEmpty(side: string, total: number): WarTransferListTemplateResult {
    const ctx = {
      list: side,
      total,
      panel: side,
      reason: this.#emptyReason(side, total),
    };
    if (total === 0)
      return html`<div class="empty" part="empty">
        <span class="empty-icon" part="icon" aria-hidden="true"
          ><slot name="icon-empty">${this.icons?.['empty'] ?? ''}</slot></span
        >
        ${this.emptyTemplate ? this.emptyTemplate(ctx) : this.#emptyLabel(side, ctx.reason)}
      </div>`;
    const actions = this.noResultsActions ?? [];
    return html`<div class="empty no-results" part="no-results" role="status">
      ${this.noResultsTemplate ? this.noResultsTemplate(ctx) : this.#emptyLabel(side, 'noMatches')}
      ${actions.map(
        (a) =>
          html`<button
            class="recover"
            type="button"
            data-action=${a}
            @click=${() => {
              if (a === 'clearSearch') this.clearSearch(side);
              else if (a === 'removeLastChip') this.#removeLastChip(side);
              else this.#resetAll(side);
            }}
          >
            ${this.#t(a)}
          </button>`,
      )}
    </div>`;
  }
  #removeLastChip(side: string): void {
    const chips = this.#viewOf(side).chips;
    const field = Object.keys(chips)
      .filter((f) => (chips[f]?.length ?? 0) > 0)
      .at(-1);
    if (field)
      this.setChipFilter(side, field, (chips[field] ?? []).slice(0, -1));
  }

  #renderPane(side: string): WarTransferListTemplateResult {
    const title = this.#titleOf(side);
    const list = this.#visible(side);
    const all = this.#entriesFor(side);
    const sel = this.#sel()[side] ?? [];
    const selectable = (this.selectAllScope === 'all' ? all : list).filter(
      (e) => this.#selectable(e),
    );
    const picked = selectable.filter((e) =>
      sel.some((k) => this.#c(k) === e.canon),
    ).length;
    const hidden = sel.filter(
      (k) => !list.some((e) => e.canon === this.#c(k)),
    ).length;
    const idx = `${this.idPrefix ?? this.localName}-${side}`;
    const max = side !== 'source' ? this.maxTargetItems : undefined;
    const bucketButtons =
      this.#multi && side !== 'source'
        ? html`<div class="buttons" part="buttons">
            <button
              class="button"
              part="button bucket-button"
              type="button"
              data-act=${`to:${side}`}
              aria-label=${this.#t('moveToTarget', { title })}
              ?disabled=${this.disabled || this.#selectedMovable('source').length === 0}
              @click=${() => void this.moveSelected({ from: 'source', to: side }, 'button')}
            >
              ›
            </button>
            <button
              class="button"
              part="button bucket-button"
              type="button"
              data-act=${`from:${side}`}
              aria-label=${this.#t('moveToSource', { title: this.#titleOf('source') })}
              ?disabled=${this.disabled || this.#selectedMovable(side).length === 0}
              @click=${() => void this.moveSelected({ from: side, to: 'source' }, 'button')}
            >
              ‹
            </button>
          </div>`
        : nothing;
    return html`<section
      class="pane"
      data-testid=${this.getTestId(side === 'source' ? 'pane-source' : 'pane-target')}
      part=${`pane pane-${side} panel panel-${side === 'source' ? 'source' : 'target'}`}
      data-side=${side}
      ?data-empty=${this.#visible(side).length === 0}
      ?data-drop-target=${this.#over?.host === this && this.#over.side === side}
      dir=${(side === 'source' ? this.panelDir?.source : this.panelDir?.target) ?? nothing}
    >
      <div class="header" part="header">
        ${
          this.showSelectAll && this.selectionMode === 'multiple'
            ? html`<input
                type="checkbox"
                class="all"
                data-testid=${this.getTestId(side === 'source' ? 'select-all-source' : 'select-all-target')}
                part="select-all"
                aria-label=${this.#t('selectAll', { title })}
                .checked=${selectable.length > 0 && picked === selectable.length}
                .indeterminate=${picked > 0 && picked < selectable.length}
                ?disabled=${this.disabled || selectable.length === 0}
                @click=${() => (picked === selectable.length ? this.clearSelection(side) : this.selectAll(side))}
              />`
            : nothing
        }
        <span class="title" part="title" id=${`${idx}-title`}>${title}</span>
        ${this.showCounter ? html`<span class="counter" part="counter">${this.#counterText(side)}</span>` : nothing}
        ${this.headerTemplate ? html`<span class="header-extra">${this.headerTemplate({ panel: side, checkedCount: sel.length, totalCount: all.length, filteredCount: list.length })}</span>` : nothing}
        ${this.showCounts ? html`<span class="counts" part="counts">${this.#countText(side)}</span>` : nothing}
        ${
          this.showSelectionCount
            ? html`<span class="count" part="count"
                >${sel.length}/${all.length}</span
              >`
            : nothing
        }
        ${
          this.showCapacity && max !== undefined
            ? html`<span class="capacity" part="capacity"
                >${this.#t('capacity', { count: all.length, max })}</span
              >`
            : nothing
        }
      </div>
      ${this.#renderToolbar(side)}
      ${
        this.showHiddenSelectionHint && hidden > 0
          ? html`<div class="hint" part="hint" role="status">
              ${this.#t('hiddenSelected', { count: hidden })}
              <button
                type="button"
                class="show-hidden"
                @click=${() => this.#resetAll(side)}
              >
                ${this.#t('showHidden')}
              </button>
            </div>`
          : nothing
      }
      <ul
        class="list"
        part="list"
        role=${this.viewMode === 'table' ? 'grid' : 'listbox'}
        aria-multiselectable=${this.selectionMode === 'multiple' ? 'true' : 'false'}
        id=${`${idx}-list`}
        data-testid=${this.getTestId(side === 'source' ? 'list-source' : 'list-target')}
        aria-label=${(side === 'source' ? this.sourceLabel : (this.targetLabel ?? undefined)) ?? nothing}
        aria-labelledby=${(side === 'source' ? this.sourceLabelledBy : this.targetLabelledBy) ?? ((side === 'source' ? this.sourceLabel : this.targetLabel) ? nothing : `${idx}-title`)}
        aria-busy=${this.#loading || this.transferPending ? 'true' : nothing}
        data-virtual=${this.virtualization ? 'true' : nothing}
        style=${cssomStyle({ '--_pane-height': this.virtualization ? `${this.listHeight}px` : undefined })}
        @scroll=${(ev: Event) => this.#onScroll(side, ev.target as HTMLElement)}
      >
        ${this.#renderColumnHeaders(side)}${this.#renderStatus(side)}${
          this.groupBy
            ? this.#renderGrouped(side, list)
            : this.#renderRows(side, list)
        }
      </ul>
      ${this.#renderFooter(side, sel.length, all.length)}
      ${this.#renderSummary(side)}
      ${list.length === 0 ? this.#renderEmpty(side, all.length) : nothing}
      ${this.#renderMoveButtons(side)} ${bucketButtons}
    </section>`;
  }

  protected override render(): WarTransferListTemplateResult {
    this.#ensure();
    const buttons = this.#multi ? [] : this.#buttonDefs();
    const pos = this.buttonPosition;
    const group = html`<div
      class="buttons"
      part="buttons"
      role="group"
      data-position=${pos}
      data-layout=${this.buttonLayout}
    >
      ${buttons.map(
        (b) =>
          html`<button
            class="button"
            part=${`button button-${this.#iconSlot(b.id)} button-${b.id.endsWith('ToSource') ? 'back' : 'forward'}`}
            type="button"
            data-button=${b.id}
            data-mirror=${this.mirrorIcons && this.icons?.[b.id] && this.#isRtl() ? 'true' : nothing}
            data-testid=${this.testIds?.[`button-${b.id}` as TransferTestIdPart] ?? `${this.testIdPrefix ?? 'transfer'}-button-${b.id}`}
            aria-label=${b.label}
            title=${this.showButtonTooltips ? b.label : nothing}
            ?disabled=${b.disabled && !this.focusableWhenDisabled}
            aria-disabled=${b.disabled ? 'true' : 'false'}
            @click=${b.disabled ? undefined : b.run}
          >
            ${
              this.buttonTemplate
                ? this.buttonTemplate({
                    direction: b.id,
                    disabled: b.disabled,
                    count: (
                      this.#sel()[
                        b.id.endsWith('ToSource')
                          ? (this.#ids[0] ?? 'target')
                          : 'source'
                      ] ?? []
                    ).length,
                    execute: b.run,
                  })
                : html`<slot name=${`icon-${this.#iconSlot(b.id)}`}
                    ><span class="icon" part="icon">${b.icon}</span></slot
                  >`
            }
          </button>`,
      )}
      ${this.pendingIndicator && this.transferPending ? html`<span class="pending" role="status">${this.#t('pending')}</span>` : nothing}
    </div>`;
    const tabs =
      this.responsive && this.#narrow && this.collapseMode === 'tabs';
    const stack =
      this.responsive && this.#narrow && this.collapseMode === 'stack';
    const dir = this.#isRtl() ? 'rtl' : this.dir === 'ltr' ? 'ltr' : undefined;
    return html`<div
      class="root"
      part="root base"
      dir=${dir ?? nothing}
      data-orientation=${stack ? 'vertical' : this.orientation}
      data-button-position=${pos}
      data-density=${this.density}
      data-overflow=${this.itemOverflow ?? this.textOverflow}
      data-label-overflow=${this.labelOverflow}
      data-animation=${this.animation}
      ?data-transferring=${this.transferPending}
      data-hyphenate=${this.hyphenate ? 'true' : nothing}
      data-drop-position=${this.dropIndicatorPosition}
      data-mode=${tabs ? 'tabs' : nothing}
      data-readonly=${this.readOnly ? 'true' : nothing}
      aria-readonly=${this.readOnly ? 'true' : nothing}
    >
      ${this.#renderHistory()}${this.#renderErrors('top')}
      ${
        tabs
          ? html`<div class="tabs" role="tablist" part="tabs">
              ${['source', ...this.#ids.slice(0, 1)].map(
                (id, i) =>
                  html`<button
                    class="tab"
                    role="tab"
                    type="button"
                    data-tab=${i === 0 ? 'source' : 'target'}
                    aria-selected=${(i === 0 ? 'source' : 'target') === this.activeTab ? 'true' : 'false'}
                    @click=${() => this.#setTab(i === 0 ? 'source' : 'target')}
                  >
                    ${this.#titleOf(id)}
                  </button>`,
              )}
            </div>`
          : nothing
      }
      ${pos === 'top' && !this.#multi ? group : nothing}
      ${tabs && this.activeTab === 'target' ? nothing : this.#renderPane('source')}
      ${pos === 'center' && !this.#multi && !tabs ? group : nothing}
      ${tabs && this.activeTab === 'source' ? nothing : this.#ids.map((id) => this.#renderPane(id))}
      ${pos === 'bottom' && !this.#multi ? group : nothing}
      ${[...this.#slots].map(([name, render]) => html`<div class="plugin-slot" part="plugin-slot" data-slot=${name}>${render()}</div>`)}
      ${this.#renderErrors('bottom')} ${this.#renderGhost()}
      <div
        class="live"
        part="live"
        data-testid=${this.getTestId('live')}
        role=${this.announcementPoliteness === 'assertive' ? 'alert' : 'status'}
        aria-live=${this.announcementPoliteness}
        aria-atomic="true"
      >
        ${this.#live}
      </div>
    </div>`;
  }
}

const TRANSFER_ALIAS: Record<string, string> = {
  change: 'modelValue',
  searchchange: 'search',
  selectionchange: 'selection',
};
const TRANSFER_STATE_EVENTS = new Set([
  'change',
  'selectionchange',
  'filterstatechange',
  'reorder',
]);
const TRANSFER_PERSIST = new Set([
  'change',
  'selectionchange',
  'searchchange',
  'sortchange',
  'filterstatechange',
]);

export type TransferBeforeHook = (
  detail: TransferBeforeDetail,
) => boolean | TransferKey[] | void | Promise<boolean | TransferKey[] | void>;

defineWarElement('transfer-list', WarTransferList);

declare global {
  interface HTMLElementTagNameMap {
    'war-transfer-list': WarTransferList;
  }
}
