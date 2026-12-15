import {
  multiSelectResolve,
  multiSelectUnresolvedDrops,
  type MultiSelectResolveValues,
  type MultiSelectUnresolvedReason,
  type MultiSelectUnresolvedStrategy,
} from './ms-resolve.js';
import {
  css,
  html,
  nothing,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { styleMap } from 'lit/directives/style-map.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { ActiveTracker } from '@warlockcode/warui-core/listbox/active-tracker';
import { AsyncSource, type DataSourceFn } from '@warlockcode/warui-core/listbox/async-source';
import { BulkSelection } from '@warlockcode/warui-core/listbox/bulk-selection';
import {
  GroupModel,
  type GroupHeaderRow,
  type GroupRow,
} from '@warlockcode/warui-core/listbox/group-model';
import { VirtualAxis } from '@warlockcode/warui-core/virtualizer/axis';
import {
  MultiValueModel,
  type MultiChange,
} from '@warlockcode/warui-core/listbox/multi-value-model';
import { OptionModel, type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { SearchEngine } from '@warlockcode/warui-core/listbox/search-engine';
import {
  MultiSelectKeySet,
  MultiSelectPageCache,
  multiSelectAnchorIndex,
  multiSelectBatches,
  multiSelectFilterChunked,
  multiSelectLoadMoreNeeded,
  multiSelectQueryAllowed,
} from './ms-large.js';
import {
  MULTI_SELECT_SLOT_PARTS,
  MULTI_SELECT_TOKENS,
  multiSelectContrast,
  multiSelectSlotValue,
  type MultiSelectSlotValue,
  type MultiSelectSlotState,
  type MultiSelectToken,
} from './ms-theme.js';
import {
  MultiSelectStore,
  multiSelectMigrate,
  multiSelectPersistRead,
  multiSelectPersistWrite,
  multiSelectPickState,
  multiSelectUrlDecode,
  multiSelectUrlEncode,
  type MultiSelectMachine,
  type MultiSelectSnapshot,
  type MultiSelectStorage,
  type MultiSelectUrlCodec,
} from './ms-api.js';
import {
  createMultiSelect,
  multiSelectAdapterNames,
  multiSelectParityMatrix,
  type MultiSelectFactoryOptions,
  type MultiSelectHandle,
} from './ms-factory.js';
import {
  MultiSelectModuleLoader,
  multiSelectAdvisories,
  type MultiSelectAdvisory,
} from './ms-perf.js';
import {
  multiSelectIsMobile,
  multiSelectIsTap,
  multiSelectKeyboardInset,
  multiSelectNativeUnsupported,
  multiSelectPlaceholderFor,
  multiSelectResolvePanelMode,
  multiSelectShouldAutofocus,
  type MultiSelectInputModality,
  type MultiSelectPanelMode,
} from './ms-mobile.js';
import {
  MULTI_SELECT_MODERATE_POLICY,
  MULTI_SELECT_STRICT_POLICY,
  MultiSelectDedupe,
  multiSelectAuditConfig,
  multiSelectCleanOptions,
  multiSelectClamp,
  multiSelectLabelOf,
  multiSelectOwnConfig,
  multiSelectParsePaste,
  multiSelectSafeAssign,
  multiSelectSafeCall,
  multiSelectSanitizeHtml,
  multiSelectSanitizeText,
  multiSelectWithTimeout,
  type MultiSelectAuditFinding,
} from './ms-safety.js';
import {
  MULTI_SELECT_STATE_CATALOG,
  MultiSelectAnnouncementLog,
  multiSelectAuditA11y,
  multiSelectConformance,
  multiSelectPseudoLocalize,
  multiSelectSelfCheck,
  multiSelectTransitionTable,
  type MultiSelectAuditIssue,
  type MultiSelectConformanceCheck,
  type MultiSelectSelfCheckItem,
  type MultiSelectTransitionTable,
} from './ms-quality.js';
import {
  MULTI_SELECT_KEY_TABLE,
  multiSelectConvertConfig,
  multiSelectDeprecationsIn,
  multiSelectDescribeProps,
  multiSelectDevWarnings,
  multiSelectPermalinkDecode,
  multiSelectPermalinkEncode,
  multiSelectSnippet,
  type MultiSelectFramework,
  type MultiSelectKeyRow,
  type MultiSelectWarning,
} from './ms-docs.js';
import { MsI18n, msInterpolate } from './ms-i18n.js';
import {
  MultiSelectTypeBuffer,
  multiSelectRange,
  multiSelectTime,
  multiSelectTypeAhead,
  type MultiSelectTimingEntry,
} from './ms-scroll.js';
import {
  multiSelectEdge,
  multiSelectEscapeStage,
  multiSelectFocusAfterRemoval,
  multiSelectIsApple,
  multiSelectIsRtl,
  multiSelectKeyMessage,
  multiSelectPageStep,
  multiSelectPageTarget,
  multiSelectResolveKey,
  multiSelectStep,
  multiSelectTagMove,
  multiSelectHelpRows,
  type MultiSelectKeyBindings,
  type MultiSelectKeyMessageKey,
  type MultiSelectTagMove,
} from './ms-keys.js';
import {
  multiSelectAutoScrollSpeed,
  multiSelectCanReorder,
  multiSelectExceededSlop,
  multiSelectFocusInIframe,
  multiSelectIsInsidePress,
  multiSelectLockScroll,
  multiSelectPointerType,
  multiSelectTouchTarget,
  multiSelectSupportsHover,
  multiSelectTagActions,
  MultiSelectLongPress,
  type MultiSelectGesture,
  type MultiSelectPointerContext,
  type MultiSelectPointerType,
  type MultiSelectTagAction,
} from './ms-pointer.js';
import {
  MultiSelectRequestLog,
  multiSelectMapResponse,
  multiSelectThrottledAnnouncer,
  multiSelectTotalText,
  type MultiSelectRequestPhase,
} from './ms-async.js';
import {
  multiSelectInitials,
  multiSelectSelectedFirst,
  multiSelectSortSelected,
  type MultiSelectSelectedSort,
} from './ms-option-view.js';
import {
  msChooseVariant,
  type MsPanelVariant,
  type MsWidthMode,
} from './ms-placement.js';
import {
  multiSelectBulkMessage,
  multiSelectCommandStates,
  multiSelectRestore,
  multiSelectSnapshot,
  type MultiSelectBulkTemplates,
  type MultiSelectCommand,
} from './ms-commands.js';
import {
  multiSelectEnforceGroupLimits,
  multiSelectFindNode,
  multiSelectGroupSummary,
  multiSelectNodeState,
  multiSelectOrderGroups,
  multiSelectToggleNode,
  multiSelectTreeOutput,
  multiSelectTriState,
  type MultiSelectGroupOrder,
  type MultiSelectNode,
  type MultiSelectTreeStrategy,
  type MultiSelectTriState,
} from './ms-tree.js';
import {
  multiSelectCheckEntry,
  multiSelectPasteSummary,
  multiSelectSplitPaste,
  type MultiSelectPasteSummary,
} from './ms-create.js';
import {
  multiSelectBestTier,
  multiSelectRank,
  multiSelectTier,
} from './ms-filter.js';
import {
  multiSelectApplyDuplicatePolicy,
  multiSelectApplyGroups,
  type MultiSelectGroupDef,
  multiSelectConnectSource,
  type MultiSelectDataSource,
  multiSelectMergeOptions,
  multiSelectNormalizeOptions,
  type MultiSelectOptionsInput,
  type MultiSelectDuplicatePolicy,
} from './ms-options.js';
import {
  MultiSelectAsyncRunner,
  multiSelectErrorMessage,
  multiSelectErrorsVisible,
  multiSelectIsDirty,
  multiSelectRestoreValues,
  multiSelectRunValidators,
  multiSelectServerIssues,
  type MultiSelectAsyncValidator,
  type MultiSelectIssue,
  type MultiSelectServerErrors,
  type MultiSelectValidateOn,
  type MultiSelectValidator,
} from './ms-validation.js';
import {
  multiSelectColumns,
  multiSelectGroupOffsets,
  type MultiSelectGroupLayoutRow,
  multiSelectFlattenTree,
  type MultiSelectExpandTrigger,
  multiSelectSetChildren,
  type MultiSelectTreeRow,
} from './ms-nested.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';

let nextId = 0;

/** State handed to a group header template. */
export interface MultiSelectGroupHeaderContext {
  key: string;
  label: string;
  count: number;
  total: number;
  selected: number;
  collapsed: boolean;
}

/** State handed to an option template. */
export interface MultiSelectOptionContext {
  option: unknown;
  label: string;
  selected: boolean;
  active: boolean;
  disabled: boolean;
  index: number;
  query: string;
}

/**
 * Select that holds several values, shown as removable chips, with a searchable listbox.
 * @tag war-multi-select
 * @attr {string} placeholder - Placeholder of the search input.
 * @attr {string} label - Accessible name of the control.
 * @attr {string} name - Form field name; one entry is submitted per value.
 * @attr {boolean} disabled - Disable the control.
 * @attr {boolean} readonly - Show the values but block changes.
 * @attr {boolean} required - At least one value is needed to be valid.
 * @attr {number} max-selected - Maximum number of values.
 * @attr {number} min-selected - Values the user cannot remove below.
 * @attr {string} text-field - Field of an option object used as its label.
 * @attr {string} value-field - Field of an option object used as its value.
 * @attr {string} description-field - Field used as secondary text.
 * @attr {string} disabled-field - Field that disables an option.
 * @attr {string} match - Matching strategy: substring, tokens, wordStart or fuzzy.
 * @attr {boolean} ignore-diacritics - Match "cafe" with "café".
 * @attr {boolean} close-on-select - Close the list after each choice.
 * @attr {boolean} hide-selected - Remove selected options from the list.
 * @attr {string} serialize-mode - Form encoding: multiple, delimited or json.
 * @attr {string} delimiter - Separator for the delimited encoding.
 * @attr {string} no-results-text - Text shown when nothing matches.
 * @attr {boolean} allow-create - Enter or comma turns the typed text into a new value.
 * @fires {CustomEvent<{value: string}>} war-create - A value was created from typed text.
 * @attr {boolean} select-all - Show a button that selects or clears every visible option.
 * @attr {string} select-all-text - Label of the select-all button.
 * @attr {string} clear-all-text - Label of the button when everything visible is selected.
 * @attr {string} group-by - Option field that names each option's group.
 * @attr {boolean} virtual-scroll - Render only the visible options (fixed height rows) so very long lists stay fast.
 * @attr {number} item-height - Height in pixels of each option when `virtual-scroll` is set. Default 32.
 * @attr {number} list-height - Height in pixels of the list when `virtual-scroll` is set. Default 320.
 * @attr {number} overscan - Extra options rendered above and below the visible ones. Default 5.
 * @fires {CustomEvent<{startIndex: number, endIndex: number}>} war-virtual-range - The rendered window changed (end is exclusive).
 * @attr {boolean} highlight - Mark the part of each option label that matches the typed text.
 * @attr {number} debounce - Milliseconds to wait after typing before calling `dataSource`.
 * @attr {string} loading-text - Text shown while `dataSource` is loading.
 * @attr {string} error-text - Text shown when `dataSource` fails.
 * @fires {CustomEvent<{value: unknown[], added: unknown[], removed: unknown[], reason: string}>} war-change - The selection changed.
 * @fires {CustomEvent<{text: string}>} war-input - The search text changed.
 * @fires {CustomEvent<{kind: string, limit: number}>} war-limit - A limit blocked a change.
 * @fires {CustomEvent<{action: string, key: string}>} war-before-key-action - A keyboard action is about to run; cancelable.
 * @fires {CustomEvent<{id: unknown, loading: boolean}>} war-node-loading - A lazy tree node started or finished loading its children.
 * @fires {CustomEvent<{id: unknown, error: unknown}>} war-load-error - Loading the children of a node failed.
 * @fires {CustomEvent<void>} war-open - The list opened.
 * @fires {CustomEvent<void>} war-close - The list closed.
 * @attr {number} max-tag-count - Show at most this many chips; the rest collapse into a "+n more" button.
 * @attr {string} overflow-text - Text of the overflow button; `{n}` is the hidden count. Default "+{n} more".
 * @attr {string} tag-overflow - Chip layout: wrap (default), scroll or collapse (fewer chips while unfocused).
 * @attr {string} tag-variant - Chip look: filled, outlined or soft.
 * @attr {string} tag-size - Chip size: sm, md or lg.
 * @attr {string} tag-shape - Chip shape: rounded, pill or square.
 * @attr {string} tag-color - Chip colour: primary, success, warning, danger or info.
 * @attr {string} display-mode - How the selection shows: tags, text or count.
 * @attr {string} count-text - Text of the count mode; `{n}` is the number selected. Default "{n} selected".
 * @attr {string} locked-field - Option field that makes a value impossible to remove.
 * @attr {boolean} clearable - Show a button that clears every removable chip.
 * @attr {boolean} reorderable - Chips can be dragged to change their order.
 * @attr {boolean} collapsible-groups - Group headers fold their options.
 * @attr {boolean} group-count - Show "selected/total" in each group header.
 * @fires {CustomEvent<{value: unknown, index: number}>} war-tag-remove - A chip is about to be removed; cancelable.
 * @fires {CustomEvent<{value: unknown, index: number}>} war-tag-click - A chip was clicked.
 * @fires {CustomEvent<{value: unknown[]}>} war-clear - The clear button was used.
 * @fires {CustomEvent<{from: number, to: number}>} war-reorder - A chip moved.
 * @csspart overflow - The "+n more" button.
 * @csspart summary - Text or count shown in the text and count modes.
 * @csspart clear - The clear button.
 * @csspart group-toggle - Button that folds a group.
 * @csspart group-badge - Selected count of a group.
 * @csspart base - Wrapper of chips and input.
 * @csspart chip - One selected value.
 * @csspart chip-label - Text of a chip.
 * @csspart chip-remove - Button that removes a chip.
 * @csspart input - Search input.
 * @csspart listbox - The popup list.
 * @csspart option - One option.
 * @csspart option-active - The highlighted option.
 * @csspart description - Secondary text of an option.
 * @csspart empty - The no-results row.
 * @csspart bulk - The select-all / clear-all button.
 * @csspart match - The highlighted part of an option label.
 * @csspart group - Wrapper of one group of options.
 * @csspart group-label - Heading of a group.
 * @csspart status - Visually hidden live region.
 * @cssprop --war-multi-select-max-height - Height of the popup before it scrolls.
 */
export class WarMultiSelect extends WarElement {
  static readonly formAssociated = true;
  static override properties = {
    options: { attribute: false },
    value: { attribute: false },
    placeholder: { reflect: true },
    label: { reflect: true },
    name: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    validateOn: { attribute: 'validate-on' },
    revalidateOn: { attribute: 'revalidate-on' },
    showErrors: { type: Boolean, attribute: 'show-errors' },
    errorPlacement: { attribute: 'error-placement' },
    errorMessages: { attribute: false },
    validators: { attribute: false },
    validateDeps: { attribute: false },
    siblings: { attribute: false },
    asyncValidators: { attribute: false },
    maxSelected: { type: Number, attribute: 'max-selected' },
    minSelected: { type: Number, attribute: 'min-selected' },
    textField: { attribute: 'text-field' },
    valueField: { attribute: 'value-field' },
    descriptionField: { attribute: 'description-field' },
    disabledField: { attribute: 'disabled-field' },
    match: { reflect: true },
    ignoreDiacritics: { type: Boolean, attribute: 'ignore-diacritics' },
    closeOnSelect: { type: Boolean, attribute: 'close-on-select' },
    hideSelected: { type: Boolean, attribute: 'hide-selected' },
    serializeMode: { attribute: 'serialize-mode' },
    delimiter: {},
    noResultsText: { attribute: 'no-results-text' },
    groupBy: { attribute: 'group-by' },
    selectAll: { type: Boolean, attribute: 'select-all' },
    allowCreate: { type: Boolean, attribute: 'allow-create' },
    selectAllText: { attribute: 'select-all-text' },
    clearAllText: { attribute: 'clear-all-text' },
    highlight: { type: Boolean },
    virtualScroll: { type: Boolean, attribute: 'virtual-scroll' },
    itemHeight: { type: Number, attribute: 'item-height' },
    estimatedOptionHeight: {
      type: Number,
      attribute: 'estimated-option-height',
    },
    measureOptions: { type: Boolean, attribute: 'measure-options' },
    listHeight: { type: Number, attribute: 'list-height' },
    overscan: { type: Number },
    listScroll: { state: true },
    columnPath: { state: true },
    dataSource: { attribute: false },
    debounce: { type: Number },
    loadingText: { attribute: 'loading-text' },
    errorText: { attribute: 'error-text' },
    maxTagCount: { type: Number, attribute: 'max-tag-count' },
    overflowText: { attribute: 'overflow-text' },
    tagOverflow: { attribute: 'tag-overflow', reflect: true },
    tagVariant: { attribute: 'tag-variant', reflect: true },
    tagSize: { attribute: 'tag-size', reflect: true },
    tagShape: { attribute: 'tag-shape', reflect: true },
    tagColor: { attribute: 'tag-color', reflect: true },
    displayMode: { attribute: 'display-mode', reflect: true },
    countText: { attribute: 'count-text' },
    lockedValues: { attribute: false },
    beforeChange: { attribute: false },
    scrollOnOpen: { attribute: 'scroll-on-open' },
    restoreScroll: { type: Boolean, attribute: 'restore-scroll' },
    onTiming: { attribute: false },
    transformResponse: { attribute: false },
    sourceParams: { attribute: false },
    fetchOn: { attribute: 'fetch-on' },
    debugLog: { type: Boolean, attribute: 'debug-log' },
    offlineText: { attribute: 'offline-text' },
    totalTemplate: { attribute: 'total-template' },
    offline: { state: true },
    indicator: { reflect: true },
    optionIcon: { attribute: false },
    optionAvatar: { attribute: false },
    optionMeta: { attribute: false },
    disabledReason: { attribute: false },
    dividerAfter: { attribute: false },
    density: { reflect: true },
    textOverflow: { reflect: true, attribute: 'text-overflow' },
    stableOrder: { type: Boolean, attribute: 'stable-order' },
    selectedSort: { attribute: false },
    optionTemplate: { attribute: false },
    optionClass: { attribute: false },
    groupHeaderTemplate: { attribute: false },
    groupHeaderClass: { attribute: false },
    failedAvatars: { state: true },
    openOn: { attribute: false },
    applyMode: { reflect: true, attribute: 'apply-mode' },
    panelAnimation: {
      type: Boolean,
      reflect: true,
      attribute: 'panel-animation',
    },
    positionStrategy: { reflect: true, attribute: 'position-strategy' },
    widthMode: { reflect: true, attribute: 'width-mode' },
    panelVariant: { reflect: true, attribute: 'panel-variant' },
    fullscreenBreakpoint: { type: Number, attribute: 'fullscreen-breakpoint' },
    mobileVariant: { attribute: 'mobile-variant' },
    commands: { attribute: false },
    toolbar: { type: Boolean },
    bulkTemplates: { attribute: false },
    groupOrder: { attribute: false },
    optionSort: { attribute: false },
    selectedFirst: { type: Boolean, attribute: 'selected-first' },
    groupLimits: { attribute: false },
    treeData: { attribute: false },
    cascade: { type: Boolean },
    treeStrategy: { attribute: 'tree-strategy' },
    indentSize: { type: Number, attribute: 'indent-size' },
    groupHeaderHeight: { type: Number, attribute: 'group-header-height' },
    groupJumpKeys: { attribute: false },
    panelLayout: { attribute: 'panel-layout', reflect: true },
    columnWidth: { type: Number, attribute: 'column-width' },
    expandTrigger: { attribute: 'expand-trigger' },
    loadChildren: { attribute: false },
    loadingNodes: { state: true },
    failedNodes: { state: true },
    maxDepth: { type: Number, attribute: 'max-depth' },
    groups: { attribute: false },
    filterPlacement: { attribute: 'filter-placement' },
    createdBadge: { type: Boolean, attribute: 'created-badge' },
    createdBadgeText: { attribute: 'created-badge-text' },
    createRowPosition: { attribute: 'create-row-position' },
    createRowTemplate: { attribute: 'create-row-template' },
    hideCreateOnExact: { type: Boolean, attribute: 'hide-create-on-exact' },
    createdTick: { state: true },
    normalizeEntry: { attribute: false },
    validateEntry: { attribute: false },
    entryMinLength: { type: Number, attribute: 'entry-min-length' },
    entryMaxLength: { type: Number, attribute: 'entry-max-length' },
    entryPattern: { attribute: 'entry-pattern' },
    pasteDelimiters: { attribute: 'paste-delimiters' },
    createOption: { attribute: false },
    createHandler: { attribute: false },
    beforeCreate: { attribute: false },
    commitOnBlur: { type: Boolean, attribute: 'commit-on-blur' },
    backspaceEdit: { type: Boolean, attribute: 'backspace-edit' },
    outsideIgnore: { attribute: false },
    outsidePassThrough: {
      converter: { fromAttribute: (v: string | null) => v !== 'false' },
    },
    lockScroll: { type: Boolean, attribute: 'lock-scroll' },
    dragSelect: { type: Boolean, attribute: 'drag-select' },
    touchSlop: { type: Number, attribute: 'touch-slop' },
    longPressSelect: { type: Boolean, attribute: 'long-press-select' },
    longPressMs: { type: Number, attribute: 'long-press-ms' },
    optionHeight: { attribute: false },
    stickyGroupHeaders: {
      type: Boolean,
      attribute: 'sticky-group-headers',
      reflect: true,
    },
    selectionOrder: { type: String, attribute: 'selection-order' },
    loadThreshold: { type: Number, attribute: 'load-threshold' },
    hasMore: { type: Boolean, attribute: 'has-more' },
    totalCount: { type: Number, attribute: 'total-count' },
    pageCacheSize: { type: Number, attribute: 'page-cache-size' },
    pagingMode: { type: String, attribute: 'paging-mode' },
    minQueryLength: { type: Number, attribute: 'min-query-length' },
    resolveBatchSize: { type: Number, attribute: 'resolve-batch-size' },
    anchorOnUpdate: { type: Boolean, attribute: 'anchor-on-update' },
    filterWorker: { type: Boolean, attribute: 'filter-worker' },
    variant: { type: String, attribute: 'variant', reflect: true },
    labelPlacement: {
      type: String,
      attribute: 'label-placement',
      reflect: true,
    },
    helperText: { type: String, attribute: 'helper-text' },
    fullWidth: { type: Boolean, attribute: 'full-width', reflect: true },
    prefixText: { type: String, attribute: 'prefix-text' },
    suffixText: { type: String, attribute: 'suffix-text' },
    defaultValue: { attribute: false },
    classNames: { attribute: false },
    slotStyles: { attribute: false },
    unstyled: { type: Boolean, attribute: 'unstyled', reflect: true },
    size: { type: String, attribute: 'size', reflect: true },
    filterDuringComposition: {
      type: Boolean,
      attribute: 'filter-during-composition',
    },
    announcePoliteness: { type: String, attribute: 'announce-politeness' },
    messages: { attribute: false },
    bidiIsolation: { type: Boolean, attribute: 'bidi-isolation' },
    tagMaxWidth: { type: Number, attribute: 'tag-max-width' },
    truncate: { type: String, attribute: 'truncate' },
    inputDir: { type: String, attribute: 'input-dir' },
    searchDebounce: { type: Number, attribute: 'search-debounce' },
    searchMinLength: { type: Number, attribute: 'search-min-length' },
    scrollEndThreshold: { type: Number, attribute: 'scroll-end-threshold' },
    unifiedEvents: { type: Boolean, attribute: 'unified-events' },
    maxReentrantDepth: { type: Number, attribute: 'max-reentrant-depth' },
    beforeChangeTimeout: { type: Number, attribute: 'before-change-timeout' },
    persistence: { attribute: false },
    staleSelection: { type: String, attribute: 'stale-selection' },
    migrate: { attribute: false },
    machine: { attribute: false },
    loop: { type: Boolean, attribute: 'loop' },
    hydrated: { type: Boolean, attribute: 'hydrated', reflect: true },
    containment: { type: String, attribute: 'containment', reflect: true },
    perfMarks: { type: Boolean, attribute: 'perf-marks' },
    markPrefix: { type: String, attribute: 'mark-prefix' },
    devWarnings: { type: Boolean, attribute: 'dev-warnings' },
    emitPerItemEvents: { type: Boolean, attribute: 'emit-per-item-events' },
    coalesceChanges: { type: Boolean, attribute: 'coalesce-changes' },
    changeThrottleMs: { type: Number, attribute: 'change-throttle-ms' },
    prepareIndex: { type: String, attribute: 'prepare-index' },
    popupStrategy: { type: String, attribute: 'popup-strategy' },
    modules: { attribute: false },
    mobileBreakpoint: { type: Number, attribute: 'mobile-breakpoint' },
    breakpointSource: { type: String, attribute: 'breakpoint-source' },
    panelMode: { type: String, attribute: 'panel-mode' },
    mobilePanelMode: { type: String, attribute: 'mobile-panel-mode' },
    fullscreenThreshold: { type: Number, attribute: 'fullscreen-threshold' },
    mobileSearchAutofocus: {
      type: String,
      attribute: 'mobile-search-autofocus',
    },
    searchAutofocusThreshold: {
      type: Number,
      attribute: 'search-autofocus-threshold',
    },
    sheetSnapPoints: { attribute: false },
    sheetInitialSnap: { type: Number, attribute: 'sheet-initial-snap' },
    nativeFallback: { type: String, attribute: 'native-fallback' },
    keyboardAware: { type: Boolean, attribute: 'keyboard-aware' },
    respectSafeArea: { type: Boolean, attribute: 'respect-safe-area' },
    closeOnBack: { type: Boolean, attribute: 'close-on-back' },
    modalityAware: { type: Boolean, attribute: 'modality-aware' },
    compactPlaceholder: { type: String, attribute: 'compact-placeholder' },
    compactThreshold: { type: Number, attribute: 'compact-threshold' },
    fullscreenTitle: { type: String, attribute: 'fullscreen-title' },
    doneLabel: { type: String, attribute: 'done-label' },
    mobileFooter: { type: Boolean, attribute: 'mobile-footer' },
    animation: { type: String, attribute: 'animation' },
    animationDuration: { type: Number, attribute: 'animation-duration' },
    preserveStateOnResize: {
      type: Boolean,
      attribute: 'preserve-state-on-resize',
    },
    tapSlop: { type: Number, attribute: 'tap-slop' },
    pressDelay: { type: Number, attribute: 'press-delay' },
    renderMode: { type: String, attribute: 'render-mode' },
    sanitizer: { attribute: false },
    cspNonce: { type: String, attribute: 'csp-nonce' },
    strictData: { type: Boolean, attribute: 'strict-data' },
    labelFallback: { type: String, attribute: 'label-fallback' },
    maxSearchLength: { type: Number, attribute: 'max-search-length' },
    maxLabelLength: { type: Number, attribute: 'max-label-length' },
    maxOptions: { type: Number, attribute: 'max-options' },
    ignoreKeyRepeat: { type: Boolean, attribute: 'ignore-key-repeat' },
    requestTimeoutMs: { type: Number, attribute: 'request-timeout-ms' },
    validateResponse: { attribute: false },
    maxPasteTokens: { type: Number, attribute: 'max-paste-tokens' },
    validateCreate: { attribute: false },
    createNormalize: { type: Boolean, attribute: 'create-normalize' },
    diagnostics: { type: Boolean, attribute: 'diagnostics' },
    errorReporting: { type: String, attribute: 'error-reporting' },
    pseudoLocalize: { type: Boolean, attribute: 'pseudo-localize' },
    statusMessages: { type: Boolean, attribute: 'status-messages' },
    touchReorderDelay: { type: Number, attribute: 'touch-reorder-delay' },
    beforePointerSelect: { attribute: false },
    pinnedValues: { attribute: false },
    canReorder: { attribute: false },
    tagMenu: { type: Boolean, attribute: 'tag-menu' },
    touchTargets: { type: Boolean, reflect: true, attribute: 'touch-targets' },
    chevron: { type: Boolean },
    menuIndex: { state: true },
    selectionMode: { state: true },
    groupKeyboard: { type: Boolean, attribute: 'group-keyboard' },
    announceDelay: { type: Number, attribute: 'announce-delay' },
    reducedMotion: { attribute: 'reduced-motion', reflect: true },
    focusStrategy: { attribute: 'focus-strategy' },
    holdResults: { state: true },
    filterable: {
      converter: {
        fromAttribute: (v: string | null) => v !== 'false' && v !== null,
      },
    },
    pageSize: { type: Number, attribute: 'page-size' },
    wrapNavigation: { type: Boolean, attribute: 'wrap-navigation' },
    escapeClearsSelection: {
      type: Boolean,
      attribute: 'escape-clears-selection',
    },
    autoActivate: { type: Boolean, attribute: 'auto-activate' },
    typeAheadDelay: { type: Number, attribute: 'type-ahead-delay' },
    tabCommit: { attribute: 'tab-commit' },
    keyBindings: { attribute: false },
    keyAnnouncements: { attribute: false },
    keyHelp: { type: Boolean, attribute: 'key-help' },
    helpOpen: { state: true },
    createScope: { attribute: 'create-scope' },
    entryError: { state: true },
    filterMatcher: { attribute: false },
    filterFields: { attribute: false },
    filterSort: { type: Boolean, attribute: 'filter-sort' },
    filterLocale: { attribute: 'filter-locale' },
    optionsSource: { attribute: false },
    orphans: {},
    resolveValues: { attribute: false },
    unresolvedStrategy: { attribute: 'unresolved-strategy' },
    valueMode: { attribute: 'value-mode' },
    loadOn: { attribute: 'load-on' },
    normalizeOption: { attribute: false },
    filterMatchMode: { attribute: 'filter-match-mode' },
    filterMinLength: { type: Number, attribute: 'filter-min-length' },
    filterMaxResults: { type: Number, attribute: 'filter-max-results' },
    filterResetOn: { attribute: false },
    getOptionLabel: { attribute: false },
    getOptionValue: { attribute: false },
    optionKey: { attribute: false },
    valueEquals: { attribute: false },
    duplicatePolicy: { attribute: 'duplicate-policy' },
    isOptionEqual: { attribute: false },
    serialize: { attribute: false },
    parse: { attribute: false },
    lockedField: { attribute: 'locked-field' },
    tagTemplate: { attribute: false },
    tagColorOf: { attribute: false },
    clearable: { type: Boolean },
    reorderable: { type: Boolean },
    collapsibleGroups: { type: Boolean, attribute: 'collapsible-groups' },
    groupCount: { type: Boolean, attribute: 'group-count' },
    expanded: { state: true },
    focused: { state: true },
    locale: { reflect: true },
    open: { state: true },
    query: { state: true },
    tick: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        display: inline-block;
        position: relative;
        min-inline-size: 16rem;
      }
      :host([hidden]) {
        display: none;
      }
      :host [part='base'] {
        background: var(--war-multiselect-control-bg, var(--war-color-surface));
        border-color: var(
          --war-multiselect-control-border,
          var(--war-color-border)
        );
      }
      :host [part='listbox'] {
        background: var(--war-multiselect-panel-bg, var(--war-color-surface));
        border-color: var(
          --war-multiselect-panel-border,
          var(--war-color-border)
        );
        border-radius: var(
          --war-multiselect-panel-radius,
          var(--war-radius-md)
        );
      }
      :host [part~='option'][data-selected] {
        background: var(
          --war-multiselect-option-selected-bg,
          var(--war-color-surface-variant)
        );
      }
      :host([size='sm']) [part='base'] {
        min-block-size: 1.5rem;
        font-size: var(--war-font-size-sm);
      }
      :host([size='lg']) [part='base'] {
        min-block-size: 2.75rem;
        font-size: var(--war-font-size-lg, 1.125rem);
      }
      :host([unstyled]) [part]:not([part='spacer']):not([part='window']) {
        all: revert;
      }
      [part='chip-label'][data-truncate] {
        display: inline-block;
        max-inline-size: var(--war-ms-tag-max, none);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      :host([unstyled]) {
        display: inline-block;
      }
      :host([containment='layout']) [part='base'] {
        contain: layout;
      }
      :host([containment='strict']) [part='base'] {
        contain: strict;
      }
      :host([data-safe-area]) [part='listbox'] {
        padding-block-end: env(safe-area-inset-bottom, 0px);
        padding-block-start: env(safe-area-inset-top, 0px);
      }
      [part='native'] {
        inline-size: 100%;
        min-block-size: 2.75rem;
      }
      :host([full-width]) {
        display: block;
        inline-size: 100%;
      }
      :host([variant='filled']) [part='base'] {
        background: var(--war-color-surface-variant);
        border-color: transparent;
      }
      :host([variant='borderless']) [part='base'] {
        background: transparent;
        border-color: transparent;
      }
      :host([data-focused]) [part='base'] {
        outline: var(--war-focus-ring-width, 2px)
          var(--war-focus-ring-style, solid)
          var(
            --war-ms-focus-ring,
            var(--war-focus-ring-color, var(--war-color-focus-ring))
          );
        outline-offset: var(--war-focus-ring-offset, 1px);
      }
      :host([data-state='invalid']) [part='base'] {
        border-color: var(
          --war-ms-invalid-color,
          var(--war-multiselect-control-border-invalid, var(--war-color-danger))
        );
      }
      :host([disabled]) {
        opacity: var(--war-ms-disabled-opacity, 0.6);
      }
      [part='helper'],
      [part='prefix'],
      [part='suffix'] {
        font-size: var(--war-font-size-sm);
        opacity: 0.8;
      }
      [part='label'][data-placement='floating'] {
        position: absolute;
        inset-block-start: 0;
        inset-inline-start: var(--war-space-sm);
        transform: translateY(-50%);
        font-size: var(--war-font-size-sm);
      }
      [part='key-help'] {
        inline-size: 100%;
        padding: var(--war-space-sm);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        font-size: var(--war-font-size-sm);
      }
      [part='key-help'] dl {
        display: grid;
        grid-template-columns: 1fr auto;
        gap: var(--war-space-xs);
        margin: 0;
      }
      [part='key-help'] dd {
        margin: 0;
        font-family: monospace;
      }
      [part='listbox'] {
        overscroll-behavior: contain;
      }
      :host([reduced-motion='always']) *,
      :host([reduced-motion='always']) *::before,
      :host([reduced-motion='always']) *::after {
        animation: none !important;
        transition: none !important;
        scroll-behavior: auto !important;
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([reduced-motion='never'])) * {
          animation: none !important;
          transition: none !important;
          scroll-behavior: auto !important;
        }
      }
      [part='chip-label'] {
        overflow-wrap: anywhere;
      }
      [part='base'] {
        min-block-size: 2rem;
      }
      [part='option']:focus-visible,
      [part='overflow']:focus-visible,
      [part='chip-remove']:focus-visible,
      [part='bulk']:focus-visible,
      [part='chevron']:focus-visible {
        outline: 2px solid var(--war-color-focus-ring);
        outline-offset: 2px;
      }
      [part~='chip'][data-unresolved] {
        border-style: dashed;
        opacity: 0.8;
      }
      [part~='chip'][data-invalid] {
        outline: 2px solid var(--war-color-danger, currentColor);
      }
      [part='tag-menu'] {
        display: flex;
        flex-direction: column;
        inline-size: 100%;
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
      }
      [part='tag-menu-item'] {
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        padding: var(--war-space-xs) var(--war-space-sm);
        text-align: start;
        cursor: pointer;
      }
      :host([touch-targets]) [part='option'],
      :host([touch-targets]) [part='chevron'],
      :host([touch-targets]) [part='group-toggle'] {
        min-block-size: var(--war-touch-target, 2.75rem);
        min-inline-size: var(--war-touch-target, 2.75rem);
      }
      :host([touch-targets]) [part='chip-remove'],
      :host([touch-targets]) [part='clear'] {
        position: relative;
      }
      :host([touch-targets]) [part='chip-remove']::after,
      :host([touch-targets]) [part='clear']::after {
        content: '';
        position: absolute;
        inset-block: calc(var(--war-touch-target, 2.75rem) / -2);
        inset-inline: calc(var(--war-touch-target, 2.75rem) / -2);
      }
      :host([sticky-group-headers]) [part='group-label'] {
        position: sticky;
        inset-block-start: 0;
        z-index: 1;
        background: inherit;
      }
      [part='group-label'][data-active] {
        outline: 2px solid var(--war-color-focus-ring);
        outline-offset: -2px;
      }
      [part~='chip']:focus-visible {
        outline: 2px solid var(--war-color-focus-ring);
        outline-offset: 1px;
      }
      [part='base'] {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-xs);
        min-block-size: var(--war-control-block-size);
        padding: var(--war-space-xs) var(--war-control-padding-inline);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
      }
      :host([disabled]) [part='base'] {
        background: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
      }
      [part~='chip'] {
        --_bg: var(--war-color-secondary);
        --_fg: var(--war-color-on-secondary);
        --_soft: var(--war-color-surface-variant);
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-xs);
        padding-inline: var(--war-space-xs);
        border: var(--war-border-width) solid var(--_bg);
        border-radius: var(--war-radius-md);
        background: var(--_bg);
        color: var(--_fg);
        max-inline-size: 100%;
      }
      :host([tag-color='primary']) [part~='chip'],
      [part~='chip'][data-color='primary'] {
        --_bg: var(--war-color-primary);
        --_fg: var(--war-color-on-primary);
        --_soft: var(--war-color-primary-container);
      }
      :host([tag-color='success']) [part~='chip'],
      [part~='chip'][data-color='success'] {
        --_bg: var(--war-color-success);
        --_fg: var(--war-color-on-success);
        --_soft: var(--war-color-success-container);
      }
      :host([tag-color='warning']) [part~='chip'],
      [part~='chip'][data-color='warning'] {
        --_bg: var(--war-color-warning);
        --_fg: var(--war-color-on-warning);
        --_soft: var(--war-color-warning-container);
      }
      :host([tag-color='danger']) [part~='chip'],
      [part~='chip'][data-color='danger'] {
        --_bg: var(--war-color-danger);
        --_fg: var(--war-color-on-danger);
        --_soft: var(--war-color-danger-container);
      }
      :host([tag-color='info']) [part~='chip'],
      [part~='chip'][data-color='info'] {
        --_bg: var(--war-color-info);
        --_fg: var(--war-color-on-info);
        --_soft: var(--war-color-info-container);
      }
      :host([tag-variant='outlined']) [part~='chip'] {
        background: transparent;
        color: var(--war-color-on-surface);
        border-color: var(--_bg);
      }
      :host([tag-variant='soft']) [part~='chip'] {
        background: var(--_soft);
        color: var(--war-color-on-surface);
        border-color: var(--_soft);
      }
      :host([tag-size='sm']) [part~='chip'] {
        font-size: var(--war-font-size-sm);
      }
      :host([tag-size='lg']) [part~='chip'] {
        font-size: var(--war-font-size-lg, 1.125rem);
        padding-block: var(--war-space-xs);
      }
      :host([tag-shape='pill']) [part~='chip'] {
        border-radius: 999px;
        padding-inline: var(--war-space-sm);
      }
      :host([tag-shape='square']) [part~='chip'] {
        border-radius: 0;
      }
      [part='toolbar'] {
        display: flex;
        gap: var(--war-space-xs);
        inline-size: 100%;
        align-items: center;
      }
      [part='toolbar-command'] {
        font: inherit;
        color: inherit;
        background: none;
        border: 0;
        cursor: pointer;
      }
      :host([panel-animation]) [part='listbox'] {
        animation: war-ms-open var(--war-ms-panel-duration, 150ms) ease-out;
      }
      @keyframes war-ms-open {
        from {
          opacity: 0;
          transform: scale(0.98);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host([panel-animation]) [part='listbox'] {
          animation: none;
        }
      }
      :host([position-strategy='fixed']) [part='listbox'] {
        position: fixed;
      }
      [part='listbox'] {
        z-index: var(--war-ms-panel-z, auto);
      }
      :host([width-mode='content']) [part='listbox'] {
        inline-size: max-content;
        min-inline-size: var(--war-ms-panel-min-width, 0);
        max-inline-size: var(--war-ms-panel-max-width, none);
      }
      :host([width-mode='fixed']) [part='listbox'] {
        inline-size: var(--war-ms-panel-width, 20rem);
      }
      :host([panel-variant='fullscreen']) [part='listbox'] {
        position: fixed;
        inset: 0;
        max-block-size: none;
        block-size: 100dvh;
      }
      :host([panel-variant='sheet']) [part='listbox'] {
        position: fixed;
        inset-inline: 0;
        inset-block-end: 0;
        max-block-size: 60dvh;
      }
      :host([density='compact']) [part~='option'] {
        padding-block: var(--war-ms-option-padding-block, 0.125rem);
      }
      [part~='option'] {
        display: flex;
        align-items: center;
        gap: var(--war-ms-option-gap, var(--war-space-xs));
        padding-inline: var(
          --war-ms-option-padding-inline,
          var(--war-control-padding-inline)
        );
      }
      [part~='option'][data-selected] {
        font-weight: var(--war-ms-option-selected-weight, 600);
      }
      :host([text-overflow='truncate']) [part='option-label'] {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        min-inline-size: 0;
      }
      :host([text-overflow='wrap']) [part='option-label'] {
        white-space: normal;
        overflow-wrap: anywhere;
      }
      [part='option-meta'] {
        margin-inline-start: auto;
        font-size: 0.8em;
      }
      [part='description'] {
        color: var(--war-ms-description-color, inherit);
        opacity: 0.8;
      }
      [part~='indicator-checkbox'] {
        inline-size: 1em;
        block-size: 1em;
        border: 1px solid currentcolor;
        flex: none;
      }
      [part~='option'][data-selected] [part~='indicator-checkbox'] {
        background: currentcolor;
      }
      [part~='avatar'] {
        inline-size: 1.5em;
        block-size: 1.5em;
        border-radius: 50%;
        flex: none;
        display: inline-grid;
        place-items: center;
        font-size: 0.7em;
        border: 1px solid currentcolor;
      }
      [part='divider'] {
        border-block-start: var(--war-ms-divider-width, 1px) solid currentcolor;
        opacity: 0.3;
        margin-block: var(--war-space-xs);
      }
      [part='divider-label'] {
        font-size: 0.75em;
      }
      @media (forced-colors: active) {
        [part~='option-active'] {
          outline: 2px solid;
        }
        [part~='option'][data-selected] {
          text-decoration: underline;
        }
        [part='divider'] {
          opacity: 1;
        }
      }
      [part='chip-spinner'] {
        inline-size: 0.8em;
        block-size: 0.8em;
        border: 2px solid currentcolor;
        border-inline-end-color: transparent;
        border-radius: 50%;
        animation: war-ms-spin 0.8s linear infinite;
      }
      @media (prefers-reduced-motion: reduce) {
        [part='chip-spinner'] {
          animation: none;
        }
      }
      @keyframes war-ms-spin {
        to {
          transform: rotate(360deg);
        }
      }
      [part='chip-badge'] {
        font-size: 0.75em;
        opacity: 0.8;
        text-transform: uppercase;
      }
      [part~='chip-failed'] {
        border: 1px dashed currentcolor;
      }
      [part='chip-retry'],
      [part='chip-dismiss'],
      [part='create-row'] {
        font: inherit;
        color: inherit;
        background: none;
        border: 0;
        cursor: pointer;
      }
      [part='create-row'] {
        display: block;
        inline-size: 100%;
        text-align: start;
        padding: var(--war-space-xs) var(--war-control-padding-inline);
      }
      [part='entry-error'] {
        font-size: 0.8em;
      }
      [part~='chip-locked'] {
        opacity: 0.85;
      }
      [part~='chip'][draggable='true'] {
        cursor: grab;
      }
      [part~='chip'][data-dragging] {
        opacity: 0.4;
      }
      [part~='chip'][data-drop] {
        outline: 2px solid var(--war-color-focus-ring);
      }
      [part='chip-label'] {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        max-inline-size: var(--war-multi-select-tag-max-width, none);
      }
      :host([tag-overflow='scroll']) [part='base'] {
        flex-wrap: nowrap;
        overflow-x: auto;
      }
      :host([tag-overflow='scroll']) [part~='chip'] {
        flex: none;
      }
      [part='overflow'],
      [part='clear'],
      [part='group-toggle'] {
        border: 0;
        background: transparent;
        color: var(--war-color-primary);
        font: inherit;
        cursor: pointer;
      }
      [part='group-label'] {
        position: sticky;
        inset-block-start: 0;
        background: var(--war-color-surface);
        display: flex;
        align-items: center;
        gap: var(--war-space-xs);
      }
      [part='group-badge'] {
        margin-inline-start: auto;
        font-weight: normal;
      }
      [part='chip-remove'] {
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;
      }
      [part='input'] {
        flex: 1;
        min-inline-size: 6rem;
        border: 0;
        outline: none;
        background: transparent;
        color: inherit;
        font: inherit;
      }
      [part='listbox'] {
        position: absolute;
        inset-inline: 0;
        z-index: 10;
        margin-block-start: var(--war-space-xs);
        max-block-size: var(--war-multi-select-max-height, 16rem);
        overflow-y: auto;
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        box-shadow: var(--war-elevation-md);
      }
      [part='listbox'][hidden] {
        display: none;
      }
      [part='spacer'] {
        inline-size: 100%;
      }
      [part~='option'] {
        padding: var(--war-space-xs) var(--war-control-padding-inline);
        cursor: pointer;
      }
      [part~='option-active'] {
        background: var(--war-color-primary);
        color: var(--war-color-on-primary);
      }
      [part~='option'][aria-selected='true'] {
        font-weight: var(--war-font-weight-semibold);
      }
      [part~='option'][aria-disabled='true'] {
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      [part='description'] {
        display: block;
        font-size: var(--war-font-size-sm);
        opacity: 0.8;
      }
      [part='match'] {
        background: transparent;
        color: inherit;
        font-weight: var(--war-font-weight-semibold);
        text-decoration: underline;
      }
      [part='group-label'] {
        padding: var(--war-space-xs) var(--war-control-padding-inline);
        font-size: var(--war-font-size-sm);
        font-weight: var(--war-font-weight-semibold);
        opacity: 0.8;
      }
      [part='empty'] {
        padding: var(--war-space-xs) var(--war-control-padding-inline);
        font-style: italic;
      }
      [part='status'] {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
    `,
  ];

  declare options: readonly unknown[] | MultiSelectOptionsInput;
  /** Context handed to an options factory (F16). */
  optionsContext: Record<string, unknown> = {};
  declare value: readonly unknown[];
  declare placeholder: string;
  declare label: string;
  declare name: string;
  declare disabled: boolean;
  declare readonly: boolean;
  declare required: boolean;
  /** When errors first become visible: change, blur or submit. */
  declare validateOn: MultiSelectValidateOn;
  /** When errors update once shown. */
  declare revalidateOn: MultiSelectValidateOn;
  declare showErrors: boolean;
  declare errorPlacement: 'below' | 'none';
  /** Per-rule message overrides (required, min, max, orphan, or custom keys). */
  declare errorMessages: Record<string, string> | undefined;
  declare validators: MultiSelectValidator[];
  /** Outside values the validators read; a change re-runs them (A15-F15). */
  declare validateDeps: readonly unknown[] | undefined;
  /** Sibling form values handed to validators, merged over the form's own. */
  declare siblings: Readonly<Record<string, unknown>> | undefined;
  declare asyncValidators: MultiSelectAsyncValidator[];
  touched = false;
  private submitted = false;
  private shownError = false;
  private serverIssues: MultiSelectIssue[] = [];
  private asyncIssues: MultiSelectIssue[] = [];
  private readonly asyncRunner = new MultiSelectAsyncRunner();
  declare maxSelected: number | undefined;
  declare minSelected: number | undefined;
  declare textField: string | undefined;
  declare valueField: string | undefined;
  declare descriptionField: string | undefined;
  declare disabledField: string | undefined;
  declare match: import('@warlockcode/warui-core').SearchStrategy;
  declare ignoreDiacritics: boolean;
  declare closeOnSelect: boolean;
  declare hideSelected: boolean;
  declare serializeMode: import('@warlockcode/warui-core').MultiSerializeMode;
  declare delimiter: string;
  declare noResultsText: string;
  declare groupBy:
    string | ((item: unknown) => string | null | undefined) | undefined;
  declare highlight: boolean;
  declare virtualScroll: boolean;
  declare itemHeight: number;
  /** Row height assumed before a row is measured; defaults to itemHeight (A09-F25). */
  declare estimatedOptionHeight: number | undefined;
  /** Measure rendered rows so variable-height options virtualize without jumps. */
  declare measureOptions: boolean;
  private axisCache: { key: string; axis: VirtualAxis } | undefined;
  declare listHeight: number;
  declare overscan: number;
  declare private listScroll: number;
  declare private columnPath: unknown[];
  declare selectAll: boolean;
  declare allowCreate: boolean;
  declare selectAllText: string;
  declare clearAllText: string;
  /** Function that loads options for the typed text. When set, `options` is ignored. */
  declare dataSource:
    import('@warlockcode/warui-core').DataSourceFn<unknown> | undefined;
  declare debounce: number;
  declare loadingText: string;
  declare errorText: string;
  declare maxTagCount: number | undefined;
  declare overflowText: string;
  declare tagOverflow: 'wrap' | 'scroll' | 'collapse';
  declare tagVariant: 'filled' | 'outlined' | 'soft';
  declare tagSize: 'sm' | 'md' | 'lg';
  declare tagShape: 'rounded' | 'pill' | 'square';
  declare tagColor: string;
  declare displayMode: 'tags' | 'text' | 'count';
  declare countText: string;
  /** Values the user cannot remove. */
  declare lockedValues: readonly unknown[];
  /** 'startsWith' keeps only options whose label begins with the query. */
  declare filterMatchMode: 'default' | 'startsWith';
  /** Filtering waits until the query has this many characters. */
  declare filterMinLength: number;
  /** Caps rendered matches; 0 means no cap. */
  declare filterMaxResults: number;
  /** When the query clears: close (default), select, never. */
  declare filterResetOn: readonly ('close' | 'select' | 'never')[];
  /** Matches hidden by filterMaxResults. */
  hiddenResultCount = 0;
  /** What happens to selected values missing after the options change. */
  declare orphans: 'keep' | 'drop' | 'flag';
  /** Looks up labels for selected values that are not loaded (A10-F20). */
  declare resolveValues: MultiSelectResolveValues | undefined;
  /** What to do with ids the resolver reports missing: keep, flag or drop. */
  declare unresolvedStrategy: MultiSelectUnresolvedStrategy;
  /** Selected values that could not be resolved, with the reason. */
  unresolved: ReadonlyMap<unknown, MultiSelectUnresolvedReason> = new Map();
  /** 'value' emits resolved values; 'option' emits the original option objects in `options` of the change event. */
  declare valueMode: 'value' | 'option';
  /** When an options factory first runs. */
  declare loadOn: 'immediate' | 'open' | 'focus';
  /** Transforms each raw item before the option model sees it. */
  declare normalizeOption: ((raw: unknown) => unknown) | undefined;
  /** Raw items normalizeOption rejected (returned null or undefined). */
  invalidOptions: readonly unknown[] = [];
  private loaded = false;
  /** Unified adapter (load/subscribe) that feeds options live. */
  declare optionsSource: MultiSelectDataSource | undefined;
  private sourceOff: (() => void) | undefined;
  /** Custom predicate (query, option item, label) replacing the built-in match. */
  declare filterMatcher:
    ((query: string, option: unknown, label: string) => boolean) | undefined;
  /** Option object fields searched in addition to the label. */
  declare filterFields: readonly string[];
  /** Orders matches by relevance tier instead of source order. */
  declare filterSort: boolean;
  /** Locale used for case folding in the extra match modes. */
  declare filterLocale: string;
  /** Transforms typed text before validation (trim, lowercase, NFC). */
  declare normalizeEntry: ((raw: string) => string) | undefined;
  /** Returns an error message (or false) to reject a normalized entry. */
  declare validateEntry:
    ((text: string) => string | boolean | void) | undefined;
  declare entryMinLength: number | undefined;
  declare entryMaxLength: number | undefined;
  declare entryPattern: string | undefined;
  /** Characters that split pasted text (default newline, comma, tab, semicolon). */
  declare pasteDelimiters: string | undefined;
  /** Turns created text into the committed value (for example an object). */
  declare createOption: ((text: string) => unknown) | undefined;
  /** Async persistence hook; the chip is optimistic and rolled back on rejection. */
  declare createHandler:
    ((value: unknown, signal: AbortSignal) => unknown) | undefined;
  /** Return false to cancel a creation, or a string to replace its text. */
  declare beforeCreate: ((text: string) => boolean | string | void) | undefined;
  declare commitOnBlur: boolean;
  /** Backspace on empty input moves the last chip back to text instead of removing it. */
  declare backspaceEdit: boolean;
  /** Elements or selectors whose presses do not dismiss the panel (A13-F16). */
  declare outsideIgnore: readonly (string | Element)[] | undefined;
  /** When false the press that dismisses the panel does not reach the element below (A13-F15). */
  declare outsidePassThrough: boolean;
  /** Prevents page scroll while the panel is open, compensating for the scrollbar (A13-F19). */
  declare lockScroll: boolean;
  /** Pressing an option and dragging over others paints the first toggle result (A13-F06). */
  declare dragSelect: boolean;
  /** Pixels a finger may move before a tap becomes a scroll (A13-F09). */
  declare touchSlop: number;
  /** Touch: tap picks one option and closes; a long-press starts multi-selection (A13-F10). */
  declare longPressSelect: boolean;
  /** Milliseconds of a long-press (A13-F10, F11). */
  declare longPressMs: number;
  /** Hold time before a touch pointer lifts a tag for reordering (A13-F13). */
  declare touchReorderDelay: number;
  /** Per-option height in px used instead of measuring (A11-F03); needs measureOptions. */
  declare optionHeight: ((label: string, index: number) => number) | undefined;
  /** Pins the current group header while scrolling (A11-F04). */
  declare stickyGroupHeaders: boolean;
  /** Order of the committed value: insertion or option order (A11-F08). */
  declare selectionOrder: 'insertion' | 'option';
  /** Rows from the loaded end that trigger load-more (A11-F10). */
  declare loadThreshold: number;
  /** Whether the source has more rows to load (A11-F10). */
  declare hasMore: boolean;
  /** Known total rows of a remote list (A11-F10). */
  declare totalCount: number | undefined;
  /** Pages kept loaded before the least recent is evicted (A11-F11). */
  declare pageCacheSize: number;
  /** How remote pages are requested (A11-F11). */
  declare pagingMode: 'sequential' | 'random';
  /** Shortest query that reaches the data source (A11-F12). */
  declare minQueryLength: number;
  /** Missing values resolved per request (A11-F16). */
  declare resolveBatchSize: number;
  /** Keeps the first visible row in place when options change (A11-F22). */
  declare anchorOnUpdate: boolean;
  /** Filters large lists in time slices off the input path (A11-F14). */
  declare filterWorker: boolean;
  /** Surface of the field (A16-F05). */
  declare variant: 'outlined' | 'filled' | 'borderless';
  /** Where the visible label sits (A16-F08). */
  declare labelPlacement: 'top' | 'floating' | 'inline';
  /** Text under the field, replaced by the error (A16-F09). */
  declare helperText: string;
  /** Fills the container width (A16-F14). */
  declare fullWidth: boolean;
  /** Text or glyph before the chips (A16-F12). */
  declare prefixText: string;
  /** Text or glyph after the input (A16-F12). */
  declare suffixText: string;
  /** Value restored by resetToDefault() and form reset (A16-F24). */
  declare defaultValue: readonly unknown[] | undefined;
  /** Extra classes per slot, static or state-aware (A17-F14, F16). */
  declare classNames:
    | Readonly<Record<string, MultiSelectSlotValue<MultiSelectSlotState>>>
    | undefined;
  /** Style declarations per slot (A17-F15). */
  declare slotStyles:
    Readonly<Record<string, Readonly<Record<string, string>>>> | undefined;
  /** Drops the built-in look so only structure remains (A17-F19). */
  declare unstyled: boolean;
  /** Height and type scale (A17-F09). */
  declare size: 'sm' | 'md' | 'lg';
  /** Filter while an IME composition is open (A18-F11). */
  declare filterDuringComposition: boolean;
  /** aria-live level of the status region (A18-F07). */
  declare announcePoliteness: 'polite' | 'assertive';
  /** Overrides for announcement texts, with {name} placeholders (A18-F07). */
  declare messages: Readonly<Record<string, string>> | undefined;
  /** Wraps chip labels in bdi so mixed-direction text cannot reorder neighbours (A18-F17). */
  declare bidiIsolation: boolean;
  /** Maximum chip label width in px; 0 means unlimited (A18-F18). */
  declare tagMaxWidth: number;
  /** How a long chip label is cut (A18-F18). */
  declare truncate: 'end' | 'middle' | 'none';
  /** Direction of the typed text (A18-F19). */
  declare inputDir: 'auto' | 'inherit';
  /** Milliseconds before the search event fires (A19-F10). */
  declare searchDebounce: number;
  /** Shortest query that fires search (A19-F10). */
  declare searchMinLength: number;
  /** Pixels from the list end that fire scroll-end (A19-F17). */
  declare scrollEndThreshold: number;
  /** Also dispatch war-event with a common envelope for every event (A19-F03). */
  declare unifiedEvents: boolean;
  /** Nested change events allowed before reentrancy-error (A19-F26). */
  declare maxReentrantDepth: number;
  /** Milliseconds an async confirmation may take (A19-F06). */
  declare beforeChangeTimeout: number;
  /** Where and how the state survives a reload (A20-F19). */
  declare persistence:
    | {
        adapter: MultiSelectStorage;
        key: string;
        fields?: readonly string[];
        ttl?: number;
      }
    | undefined;
  /** What refresh() does with selected values the data no longer has (A20-F12). */
  declare staleSelection: 'keep' | 'flag' | 'remove';
  /** Upgrades older snapshots in setState (A20-F18). */
  declare migrate:
    | ((from: number, snapshot: MultiSelectSnapshot) => MultiSelectSnapshot)
    | undefined;
  /** Shared headless machine this field reports to (A20-F27). */
  declare machine: MultiSelectMachine | undefined;
  /** moveActive wraps at the ends (A20-F11). */
  declare loop: boolean;
  /** Set once the field has rendered on the client (A21-F18). */
  declare hydrated: boolean;
  /** CSS containment of the field (A22-F09). */
  declare containment: 'none' | 'layout' | 'strict';
  /** Records performance marks and measures for open, filter and change (A22-F20). */
  declare perfMarks: boolean;
  /** Prefix of the performance mark names (A22-F20). */
  declare markPrefix: string;
  /** Lists performance advisories for the current configuration (A22-F21). */
  declare devWarnings: boolean;
  /** Also emit tag-add and tag-remove per changed value (A22-F14). */
  declare emitPerItemEvents: boolean;
  /** Merges rapid changes into one event after changeThrottleMs (A22-F15). */
  declare coalesceChanges: boolean;
  /** Window used by coalesceChanges (A22-F15). */
  declare changeThrottleMs: number;
  /** When the search index is warmed up (A22-F16). */
  declare prepareIndex: 'eager' | 'idle' | 'lazy';
  /** How the popup is created and kept (A22-F19). */
  declare popupStrategy: 'lazy' | 'eager' | 'keepAlive';
  /** Loaders of optional modules fetched on demand (A22-F05). */
  declare modules: Readonly<Record<string, () => Promise<unknown>>> | undefined;
  /** Width at or below which the field counts as mobile (A23-F01). */
  declare mobileBreakpoint: number;
  /** What the breakpoint is measured against (A23-F01). */
  declare breakpointSource: 'viewport' | 'container';
  /** Dropdown, sheet or fullscreen, or auto (A23-F06). */
  declare panelMode: 'auto' | MultiSelectPanelMode;
  /** Mode auto picks on mobile (A23-F06). */
  declare mobilePanelMode: MultiSelectPanelMode;
  /** Option count above which auto goes fullscreen on mobile (A23-F06). */
  declare fullscreenThreshold: number;
  /** Whether opening focuses the search on mobile (A23-F11). */
  declare mobileSearchAutofocus: 'always' | 'never' | 'auto';
  /** Option count from which auto focuses the search (A23-F11). */
  declare searchAutofocusThreshold: number;
  /** Sheet heights as viewport fractions (A23-F07). */
  declare sheetSnapPoints: readonly number[];
  /** Index of the snap point the sheet opens at (A23-F07). */
  declare sheetInitialSnap: number;
  /** Use a native multiple select (A23-F15). */
  declare nativeFallback: 'never' | 'mobile' | 'always';
  /** Keeps the panel above the on-screen keyboard (A23-F10). */
  declare keyboardAware: boolean;
  /** Pads the panel by the device safe-area insets (A23-F12). */
  declare respectSafeArea: boolean;
  /** The browser Back action closes the panel (A23-F14). */
  declare closeOnBack: boolean;
  /** Resolves the panel mode from the last input modality (A23-F24). */
  declare modalityAware: boolean;
  /** Shorter placeholder for narrow fields (A23-F20). */
  declare compactPlaceholder: string;
  /** Width under which the compact placeholder shows (A23-F20). */
  declare compactThreshold: number;
  /** Title of the fullscreen panel header (A23-F08). */
  declare fullscreenTitle: string;
  /** Label of the fullscreen Done action (A23-F08). */
  declare doneLabel: string;
  /** Sticky footer with Clear and Apply in the panel (A23-F19). */
  declare mobileFooter: boolean;
  /** Panel animation, auto follows reduced motion (A23-F21). */
  declare animation: 'auto' | 'full' | 'fade' | 'none';
  /** Panel animation length in ms (A23-F21). */
  declare animationDuration: number;
  /** Keeps staged selection and scroll through resize and rotation (A23-F17). */
  declare preserveStateOnResize: boolean;
  /** Movement in px under which a touch is a tap (A23-F18). */
  declare tapSlop: number;
  /** Milliseconds a touch must stay down to count (A23-F18). */
  declare pressDelay: number;
  /** Whether templates produce text or sanitized HTML (A24-F05). */
  declare renderMode: 'text' | 'html';
  /** Required to use renderMode html (A24-F05). */
  declare sanitizer: ((html: string) => string) | undefined;
  /** Nonce for stylesheets the field injects (A24-F08). */
  declare cspNonce: string;
  /** Treat malformed data as an error instead of repairing it (A24-F09). */
  declare strictData: boolean;
  /** What shows when an option has no label (A24-F11). */
  declare labelFallback: 'value' | 'placeholder' | 'skip';
  /** Longest search text accepted; 0 is unlimited (A24-F13). */
  declare maxSearchLength: number;
  /** Longest option label shown; 0 is unlimited (A24-F13). */
  declare maxLabelLength: number;
  /** Most options accepted; 0 is unlimited (A24-F13). */
  declare maxOptions: number;
  /** Ignores repeated keydown events from a held key (A24-F16). */
  declare ignoreKeyRepeat: boolean;
  /** Remote requests time out after this many ms; 0 is never (A24-F20). */
  declare requestTimeoutMs: number;
  /** Checks a remote response before it is used (A24-F21). */
  declare validateResponse: ((response: unknown) => boolean) | undefined;
  /** Most values taken from one paste (A24-F22). */
  declare maxPasteTokens: number;
  /** Accepts, rejects or rewrites created text (A24-F23). */
  declare validateCreate: ((text: string) => boolean | string) | undefined;
  /** NFC-normalizes created text and strips control characters (A24-F23). */
  declare createNormalize: boolean;
  /** Emits security-warning events for risky configuration (A24-F26). */
  declare diagnostics: boolean;
  /** How often a throwing callback is reported (A24-F25). */
  declare errorReporting: 'once' | 'every' | 'silent';
  /** Shows built-in texts pseudo-localized to expose clipping (A25-F16). */
  declare pseudoLocalize: boolean;
  /** Whether selection changes are announced through the status region (A26-F08). */
  declare statusMessages: boolean;
  private touchLift = -1;
  private readonly touchTimer = new MultiSelectLongPress();
  /** Pointer hook that can veto a pending selection by returning false (A13-F24). */
  declare beforePointerSelect:
    ((ctx: MultiSelectPointerContext) => boolean | void) | undefined;
  /** Tags that stay where they are and cannot be dragged (A13-F14). */
  declare pinnedValues: readonly unknown[];
  /** Application validator for a reorder drop (A13-F14). */
  declare canReorder:
    | ((from: number, to: number, values: readonly unknown[]) => boolean)
    | undefined;
  /** Right-click or long-press on a tag opens Remove, Move to start, Move to end and Pin (A13-F11). */
  declare tagMenu: boolean;
  /** Minimum touch target sizes for options and tag controls (A13-F08). */
  declare touchTargets: boolean;
  /** Shows a chevron that opens and closes the panel (A13-F02). */
  declare chevron: boolean;
  declare private menuIndex: number;
  declare private selectionMode: boolean;
  /** Group headers become keyboard stops; Enter or Space toggles the whole group (A12-F20). */
  declare groupKeyboard: boolean;
  /** Milliseconds the result-count announcement waits after typing stops (A14-F11). */
  declare announceDelay: number;
  /** auto follows prefers-reduced-motion; always or never overrides it (A14-F20). */
  declare reducedMotion: 'auto' | 'always' | 'never';
  /** activedescendant keeps focus on the input; roving moves focus onto the options (A14-F06). */
  declare focusStrategy: 'activedescendant' | 'roving';
  declare private holdResults: boolean;
  /** When false the input is read-only and typing jumps between options (A12-F15). */
  declare filterable: boolean;
  /** Options a PageUp or PageDown press moves; 0 uses the visible rows (A12-F04). */
  declare pageSize: number;
  /** Down on the last option goes to the first, Up on the first to the last (A12-F07). */
  declare wrapNavigation: boolean;
  /** A third Escape, after closing and clearing the text, clears the selection (A12-F08). */
  declare escapeClearsSelection: boolean;
  /** Typing in the filter moves the active option to the first match (A12-F16). */
  declare autoActivate: boolean;
  /** Milliseconds of silence after which the type-ahead buffer resets (A12-F15). */
  declare typeAheadDelay: number;
  /** Tab with an active option: none, select it, or create from the typed text (A12-F19). */
  declare tabCommit: 'none' | 'select' | 'create';
  /** Action name to key chords overriding the defaults, such as `Mod+Shift+A` (A12-F27). */
  declare keyBindings: MultiSelectKeyBindings | undefined;
  /** Templates for the live-region messages of keyboard actions (A12-F25). */
  declare keyAnnouncements:
    Partial<Record<MultiSelectKeyMessageKey, string>> | undefined;
  /** Shift+? opens a list of the active shortcuts (A12-F28). */
  declare keyHelp: boolean;
  declare private helpOpen: boolean;
  /** selection (default), options (append for this session) or emit (host persists). */
  declare createScope: 'selection' | 'options' | 'emit';
  declare entryError: string;
  /** Values whose createHandler has not settled. */
  pendingValues: ReadonlySet<unknown> = new Set();
  /** Entries whose createHandler failed and can be retried. */
  failedEntries: readonly string[] = [];
  /** Result of the last bulk paste. */
  lastPasteSummary: MultiSelectPasteSummary | undefined;
  private readonly pendingControllers = new Map<unknown, AbortController>();
  /** Marks chips created in this session with a badge. */
  declare createdBadge: boolean;
  declare createdBadgeText: string;
  /** Where the Create row sits in the list. */
  declare createRowPosition: 'first' | 'last';
  /** Label of the Create row; {text} is the typed text. */
  declare createRowTemplate: string;
  /** Hide the Create row when the typed text equals an existing option. */
  declare hideCreateOnExact: boolean;
  declare createdTick: number;
  /** Values created (not picked from options) in this session. */
  createdValues: ReadonlySet<unknown> = new Set();
  /** Group ids, order and disabled state defined apart from the options. */
  declare groups: readonly MultiSelectGroupDef[];
  /** 'input' types inline in the chip field; 'panel' adds a search box in the panel. */
  declare filterPlacement: 'input' | 'panel';
  declare groupOrder: MultiSelectGroupOrder;
  /** Comparator for options inside a group. */
  declare optionSort: ((a: unknown, b: unknown) => number) | undefined;
  /** Float selected options to the top of their group. */
  declare selectedFirst: boolean;
  /** Per-group maximum selected count, by group key. */
  declare groupLimits: Readonly<Record<string, number>>;
  /** Hierarchy for tree selection (selection holds leaf ids). */
  declare treeData: readonly MultiSelectNode[];
  /** Checking a parent checks its descendants. */
  declare cascade: boolean;
  declare treeStrategy: MultiSelectTreeStrategy;
  /** Left padding per tree level in px. */
  declare indentSize: number;
  /** Height of a group header row in px, used to place groups in a long list. */
  declare groupHeaderHeight: number;
  /** Keys that jump to the previous and next group; off when undefined. */
  declare groupJumpKeys: readonly [string, string] | undefined;
  /** Panel layout of a tree: one indented list or cascading columns. */
  declare panelLayout: 'list' | 'columns';
  /** Width of one cascading column in px. */
  declare columnWidth: number;
  /** What opens the next column: click or hover. */
  declare expandTrigger: MultiSelectExpandTrigger;
  /** Loads the children of a tree node on first expand. */
  declare loadChildren:
    | ((node: MultiSelectNode) => Promise<readonly MultiSelectNode[]>)
    | undefined;
  /** Ids of nodes whose children are loading. */
  declare loadingNodes: ReadonlySet<unknown>;
  /** Ids of nodes whose last child load failed. */
  declare failedNodes: ReadonlySet<unknown>;
  /** Deepest tree level that is shown; deeper children are cut. */
  declare maxDepth: number;
  /** Custom bulk commands shown in the toolbar. */
  declare commands: readonly MultiSelectCommand[];
  /** Show a toolbar with the selection count and commands when anything is selected. */
  declare toolbar: boolean;
  /** Plural templates for the toolbar count ({n}). */
  declare bulkTemplates: MultiSelectBulkTemplates;
  /** Which interactions open the panel. */
  declare openOn: readonly ('click' | 'focus' | 'type')[];
  /** deferred keeps changes as a draft until apply(). */
  declare applyMode: 'immediate' | 'deferred';
  /** Fade/scale the panel in (off under prefers-reduced-motion). */
  declare panelAnimation: boolean;
  declare positionStrategy: 'absolute' | 'fixed';
  declare widthMode: MsWidthMode;
  /** Resolved presentation: dropdown, fullscreen or sheet (set from the breakpoint). */
  declare panelVariant: MsPanelVariant;
  declare fullscreenBreakpoint: number;
  declare mobileVariant: 'fullscreen' | 'sheet';
  private draftBase: readonly unknown[] | undefined;
  /** checkbox, check or none (selection shown by the row state). */
  declare indicator: 'checkbox' | 'check' | 'none';
  declare optionIcon: ((item: unknown) => string | undefined) | undefined;
  /** Image URL per option; initials are drawn when it is missing or fails. */
  declare optionAvatar: ((item: unknown) => string | undefined) | undefined;
  declare optionMeta: ((item: unknown) => string | undefined) | undefined;
  declare disabledReason: ((item: unknown) => string | undefined) | undefined;
  /** Divider after an option: true for a plain rule, a string for a labeled one. */
  declare dividerAfter:
    | ((item: unknown, index: number) => boolean | string | undefined)
    | undefined;
  declare density: 'compact' | 'comfortable';
  declare textOverflow: 'truncate' | 'wrap';
  /** Keep option order frozen while the panel is open (selected-first snapshots at open). */
  declare stableOrder: boolean;
  /** Order of selected values: insertion, options, alpha or a comparator. */
  declare selectedSort: MultiSelectSelectedSort<unknown>;
  /** Replaces the row content; the element keeps role, state and indicator. */
  declare optionTemplate:
    ((ctx: MultiSelectOptionContext) => unknown) | undefined;
  /** Replaces the label of a group header; the header keeps its role, toggle and badge. */
  declare groupHeaderTemplate:
    ((ctx: MultiSelectGroupHeaderContext) => unknown) | undefined;
  /** Extra class on a group header, by group key. */
  declare groupHeaderClass: ((key: string) => string | undefined) | undefined;
  declare optionClass: ((item: unknown) => string | undefined) | undefined;
  declare failedAvatars: ReadonlySet<string>;
  private openSnapshot: ReadonlySet<unknown> | undefined;
  /** Maps any server response to an array or {items,total}. */
  declare transformResponse: ((response: unknown) => unknown) | undefined;
  /** Extra parameters passed to the data source; changing them resets cache and paging. */
  declare sourceParams: Readonly<Record<string, unknown>>;
  /** When the first request runs: mount, focus, open or type (default). */
  declare fetchOn: 'mount' | 'focus' | 'open' | 'type';
  /** Keep a bounded local request log (requestLog.entries). */
  declare debugLog: boolean;
  declare offlineText: string;
  declare totalTemplate: string;
  declare offline: boolean;
  /** Server total from the last response, if reported. */
  serverTotal: number | undefined;
  readonly requestLog = new MultiSelectRequestLog();
  private readonly announceThrottled = multiSelectThrottledAnnouncer(800);
  private readonly announceDebounced = multiSelectThrottledAnnouncer(0);
  private readonly onOnline = (): void => {
    this.offline = false;
    this.source?.retry();
  };
  private readonly onOffline = (): void => {
    this.offline = true;
  };
  /** Position the list on the first or last selected option when the panel opens. */
  declare scrollOnOpen: 'none' | 'first' | 'last';
  /** Remember scroll offset and active option between openings. */
  declare restoreScroll: boolean;
  /** Opt-in timing callback for open, filter and select. */
  declare onTiming: ((entry: MultiSelectTimingEntry) => void) | undefined;
  private savedScroll: { top: number; index: number } | undefined;
  private rangeAnchor = -1;
  private rangeState = true;
  private activeGroup: string | undefined;
  private roveFocus = false;
  private holdTimer: ReturnType<typeof setTimeout> | undefined;
  private lastPointerType: MultiSelectPointerType = 'mouse';
  private downAt = { x: 0, y: 0 };
  private hoverAt = { x: -1, y: -1 };
  private suppressClick = false;
  private keepOpen = false;
  private unlockScroll: (() => void) | undefined;
  private autoSpeed = 0;
  private autoFrame = 0;
  private readonly longPress = new MultiSelectLongPress();
  private drag:
    | {
        start: number;
        state: boolean;
        snapshot: readonly unknown[];
        painted: Map<number, boolean>;
        moved: boolean;
      }
    | undefined;

  /** Pointer type of the latest press: mouse, pen or touch (A13-F22). */
  get pointerType(): MultiSelectPointerType {
    return this.lastPointerType;
  }
  private readonly typeBuffer = new MultiSelectTypeBuffer();
  /** Veto (return false) or rewrite (return an array) a change before it commits. */
  declare beforeChange:
    | ((
        next: readonly unknown[],
        details: { previous: readonly unknown[]; reason: string },
      ) => boolean | readonly unknown[] | void)
    | undefined;
  /** Computed label / value / identity for cases a field path cannot express. */
  declare getOptionLabel: ((item: unknown) => unknown) | undefined;
  declare getOptionValue: ((item: unknown) => unknown) | undefined;
  declare optionKey: string | ((item: unknown) => unknown) | undefined;
  /** Alias of isOptionEqual (A02-F09). */
  declare valueEquals: ((a: unknown, b: unknown) => boolean) | undefined;
  /** What to do with options that share a key. */
  declare duplicatePolicy: MultiSelectDuplicatePolicy;
  /** Keys that were duplicated in the last options update. */
  duplicateKeys: readonly unknown[] = [];
  /** Overrides how two values are compared (composite keys, case-insensitive). */
  declare isOptionEqual: ((a: unknown, b: unknown) => boolean) | undefined;
  /** Custom encoder used by toSerialized(); must round-trip with parse. */
  declare serialize: ((value: readonly unknown[]) => string) | undefined;
  declare parse: ((text: string) => readonly unknown[]) | undefined;
  declare lockedField: string | undefined;
  /** Renders the content of each chip. Returns text or a Lit template. */
  declare tagTemplate: ((value: unknown, label: string) => unknown) | undefined;
  /** Returns the colour name (primary, success, warning, danger, info) of one chip. */
  declare tagColorOf: ((value: unknown) => string | undefined) | undefined;
  declare clearable: boolean;
  declare reorderable: boolean;
  declare collapsibleGroups: boolean;
  declare groupCount: boolean;
  declare private expanded: boolean;
  declare private focused: boolean;
  /** Locale of the built-in texts (es, en); other locales fall back to English. */
  declare locale: string;
  declare private open: boolean;
  declare private query: string;
  declare private tick: number;

  private readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;
  private readonly uid = `war-multi-select-${++nextId}`;
  private optionModel = new OptionModel<unknown>([]);
  private engine = new SearchEngine<unknown>(this.optionModel);
  private results: readonly OptionItem<unknown>[] = [];
  private readonly tracker = new ActiveTracker<unknown>({
    same: (a, b) => this.optionModel.sameOption(a, b),
  });
  private announcement = '';
  private lastRange = '';
  private bulkMessage = '';
  private source: AsyncSource<unknown> | undefined;
  private unsubscribeSource: (() => void) | undefined;
  private sourceItems: readonly unknown[] | undefined;
  private groupModel: GroupModel<unknown> | undefined;
  private groupRows: readonly GroupRow<unknown>[] | undefined;
  private readonly matchRanges = new Map<string, [number, number][]>();
  private model: MultiValueModel<unknown>;
  private syncing = false;
  private initial: readonly unknown[] = [];
  private initialised = false;

  constructor() {
    super();
    this.options = [];
    this.value = [];
    this.placeholder = '';
    this.label = '';
    this.name = '';
    this.disabled = false;
    this.readonly = false;
    this.required = false;
    this.validateOn = 'change';
    this.revalidateOn = 'change';
    this.showErrors = true;
    this.errorPlacement = 'below';
    this.errorMessages = undefined;
    this.validators = [];
    this.validateDeps = undefined;
    this.siblings = undefined;
    this.asyncValidators = [];
    this.maxSelected = undefined;
    this.minSelected = undefined;
    this.match = 'substring';
    this.ignoreDiacritics = false;
    this.closeOnSelect = false;
    this.hideSelected = false;
    this.serializeMode = 'multiple';
    this.delimiter = ',';
    this.noResultsText = 'No results';
    this.groupBy = undefined;
    this.highlight = false;
    this.virtualScroll = false;
    this.itemHeight = 32;
    this.estimatedOptionHeight = undefined;
    this.measureOptions = false;
    this.listHeight = 320;
    this.overscan = 5;
    this.listScroll = 0;
    this.columnPath = [];
    this.selectAll = false;
    this.allowCreate = false;
    this.selectAllText = 'Select all';
    this.clearAllText = 'Clear all';
    this.dataSource = undefined;
    this.debounce = 250;
    this.loadingText = 'Loading…';
    this.errorText = 'Could not load results';
    this.maxTagCount = undefined;
    this.overflowText = '+{n} more';
    this.tagOverflow = 'wrap';
    this.tagVariant = 'filled';
    this.tagSize = 'md';
    this.tagShape = 'rounded';
    this.tagColor = '';
    this.displayMode = 'tags';
    this.countText = '{n} selected';
    this.lockedValues = [];
    this.beforeChange = undefined;
    this.scrollOnOpen = 'none';
    this.restoreScroll = false;
    this.onTiming = undefined;
    this.transformResponse = undefined;
    this.sourceParams = {};
    this.fetchOn = 'type';
    this.debugLog = false;
    this.offlineText = 'You are offline';
    this.totalTemplate = 'Showing {shown} of {total}';
    this.offline = false;
    this.indicator = 'none';
    this.optionIcon = undefined;
    this.optionAvatar = undefined;
    this.optionMeta = undefined;
    this.disabledReason = undefined;
    this.dividerAfter = undefined;
    this.density = 'comfortable';
    this.textOverflow = 'truncate';
    this.stableOrder = true;
    this.selectedSort = 'insertion';
    this.optionTemplate = undefined;
    this.optionClass = undefined;
    this.groupHeaderTemplate = undefined;
    this.groupHeaderClass = undefined;
    this.failedAvatars = new Set();
    this.openOn = ['click', 'type'];
    this.applyMode = 'immediate';
    this.panelAnimation = false;
    this.positionStrategy = 'absolute';
    this.widthMode = 'match';
    this.panelVariant = 'dropdown';
    this.fullscreenBreakpoint = 0;
    this.mobileVariant = 'fullscreen';
    this.commands = [];
    this.toolbar = false;
    this.bulkTemplates = { one: '{n} selected', other: '{n} selected' };
    this.groupOrder = 'source';
    this.optionSort = undefined;
    this.selectedFirst = false;
    this.groupLimits = {};
    this.treeData = [];
    this.cascade = true;
    this.treeStrategy = 'leaves';
    this.indentSize = 16;
    this.groupHeaderHeight = 28;
    this.groupJumpKeys = undefined;
    this.panelLayout = 'list';
    this.columnWidth = 200;
    this.expandTrigger = 'click';
    this.loadChildren = undefined;
    this.loadingNodes = new Set();
    this.failedNodes = new Set();
    this.maxDepth = Infinity;
    this.groups = [];
    this.filterPlacement = 'input';
    this.createdBadge = false;
    this.createdBadgeText = 'New';
    this.createRowPosition = 'last';
    this.createRowTemplate = 'Create "{text}"';
    this.hideCreateOnExact = true;
    this.createdTick = 0;
    this.normalizeEntry = undefined;
    this.validateEntry = undefined;
    this.entryMinLength = undefined;
    this.entryMaxLength = undefined;
    this.entryPattern = undefined;
    this.pasteDelimiters = undefined;
    this.createOption = undefined;
    this.createHandler = undefined;
    this.beforeCreate = undefined;
    this.commitOnBlur = false;
    this.backspaceEdit = false;
    this.outsideIgnore = undefined;
    this.outsidePassThrough = true;
    this.lockScroll = false;
    this.dragSelect = false;
    this.touchSlop = 10;
    this.longPressSelect = false;
    this.longPressMs = 500;
    this.touchReorderDelay = 400;
    this.statusMessages = true;
    this.pseudoLocalize = false;
    this.errorReporting = 'every';
    this.diagnostics = false;
    this.createNormalize = true;
    this.validateCreate = undefined;
    this.maxPasteTokens = 200;
    this.validateResponse = undefined;
    this.requestTimeoutMs = 0;
    this.ignoreKeyRepeat = true;
    this.maxOptions = 0;
    this.maxLabelLength = 0;
    this.maxSearchLength = 200;
    this.labelFallback = 'value';
    this.strictData = false;
    this.cspNonce = '';
    this.sanitizer = undefined;
    this.renderMode = 'text';
    this.pressDelay = 0;
    this.tapSlop = 10;
    this.preserveStateOnResize = true;
    this.animationDuration = 150;
    this.animation = 'auto';
    this.mobileFooter = false;
    this.doneLabel = 'Done';
    this.fullscreenTitle = '';
    this.compactThreshold = 240;
    this.compactPlaceholder = '';
    this.modalityAware = false;
    this.closeOnBack = false;
    this.respectSafeArea = false;
    this.keyboardAware = false;
    this.nativeFallback = 'never';
    this.sheetInitialSnap = 0;
    this.sheetSnapPoints = [0.5, 0.95];
    this.searchAutofocusThreshold = 20;
    this.mobileSearchAutofocus = 'auto';
    this.fullscreenThreshold = 200;
    this.mobilePanelMode = 'sheet';
    this.panelMode = 'auto';
    this.breakpointSource = 'viewport';
    this.mobileBreakpoint = 640;
    this.modules = undefined;
    this.popupStrategy = 'lazy';
    this.prepareIndex = 'lazy';
    this.changeThrottleMs = 50;
    this.coalesceChanges = false;
    this.emitPerItemEvents = false;
    this.devWarnings = false;
    this.markPrefix = 'war-ms';
    this.perfMarks = false;
    this.containment = 'none';
    this.hydrated = false;
    this.loop = false;
    this.machine = undefined;
    this.migrate = undefined;
    this.staleSelection = 'keep';
    this.persistence = undefined;
    this.beforeChangeTimeout = 5000;
    this.maxReentrantDepth = 5;
    this.unifiedEvents = false;
    this.scrollEndThreshold = 48;
    this.searchMinLength = 0;
    this.searchDebounce = 300;
    this.inputDir = 'inherit';
    this.truncate = 'end';
    this.tagMaxWidth = 0;
    this.bidiIsolation = true;
    this.messages = undefined;
    this.announcePoliteness = 'polite';
    this.filterDuringComposition = true;
    this.size = 'md';
    this.unstyled = false;
    this.slotStyles = undefined;
    this.classNames = undefined;
    this.defaultValue = undefined;
    this.suffixText = '';
    this.prefixText = '';
    this.fullWidth = false;
    this.helperText = '';
    this.labelPlacement = 'top';
    this.variant = 'outlined';
    this.filterWorker = false;
    this.anchorOnUpdate = false;
    this.resolveBatchSize = 100;
    this.minQueryLength = 0;
    this.pagingMode = 'sequential';
    this.pageCacheSize = 10;
    this.totalCount = undefined;
    this.hasMore = false;
    this.loadThreshold = 5;
    this.selectionOrder = 'insertion';
    this.stickyGroupHeaders = false;
    this.optionHeight = undefined;
    this.beforePointerSelect = undefined;
    this.pinnedValues = [];
    this.canReorder = undefined;
    this.tagMenu = false;
    this.touchTargets = false;
    this.chevron = false;
    this.menuIndex = -1;
    this.selectionMode = false;
    this.groupKeyboard = false;
    this.announceDelay = 0;
    this.reducedMotion = 'auto';
    this.focusStrategy = 'activedescendant';
    this.holdResults = false;
    this.filterable = true;
    this.pageSize = 0;
    this.wrapNavigation = false;
    this.escapeClearsSelection = false;
    this.autoActivate = true;
    this.typeAheadDelay = 700;
    this.tabCommit = 'none';
    this.keyBindings = undefined;
    this.keyAnnouncements = undefined;
    this.keyHelp = false;
    this.helpOpen = false;
    this.createScope = 'selection';
    this.entryError = '';
    this.filterMatcher = undefined;
    this.filterFields = [];
    this.filterSort = false;
    this.filterLocale = '';
    this.optionsSource = undefined;
    this.addEventListener('focusin', () => this.ensureLoaded('focus'));
    this.orphans = 'keep';
    this.resolveValues = undefined;
    this.unresolvedStrategy = 'flag';
    this.valueMode = 'value';
    this.loadOn = 'immediate';
    this.normalizeOption = undefined;
    this.filterMatchMode = 'default';
    this.filterMinLength = 0;
    this.filterMaxResults = 0;
    this.filterResetOn = ['close'];
    this.getOptionLabel = undefined;
    this.getOptionValue = undefined;
    this.optionKey = undefined;
    this.valueEquals = undefined;
    this.duplicatePolicy = 'keep-all-warn';
    this.isOptionEqual = undefined;
    this.serialize = undefined;
    this.parse = undefined;
    this.lockedField = undefined;
    this.tagTemplate = undefined;
    this.tagColorOf = undefined;
    this.clearable = false;
    this.reorderable = false;
    this.collapsibleGroups = false;
    this.groupCount = false;
    this.expanded = false;
    this.focused = false;
    this.locale = '';
    this.open = false;
    this.query = '';
    this.tick = 0;
    this.model = this.createModel();
  }

  /** The selected values. */
  get selectedValues(): readonly unknown[] {
    return this.model.values;
  }

  get form(): HTMLFormElement | null {
    return this.internals?.form ?? null;
  }

  show(): void {
    this.setOpen(true);
  }

  hide(): void {
    this.setOpen(false);
  }

  /** Adds a value by code. Returns whether the selection changed. */
  select(value: unknown): boolean {
    return this.model.select(value, 'api');
  }

  deselect(value: unknown): boolean {
    return this.model.deselect(value, 'api');
  }

  clear(): boolean {
    return this.model.clear();
  }

  /** Selects every visible option that is not selected, or the other way round. */
  invert(): boolean {
    const result = this.bulk().invert('visible');
    this.requestUpdate();
    return result.applied;
  }

  /** Restores the previous selection. */
  undo(): boolean {
    const previous = this.past.pop();
    if (!previous) return false;
    this.future.push(this.model.values);
    this.restoring = true;
    this.model.setValue(previous, { force: true, reason: 'api' });
    this.restoring = false;
    return true;
  }

  redo(): boolean {
    const next = this.future.pop();
    if (!next) return false;
    this.past.push(this.model.values);
    this.restoring = true;
    this.model.setValue(next, { force: true, reason: 'api' });
    this.restoring = false;
    return true;
  }

  get canUndo(): boolean {
    return this.past.length > 0;
  }

  get canRedo(): boolean {
    return this.future.length > 0;
  }

  private readonly seenValues: unknown[] = [];

  /** First earlier value equal to v under isOptionEqual, so equal values share one key. */
  private canonicalValue(v: unknown): unknown {
    const eq = this.isOptionEqual ?? this.valueEquals;
    if (!eq) return v;
    const hit = this.seenValues.find((x) => eq(x, v));
    if (hit !== undefined || this.seenValues.some((x) => Object.is(x, v)))
      return hit ?? v;
    this.seenValues.push(v);
    return v;
  }

  private normalizeAll(items: readonly unknown[]): readonly unknown[] {
    const fn = this.normalizeOption;
    if (!fn) return items;
    const out: unknown[] = [];
    const bad: unknown[] = [];
    for (const raw of items) {
      const n = fn(raw);
      if (n === null || n === undefined) bad.push(raw);
      else out.push(n);
    }
    this.invalidOptions = bad;
    if (bad.length > 0) this.emit('option-diagnostics', { invalid: bad });
    return out;
  }

  /** Runs a deferred options factory (loadOn) once. */
  private ensureLoaded(trigger: 'open' | 'focus'): void {
    if (this.loaded || this.loadOn !== trigger) return;
    this.loaded = true;
    this.requestUpdate('options');
  }

  private prepareOptions(raw: readonly unknown[]): readonly unknown[] {
    const key = this.optionKey;
    const keyOf = (o: unknown): unknown =>
      typeof key === 'function'
        ? key(o)
        : typeof key === 'string' && o !== null && typeof o === 'object'
          ? (o as Record<string, unknown>)[key]
          : this.getOptionValue
            ? this.getOptionValue(o)
            : o !== null && typeof o === 'object' && this.valueField
              ? (o as Record<string, unknown>)[this.valueField]
              : o;
    const r = multiSelectApplyDuplicatePolicy(raw, keyOf, this.duplicatePolicy);
    this.duplicateKeys = r.duplicates;
    if (!this.groupBy) return r.options;
    const groupOf = (o: unknown): string | null | undefined =>
      this.groupKeyOf(o);
    let list = r.options;
    if (this.groups.length > 0)
      list = multiSelectApplyGroups(list, this.groups, groupOf).options;
    if (this.groupOrder !== 'source') {
      const keys = [...new Set(list.map((o) => groupOf(o) ?? ''))];
      const order = multiSelectOrderGroups(keys, this.groupOrder);
      list = [...list].sort(
        (x, y) =>
          order.indexOf(groupOf(x) ?? '') - order.indexOf(groupOf(y) ?? ''),
      );
    }
    const cmp = this.optionSort;
    if (cmp || this.selectedFirst) {
      const selected = new Set(
        this.model.values.map((v) => this.keyOfValue(v)),
      );
      list = [...list].sort((x, y) => {
        if (groupOf(x) !== groupOf(y)) return 0;
        if (this.selectedFirst) {
          const dx = selected.has(keyOf(x)) ? 0 : 1;
          const dy = selected.has(keyOf(y)) ? 0 : 1;
          if (dx !== dy) return dx - dy;
        }
        return cmp ? cmp(x, y) : 0;
      });
    }
    return list;
  }

  private keyOfValue(v: unknown): unknown {
    return v;
  }

  /** Group key of an option item through groupBy. */
  private groupKeyOf(o: unknown): string | null | undefined {
    const g = this.groupBy;
    if (!g) return undefined;
    if (typeof g === 'function') return g(o);
    if (o === null || typeof o !== 'object') return undefined;
    const v = (o as Record<string, unknown>)[g];
    return typeof v === 'string' || typeof v === 'number' ? String(v) : '';
  }

  private groupOfValue(value: unknown): string | null | undefined {
    const item = this.optionModel.find(value)?.item;
    return item === undefined ? undefined : this.groupKeyOf(item);
  }

  /** Tri-state of a group against the current selection (F05). */
  groupState(key: string): MultiSelectTriState {
    const members = this.optionModel.options
      .filter((o) => this.groupKeyOf(o.item) === key && !o.disabled)
      .map((o) => this.optionModel.committedOf(o));
    return multiSelectTriState(members, this.model.values);
  }

  /** One summary per fully selected group, remaining values stay single (F15). */
  groupSummary(): {
    summaries: readonly { group: string; count: number }[];
    singles: readonly unknown[];
  } {
    const map = new Map<string, unknown[]>();
    for (const o of this.optionModel.options) {
      const k = this.groupKeyOf(o.item);
      if (k == null) continue;
      const list = map.get(k) ?? [];
      list.push(this.optionModel.committedOf(o));
      map.set(k, list);
    }
    return multiSelectGroupSummary(this.model.values, map);
  }

  private isGroupDisabled(key: string | null | undefined): boolean {
    return key != null && this.groups.some((g) => g.id === key && g.disabled);
  }

  /** Selects a tree node (cascading when `cascade`), F17/F18. */
  selectNode(id: unknown): boolean {
    const next = multiSelectToggleNode(
      this.treeData,
      id,
      this.model.values,
      this.cascade,
    );
    return this.model.setValue(next, { reason: 'api' });
  }

  nodeState(id: unknown): MultiSelectTriState {
    const n = multiSelectFindNode(this.treeData, id);
    return n ? multiSelectNodeState(n, this.model.values) : 'none';
  }

  /** Loads the children of a lazy node once; fires node-loading and load-error (F20). */
  async expandNode(id: unknown): Promise<boolean> {
    const node = multiSelectFindNode(this.treeData, id);
    const load = this.loadChildren;
    if (!node || !load || node.children || this.loadingNodes.has(id))
      return false;
    this.loadingNodes = new Set([...this.loadingNodes, id]);
    this.failedNodes = new Set([...this.failedNodes].filter((n) => n !== id));
    this.emit('node-loading', { id, loading: true });
    try {
      const kids = await load(node);
      this.treeData = multiSelectSetChildren(this.treeData, id, kids);
      return true;
    } catch (error) {
      this.failedNodes = new Set([...this.failedNodes, id]);
      this.emit('load-error', { id, error });
      return false;
    } finally {
      this.loadingNodes = new Set(
        [...this.loadingNodes].filter((n) => n !== id),
      );
      this.emit('node-loading', { id, loading: false });
    }
  }

  /** Columns for the cascading layout along an open path (F21). */
  columns(path: readonly unknown[] = []): MultiSelectNode[][] {
    return multiSelectColumns(this.treeData, path);
  }

  /** Moves the active option to the first enabled option of the next or previous group (F22). */
  jumpGroup(direction: 1 | -1): boolean {
    const keys = this.kbGroupKeys();
    if (!this.groupRows || keys.length === 0) return false;
    const current = this.results[this.tracker.index];
    const here = current
      ? keys.findIndex((k) => this.kbGroupOptions(k).includes(current))
      : -1;
    for (
      let i =
        here < 0 ? (direction === 1 ? 0 : keys.length - 1) : here + direction;
      i >= 0 && i < keys.length;
      i += direction
    ) {
      const first = this.kbGroupOptions(keys[i] ?? '').find((o) => !o.disabled);
      if (first) {
        this.activate(this.results.indexOf(first));
        return true;
      }
    }
    return false;
  }

  /** Top offset in px of every group in the list, from itemHeight and groupHeaderHeight (F24). */
  groupOffsets(): ReadonlyMap<string, number> {
    const rows: MultiSelectGroupLayoutRow[] = [];
    for (const r of this.groupRows ?? []) {
      if (r.type === 'header') rows.push({ type: 'header', key: r.key });
      else if (r.type === 'option') rows.push({ type: 'option', key: '' });
    }
    return multiSelectGroupOffsets(
      rows,
      this.itemHeight,
      this.groupHeaderHeight,
    );
  }

  /** Scrolls the list so the group header is at the top; false for an unknown key. */
  scrollToGroup(key: string): boolean {
    const top = this.groupOffsets().get(key);
    if (top === undefined) return false;
    const list = this.shadowRoot?.querySelector('[part=listbox]');
    if (list) list.scrollTop = top;
    this.listScroll = top;
    return true;
  }

  /** Tries the child load of a failed node again. */
  retryLoadChildren(id: unknown): Promise<boolean> {
    return this.expandNode(id);
  }

  /** Tree rows with depth and indent, cut at maxDepth (F16). */
  treeRows(): readonly MultiSelectTreeRow[] {
    return multiSelectFlattenTree(this.treeData, {
      indentSize: this.indentSize,
      maxDepth: this.maxDepth,
    });
  }

  /** Selection as emitted per treeStrategy (F19). */
  treeValue(): readonly unknown[] {
    return multiSelectTreeOutput(
      this.treeData,
      this.model.values,
      this.treeStrategy,
    );
  }

  /** Sets the search text programmatically (F22). */
  setFilter(query: string): void {
    this.query = query;
    this.source?.input(query);
    this.results = this.computeResults();
    this.tracker.update(this.results);
    this.tracker.setActiveIndex(-1);
    this.requestUpdate();
  }

  clearFilter(): void {
    this.setFilter('');
  }

  getFilterState(): { query: string; count: number; hidden: number } {
    return {
      query: this.query,
      count: this.results.length,
      hidden: this.hiddenResultCount,
    };
  }

  /** Match metadata for a value in the current results (F24): tier and ranges per label. */
  getMatchInfo(
    value: unknown,
  ): { tier: number; ranges: readonly [number, number][] } | undefined {
    const option = this.optionModel.find(value);
    if (!option || !this.results.includes(option)) return undefined;
    return {
      tier: multiSelectTier(
        this.query,
        option.label,
        this.filterLocale || undefined,
      ),
      ranges: this.matchRanges.get(option.id) ?? [],
    };
  }

  /** Clears only the selected options that match the active filter (F07). */
  clearMatching(): boolean {
    const result = this.bulk().clearAll('visible');
    this.requestUpdate();
    return result.applied;
  }

  /** Selects every enabled option in one batched change (F25). */
  bulkSelectAll(scope: 'all' | 'visible' = 'all'): boolean {
    const result = this.bulk().selectAll(scope);
    this.requestUpdate();
    return result.applied;
  }

  /** Runs a custom command by id with the current selection (F13). */
  async runCommand(id: string): Promise<boolean> {
    const cmd = this.commands.find((c) => c.id === id);
    const state = multiSelectCommandStates(
      this.commands,
      this.model.values,
    ).find((c) => c.id === id);
    if (!cmd || !state?.enabled || !state.visible) return false;
    await cmd.run(this.model.values);
    this.emit('command', { id });
    return true;
  }

  /** Toolbar count text, plural and number aware (F24). */
  get selectionSummary(): string {
    return multiSelectBulkMessage(
      this.model.size,
      this.bulkTemplates,
      this.locale || undefined,
    );
  }

  /** Saves the selection (and an optional descriptor) as text (F26). */
  exportSelection(descriptor?: Record<string, unknown>): string {
    return multiSelectSnapshot(this.model.values, descriptor);
  }

  /** Restores a saved selection; returns its descriptor or undefined on bad input. */
  restoreSelection(text: string): Record<string, unknown> | undefined | false {
    const r = multiSelectRestore(text);
    if (!r) return false;
    this.model.setValue(r.values, { reason: 'api' });
    return r.descriptor;
  }

  private renderToolbar() {
    if (!this.toolbar || this.model.size === 0) return nothing;
    const states = multiSelectCommandStates(this.commands, this.model.values);
    return html`<div
      part="toolbar"
      role="toolbar"
      aria-label="Selection actions"
    >
      <span part="toolbar-count">${this.selectionSummary}</span>
      ${states
        .filter((c) => c.visible)
        .map(
          (c) =>
            html`<button
              part="toolbar-command"
              type="button"
              ?disabled=${!c.enabled}
              title=${ifDefined(c.reason || undefined)}
              @click=${() => void this.runCommand(c.id)}
            >
              ${c.label}
            </button>`,
        )}
    </div>`;
  }

  /** 'Showing N of M' from the server total. */
  get totalText(): string {
    return multiSelectTotalText(
      this.results.length,
      this.serverTotal,
      this.totalTemplate,
      this.locale || undefined,
    );
  }

  /** Query-based 'select all matching' that does not load every item (F22). */
  selectAllMatching(): { query: string; total: number | undefined } {
    return { query: this.query, total: this.serverTotal };
  }

  /** Commits a deferred draft and closes the panel. */
  apply(): void {
    this.draftBase = undefined;
    this.setOpen(false);
    this.emit('apply', { value: [...this.model.values] });
  }

  /** Discards a deferred draft and closes the panel. */
  cancel(): void {
    this.setOpen(false);
  }

  private resolveVariant(): void {
    if (this.fullscreenBreakpoint <= 0) return;
    const coarse =
      typeof matchMedia === 'function' &&
      matchMedia('(pointer: coarse)').matches;
    this.panelVariant = msChooseVariant(
      globalThis.innerWidth,
      coarse,
      this.fullscreenBreakpoint,
      this.mobileVariant,
    );
  }

  /** Re-derives options after an in-place mutation of the array (F14). */
  refreshOptions(): void {
    this.requestUpdate('options');
    this.requestUpdate('optionsContext');
  }

  /** Merges a page into the options by optionKey / valueField / identity (F22). */
  appendOptions(page: readonly unknown[]): void {
    const current = multiSelectNormalizeOptions(
      this.options,
      this.optionsContext,
    );
    const key = this.optionKey;
    const keyOf = (o: unknown): unknown =>
      typeof key === 'function'
        ? key(o)
        : o !== null && typeof o === 'object'
          ? (o as Record<string, unknown>)[key ?? this.valueField ?? 'value']
          : o;
    this.options = multiSelectMergeOptions(current, page, keyOf);
  }

  /** Current selection as text through the serialize prop (JSON by default). */
  toSerialized(): string {
    const v = this.model.values;
    return this.serialize ? this.serialize(v) : JSON.stringify(v);
  }

  /** Applies text through the parse prop (JSON by default). Returns whether it changed. */
  applySerialized(text: string): boolean {
    let next: readonly unknown[];
    try {
      next = this.parse ? this.parse(text) : (JSON.parse(text) as unknown[]);
    } catch {
      return false;
    }
    if (!Array.isArray(next)) return false;
    return this.model.setValue(next, { reason: 'api' });
  }

  /** Moves a chip from one position to another. */
  moveValue(from: number, to: number): boolean {
    if (
      !multiSelectCanReorder(
        this.model.values,
        from,
        to,
        new Set(this.pinnedValues),
        this.canReorder,
      )
    ) {
      this.emit('reorder-rejected', { from, to });
      return false;
    }
    const ok = this.model.reorder(from, to);
    if (ok) this.emit('reorder', { from, to });
    return ok;
  }

  /** Index of the tag currently lifted by a touch long-press, or -1 (A13-F13). */
  get touchLifted(): number {
    return this.touchLift;
  }

  /** Lifts a tag as the long-press would; also the entry for a Reorder mode button. */
  liftTag(index: number): boolean {
    if (!this.reorderable || index < 0 || index >= this.model.values.length)
      return false;
    this.touchLift = index;
    this.requestUpdate();
    return true;
  }

  /** Drops the lifted tag at the chip nearest x, or restores the order. */
  dropLifted(x: number | undefined, commit = true): boolean {
    this.touchTimer.cancel();
    const from = this.touchLift;
    this.touchLift = -1;
    this.requestUpdate();
    if (from < 0 || !commit || x === undefined) return false;
    const chips = [...this.renderRoot.querySelectorAll('[part~=chip]')];
    const to = multiSelectTouchTarget(
      chips.map((c) => {
        const r = c.getBoundingClientRect();
        return { left: r.left, right: r.right };
      }),
      x,
    );
    return to >= 0 && to !== from ? this.moveValue(from, to) : false;
  }

  private touchMove(e: PointerEvent): void {
    this.lastTouchX = e.clientX;
    // Moving before pickup cancels it so the strip scrolls normally.
    if (this.touchLift < 0 && this.touchTimer.pending) {
      if (Math.abs(e.movementX) + Math.abs(e.movementY) > 6)
        this.touchTimer.cancel();
    }
  }

  private touchEnd(commit: boolean): void {
    this.touchTimer.cancel();
    if (this.touchLift >= 0)
      this.dropLifted(commit ? this.lastTouchX : undefined, commit);
  }

  private lastTouchX: number | undefined;

  private selectedKeys:
    { src: readonly unknown[]; set: MultiSelectKeySet } | undefined;
  private pagesCache: MultiSelectPageCache | undefined;
  private loadedMarker = -1;

  /** Selected values in option order instead of insertion order (A11-F08). */
  orderedValue(): readonly unknown[] {
    if (this.selectionOrder !== 'option') return this.model.values;
    const rank = new Map(
      this.results.map((o, i) => [this.optionModel.committedOf(o), i]),
    );
    return [...this.model.values].sort(
      (a, b) => (rank.get(a) ?? Infinity) - (rank.get(b) ?? Infinity),
    );
  }

  /** Constant-time check of whether a value is selected (A11-F08). */
  isSelected(value: unknown): boolean {
    const src = this.model.values;
    if (this.selectedKeys?.src !== src)
      this.selectedKeys = { src, set: new MultiSelectKeySet(src) };
    return this.selectedKeys.set.has(value);
  }

  /** Page cache with per-page state for remote lists (A11-F11). */
  get pageCache(): MultiSelectPageCache {
    if (!this.pagesCache)
      this.pagesCache = new MultiSelectPageCache(this.pageCacheSize, (page) =>
        this.emit('page-evict', { page }),
      );
    this.pagesCache.capacity = this.pageCacheSize;
    return this.pagesCache;
  }

  /** Announces that the user is near the loaded end (A11-F10); returns whether it fired. */
  checkLoadMore(lastVisible: number): boolean {
    const loaded = this.results.length;
    if (
      !multiSelectLoadMoreNeeded(
        lastVisible,
        loaded,
        this.loadThreshold,
        this.hasMore,
        this.totalCount,
      ) ||
      this.loadedMarker === loaded
    )
      return false;
    this.loadedMarker = loaded;
    this.emit('load-more', { offset: loaded, total: this.totalCount });
    return true;
  }

  /** Asks the host to retry the failed remote load, keeping the scroll position (A11-F17). */
  retryLoad(): void {
    this.loadedMarker = -1;
    this.emit('retry-load', { offset: this.results.length });
  }

  /** Indexes of options whose label contains the query, computed in time slices (A11-F14). */
  async filterOffThread(query: string): Promise<number[]> {
    return multiSelectFilterChunked(
      this.results.map((o) => o.label),
      query,
    );
  }

  /** Single resolved state with precedence disabled, readonly, loading, invalid, focused, filled (A16-F19). */
  get uiState(): string {
    if (this.disabled) return 'disabled';
    if (this.readonly) return 'readonly';
    if (this.source?.state === 'loading' || this.asyncRunner.pending)
      return 'loading';
    if (this.errorsVisible) return 'invalid';
    if (this.focused) return 'focused';
    return this.model.values.length > 0 ? 'filled' : 'default';
  }

  /** Restores defaultValue and clears touched and dirty (A16-F24). */
  resetToDefault(): void {
    this.model.setValue([...(this.defaultValue ?? [])], { force: true });
    this.markAsPristine();
  }

  /** Token manifest for the theme editor and contrast checker (A17-F27). */
  tokenManifest(): readonly MultiSelectToken[] {
    return MULTI_SELECT_TOKENS;
  }

  /** WCAG contrast ratio of two colours given as 0-255 channels (A17-F27). */
  contrastOf(
    fg: readonly [number, number, number],
    bg: readonly [number, number, number],
  ): number {
    return multiSelectContrast(fg, bg);
  }

  /** State and per-part prop bags for a custom UI built on the field (A17-F20). */
  headlessState(): {
    isOpen: boolean;
    activeIndex: number;
    selected: readonly unknown[];
    options: {
      id: string;
      label: string;
      selected: boolean;
      active: boolean;
    }[];
  } {
    return {
      isOpen: this.open,
      activeIndex: this.tracker.index,
      selected: this.model.values,
      options: this.results.map((o, i) => ({
        id: `${this.uid}-opt-${o.id}`,
        label: o.label,
        selected: this.isSelected(this.optionModel.committedOf(o)),
        active: i === this.tracker.index,
      })),
    };
  }

  /** Applies classNames and slotStyles to the rendered parts (A17-F14, F15, F16). */
  private applySlots(): void {
    const classes = this.classNames;
    const styles = this.slotStyles;
    if (!classes && !styles) return;
    const slots = new Set([
      ...Object.keys(classes ?? {}),
      ...Object.keys(styles ?? {}),
    ]);
    for (const slot of slots) {
      const part = MULTI_SELECT_SLOT_PARTS[slot];
      if (!part) continue;
      const nodes = this.renderRoot.querySelectorAll<HTMLElement>(
        `[part~="${part}"]`,
      );
      nodes.forEach((node, index) => {
        const state: MultiSelectSlotState = {
          index,
          selected: node.hasAttribute('data-selected'),
          active: node.getAttribute('part')?.includes('active') === true,
          disabled: node.hasAttribute('data-disabled'),
        };
        const cls = multiSelectSlotValue(classes?.[slot], state)
          .split(/\s+/)
          .filter(Boolean);
        if (cls.length) node.classList.add(...cls);
        const decl = styles?.[slot];
        if (decl)
          for (const [k, v] of Object.entries(decl))
            node.style.setProperty(k, v);
      });
    }
  }

  private silent = false;
  private changeDepth = 0;
  private lastActive = -2;
  private searchTimer: ReturnType<typeof setTimeout> | undefined;
  private searchAbort: AbortController | undefined;
  private requestId = 0;
  private lastQuery = '';
  private lastScrollEnd = -1;
  private readyFired = false;
  private pendingChange: readonly unknown[] | undefined;

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    const ok = super.emit(name, detail, options);
    if (this.unifiedEvents && name !== 'event')
      super.emit('event', {
        type: `war-${name}`,
        source: 'war-multi-select',
        timestamp: Date.now(),
        target: this,
        payload: detail,
      });
    return ok;
  }

  /** Text of an announcement from `messages` or the default, with {name} filled in (A18-F07). */
  message(
    key: string,
    fallback: string,
    params: Record<string, string | number> = {},
  ): string {
    return msInterpolate(this.messages?.[key] ?? fallback, params, this.locale);
  }

  /** Speaks a message through the status region at announcePoliteness (A18-F07). */
  announceText(text: string): void {
    this.announcement = text;
    this.lastLogged = text;
    this.announcementLog.add(text);
    this.emit('announce', { text, politeness: this.announcePoliteness });
    this.requestUpdate();
  }

  /** Resolves once the field has rendered with its initial options (A19-F23). */
  whenReady(): Promise<void> {
    return this.updateComplete.then(() => undefined);
  }

  /** Sets the value without emitting change (A19-F21). */
  setValueSilently(values: readonly unknown[]): void {
    this.silent = true;
    try {
      this.model.setValue([...values], { force: true, reason: 'api' });
    } finally {
      this.silent = false;
    }
  }

  /** Runs several edits and emits one change with batched=true and the operations (A19-F22). */
  batch(run: () => void): void {
    const previous = [...this.model.values];
    this.silent = true;
    try {
      run();
    } catch (error) {
      this.model.setValue(previous, { force: true, reason: 'api' });
      throw error;
    } finally {
      this.silent = false;
    }
    const value = [...this.model.values];
    const operations = [
      ...value
        .filter((v) => !previous.includes(v))
        .map((v) => ({ op: 'add', value: v })),
      ...previous
        .filter((v) => !value.includes(v))
        .map((v) => ({ op: 'remove', value: v })),
    ];
    this.emit('change', {
      value,
      added: operations.filter((o) => o.op === 'add').map((o) => o.value),
      removed: operations.filter((o) => o.op === 'remove').map((o) => o.value),
      reason: 'api',
      batched: true,
      transaction: ++this.txCounter,
      operations,
    });
  }

  /** Applies a new value after an async confirmation; resolves false when refused or late (A19-F06). */
  async requestChange(
    values: readonly unknown[],
    confirm: (proposed: readonly unknown[]) => Promise<boolean>,
  ): Promise<boolean> {
    this.pendingChange = values;
    this.toggleAttribute('data-pending-change', true);
    this.emit('change-pending', { proposed: [...values] });
    let ok = false;
    try {
      ok = await Promise.race([
        confirm(values),
        new Promise<boolean>((r) =>
          setTimeout(() => r(false), this.beforeChangeTimeout),
        ),
      ]);
    } catch {
      ok = false;
    }
    this.pendingChange = undefined;
    this.toggleAttribute('data-pending-change', false);
    if (ok) this.model.setValue([...values], { force: true, reason: 'api' });
    return ok;
  }

  private fireSearch(query: string): void {
    this.emit('search-input', { query });
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => {
      if (query.trim().length < this.searchMinLength) return;
      this.searchAbort?.abort();
      this.searchAbort = new AbortController();
      this.emit('search', {
        query,
        previousQuery: this.lastQuery,
        signal: this.searchAbort.signal,
        requestId: ++this.requestId,
      });
      this.lastQuery = query;
    }, this.searchDebounce);
  }

  private checkScrollEnd(): void {
    const list = this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
    if (!list) return;
    const left = list.scrollHeight - list.scrollTop - list.clientHeight;
    const loaded = this.results.length;
    if (left <= this.scrollEndThreshold && this.lastScrollEnd !== loaded) {
      this.lastScrollEnd = loaded;
      this.emit('scroll-end', { loadedCount: loaded });
    }
  }

  private destroyed = false;
  private persistReady = false;
  private txCounter = 0;
  private storeCache:
    MultiSelectStore<ReturnType<WarMultiSelect['storeState']>> | undefined;
  /** Snapshot schema this build writes (A20-F17). */
  static readonly schemaVersion = 2;

  /** Discovery handle: version, readiness and the public method names (A20-F01). */
  get api(): {
    version: string;
    isReady: () => boolean;
    methods: readonly string[];
  } {
    return {
      version: '1',
      isReady: () => this.readyFired,
      methods: [
        'show',
        'hide',
        'clear',
        'selectRange',
        'scrollToOption',
        'setSearchQuery',
        'getSearchQuery',
        'moveActive',
        'setActiveOption',
        'getActiveOption',
        'refresh',
        'getState',
        'setState',
        'batch',
        'subscribe',
        'destroy',
      ],
    };
  }

  /** Whether destroy() ran (A20-F28). */
  get isDestroyed(): boolean {
    return this.destroyed;
  }

  /** Aborts pending work and detaches; later calls are no-ops (A20-F28). */
  destroy(options: { flush?: boolean } = {}): void {
    if (this.destroyed) return;
    this.destroyed = true;
    if (options.flush) this.persistNow();
    this.searchAbort?.abort();
    clearTimeout(this.searchTimer);
    for (const c of this.pendingControllers.values()) c.abort();
    this.emit('destroy', { flushed: options.flush === true });
    this.teardownSource();
  }

  /** Sets the value, optionally without emitting change (A20-F14). */
  setValue(
    values: readonly unknown[],
    options: { silent?: boolean } = {},
  ): void {
    if (this.destroyed) return;
    if (options.silent) this.setValueSilently(values);
    else this.model.setValue([...values], { force: true, reason: 'api' });
  }

  /** Writes the search text; immediate skips the debounce, openOnQuery opens the list (A20-F09). */
  setSearchQuery(
    text: string,
    options: { immediate?: boolean; openOnQuery?: boolean } = {},
  ): void {
    if (this.destroyed) return;
    this.setFilter(text);
    if (options.immediate) {
      clearTimeout(this.searchTimer);
      this.emit('search', {
        query: text,
        previousQuery: this.lastQuery,
        requestId: ++this.requestId,
      });
      this.lastQuery = text;
    } else this.fireSearch(text);
    if (options.openOnQuery) this.show();
  }

  getSearchQuery(): string {
    return this.query;
  }

  /** Label of the highlighted option, or undefined (A20-F11). */
  getActiveOption(): string | undefined {
    return this.results[this.tracker.index]?.label;
  }

  /** Highlights the option holding a value (A20-F11). */
  setActiveOption(value: unknown): boolean {
    const i = this.results.findIndex((o) =>
      Object.is(this.optionModel.committedOf(o), value),
    );
    if (i < 0) return false;
    this.tracker.setActiveIndex(i);
    this.requestUpdate();
    return true;
  }

  /** Moves the highlight by step, skipping disabled options and wrapping when loop is on (A20-F11). */
  moveActive(step: number): number {
    const n = this.results.length;
    if (n === 0 || step === 0) return this.tracker.index;
    const dir = step > 0 ? 1 : -1;
    let i = this.tracker.index;
    for (let tries = 0; tries < n; tries++) {
      let next = i + dir;
      if (next < 0 || next >= n) {
        if (!this.loop) break;
        next = (next + n) % n;
      }
      i = next;
      if (!this.results[i]?.disabled) {
        this.tracker.setActiveIndex(i);
        this.requestUpdate();
        return i;
      }
    }
    return this.tracker.index;
  }

  /** Reloads remote data; stale selected values follow staleSelection (A20-F12). */
  async refresh(
    options: { keepScroll?: boolean } = {},
  ): Promise<readonly unknown[]> {
    const top = this.listScroll;
    this.emit('load-start', {});
    try {
      this.source?.input(this.query);
      await this.updateComplete;
      this.emit('load-end', {});
    } catch (error) {
      this.emit('load-error', { error });
    }
    const stale = this.model.values.filter((v) => !this.optionModel.find(v));
    if (stale.length) {
      if (this.staleSelection === 'remove')
        for (const v of stale) this.model.deselect(v, 'api');
      this.emit('stale-selection', {
        values: stale,
        policy: this.staleSelection,
      });
    }
    if (options.keepScroll) this.listScroll = top;
    return stale;
  }

  /** Serializable snapshot, optionally narrowed by include or exclude (A20-F17). */
  getState(
    options: { include?: readonly string[]; exclude?: readonly string[] } = {},
  ): MultiSelectSnapshot {
    return multiSelectPickState(
      {
        schemaVersion: WarMultiSelect.schemaVersion,
        value: [...this.model.values],
        query: this.query,
        open: this.open,
        scroll: this.listScroll,
      },
      options.include,
      options.exclude,
    );
  }

  /** Applies a snapshot, migrating older versions and dropping values the options lack (A20-F18). */
  setState(
    snapshot: MultiSelectSnapshot,
    options: { restoreOpen?: boolean; restoreScroll?: boolean } = {},
  ): MultiSelectSnapshot {
    const snap = multiSelectMigrate(
      snapshot,
      WarMultiSelect.schemaVersion,
      this.migrate,
    );
    if (snap.value) {
      const known = snap.value.filter((v) => this.optionModel.find(v));
      this.model.setValue(known, { force: true, reason: 'api' });
    }
    if (snap.query !== undefined) this.setFilter(snap.query);
    if (options.restoreOpen && snap.open) this.show();
    if (options.restoreScroll && snap.scroll !== undefined)
      this.listScroll = snap.scroll;
    this.emit('restore', { snapshot: snap });
    return snap;
  }

  /** Saves the chosen fields through the persist adapter (A20-F19). */
  persistNow(): boolean {
    const p = this.persistence;
    if (!p) return false;
    try {
      multiSelectPersistWrite(
        p.adapter,
        p.key,
        this.getState({ include: p.fields as string[] | undefined }),
      );
      return true;
    } catch (error) {
      this.emit('persist-error', { error });
      return false;
    }
  }

  /** Restores the persisted state; false when nothing usable is stored (A20-F19). */
  restorePersisted(): boolean {
    const p = this.persistence;
    if (!p) return false;
    const snap = multiSelectPersistRead(p.adapter, p.key, p.ttl ?? 0);
    if (!snap) return false;
    this.setState(snap);
    return true;
  }

  clearPersisted(): void {
    this.persistence?.adapter.removeItem(this.persistence.key);
  }

  /** Value as a url parameter text (A20-F20). */
  toUrlParam(codec: MultiSelectUrlCodec = 'csv'): string {
    return multiSelectUrlEncode(this.model.values, codec);
  }

  /** Applies a url parameter text to the value (A20-F20). */
  fromUrlParam(text: string, codec: MultiSelectUrlCodec = 'csv'): void {
    const known = multiSelectUrlDecode(text, codec).filter((v) =>
      this.optionModel.find(v),
    );
    this.model.setValue(known, { force: true, reason: 'api' });
  }

  private storeState() {
    return {
      count: this.model.values.length,
      query: this.query,
      open: this.open,
    };
  }

  /** Subscribes to a selected slice of the state; returns the unsubscribe (A20-F22). */
  subscribe<T>(
    listener: (slice: T) => void,
    selector?: (state: { count: number; query: string; open: boolean }) => T,
    equal?: (a: T, b: T) => boolean,
  ): () => void {
    this.storeCache ??= new MultiSelectStore(() => this.storeState());
    return this.storeCache.subscribe(listener, selector, equal);
  }

  /** Mounts a new field into host with the vanilla factory (A21-F01). */
  mountInto(
    host: HTMLElement,
    options: MultiSelectFactoryOptions,
  ): MultiSelectHandle {
    return createMultiSelect(host, options);
  }

  /** Adapter-specific names of one option or event (A21-F22). */
  adapterNames(prop: string, kind: 'option' | 'event' = 'option') {
    return multiSelectAdapterNames(prop, kind);
  }

  /** Parity matrix rows for option and event names (A21-F22). */
  parity(options: readonly string[], events: readonly string[]) {
    return multiSelectParityMatrix(options, events);
  }

  private readonly perfNames = new Set<string>();
  private coalesced:
    | { first: readonly unknown[]; timer: ReturnType<typeof setTimeout> }
    | undefined;
  private moduleLoader: MultiSelectModuleLoader | undefined;
  private indexReadyFired = false;

  private mark(name: string): void {
    if (!this.perfMarks || typeof performance === 'undefined') return;
    const full = `${this.markPrefix}:${name}`;
    performance.mark(full);
    this.perfNames.add(full);
  }

  /** Marks recorded while perfMarks is on, newest last (A22-F20). */
  perfEntries(): readonly string[] {
    return typeof performance === 'undefined'
      ? []
      : performance
          .getEntriesByType('mark')
          .map((e) => e.name)
          .filter((n) => this.perfNames.has(n));
  }

  /** Clears the marks this field recorded (A22-F20). */
  clearPerfMarks(): void {
    for (const n of this.perfNames) performance.clearMarks(n);
    this.perfNames.clear();
  }

  /** Performance advisories for the current configuration when devWarnings is on (A22-F21). */
  advisories(): MultiSelectAdvisory[] {
    if (!this.devWarnings) return [];
    const opts = Array.isArray(this.options) ? this.options : [];
    return multiSelectAdvisories({
      optionCount: this.results.length,
      virtual: this.virtualScroll,
      hasOptionKey: this.optionKey !== undefined,
      objectOptions: opts.some((o) => typeof o === 'object' && o !== null),
      debounce: this.debounce,
      remote: this.dataSource !== undefined,
    });
  }

  /** Live resources the field holds, for leak checks (A22-F17). */
  resources(): { requests: number; timers: number; listeners: number } {
    return {
      requests: this.pendingControllers.size + (this.searchAbort ? 1 : 0),
      timers: (this.searchTimer ? 1 : 0) + (this.coalesced ? 1 : 0),
      listeners: this.destroyed ? 0 : 1,
    };
  }

  /** Warms the search index now instead of on first use; emits indexready once (A22-F16). */
  prepareSearchIndex(): void {
    this.computeResults();
    if (this.indexReadyFired) return;
    this.indexReadyFired = true;
    this.emit('indexready', { optionCount: this.results.length });
  }

  /** Loads an optional module once and reports progress through events (A22-F05). */
  loadModule(name: string): Promise<unknown> {
    this.moduleLoader ??= new MultiSelectModuleLoader(
      this.modules ?? {},
      (phase, n, error) =>
        this.emit(
          `module-${phase === 'start' ? 'load-start' : phase === 'loaded' ? 'loaded' : 'load-error'}`,
          { name: n, error },
        ),
    );
    return this.moduleLoader.load(name);
  }

  private viewWidth = 0;
  private readonly onResize = (): void => {
    const w =
      this.breakpointSource === 'container'
        ? this.clientWidth
        : (globalThis.innerWidth ?? 0);
    this.updateViewport(w);
  };
  private modality: MultiSelectInputModality = 'none';
  private mobileNow = false;

  /** Whether the field is currently in mobile mode (A23-F01). */
  isMobileMode(): boolean {
    return this.mobileNow;
  }

  /** Feeds a measured width; flips the mobile mode and emits mobile-mode-change (A23-F01). */
  updateViewport(width: number): boolean {
    this.viewWidth = width;
    const next = multiSelectIsMobile(width, this.mobileBreakpoint);
    if (next === this.mobileNow) return false;
    this.mobileNow = next;
    this.emit('mobile-mode-change', { mobile: next, width });
    this.requestUpdate();
    return true;
  }

  /** Panel mode in effect (A23-F06, F24). */
  get panelModeResolved(): MultiSelectPanelMode {
    return multiSelectResolvePanelMode({
      mode: this.panelMode,
      mobileMode: this.mobilePanelMode,
      mobile: this.mobileNow,
      optionCount: this.results.length,
      fullscreenThreshold: this.fullscreenThreshold,
      modality: this.modality,
      modalityAware: this.modalityAware,
    });
  }

  /** Last input device seen on the field (A23-F24). */
  get lastInputModality(): MultiSelectInputModality {
    return this.modality;
  }

  /** Records the input modality, for example from a pointer or key event (A23-F24). */
  noteModality(modality: MultiSelectInputModality): void {
    this.modality = modality;
  }

  /** Whether opening should focus the search input (A23-F11). */
  shouldAutofocusSearch(): boolean {
    return multiSelectShouldAutofocus(
      this.mobileSearchAutofocus,
      this.results.length,
      this.searchAutofocusThreshold,
      this.mobileNow,
    );
  }

  /** Moves the sheet to a snap point and emits sheet-snap-change (A23-F07). */
  snapSheet(index: number): boolean {
    if (index < 0 || index >= this.sheetSnapPoints.length) return false;
    this.sheetInitialSnap = index;
    this.emit('sheet-snap-change', {
      index,
      height: this.sheetSnapPoints[index],
    });
    return true;
  }

  /** Sets the keyboard inset custom property from the layout and visual viewport heights (A23-F10). */
  setKeyboardInset(layoutHeight: number, visualHeight: number): number {
    const inset = multiSelectKeyboardInset(layoutHeight, visualHeight);
    this.style.setProperty('--war-ms-keyboard-inset', `${inset}px`);
    this.emit('keyboard-visibility-change', { visible: inset > 0, inset });
    return inset;
  }

  /** Features lost when the native fallback is used (A23-F16). */
  nativeUnsupportedFeatures(): string[] {
    return multiSelectNativeUnsupported({
      grouped: this.groupBy !== undefined && this.groupBy !== '',
      hasTemplates:
        this.optionTemplate !== undefined || this.tagTemplate !== undefined,
      maxSelected: this.maxSelected,
      virtual: this.virtualScroll,
      allowCreate: this.allowCreate,
    });
  }

  /** Whether the native select is shown (A23-F15). */
  get nativeActive(): boolean {
    return (
      this.nativeFallback === 'always' ||
      (this.nativeFallback === 'mobile' && this.mobileNow)
    );
  }

  /** Reports a rotation; selection and scroll stay unless preserveStateOnResize is off (A23-F17). */
  rotate(width: number, height: number): void {
    const before = [...this.model.values];
    this.updateViewport(width);
    if (!this.preserveStateOnResize) this.listScroll = 0;
    this.emit('orientation-change', {
      orientation: width >= height ? 'landscape' : 'portrait',
      kept: this.preserveStateOnResize ? before : [],
    });
  }

  /** Whether a touch movement still counts as a tap (A23-F18). */
  isTap(dx: number, dy: number): boolean {
    return multiSelectIsTap(dx, dy, this.tapSlop);
  }

  private renderNative() {
    return html`<select
      part="native"
      multiple
      aria-label=${ifDefined(this.label || undefined)}
      ?disabled=${this.disabled}
      @change=${(e: Event) => {
        const picked = [...(e.target as HTMLSelectElement).selectedOptions].map(
          (o) => this.results[Number(o.value)],
        );
        this.model.setValue(
          picked.flatMap((o) => (o ? [this.optionModel.committedOf(o)] : [])),
          { force: true, reason: 'api' },
        );
        this.emit('native-fallback-change', { value: [...this.model.values] });
      }}
    >
      ${this.results.map(
        (o, i) =>
          html`<option
            value=${i}
            ?selected=${this.isSelected(this.optionModel.committedOf(o))}
            ?disabled=${o.disabled}
          >
            ${o.label}
          </option>`,
      )}
    </select>`;
  }

  private readonly reported = new Set<string>();
  private readonly actionGuard = new MultiSelectDedupe(50);

  /** Sanitizes template HTML with a strict or moderate allowlist (A24-F05, F06). */
  sanitize(html: string, preset: 'strict' | 'moderate' = 'strict'): string {
    const policy =
      preset === 'moderate'
        ? MULTI_SELECT_MODERATE_POLICY
        : MULTI_SELECT_STRICT_POLICY;
    const clean = multiSelectSanitizeHtml(html, policy, this.ownerDocument);
    return this.sanitizer ? this.sanitizer(clean) : clean;
  }

  /** Repairs any options input, reporting what changed through war-data-warning (A24-F09). */
  cleanOptions(raw: unknown): unknown[] {
    const { options, warnings } = multiSelectCleanOptions(raw);
    if (this.strictData && warnings.length > 0)
      this.emit('data-warning', { warnings, strict: true });
    else if (warnings.length > 0) this.emit('data-warning', { warnings });
    if (this.maxOptions > 0 && options.length > this.maxOptions) {
      this.emit('limit-exceeded', {
        limit: 'maxOptions',
        max: this.maxOptions,
        size: options.length,
      });
      return options.slice(0, this.maxOptions);
    }
    return options;
  }

  /** Label for an option, applying labelFallback and maxLabelLength (A24-F11, F13). */
  labelFor(item: unknown): string | undefined {
    const text = multiSelectLabelOf(
      item,
      this.textField || 'label',
      this.labelFallback,
      '(no label)',
      this.valueField || 'value',
    );
    if (text === undefined || this.maxLabelLength <= 0) return text;
    return multiSelectClamp(text, this.maxLabelLength).text;
  }

  /** Merges a config object without ever writing a hostile key (A24-F12). */
  applyConfig(config: unknown): string[] {
    const { dropped } = multiSelectSafeAssign(
      this as unknown as Record<string, unknown>,
      multiSelectOwnConfig(config),
    );
    if (dropped.length)
      this.emit('security-warning', { code: 'HOSTILE_KEYS', keys: dropped });
    return dropped;
  }

  /** True for the first of repeated identical actions; held keys and ghost clicks return false (A24-F15, F16). */
  acceptAction(key: string, repeat = false): boolean {
    if (repeat && this.ignoreKeyRepeat) return false;
    return this.actionGuard.accept(key);
  }

  /** Splits pasted text into at most maxPasteTokens clean values (A24-F22). */
  parsePaste(text: string): { tokens: string[]; truncated: boolean } {
    const out = multiSelectParsePaste(
      text,
      this.pasteDelimiters ?? ',;',
      this.maxPasteTokens,
    );
    this.emit('paste-result', out);
    return out;
  }

  /** Checks created text through createNormalize and validateCreate (A24-F23). */
  checkCreate(text: string): string | undefined {
    const t = this.createNormalize ? multiSelectSanitizeText(text) : text;
    if (t === '') return undefined;
    const verdict = this.validateCreate ? this.validateCreate(t) : true;
    if (verdict === false) {
      this.emit('create-rejected', { text });
      return undefined;
    }
    return typeof verdict === 'string' ? verdict : t;
  }

  /** Runs a developer callback and keeps a throw from breaking the field (A24-F25). */
  guarded<A extends unknown[], R>(
    name: string,
    fn: ((...args: A) => R) | undefined,
    fallback: R,
    ...args: A
  ): R {
    return multiSelectSafeCall(
      name,
      fn,
      fallback,
      (n, error) => {
        if (this.errorReporting === 'silent') return;
        if (this.errorReporting === 'once' && this.reported.has(n)) return;
        this.reported.add(n);
        this.emit('callback-error', { name: n, error });
      },
      ...args,
    );
  }

  /** Lists risky settings in the current configuration (A24-F26). */
  auditConfig(): MultiSelectAuditFinding[] {
    const findings = multiSelectAuditConfig({
      renderMode: this.renderMode,
      hasSanitizer: this.sanitizer !== undefined,
      hasTrustedTypes: false,
      maxSearchLength: this.maxSearchLength,
      maxOptions: this.maxOptions,
      remote: this.dataSource !== undefined,
      requestTimeoutMs: this.requestTimeoutMs,
    });
    if (this.diagnostics)
      for (const f of findings) this.emit('security-warning', f);
    return findings;
  }

  /** Every announcement spoken since mount, newest last (A25-F11). */
  readonly announcementLog = new MultiSelectAnnouncementLog();
  private lastLogged = '';

  /** State and event table of the field for the enabled features (A25-F04). */
  exportTransitionTable(): MultiSelectTransitionTable {
    return multiSelectTransitionTable({
      searchable: this.filterable,
      maxSelected: this.maxSelected !== undefined,
      creatable: this.allowCreate,
    });
  }

  /** Structural accessibility audit of the rendered field (A25-F10). */
  runA11yAudit(): MultiSelectAuditIssue[] {
    return multiSelectAuditA11y(this.renderRoot, this.label || undefined);
  }

  /** Part name that holds focus inside the field, or undefined (A25-F13). */
  getFocusedPart(): string | undefined {
    const active = (this.renderRoot as ShadowRoot).activeElement;
    return active?.getAttribute('part')?.split(' ')[0];
  }

  /** Visual states the gallery covers (A25-F14). */
  stateCatalog(): readonly string[] {
    return MULTI_SELECT_STATE_CATALOG;
  }

  /** Puts the field into one catalog state (A25-F14). */
  applyCatalogState(name: string): boolean {
    this.disabled = name === 'disabled';
    this.readonly = name === 'readonly';
    this.maxSelected =
      name === 'max-reached' ? this.model.values.length || 1 : undefined;
    if (name === 'empty') this.value = [];
    if (name === 'open') this.show();
    return MULTI_SELECT_STATE_CATALOG.includes(name);
  }

  /** Runtime features this browser provides (A25-F17). */
  selfCheck(): MultiSelectSelfCheckItem[] {
    return multiSelectSelfCheck();
  }

  /** Pseudo-localized copy of a text (A25-F16). */
  pseudo(text: string): string {
    return multiSelectPseudoLocalize(text);
  }

  /** Contract checks of this renderer (A25-F26). */
  conformance(): MultiSelectConformanceCheck[] {
    return multiSelectConformance(this);
  }

  /** Source of the current configuration in a framework tab (A26-F02). */
  snippet(
    framework: MultiSelectFramework,
    config: Readonly<Record<string, unknown>> = {},
  ): string {
    return multiSelectSnippet(
      framework,
      { placeholder: this.placeholder, ...config },
      this.results.map((o) => o.label),
    );
  }

  /** Playground state as a shareable text (A26-F21). */
  permalink(): string {
    return multiSelectPermalinkEncode({
      value: [...this.model.values],
      placeholder: this.placeholder,
      disabled: this.disabled,
    });
  }

  /** Applies a permalink; unknown or old text changes nothing (A26-F21). */
  applyPermalink(text: string): boolean {
    const s = multiSelectPermalinkDecode(text);
    if (!s) return false;
    if (Array.isArray(s.value))
      this.model.setValue(s.value as unknown[], { force: true, reason: 'api' });
    if (typeof s.placeholder === 'string') this.placeholder = s.placeholder;
    if (typeof s.disabled === 'boolean') this.disabled = s.disabled;
    return true;
  }

  /** Public property names, for the generated API reference (A26-F06). */
  apiReference(): { props: string[]; methods: readonly string[] } {
    return {
      props: multiSelectDescribeProps(
        this.constructor as { properties?: Record<string, unknown> },
      ),
      methods: this.api.methods,
    };
  }

  /** Keyboard bindings for the guidance table (A26-F07). */
  keyboardTable(): readonly MultiSelectKeyRow[] {
    return MULTI_SELECT_KEY_TABLE;
  }

  /** ARIA attributes of the input, list and active option (A26-F08). */
  ariaState(): Record<string, Record<string, string>> {
    const grab = (el: Element | null | undefined): Record<string, string> =>
      Object.fromEntries(
        [...(el?.attributes ?? [])]
          .filter((a) => a.name.startsWith('aria-') || a.name === 'role')
          .map((a) => [a.name, a.value]),
      );
    const root = this.renderRoot;
    const activeId = root
      .querySelector('[role=combobox]')
      ?.getAttribute('aria-activedescendant');
    return {
      input: grab(root.querySelector('[role=combobox]')),
      listbox: grab(root.querySelector('[role=listbox]')),
      activeOption: grab(
        activeId ? root.querySelector(`#${CSS.escape(activeId)}`) : null,
      ),
    };
  }

  /** Development warnings for this configuration (A26-F12). */
  diagnoseConfig(controlled = false, hasDefault = false): MultiSelectWarning[] {
    return multiSelectDevWarnings({
      options: this.results.map((o) => o.item),
      keyOf: (o) =>
        (o as { id?: unknown; value?: unknown })?.id ??
        (o as { value?: unknown })?.value ??
        o,
      hasAccessibleName: this.label !== '' || !!this.getAttribute('aria-label'),
      controlled,
      hasDefault,
    });
  }

  /** Maps a third-party select config onto this component (A26-F20). */
  convertConfig(config: Readonly<Record<string, unknown>>) {
    return multiSelectConvertConfig(config);
  }

  /** Deprecated names a config still uses (A26-F25). */
  deprecationsIn(config: Readonly<Record<string, unknown>>) {
    return multiSelectDeprecationsIn(config);
  }

  /** Folds or unfolds a group by its key. */
  toggleGroup(key: string): void {
    this.groupModel?.toggle(key);
    this.results = this.computeResults();
    this.tracker.update(this.results);
    this.requestUpdate();
  }

  /** Selects every enabled option of a group. */
  selectGroup(key: string): boolean {
    if (this.isGroupDisabled(key)) return false;
    return this.groupOptions(key).reduce(
      (changed, o) =>
        this.model.select(this.optionModel.committedOf(o), 'api') || changed,
      false,
    );
  }

  /** Deselects every option of a group. */
  deselectGroup(key: string): boolean {
    if (this.isGroupDisabled(key)) return false;
    return this.groupOptions(key).reduce(
      (changed, o) =>
        this.model.deselect(this.optionModel.committedOf(o), 'api') || changed,
      false,
    );
  }

  private groupOptions(key: string): OptionItem<unknown>[] {
    return (this.groupRows ?? []).flatMap((row) =>
      row.type === 'option' && row.group === key && !row.option.disabled
        ? [row.option]
        : [],
    );
  }

  /** Folds every group. */
  collapseGroups(): void {
    this.groupModel?.collapseAll();
    this.results = this.computeResults();
    this.requestUpdate();
  }

  expandGroups(): void {
    this.groupModel?.expandAll();
    this.results = this.computeResults();
    this.requestUpdate();
  }

  private past: (readonly unknown[])[] = [];
  private future: (readonly unknown[])[] = [];
  private restoring = false;
  private dragFrom = -1;

  override focus(options?: FocusOptions): void {
    this.input?.focus(options);
  }

  formStateRestoreCallback(state: unknown): void {
    this.model.setValue(multiSelectRestoreValues(state, undefined), {
      force: true,
      reason: 'api',
    });
  }

  get dirty(): boolean {
    return multiSelectIsDirty(this.model.values, this.initial);
  }

  get pristine(): boolean {
    return !this.dirty;
  }

  markAsTouched(): void {
    if (this.touched) return;
    this.touched = true;
    this.afterStateChange();
  }

  markAsPristine(): void {
    this.initial = [...this.model.values];
    this.touched = false;
    this.submitted = false;
    this.afterStateChange();
  }

  /** All current issues: built-in rules, custom validators and server errors. */
  get errors(): MultiSelectIssue[] {
    const values = this.model.values;
    const out: MultiSelectIssue[] = [];
    const msg = (key: string, n?: number) =>
      multiSelectErrorMessage(
        key,
        this.errorMessages,
        n === undefined ? {} : { n },
      );
    if (this.required && values.length === 0)
      out.push({ key: 'required', message: msg('required') });
    if (
      this.minSelected !== undefined &&
      values.length > 0 &&
      values.length < this.minSelected
    )
      out.push({ key: 'min', message: msg('min', this.minSelected) });
    if (this.maxSelected !== undefined && values.length > this.maxSelected)
      out.push({ key: 'max', message: msg('max', this.maxSelected) });
    out.push(
      ...multiSelectRunValidators(this.validators, values, {
        options: values,
        siblings: this.siblingValues(),
      }),
      ...this.asyncIssues,
      ...this.serverIssues,
    );
    return out;
  }

  private siblingValues(): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    const form = this.form;
    if (form) for (const [k, v] of new FormData(form)) out[k] = v;
    return { ...out, ...this.siblings };
  }

  /** Resolves selected values missing from the options through resolveValues (A10-F20). */
  async retryResolve(): Promise<
    ReadonlyMap<unknown, MultiSelectUnresolvedReason>
  > {
    const resolver = this.resolveValues;
    if (!resolver) return this.unresolved;
    const todo = this.model.values.filter((v) => !this.optionModel.find(v));
    if (todo.length === 0) {
      this.unresolved = new Map();
      return this.unresolved;
    }
    const found: { value: unknown; label: string }[] = [];
    const unresolved = new Map<unknown, MultiSelectUnresolvedReason>();
    for (const batch of multiSelectBatches(todo, this.resolveBatchSize)) {
      const out = await multiSelectResolve(batch, resolver);
      found.push(...out.found);
      for (const [k, r] of out.unresolved) unresolved.set(k, r);
    }
    for (const f of found) this.labelCache.set(f.value, f.label);
    this.unresolved = unresolved;
    for (const v of multiSelectUnresolvedDrops(
      unresolved,
      this.unresolvedStrategy,
    ))
      this.model.deselect(v, 'api');
    this.emit('unresolved', { values: [...unresolved] });
    this.requestUpdate();
    return unresolved;
  }

  /** Re-runs validation now, for dependencies the component cannot observe (A15-F15). */
  revalidate(): void {
    this.syncForm();
    this.afterStateChange();
  }

  /** Applies server-side errors; they clear on the next value change. */
  setErrors(errors: MultiSelectServerErrors | null | undefined): void {
    this.serverIssues = multiSelectServerIssues(errors);
    this.shownError = this.serverIssues.length > 0;
    this.submitted = this.submitted || this.serverIssues.length > 0;
    this.syncForm();
    this.requestUpdate();
  }

  clearErrors(): void {
    this.setErrors(null);
  }

  get validity(): ValidityState {
    return (this.internals?.validity ?? {
      valid: this.errors.length === 0,
    }) as ValidityState;
  }

  get validationMessage(): string {
    return this.errors[0]?.message ?? '';
  }

  checkValidity(): boolean {
    return this.internals?.checkValidity() ?? this.errors.length === 0;
  }

  reportValidity(): boolean {
    this.submitted = true;
    const ok = this.internals?.reportValidity() ?? this.errors.length === 0;
    this.afterStateChange();
    return ok;
  }

  private get errorsVisible(): boolean {
    const visible = multiSelectErrorsVisible(
      this.validateOn,
      this.revalidateOn,
      { touched: this.touched, dirty: this.dirty, submitted: this.submitted },
      this.shownError,
    );
    return visible && this.errors.length > 0;
  }

  private afterStateChange(): void {
    this.toggleAttribute('data-touched', this.touched);
    this.toggleAttribute('data-dirty', this.dirty);
    this.toggleAttribute('data-invalid', this.errors.length > 0);
    this.toggleAttribute('data-user-invalid', this.errorsVisible);
    this.toggleAttribute('data-pending', this.asyncRunner.pending);
    this.toggleAttribute('data-validating', this.asyncRunner.pending);
    if (this.errorsVisible) this.shownError = true;
    this.requestUpdate();
    this.emit('statechange', {
      touched: this.touched,
      dirty: this.dirty,
      pristine: this.pristine,
      invalid: this.errors.length > 0,
    });
  }

  private runAsync(): void {
    if (this.asyncValidators.length === 0) return;
    const values = [...this.model.values];
    this.toggleAttribute('data-pending', true);
    void this.asyncRunner
      .run(this.asyncValidators, values, {
        options: values,
        siblings: this.siblingValues(),
      })
      .then((issues) => {
        if (!issues) return;
        this.asyncIssues = issues;
        this.syncForm();
        this.afterStateChange();
      });
  }

  formResetCallback(): void {
    this.touched = false;
    this.submitted = false;
    this.shownError = false;
    this.serverIssues = [];
    this.asyncIssues = [];
    this.model.setValue(this.initial, { force: true, reason: 'reset' });
  }

  formDisabledCallback(disabled: boolean): void {
    this.disabled = disabled || this.disabled;
  }

  private get input(): HTMLInputElement | null {
    return this.renderRoot.querySelector<HTMLInputElement>('[part=input]');
  }

  private get locked(): boolean {
    return this.disabled || this.readonly;
  }

  private createModel(): MultiValueModel<unknown> {
    return new MultiValueModel<unknown>({
      ...(this.maxSelected !== undefined
        ? { maxSelected: this.maxSelected }
        : {}),
      ...(this.minSelected !== undefined
        ? { minSelected: this.minSelected }
        : {}),
      serializeMode: this.serializeMode,
      delimiter: this.delimiter,
      reorderable: this.reorderable,
      locked: (value: unknown) => this.isLockedValue(value),
      orphans: this.orphans,
      ...(this.beforeChange ||
      Object.keys(this.groupLimits).length > 0 ||
      this.selectedSort !== 'insertion'
        ? {
            beforeChange: (change: {
              value: readonly unknown[];
              previousValue: readonly unknown[];
              reason: string;
            }) => {
              const limited = multiSelectEnforceGroupLimits(
                change.previousValue,
                change.value,
                (v) => this.groupOfValue(v),
                this.groupLimits,
              );
              if (limited !== change.value) return false;
              const custom = this.beforeChange?.(change.value, {
                previous: change.previousValue,
                reason: change.reason,
              });
              if (custom === false) return false;
              const base = Array.isArray(custom) ? custom : change.value;
              const sorted = multiSelectSortSelected(
                base,
                this.selectedSort,
                (v) =>
                  this.optionModel.options.findIndex(
                    (o) => this.optionModel.committedOf(o) === v,
                  ),
                (v) => this.labelOf(v),
              );
              return sorted === change.value ? undefined : sorted;
            },
          }
        : {}),
      ...((this.isOptionEqual ?? this.valueEquals)
        ? { valueKey: (v: unknown) => this.canonicalValue(v) }
        : {}),
      onChange: (change) => this.handleChange(change),
      onLimitReached: ({ kind, limit }) => {
        this.emit('limit', { kind, limit });
      },
    });
  }

  private isLockedValue(value: unknown): boolean {
    if (this.lockedValues.some((l) => Object.is(l, value))) return true;
    if (!this.lockedField) return false;
    const item = this.optionModel.find(value);
    const raw = item?.item as Record<string, unknown> | undefined;
    return raw?.[this.lockedField] === true;
  }

  private handleChange(change: MultiChange<unknown>): void {
    if (!this.restoring) {
      this.past.push(change.previousValue);
      if (this.past.length > 50) this.past.shift();
      this.future = [];
    }
    for (const r of change.removed) this.pendingControllers.get(r)?.abort();
    this.syncing = true;
    this.value = change.value;
    this.syncing = false;
    this.tick++;
    this.syncForm();
    if (this.silent) return;
    if (this.changeDepth >= this.maxReentrantDepth) {
      this.emit('reentrancy-error', { depth: this.changeDepth });
      return;
    }
    this.mark('change');
    if (this.emitPerItemEvents) {
      for (const v of change.added) this.emit('tag-add', { value: v });
      for (const v of change.removed) this.emit('tag-remove', { value: v });
    }
    if (this.coalesceChanges) {
      const first = this.coalesced?.first ?? change.previousValue;
      clearTimeout(this.coalesced?.timer);
      const timer = setTimeout(() => {
        this.coalesced = undefined;
        const now = [...this.model.values];
        this.emit('change', {
          value: now,
          added: now.filter((v) => !first.includes(v)),
          removed: first.filter((v) => !now.includes(v)),
          reason: change.reason,
          coalesced: true,
        });
      }, this.changeThrottleMs);
      this.coalesced = { first, timer };
      return;
    }
    this.changeDepth++;
    try {
      this.emit('change', {
        value: [...change.value],
        added: [...change.added],
        removed: [...change.removed],
        reason: change.reason,
        ...(this.valueMode === 'option'
          ? {
              options: change.value.map(
                (v) => this.optionModel.find(v)?.item ?? v,
              ),
            }
          : {}),
      });
    } finally {
      this.changeDepth--;
    }
  }

  private readonly labelCache = new Map<unknown, string>();

  private labelOf(value: unknown): string {
    return (
      this.optionModel.find(value)?.label ??
      this.labelCache.get(value) ??
      (typeof value === 'string' || typeof value === 'number'
        ? String(value)
        : '')
    );
  }

  private readonly onInvalid = (): void => {
    this.submitted = true;
    this.afterStateChange();
    this.setOpen(false);
    this.input?.focus();
  };

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('invalid', this.onInvalid);
    document.addEventListener('pointerdown', this.onDocPointerDown, true);
    document.addEventListener('pointermove', this.onDocPointerMove);
    document.addEventListener('pointerup', this.onDocPointerEnd);
    document.addEventListener('pointercancel', this.onDocPointerCancel);
    globalThis.addEventListener?.('blur', this.onWindowBlur);
    globalThis.addEventListener?.('resize', this.onResize);
    globalThis.addEventListener?.('online', this.onOnline);
    globalThis.addEventListener?.('offline', this.onOffline);
    if (this.dataSource && !this.source) this.setupSource();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('invalid', this.onInvalid);
    document.removeEventListener('pointerdown', this.onDocPointerDown, true);
    document.removeEventListener('pointermove', this.onDocPointerMove);
    document.removeEventListener('pointerup', this.onDocPointerEnd);
    document.removeEventListener('pointercancel', this.onDocPointerCancel);
    globalThis.removeEventListener?.('blur', this.onWindowBlur);
    this.endGesture(false);
    this.unlockScroll?.();
    this.unlockScroll = undefined;
    globalThis.removeEventListener?.('online', this.onOnline);
    globalThis.removeEventListener?.('resize', this.onResize);
    globalThis.removeEventListener?.('offline', this.onOffline);
    this.sourceOff?.();
    this.sourceOff = undefined;
    this.teardownSource();
  }

  private setupSource(): void {
    this.teardownSource();
    if (!this.dataSource) return;
    const user = this.dataSource;
    const note = (phase: MultiSelectRequestPhase, query: string): void => {
      this.emit('request', { phase, query });
      if (this.debugLog) this.requestLog.add({ phase, query, at: Date.now() });
    };
    const wrapped: DataSourceFn<unknown> = (ctx) => {
      const query = (ctx as { query?: string }).query ?? '';
      if (this.offline) return Promise.reject(new Error('offline'));
      if (!multiSelectQueryAllowed(query, this.minQueryLength))
        return Promise.resolve([]);
      note('start', query);
      const aborted = (): boolean =>
        (ctx as { signal?: AbortSignal }).signal?.aborted === true;
      return multiSelectWithTimeout(
        Promise.resolve(user({ ...ctx, params: this.sourceParams })),
        this.requestTimeoutMs,
      ).then(
        (res) => {
          if (aborted()) {
            note('abort', query);
            return [];
          }
          if (this.validateResponse && !this.validateResponse(res)) {
            this.emit('data-warning', {
              warnings: [
                {
                  code: 'RESPONSE_REJECTED',
                  message: 'validateResponse refused the response',
                },
              ],
            });
            return [];
          }
          const mapped = multiSelectMapResponse(res, this.transformResponse);
          this.serverTotal = mapped.total;
          note('success', query);
          return mapped.items;
        },
        (error: unknown) => {
          note(aborted() ? 'abort' : 'error', query);
          throw error;
        },
      );
    };
    const source = new AsyncSource<unknown>({
      dataSource: wrapped,
      debounceMs: this.debounce,
      fetchOnFocus: this.fetchOn === 'focus',
    });
    this.source = source;
    this.unsubscribeSource = source.subscribe(() => this.requestUpdate());
    if (this.fetchOn === 'mount') source.input('');
  }

  private teardownSource(): void {
    this.unsubscribeSource?.();
    this.unsubscribeSource = undefined;
    this.source?.dispose();
    this.source = undefined;
    this.sourceItems = undefined;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('locale') && this.locale) {
      const i18n = new MsI18n(this.locale);
      this.noResultsText = i18n.t('noResults');
      this.loadingText = i18n.t('loading');
      this.errorText = i18n.t('error');
      this.selectAllText = i18n.t('selectAll');
      this.clearAllText = i18n.t('clearAll');
      this.dir =
        this.dir ||
        (this.locale.startsWith('ar') || this.locale.startsWith('he')
          ? 'rtl'
          : '');
    }
    if (changed.has('dataSource') || changed.has('debounce')) {
      if (this.dataSource) this.setupSource();
      else this.teardownSource();
    }
    const asyncItems = this.source?.results;
    const asyncChanged =
      this.source !== undefined && asyncItems !== this.sourceItems;
    if (asyncChanged) this.sourceItems = asyncItems;
    const rebuild =
      asyncChanged ||
      changed.has('options') ||
      changed.has('optionsContext') ||
      changed.has('textField') ||
      changed.has('valueField') ||
      changed.has('descriptionField') ||
      changed.has('disabledField') ||
      changed.has('getOptionLabel') ||
      changed.has('getOptionValue') ||
      changed.has('optionKey') ||
      changed.has('duplicatePolicy') ||
      changed.has('groups') ||
      changed.has('groupOrder') ||
      changed.has('optionSort') ||
      changed.has('selectedFirst') ||
      changed.has('normalizeOption');
    if (changed.has('sourceParams') && this.source && this.dataSource)
      this.setupSource();
    if (changed.has('optionsSource')) {
      this.sourceOff?.();
      this.sourceOff = this.optionsSource
        ? multiSelectConnectSource(this.optionsSource, (o) => {
            this.options = o;
          })
        : undefined;
    }
    const anchorFrom =
      rebuild && this.anchorOnUpdate && this.virtualActive && this.open
        ? {
            labels: this.results.map((o) => o.label),
            first: this.axis().visibleRange(this.listScroll, this.listHeight)
              .visible.start,
          }
        : undefined;
    if (rebuild) {
      const gated =
        typeof this.options === 'function' &&
        this.loadOn !== 'immediate' &&
        !this.loaded;
      const derived = gated
        ? []
        : multiSelectNormalizeOptions(this.options, this.optionsContext);
      const raw = this.source ? (asyncItems ?? []) : this.normalizeAll(derived);
      const keyFn = this.optionKey;
      const prepared = this.prepareOptions(raw);
      this.optionModel = new OptionModel<unknown>(prepared, {
        ...(this.getOptionLabel ? { textAccessor: this.getOptionLabel } : {}),
        ...(this.getOptionValue ? { valueAccessor: this.getOptionValue } : {}),
        ...(keyFn ? { trackBy: keyFn } : {}),
        ...(this.textField ? { textField: this.textField } : {}),
        ...(this.valueField ? { valueField: this.valueField } : {}),
        ...(this.descriptionField
          ? { descriptionField: this.descriptionField }
          : {}),
        ...(this.disabledField ? { disabledField: this.disabledField } : {}),
      });
      this.engine = new SearchEngine<unknown>(this.optionModel);
    }
    if (
      changed.has('filterMatchMode') ||
      changed.has('filterMinLength') ||
      changed.has('filterMaxResults')
    )
      this.results = this.computeResults();
    if (rebuild || changed.has('match') || changed.has('ignoreDiacritics')) {
      this.engine.update({
        strategy: this.match,
        ignoreDiacritics: this.ignoreDiacritics,
      });
    }
    if (
      changed.has('lockedValues') ||
      changed.has('beforeChange') ||
      changed.has('selectedSort') ||
      changed.has('groupLimits') ||
      changed.has('orphans') ||
      changed.has('isOptionEqual') ||
      changed.has('valueEquals') ||
      changed.has('lockedField') ||
      changed.has('reorderable') ||
      changed.has('maxSelected') ||
      changed.has('minSelected') ||
      changed.has('serializeMode') ||
      changed.has('delimiter')
    ) {
      const current = this.model.values;
      this.model = this.createModel();
      this.model.setValue(current, { force: true });
    }
    if (rebuild && this.orphans !== 'keep' && this.initialised)
      this.model.resolveOrphans(
        this.optionModel.options.map((o) => this.optionModel.committedOf(o)),
      );
    if (changed.has('value') && !this.syncing) {
      const wanted = this.value;
      const same =
        wanted.length === this.model.values.length &&
        wanted.every((v, i) => Object.is(v, this.model.values[i]));
      if (!this.initialised) {
        this.initial = wanted;
        this.initialised = true;
      }
      if (!same) this.model.setValue(wanted, { force: true });
    }
    if (this.resolveValues && changed.has('value') && this.initialised)
      void this.retryResolve();
    this.results = this.computeResults();
    this.tracker.update(this.results);
    if (anchorFrom) {
      const at = multiSelectAnchorIndex(
        anchorFrom.labels,
        this.results.map((o) => o.label),
        anchorFrom.first,
      );
      if (at !== undefined && at !== anchorFrom.first) {
        this.listScroll = this.axis().offset(at);
        const list =
          this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
        if (list) list.scrollTop = this.listScroll;
      }
    }
    const message = this.bulkMessage
      ? this.bulkMessage
      : this.offline
        ? this.offlineText
        : this.source?.state === 'loading'
          ? this.loadingText
          : this.source?.state === 'error'
            ? this.errorText
            : this.open
              ? this.results.length === 0
                ? this.noResultsText
                : this.resultsMessage(this.results.length)
              : '';
    this.announcement =
      message === ''
        ? ''
        : this.holdResults && this.open && !this.bulkMessage
          ? this.announcement
          : ((this.announceDelay > 0
              ? this.announceDebounced
              : this.announceThrottled)(
              message,
              this.source?.state === 'error' ||
                this.offline ||
                !!this.bulkMessage,
            ) ?? this.announcement);
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (this.tracker.index !== this.lastActive) {
      this.lastActive = this.tracker.index;
      const o = this.results[this.tracker.index];
      this.emit('active-change', {
        activeIndex: this.tracker.index,
        activeOption: o?.label,
      });
    }
    if (!this.readyFired && this.prepareIndex !== 'lazy') {
      const run = (): void => this.prepareSearchIndex();
      if (this.prepareIndex === 'idle' && 'requestIdleCallback' in globalThis)
        (
          globalThis as unknown as {
            requestIdleCallback: (cb: () => void) => void;
          }
        ).requestIdleCallback(run);
      else run();
    }
    if (!this.readyFired) {
      this.readyFired = true;
      this.hydrated = true;
      this.emit('ready', {
        initialValue: [...this.model.values],
        optionCount: this.results.length,
      });
    }
    if (this.tagMaxWidth > 0)
      this.style.setProperty('--war-ms-tag-max', `${this.tagMaxWidth}px`);
    else this.style.removeProperty('--war-ms-tag-max');
    this.storeCache?.notify();
    if (this.persistence) {
      if (!this.persistReady) {
        this.persistReady = true;
        this.restorePersisted();
      } else if (changed.has('value')) this.persistNow();
    }
    this.toggleAttribute('data-mobile', this.mobileNow);
    this.style.setProperty(
      '--war-ms-panel-duration',
      this.animation === 'none' ? '0ms' : `${this.animationDuration}ms`,
    );
    this.toggleAttribute('data-safe-area', this.respectSafeArea);
    if (this.announcement !== this.lastLogged) {
      this.lastLogged = this.announcement;
      this.announcementLog.add(this.announcement);
    }
    this.toggleAttribute('data-focused', this.focused);
    this.toggleAttribute('data-open', this.open);
    this.toggleAttribute('data-disabled', this.disabled);
    this.toggleAttribute('data-readonly', this.readonly);
    this.toggleAttribute('data-loading', this.source?.state === 'loading');
    this.toggleAttribute('data-invalid', this.errorsVisible);
    this.applySlots();
    this.toggleAttribute('data-filled', this.model.values.length > 0);
    this.setAttribute('data-state', this.uiState);
    this.measureRendered();
    if (this.roveFocus) {
      this.roveFocus = false;
      const active = this.tracker.active;
      if (this.focusStrategy === 'roving' && this.open && active)
        this.renderRoot
          .querySelector<HTMLElement>(`#${this.uid}-opt-${active.id}`)
          ?.focus();
    }
    if (this.virtualActive && this.open) {
      const { visible } = this.axis().visibleRange(
        this.listScroll,
        this.listHeight,
      );
      const key = `${visible.start}:${visible.end}`;
      if (key !== this.lastRange) {
        this.lastRange = key;
        this.emit('virtual-range', {
          startIndex: visible.start,
          endIndex: visible.end,
        });
      }
    }
    if (
      changed.has('name') ||
      changed.has('required') ||
      changed.has('disabled') ||
      changed.has('value') ||
      changed.has('minSelected') ||
      changed.has('maxSelected') ||
      changed.has('validators') ||
      changed.has('validateDeps') ||
      changed.has('siblings') ||
      changed.has('errorMessages')
    ) {
      if (changed.has('value') && this.serverIssues.length > 0)
        this.serverIssues = [];
      this.syncForm();
      if (changed.has('value')) this.runAsync();
      this.afterStateChange();
    }
  }

  private computeResults(): readonly OptionItem<unknown>[] {
    return multiSelectTime(
      'filter',
      this.optionModel.options.length,
      this.onTiming,
      () => this.computeResultsInner(),
    );
  }

  private computeResultsInner(): readonly OptionItem<unknown>[] {
    this.matchRanges.clear();
    let found: readonly OptionItem<unknown>[];
    if (this.source) found = this.optionModel.options;
    else {
      const active =
        this.query.length >= this.filterMinLength ? this.query : '';
      let hits = this.engine.search(active).hits;
      if (this.filterMatchMode === 'startsWith' && active !== '') {
        const q = active.toLowerCase();
        hits = hits.filter((h) => h.option.label.toLowerCase().startsWith(q));
      }
      const loc = this.filterLocale || undefined;
      const textsOf = (o: OptionItem<unknown>): string[] => {
        const item = o.item as Record<string, unknown> | null;
        const extra =
          item !== null && typeof item === 'object'
            ? this.filterFields.map((k) => {
                const v = item[k];
                return typeof v === 'string' || typeof v === 'number'
                  ? String(v)
                  : '';
              })
            : [];
        return [o.label, ...extra];
      };
      if (active !== '' && this.filterMatcher) {
        const m = this.filterMatcher;
        hits = this.optionModel.options
          .filter((o) => m(active, o.item, o.label))
          .map((option) => ({ option, field: 0, ranges: [] }) as never);
      } else if (
        active !== '' &&
        (this.filterFields.length > 0 || this.filterLocale !== '')
      ) {
        const extra = this.optionModel.options.filter(
          (o) => multiSelectBestTier(active, textsOf(o), loc) < 4,
        );
        const known = new Set(hits.map((h) => h.option.id));
        hits = [
          ...hits,
          ...extra
            .filter((o) => !known.has(o.id))
            .map((option) => ({ option, field: 1, ranges: [] }) as never),
        ];
      }
      if (this.filterSort && active !== '')
        hits = [
          ...multiSelectRank(hits, (h) =>
            multiSelectBestTier(active, textsOf(h.option), loc),
          ),
        ];
      for (const hit of hits)
        if (hit.field === 0 && hit.ranges.length > 0)
          this.matchRanges.set(hit.option.id, hit.ranges);
      found = hits.map((h) => h.option);
    }
    if (this.selectedFirst) {
      const live = this.stableOrder ? this.openSnapshot : undefined;
      found = multiSelectSelectedFirst(found, (o) => {
        const v = this.optionModel.committedOf(o);
        return live ? live.has(v) : this.model.has(v);
      });
    }
    this.hiddenResultCount = 0;
    if (this.filterMaxResults > 0 && found.length > this.filterMaxResults) {
      this.hiddenResultCount = found.length - this.filterMaxResults;
      found = found.slice(0, this.filterMaxResults);
    }
    const flat = this.hideSelected
      ? found.filter((o) => !this.model.has(this.optionModel.committedOf(o)))
      : found;
    if (!this.groupBy) {
      this.groupModel = undefined;
      this.groupRows = undefined;
      return flat;
    }
    this.groupModel ??= new GroupModel<unknown>({ groupBy: this.groupBy });
    this.groupModel.update({
      groupBy: this.groupBy,
      fallbackGroup: 'Other',
      collapsible: this.collapsibleGroups,
    });
    this.groupRows = this.groupModel.setItems(flat, this.query);
    return this.groupModel.options;
  }

  private syncForm(): void {
    if (!this.internals) return;
    if (this.disabled || this.name === '') this.internals.setFormValue(null);
    else {
      const data = new FormData();
      for (const [key, text] of this.model.formEntries(this.name))
        data.append(key, text);
      this.internals.setFormValue(data);
    }
    const issues = this.errors;
    if (issues.length === 0) this.internals.setValidity({});
    else if (issues[0]?.key === 'required')
      this.internals.setValidity(
        { valueMissing: true },
        issues[0].message,
        this.input ?? undefined,
      );
    else
      this.internals.setValidity(
        {
          customError: true,
          rangeUnderflow: issues[0]?.key === 'min',
          rangeOverflow: issues[0]?.key === 'max',
        },
        issues[0]?.message ?? '',
        this.input ?? undefined,
      );
  }

  private setOpen(open: boolean): void {
    if (open === this.open) return;
    if (open && this.locked) return;
    if (
      !this.emit(
        open ? 'before-open' : 'before-close',
        { reason: 'api' },
        { cancelable: true },
      )
    )
      return;
    this.openSnapshot = open ? new Set(this.model.values) : undefined;
    if (this.selectedFirst) {
      this.results = this.computeResults();
      this.tracker.update(this.results);
    }
    if (open) {
      this.draftBase =
        this.applyMode === 'deferred' ? this.model.values : undefined;
      this.resolveVariant();
    } else if (this.draftBase) {
      const base = this.draftBase;
      this.draftBase = undefined;
      this.model.setValue(base, { force: true, reason: 'api' });
    }
    if (!open && this.restoreScroll)
      this.savedScroll = { top: this.listScroll, index: this.tracker.index };
    this.mark(open ? 'open' : 'close');
    this.open = open;
    this.machine?.send(open ? 'OPEN' : 'CLOSE');
    this.emit(open ? 'opened' : 'closed', {});
    if (open && this.lockScroll && !this.unlockScroll)
      this.unlockScroll = multiSelectLockScroll(document);
    if (!open) {
      if (this.shadowRoot?.activeElement?.getAttribute('role') === 'option')
        this.input?.focus();
      this.unlockScroll?.();
      this.unlockScroll = undefined;
      this.selectionMode = false;
    }
    if (open) this.afterOpenScroll();
    if (open) this.ensureLoaded('open');
    if (open && this.fetchOn === 'open') this.source?.input(this.query);
    if (!open) {
      this.tracker.setActiveIndex(-1);
      this.activeGroup = undefined;
      if (this.filterResetOn.includes('close')) this.query = '';
    }
    this.emit(open ? 'open' : 'close', undefined);
  }

  /** Turns typed text into a value: an existing option with the same label, or the text itself. */
  private create(text: string): boolean {
    if (this.locked) return false;
    const checked = multiSelectCheckEntry(text, {
      ...(this.normalizeEntry ? { normalize: this.normalizeEntry } : {}),
      ...(this.validateEntry ? { validate: this.validateEntry } : {}),
      ...(this.entryMinLength !== undefined
        ? { minLength: this.entryMinLength }
        : {}),
      ...(this.entryMaxLength !== undefined
        ? { maxLength: this.entryMaxLength }
        : {}),
      ...(this.entryPattern !== undefined
        ? { pattern: this.entryPattern }
        : {}),
    });
    if (!checked.ok) {
      this.entryError = checked.error;
      this.emit('entry-error', { text: checked.text, error: checked.error });
      this.requestUpdate();
      return false;
    }
    this.entryError = '';
    let label = checked.text;
    if (this.beforeCreate) {
      const r = this.beforeCreate(label);
      if (r === false) return false;
      if (typeof r === 'string' && r.trim() !== '') label = r.trim();
    }
    const match = this.optionModel.options.find(
      (o) => o.label.toLowerCase() === label.toLowerCase(),
    );
    const value = match
      ? this.optionModel.committedOf(match)
      : this.createOption
        ? this.createOption(label)
        : label;
    this.labelCache.set(value, match?.label ?? label);
    const added = this.model.has(value)
      ? false
      : this.model.select(value, 'api');
    this.query = '';
    if (added && !match && this.createScope === 'options')
      this.options = [...multiSelectNormalizeOptions(this.options), value];
    this.results = this.computeResults();
    this.tracker.update(this.results);
    this.tracker.setActiveIndex(-1);
    if (added && !match) {
      this.createdValues = new Set([...this.createdValues, value]);
      this.emit('create', { value: label });
      if (this.createHandler) this.persist(value, label);
    }
    this.requestUpdate();
    return added;
  }

  private persist(value: unknown, label: string): void {
    const hook = this.createHandler;
    if (!hook || this.pendingControllers.has(value)) return;
    const controller = new AbortController();
    this.pendingControllers.set(value, controller);
    this.pendingValues = new Set([...this.pendingValues, value]);
    const settle = (): void => {
      this.pendingControllers.delete(value);
      this.pendingValues = new Set(
        [...this.pendingValues].filter((v) => v !== value),
      );
    };
    void Promise.resolve()
      .then(() => hook(value, controller.signal))
      .then(() => {
        settle();
        this.requestUpdate();
      })
      .catch((error: unknown) => {
        settle();
        if (controller.signal.aborted) return;
        this.model.deselect(value, 'api');
        this.failedEntries = [...this.failedEntries, label];
        this.entryError = 'create-failed';
        this.emit('create-error', { value: label, error });
        this.requestUpdate();
      });
  }

  /** Retries a failed creation. */
  retryCreate(text: string): boolean {
    this.failedEntries = this.failedEntries.filter((t) => t !== text);
    this.entryError = '';
    return this.create(text);
  }

  /** Forgets a failed creation. */
  dismissFailed(text: string): void {
    this.failedEntries = this.failedEntries.filter((t) => t !== text);
    this.requestUpdate();
  }

  /** Splits pasted text and runs each token through the pipeline. */
  pasteEntries(text: string): MultiSelectPasteSummary {
    const tokens = multiSelectSplitPaste(text, this.pasteDelimiters);
    const rules = {
      ...(this.normalizeEntry ? { normalize: this.normalizeEntry } : {}),
      ...(this.validateEntry ? { validate: this.validateEntry } : {}),
      ...(this.entryMinLength !== undefined
        ? { minLength: this.entryMinLength }
        : {}),
      ...(this.entryMaxLength !== undefined
        ? { maxLength: this.entryMaxLength }
        : {}),
      ...(this.entryPattern !== undefined
        ? { pattern: this.entryPattern }
        : {}),
    };
    const summary = multiSelectPasteSummary(
      tokens,
      this.model.values.map(String),
      rules,
    );
    for (const t of summary.added) this.create(t);
    for (const r of summary.rejected)
      this.emit('entry-error', { text: r.text, error: r.error });
    this.lastPasteSummary = summary;
    this.emit('paste-summary', summary);
    return summary;
  }

  private bulk(): BulkSelection<unknown> {
    const toBulk = (list: readonly OptionItem<unknown>[]) =>
      list.map((o) => ({
        value: this.optionModel.committedOf(o),
        disabled: o.disabled,
      }));
    return new BulkSelection<unknown>({
      model: this.model,
      options: () => toBulk(this.optionModel.options),
      visible: () => toBulk(this.results),
      onAnnounce: (message) => {
        this.bulkMessage = message;
      },
    });
  }

  private readonly onBulk = (): void => {
    if (this.locked) return;
    const bulk = this.bulk();
    for (const o of this.results)
      this.labelCache.set(this.optionModel.committedOf(o), o.label);
    if (bulk.state('visible') === 'all') bulk.clearAll('visible');
    else bulk.selectAll('visible');
    this.requestUpdate();
  };

  private toggle(option: OptionItem<unknown>): void {
    if (
      option.disabled ||
      this.locked ||
      this.isGroupDisabled(this.groupKeyOf(option.item))
    )
      return;
    const committed = this.optionModel.committedOf(option);
    this.labelCache.set(committed, option.label);
    this.model.toggle(committed);
    if (this.filterResetOn.includes('select') && this.query !== '')
      this.setFilter('');
    if (this.closeOnSelect) this.setOpen(false);
    this.input?.focus();
    this.requestUpdate();
  }

  private kbGroupOptions(key: string): OptionItem<unknown>[] {
    const out: OptionItem<unknown>[] = [];
    let inside = false;
    for (const row of this.groupRows ?? []) {
      if (row.type === 'header') inside = row.key === key;
      else if (row.type === 'option' && inside) out.push(row.option);
    }
    return out;
  }

  private kbGroupKeys(): string[] {
    return (this.groupRows ?? []).flatMap((r) =>
      r.type === 'header' ? [r.key] : [],
    );
  }

  /** Moves between group headers and their options; true when it handled the key (A12-F20). */
  private moveAcrossGroups(direction: 1 | -1): boolean {
    if (!this.groupKeyboard || !this.groupRows) return false;
    const keys = this.kbGroupKeys();
    const enabledAt = (opts: OptionItem<unknown>[], end: 'first' | 'last') => {
      const list = opts.filter((o) => !o.disabled);
      const o = end === 'first' ? list[0] : list.at(-1);
      return o ? this.results.indexOf(o) : -1;
    };
    if (this.activeGroup !== undefined) {
      const at = keys.indexOf(this.activeGroup);
      if (direction === 1) {
        const to = enabledAt(this.kbGroupOptions(this.activeGroup), 'first');
        this.activeGroup = undefined;
        if (to >= 0) this.activate(to);
        else if (keys[at + 1] !== undefined) this.activeGroup = keys[at + 1];
      } else if (at > 0) {
        const to = enabledAt(this.kbGroupOptions(keys[at - 1] ?? ''), 'last');
        this.activeGroup = undefined;
        if (to >= 0) this.activate(to);
        else this.activeGroup = keys[at - 1];
      }
      this.requestUpdate();
      return true;
    }
    const current = this.results[this.tracker.index];
    if (direction === -1 && current) {
      const key = keys.find((k) => this.kbGroupOptions(k).includes(current));
      const firstEnabled =
        key === undefined ? -1 : enabledAt(this.kbGroupOptions(key), 'first');
      if (key !== undefined && firstEnabled === this.tracker.index) {
        this.activeGroup = key;
        this.tracker.setActiveIndex(-1);
        this.requestUpdate();
        return true;
      }
    }
    if (direction === 1 && current) {
      const key = keys.find((k) => this.kbGroupOptions(k).includes(current));
      const opts = key === undefined ? [] : this.kbGroupOptions(key);
      const nextKey =
        key === undefined ? undefined : keys[keys.indexOf(key) + 1];
      if (
        nextKey !== undefined &&
        enabledAt(opts, 'last') === this.tracker.index
      ) {
        this.activeGroup = nextKey;
        this.tracker.setActiveIndex(-1);
        this.requestUpdate();
        return true;
      }
    }
    return false;
  }

  /** Toggles every enabled option of the group; mixed counts as not all selected (A12-F20). */
  toggleGroupSelection(key: string): boolean {
    const opts = this.kbGroupOptions(key).filter((o) => !o.disabled);
    if (opts.length === 0) return false;
    const all = opts.every((o) =>
      this.model.has(this.optionModel.committedOf(o)),
    );
    for (const o of opts) {
      const v = this.optionModel.committedOf(o);
      this.labelCache.set(v, o.label);
      if (all) this.model.deselect(v, 'deselect');
      else this.model.select(v, 'select');
    }
    this.requestUpdate();
    return true;
  }

  private kbGroupChecked(key: string): 'true' | 'false' | 'mixed' {
    const opts = this.kbGroupOptions(key).filter((o) => !o.disabled);
    const n = opts.filter((o) =>
      this.model.has(this.optionModel.committedOf(o)),
    ).length;
    return n === 0 ? 'false' : n === opts.length ? 'true' : 'mixed';
  }

  /** Localised, pluralised result count for the live region (A14-F11, F12). */
  private resultsMessage(n: number): string {
    const template = this.keyAnnouncements?.results;
    if (template !== undefined)
      return msInterpolate(template, { n }, this.locale || 'en');
    return new MsI18n(this.locale || 'en').plural('results', n);
  }

  private move(direction: 1 | -1): void {
    if (this.moveAcrossGroups(direction)) return;
    const next = multiSelectStep(
      this.tracker.index,
      this.results.length,
      direction,
      (i) => !!this.results[i]?.disabled,
      this.wrapNavigation,
    );
    if (next < 0) return;
    this.activate(next);
  }

  private activate(index: number): void {
    this.roveFocus = true;
    this.tracker.setActiveIndex(index);
    this.revealActive();
    this.requestUpdate();
  }

  private disabledAt = (i: number): boolean => !!this.results[i]?.disabled;

  private get apple(): boolean {
    return multiSelectIsApple(
      typeof navigator === 'undefined' ? '' : navigator.platform,
    );
  }

  /** Live-region text of a keyboard action (A12-F25). */
  private keySay(
    key: MultiSelectKeyMessageKey,
    params: Record<string, string | number> = {},
  ): void {
    this.bulkMessage = multiSelectKeyMessage(
      key,
      params,
      this.keyAnnouncements,
      this.locale || 'en',
    );
    this.requestUpdate();
  }

  private chipElements(): HTMLElement[] {
    return [...this.renderRoot.querySelectorAll<HTMLElement>('[part~=chip]')];
  }

  private focusTag(move: MultiSelectTagMove): void {
    if (move.to === 'input') this.input?.focus();
    else if (move.to === 'tag') this.chipElements()[move.index]?.focus();
  }

  private isRtl(): boolean {
    return this.dir === 'rtl' || multiSelectIsRtl(this);
  }

  /** Shift+Arrow: moves and sets each option reached to the anchor's state (A12-F12). */
  private extendRange(direction: 1 | -1): void {
    const target = multiSelectStep(
      this.tracker.index,
      this.results.length,
      direction,
      this.disabledAt,
      false,
    );
    if (target < 0) return;
    if (this.rangeAnchor < 0) {
      this.rangeAnchor = Math.max(0, this.tracker.index);
      const first = this.results[this.rangeAnchor];
      this.rangeState = first
        ? !this.model.has(this.optionModel.committedOf(first))
        : true;
    }
    this.applyRange(this.rangeAnchor, target, this.rangeState);
    this.activate(target);
    this.keySay('range', { n: this.model.size });
  }

  private applyRange(from: number, to: number, state: boolean): void {
    for (const i of multiSelectRange(from, to, this.results.length)) {
      const o = this.results[i];
      if (!o || o.disabled) continue;
      const v = this.optionModel.committedOf(o);
      this.labelCache.set(v, o.label);
      if (state) this.model.select(v, 'select');
      else this.model.deselect(v, 'deselect');
    }
  }

  private keyAction(event: KeyboardEvent) {
    return multiSelectResolveKey(event, this.keyBindings, this.apple);
  }

  private readonly onChipKeydown = (
    event: KeyboardEvent,
    value: unknown,
    index: number,
  ): void => {
    if (this.locked || event.isComposing) return;
    const count = this.model.size;
    if (event.key === 'F2') {
      this.editCreated(value);
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      if (
        !this.emit(
          'before-key-action',
          { action: 'tagsFocus', key: event.key },
          { cancelable: true },
        )
      )
        return;
      event.preventDefault();
      this.focusTag(multiSelectTagMove(event.key, index, count, this.isRtl()));
    } else if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      if (this.model.isLocked(value)) return;
      if (
        !this.emit(
          'before-key-action',
          { action: 'removeTag', key: event.key },
          { cancelable: true },
        )
      )
        return;
      this.removeChip(value, index);
      this.keySay('removed', { label: this.labelOf(value) });
      const move = multiSelectFocusAfterRemoval(index, this.model.size);
      void this.updateComplete.then(() => this.focusTag(move));
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.input?.focus();
    }
  };

  private readonly onInput = (event: Event): void => {
    const clamped = multiSelectClamp(
      (event.target as HTMLInputElement).value,
      this.maxSearchLength,
    );
    const typed = clamped.text;
    if (clamped.cut) {
      (event.target as HTMLInputElement).value = typed;
      this.emit('limit-exceeded', {
        limit: 'maxSearchLength',
        max: this.maxSearchLength,
      });
    }
    const composing = (event as InputEvent).isComposing;
    if (this.allowCreate && !composing && /[，、；]$/u.test(typed)) {
      this.create(typed.slice(0, -1));
      (event.target as HTMLInputElement).value = this.query;
      return;
    }
    this.mark('filter');
    this.query = typed;
    this.fireSearch(typed);
    if (composing && !this.filterDuringComposition) return;
    this.source?.input(this.query);
    this.bulkMessage = '';
    if (this.openOn.includes('type')) this.setOpen(true);
    this.results = this.computeResults();
    this.tracker.update(this.results);
    this.tracker.setActiveIndex(-1);
    this.activeGroup = undefined;
    if (this.announceDelay > 0) {
      this.holdResults = true;
      clearTimeout(this.holdTimer);
      this.holdTimer = setTimeout(() => {
        this.holdResults = false;
      }, this.announceDelay);
    }
    if (this.autoActivate && this.query !== '') {
      const first = multiSelectEdge(
        this.results.length,
        'first',
        this.disabledAt,
      );
      if (first >= 0) this.tracker.setActiveIndex(first);
    }
    this.emit('input', { text: this.query });
  };

  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (this.locked || event.isComposing || event.keyCode === 229) return;
    const input = event.target as HTMLInputElement;
    const jump = this.groupJumpKeys;
    if (jump && this.open && this.groupRows && jump.includes(event.key)) {
      event.preventDefault();
      this.jumpGroup(event.key === jump[1] ? 1 : -1);
      return;
    }
    const action = this.keyAction(event);
    if (
      action &&
      !this.emit(
        'before-key-action',
        { action, key: event.key },
        { cancelable: true },
      )
    )
      return;
    switch (action) {
      case 'open':
        event.preventDefault();
        this.setOpen(true);
        return;
      case 'close':
        if (this.open) {
          event.preventDefault();
          this.setOpen(false);
        }
        return;
      case 'next':
      case 'prev':
        event.preventDefault();
        if (!this.open) this.setOpen(true);
        this.rangeAnchor = -1;
        this.move(action === 'next' ? 1 : -1);
        return;
      case 'first':
      case 'last':
        if (this.open && (this.tracker.index >= 0 || this.query === '')) {
          event.preventDefault();
          const to = multiSelectEdge(
            this.results.length,
            action,
            this.disabledAt,
          );
          if (to >= 0) this.activate(to);
        }
        return;
      case 'pageUp':
      case 'pageDown': {
        if (!this.open) return;
        event.preventDefault();
        const step = multiSelectPageStep(
          this.pageSize,
          Math.floor(this.listHeight / Math.max(1, this.itemHeight)),
        );
        const to = multiSelectPageTarget(
          this.tracker.index,
          this.results.length,
          step,
          action === 'pageDown' ? 1 : -1,
          this.disabledAt,
        );
        if (to >= 0) this.activate(to);
        return;
      }
      case 'toggle': {
        if (
          event.key === 'Enter' &&
          this.allowCreate &&
          this.query.trim() !== '' &&
          !this.tracker.active
        ) {
          event.preventDefault();
          this.create(this.query);
          return;
        }
        if (
          this.open &&
          this.activeGroup !== undefined &&
          (event.key !== ' ' || this.query === '')
        ) {
          event.preventDefault();
          if (this.toggleGroupSelection(this.activeGroup))
            this.keySay('range', { n: this.model.size });
          return;
        }
        const active = this.tracker.active;
        if (this.open && active && (event.key !== ' ' || this.query === '')) {
          event.preventDefault();
          const had = this.model.has(this.optionModel.committedOf(active));
          this.toggle(active);
          const has = this.model.has(this.optionModel.committedOf(active));
          if (had === has && !had && this.maxSelected !== undefined)
            this.keySay('limit', { n: this.maxSelected });
          else
            this.keySay(has ? 'selected' : 'deselected', {
              label: active.label,
            });
        }
        return;
      }
      case 'escape': {
        const stage = multiSelectEscapeStage({
          open: this.open,
          query: this.query,
          selected: this.model.size,
          clearsSelection: this.escapeClearsSelection,
        });
        if (this.helpOpen) {
          event.preventDefault();
          this.helpOpen = false;
          return;
        }
        if (stage === 'none') return;
        event.preventDefault();
        if (stage === 'close') this.setOpen(false);
        else if (stage === 'clear-filter') this.setFilter('');
        else {
          this.clear();
          this.keySay('allCleared');
        }
        return;
      }
      case 'selectAll':
        if (this.query === '' && (this.open || this.selectAll)) {
          event.preventDefault();
          const everyOn = this.results
            .filter((o) => !o.disabled)
            .every((o) => this.model.has(this.optionModel.committedOf(o)));
          if (everyOn && this.results.length > 0) {
            this.bulk().clearAll('visible');
            this.keySay('allCleared');
          } else {
            this.bulk().selectAll('visible');
            this.keySay('allSelected', { n: this.model.size });
          }
          this.requestUpdate();
        }
        return;
      case 'undo':
      case 'redo':
        if (this.query === '') {
          event.preventDefault();
          if (action === 'redo') this.redo();
          else this.undo();
        }
        return;
      case 'rangeNext':
      case 'rangePrev':
        event.preventDefault();
        if (!this.open) this.setOpen(true);
        this.extendRange(action === 'rangeNext' ? 1 : -1);
        return;
      case 'rangeSelect':
        if (this.open && this.query === '' && this.tracker.index >= 0) {
          event.preventDefault();
          if (this.rangeAnchor < 0) this.rangeAnchor = this.tracker.index;
          this.applyRange(this.rangeAnchor, this.tracker.index, true);
          this.keySay('range', { n: this.model.size });
        }
        return;
      case 'rangeToFirst':
      case 'rangeToLast':
        if (this.open && this.query === '') {
          event.preventDefault();
          if (this.rangeAnchor < 0)
            this.rangeAnchor = Math.max(0, this.tracker.index);
          const to = multiSelectEdge(
            this.results.length,
            action === 'rangeToFirst' ? 'first' : 'last',
            this.disabledAt,
          );
          if (to < 0) return;
          this.applyRange(this.rangeAnchor, to, true);
          this.activate(to);
          this.keySay('range', { n: this.model.size });
        }
        return;
      case 'tagsFocus':
        if (
          (event.key === 'ArrowLeft' || event.key === 'ArrowRight') &&
          input.selectionStart === 0 &&
          input.selectionEnd === 0 &&
          this.model.size > 0
        ) {
          const move = multiSelectTagMove(
            event.key,
            -1,
            this.model.size,
            this.isRtl(),
          );
          if (move.to !== 'stay') {
            event.preventDefault();
            this.focusTag(move);
          }
        }
        return;
      case 'help':
        if (this.keyHelp && this.query === '') {
          event.preventDefault();
          this.helpOpen = !this.helpOpen;
        }
        return;
      default:
        break;
    }
    switch (event.key) {
      case ',':
        if (this.allowCreate && this.query.trim() !== '') {
          event.preventDefault();
          this.create(this.query);
        }
        break;
      case 'Backspace':
        if (input.value === '' && this.model.size > 0) {
          const last = this.model.values[this.model.size - 1];
          if (this.model.deselect(last, 'backspace') && this.backspaceEdit) {
            event.preventDefault();
            this.setFilter(this.labelOf(last));
          }
        }
        break;
      case 'Tab': {
        const active = this.tracker.active;
        if (this.open && this.tabCommit === 'select' && active) {
          if (!this.model.has(this.optionModel.committedOf(active)))
            this.toggle(active);
        } else if (
          this.tabCommit === 'create' &&
          this.allowCreate &&
          this.query.trim() !== ''
        )
          this.create(this.query);
        this.setOpen(false);
        break;
      }
      default:
        if (
          !this.filterable &&
          event.key.length === 1 &&
          !event.ctrlKey &&
          !event.metaKey &&
          !event.altKey &&
          event.key !== ' '
        ) {
          this.typeBuffer.ms = this.typeAheadDelay;
          if (!this.open) this.setOpen(true);
          this.typeAhead(event.key);
        }
    }
  };

  private readonly onDocPointerDown = (event: PointerEvent): void => {
    if (!this.open) return;
    const inside = multiSelectIsInsidePress(
      event.composedPath(),
      this,
      this.outsideIgnore,
    );
    const own = event.composedPath().includes(this);
    if (inside) {
      this.keepOpen = !own;
      return;
    }
    this.setOpen(false);
    if (!this.outsidePassThrough) {
      event.preventDefault();
      event.stopPropagation();
      const swallow = (e: Event): void => {
        e.preventDefault();
        e.stopPropagation();
      };
      document.addEventListener('click', swallow, {
        capture: true,
        once: true,
      });
      // a press that never produces a click must not swallow a later one
      setTimeout(
        () => document.removeEventListener('click', swallow, true),
        400,
      );
    }
  };

  private readonly onWindowBlur = (): void => {
    if (!this.open || !multiSelectFocusInIframe(document)) return;
    const frame = document.activeElement;
    if (frame && multiSelectIsInsidePress([frame], this, this.outsideIgnore))
      return;
    this.setOpen(false);
  };

  private readonly onDocPointerMove = (event: PointerEvent): void => {
    if (!this.drag) return;
    const list = this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
    if (!list) return;
    const box = list.getBoundingClientRect();
    this.autoSpeed = multiSelectAutoScrollSpeed(
      event.clientY,
      box.top,
      box.bottom,
    );
    if (this.autoSpeed !== 0 && !this.autoFrame) this.autoScrollLoop();
  };

  private autoScrollLoop(): void {
    this.autoFrame = requestAnimationFrame(() => {
      this.autoFrame = 0;
      this.autoScrollStep();
      if (this.drag && this.autoSpeed !== 0) this.autoScrollLoop();
    });
  }

  /** One frame of the drag auto-scroll (A13-F07). */
  private autoScrollStep(): void {
    const list = this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
    if (!list || this.autoSpeed === 0) return;
    list.scrollTop += this.autoSpeed;
    if (this.virtualActive) this.listScroll = list.scrollTop;
  }

  private readonly onDocPointerEnd = (): void => this.endGesture(false);
  private readonly onDocPointerCancel = (): void => this.endGesture(true);

  /** Ends every pointer gesture; a cancel restores the selection a drag started from (A13-F23). */
  private endGesture(cancelled: boolean): void {
    this.longPress.cancel();
    this.autoSpeed = 0;
    if (this.autoFrame) cancelAnimationFrame(this.autoFrame);
    this.autoFrame = 0;
    const drag = this.drag;
    this.drag = undefined;
    if (!drag) return;
    if (drag.moved) this.suppressClick = true;
    if (cancelled && drag.moved) {
      this.model.setValue(drag.snapshot, { force: true, reason: 'api' });
      this.requestUpdate();
    }
  }

  private pointerAllowed(
    option: OptionItem<unknown>,
    gesture: MultiSelectGesture,
    selecting: boolean,
    range?: readonly number[],
  ): boolean {
    if (!this.beforePointerSelect) return true;
    return (
      this.beforePointerSelect({
        value: this.optionModel.committedOf(option),
        gesture,
        pointerType: this.lastPointerType,
        selecting,
        ...(range ? { range } : {}),
      }) !== false
    );
  }

  private onOptionPointerDown(
    event: PointerEvent,
    option: OptionItem<unknown>,
  ): void {
    this.lastPointerType = multiSelectPointerType(event.pointerType);
    this.suppressClick = false;
    this.downAt = { x: event.clientX, y: event.clientY };
    if (this.locked || option.disabled) return;
    if (this.lastPointerType === 'touch') {
      if (this.longPressSelect && !this.selectionMode) {
        this.longPress.ms = this.longPressMs;
        this.longPress.start(() => {
          this.selectionMode = true;
          this.suppressClick = true;
          this.toggle(option);
        });
      }
      return;
    }
    if (
      this.dragSelect &&
      event.button === 0 &&
      !event.shiftKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      const selected = this.model.has(this.optionModel.committedOf(option));
      this.drag = {
        start: this.results.indexOf(option),
        state: !selected,
        snapshot: [...this.model.values],
        painted: new Map(),
        moved: false,
      };
    }
  }

  private onOptionPointerMove(
    event: PointerEvent,
    option: OptionItem<unknown>,
  ): void {
    const type = multiSelectPointerType(event.pointerType);
    this.lastPointerType = type;
    const index = this.results.indexOf(option);
    if (type === 'touch') {
      if (
        multiSelectExceededSlop(
          this.downAt,
          { x: event.clientX, y: event.clientY },
          this.touchSlop,
        )
      )
        this.longPress.cancel();
      return;
    }
    if (this.drag && (event.buttons & 1) === 1) {
      if (index !== this.drag.start) this.drag.moved = true;
      if (this.drag.moved) this.paintTo(index);
      return;
    }
    if (!multiSelectSupportsHover(type) || option.disabled) return;
    // a scroll moves options under a still pointer; only real movement changes the active option
    if (event.clientX === this.hoverAt.x && event.clientY === this.hoverAt.y)
      return;
    this.hoverAt = { x: event.clientX, y: event.clientY };
    if (index !== this.tracker.index) {
      this.tracker.setActiveIndex(index);
      this.requestUpdate();
    }
  }

  /** Applies the drag state to the options between the start and `to`, undoing those left behind (A13-F06). */
  private paintTo(to: number): void {
    const drag = this.drag;
    if (!drag) return;
    const wanted = new Set(
      multiSelectRange(drag.start, to, this.results.length).filter(
        (i) => !this.results[i]?.disabled,
      ),
    );
    for (const [i, was] of [...drag.painted]) {
      if (wanted.has(i)) continue;
      const o = this.results[i];
      if (o) {
        const v = this.optionModel.committedOf(o);
        if (was) this.model.select(v, 'select');
        else this.model.deselect(v, 'deselect');
      }
      drag.painted.delete(i);
    }
    const fresh = [...wanted].filter((i) => !drag.painted.has(i));
    const first = this.results[drag.start];
    if (first && !this.pointerAllowed(first, 'drag', drag.state, [...wanted]))
      return;
    for (const i of fresh) {
      const o = this.results[i];
      if (!o) continue;
      const v = this.optionModel.committedOf(o);
      drag.painted.set(i, this.model.has(v));
      this.labelCache.set(v, o.label);
      if (drag.state) this.model.select(v, 'select');
      else this.model.deselect(v, 'deselect');
    }
    this.requestUpdate();
  }

  private onOptionClick(event: MouseEvent, option: OptionItem<unknown>): void {
    if (this.suppressClick) {
      this.suppressClick = false;
      return;
    }
    if (
      this.lastPointerType === 'touch' &&
      multiSelectExceededSlop(
        this.downAt,
        { x: event.clientX, y: event.clientY },
        this.touchSlop,
      )
    )
      return;
    if (this.locked || option.disabled) return;
    const index = this.results.indexOf(option);
    const committed = this.optionModel.committedOf(option);
    const selected = this.model.has(committed);
    if (event.altKey) {
      if (!this.pointerAllowed(option, 'modifier', true)) return;
      this.labelCache.set(committed, option.label);
      this.model.setValue([committed], { reason: 'select' });
      this.rangeAnchor = index;
      this.requestUpdate();
      return;
    }
    if (event.shiftKey && this.rangeAnchor >= 0) {
      const range = multiSelectRange(
        this.rangeAnchor,
        index,
        this.results.length,
      );
      if (!this.pointerAllowed(option, 'range', true, range)) return;
      this.selectRange(this.rangeAnchor, index);
      return;
    }
    if (event.ctrlKey || event.metaKey) {
      if (!this.pointerAllowed(option, 'modifier', !selected)) return;
      this.rangeAnchor = index;
      this.toggle(option);
      return;
    }
    if (
      this.lastPointerType === 'touch' &&
      this.longPressSelect &&
      !this.selectionMode
    ) {
      if (!this.pointerAllowed(option, 'tap', true)) return;
      this.labelCache.set(committed, option.label);
      this.model.setValue([committed], { reason: 'select' });
      this.setOpen(false);
      return;
    }
    if (!this.pointerAllowed(option, 'click', !selected)) return;
    this.rangeAnchor = index;
    this.toggle(option);
  }

  /** Runs a tag menu action on the tag at `index` (A13-F11). */
  tagAction(action: MultiSelectTagAction, index: number): boolean {
    const values = this.model.values;
    const value = values[index];
    this.menuIndex = -1;
    if (index < 0 || index >= values.length) return false;
    if (action === 'remove') {
      this.removeChip(value, index);
      return true;
    }
    if (action === 'pin') {
      this.pinnedValues = this.pinnedValues.includes(value)
        ? this.pinnedValues.filter((v) => v !== value)
        : [...this.pinnedValues, value];
      this.emit('pin-change', { pinned: this.pinnedValues });
      return true;
    }
    return this.moveValue(index, action === 'start' ? 0 : values.length - 1);
  }

  private onTagContextMenu(event: Event, index: number): void {
    if (!this.tagMenu || this.locked) return;
    event.preventDefault();
    this.menuIndex = index;
  }

  private renderTagMenu() {
    if (this.menuIndex < 0) return nothing;
    const index = this.menuIndex;
    const value = this.model.values[index];
    const labels: Record<MultiSelectTagAction, string> = {
      remove: 'Remove',
      start: 'Move to start',
      end: 'Move to end',
      pin: this.pinnedValues.includes(value) ? 'Unpin' : 'Pin',
    };
    return html`<div part="tag-menu" role="menu">
      ${multiSelectTagActions(
        index,
        this.model.size,
        this.pinnedValues.includes(value),
      ).map(
        (a) =>
          html`<button
            part="tag-menu-item"
            role="menuitem"
            type="button"
            @mousedown=${(e: Event) => e.preventDefault()}
            @click=${() => this.tagAction(a, index)}
          >
            ${labels[a]}
          </button>`,
      )}
    </div>`;
  }

  private readonly onPaste = (event: ClipboardEvent): void => {
    if (!this.allowCreate || this.locked) return;
    const text = event.clipboardData?.getData('text') ?? '';
    if (text === '') return;
    event.preventDefault();
    this.pasteEntries(text);
  };

  private readonly onFocusout = (event: FocusEvent): void => {
    if (this.renderRoot.contains(event.relatedTarget as Node | null)) return;
    if (this.keepOpen) {
      this.keepOpen = false;
      return;
    }
    this.focused = false;
    this.machine?.send('BLUR');
    this.emit('blur', { relatedTarget: event.relatedTarget });
    this.markAsTouched();
    if (this.commitOnBlur && this.allowCreate && this.query.trim() !== '')
      this.create(this.query);
    this.setOpen(false);
  };

  private get virtualActive(): boolean {
    return this.virtualScroll && !this.groupRows;
  }

  private get virtualGroups(): boolean {
    return this.virtualScroll && Boolean(this.groupRows);
  }

  private axis(): VirtualAxis {
    const height = Math.max(
      1,
      Math.floor(this.estimatedOptionHeight ?? this.itemHeight) || 32,
    );
    const overscan = Math.max(0, Math.floor(this.overscan) || 0);
    const key = `${this.results.length}|${height}|${overscan}`;
    if (this.measureOptions && this.axisCache?.key === key)
      return this.axisCache.axis;
    const axis = new VirtualAxis({
      count: this.results.length,
      estimate: height,
      overscan: overscan * height,
    });
    this.axisCache = this.measureOptions ? { key, axis } : undefined;
    return axis;
  }

  /** Records the real height of a rendered row and keeps the scroll position anchored (A09-F25). */
  measureOption(index: number, size: number): void {
    if (!this.measureOptions || index < 0 || index >= this.results.length)
      return;
    if (!(size > 0) || !Number.isFinite(size)) return;
    const axis = this.axis();
    const before = axis.totalSize;
    const next = axis.measure(index, size, this.listScroll, this.listHeight);
    // Re-render only when the measurement changed something: `updated()` measures the visible
    // rows after every render, so an unconditional requestUpdate() here re-renders forever.
    let changed = axis.totalSize !== before;
    if (next !== this.listScroll) {
      this.listScroll = next;
      const list = this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
      if (list) list.scrollTop = next;
      changed = true;
    }
    if (changed) this.requestUpdate();
  }

  private measureRendered(): void {
    if (!this.virtualActive || !this.measureOptions) return;
    const win = this.renderRoot.querySelector('[part=window]');
    if (!win) return;
    const { visible } = this.axis().visibleRange(
      this.listScroll,
      this.listHeight,
    );
    const fn = this.optionHeight;
    if (fn) {
      for (let i = visible.start; i < visible.end; i++) {
        const o = this.results[i];
        const h = o ? fn(o.label, i) : 0;
        if (h > 0 && Number.isFinite(h)) this.measureOption(i, h);
      }
      return;
    }
    [...win.children].forEach((row, i) => {
      const size = row.getBoundingClientRect().height;
      if (size > 0) this.measureOption(visible.start + i, size);
    });
  }

  private readonly onScroll = (event: Event): void => {
    this.checkScrollEnd();
    if (!this.virtualActive && !this.virtualGroups) return;
    this.listScroll = (event.target as HTMLElement).scrollTop;
    if (this.hasMore) {
      const { visible } = this.axis().visibleRange(
        this.listScroll,
        this.listHeight,
      );
      this.checkLoadMore(visible.end);
    }
  };

  /** Scrolls to an option by committed value or result index; resolves true when it exists (F07). */
  scrollToOption(
    target: unknown,
    align: 'start' | 'center' | 'end' | 'nearest' = 'nearest',
  ): Promise<boolean> {
    const index =
      typeof target === 'number' && !this.optionModel.find(target)
        ? target
        : this.results.findIndex((o) =>
            Object.is(this.optionModel.committedOf(o), target),
          );
    if (index < 0 || index >= this.results.length)
      return Promise.resolve(false);
    this.tracker.setActiveIndex(index);
    if (this.virtualActive) {
      const list = this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
      if (list) {
        const top = this.axis().scrollToIndex(
          index,
          align,
          list.scrollTop,
          this.listHeight,
        );
        list.scrollTop = top;
        this.listScroll = top;
      }
    }
    this.requestUpdate();
    return this.updateComplete.then(() => true);
  }

  /** Selects the contiguous results between two indexes, rendered or not (F20). */
  selectRange(from: number, to: number): boolean {
    let changed = false;
    for (const i of multiSelectRange(from, to, this.results.length)) {
      const o = this.results[i];
      if (o && !o.disabled)
        changed =
          this.model.select(this.optionModel.committedOf(o), 'api') || changed;
    }
    this.requestUpdate();
    return changed;
  }

  /** Jumps to the next option starting with the typed prefix (F19). */
  typeAhead(char: string): number {
    const prefix = this.typeBuffer.push(char);
    const i = multiSelectTypeAhead(
      this.results.map((o) => o.label),
      prefix,
      this.tracker.index,
      this.locale || undefined,
    );
    if (i >= 0) void this.scrollToOption(i);
    return i;
  }

  private afterOpenScroll(): void {
    void this.updateComplete.then(() => {
      if (this.restoreScroll && this.savedScroll) {
        const saved = this.savedScroll;
        const list =
          this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
        if (list) list.scrollTop = saved.top;
        this.listScroll = saved.top;
        if (saved.index >= 0) this.tracker.setActiveIndex(saved.index);
        return;
      }
      if (this.scrollOnOpen === 'none') return;
      const sel = this.model.values;
      const pick = this.scrollOnOpen === 'first' ? sel[0] : sel[sel.length - 1];
      if (pick !== undefined) void this.scrollToOption(pick, 'start');
    });
  }

  private revealActive(): void {
    if (!this.virtualActive || this.tracker.index < 0) return;
    const list = this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
    if (!list) return;
    const top = this.axis().scrollToIndex(
      this.tracker.index,
      'nearest',
      list.scrollTop,
      this.listHeight,
    );
    if (top !== list.scrollTop) list.scrollTop = top;
    this.listScroll = top;
  }

  private renderVirtual() {
    const axis = this.axis();
    const { visible } = axis.visibleRange(this.listScroll, this.listHeight);
    const height = Math.max(
      1,
      Math.floor(this.estimatedOptionHeight ?? this.itemHeight) || 32,
    );
    return html`<div
      part="spacer"
      role="presentation"
      style=${styleMap({
        position: 'relative',
        blockSize: `${axis.totalSize}px`,
      })}
    >
      <div
        part="window"
        role="presentation"
        style=${styleMap({
          position: 'absolute',
          insetInline: '0',
          insetBlockStart: `${axis.offset(visible.start)}px`,
        })}
      >
        ${this.results.slice(visible.start, visible.end).map((option, i) =>
          this.renderOption(option, {
            index: visible.start + i,
            total: this.results.length,
            height,
          }),
        )}
      </div>
    </div>`;
  }

  private treeIndentCache:
    { data: unknown; map: Map<unknown, number> } | undefined;

  /** Indent in px of a tree option row (F16). */
  private treeIndent(option: OptionItem<unknown>): number {
    if (this.treeData.length === 0) return 0;
    if (this.treeIndentCache?.data !== this.treeData) {
      this.treeIndentCache = {
        data: this.treeData,
        map: new Map(this.treeRows().map((r) => [r.id, r.indent])),
      };
    }
    return (
      this.treeIndentCache.map.get(this.optionModel.committedOf(option)) ?? 0
    );
  }

  private renderLabel(option: OptionItem<unknown>) {
    if (this.renderMode === 'html' && this.sanitizer)
      return unsafeHTML(this.sanitize(option.label));
    const ranges = this.highlight ? this.matchRanges.get(option.id) : undefined;
    if (!ranges || ranges.length === 0) return option.label;
    const parts: unknown[] = [];
    let at = 0;
    for (const [start, end] of [...ranges].sort((a, b) => a[0] - b[0])) {
      if (start < at || end <= start) continue;
      parts.push(option.label.slice(at, start));
      parts.push(
        html`<mark part="match">${option.label.slice(start, end)}</mark>`,
      );
      at = end;
    }
    parts.push(option.label.slice(at));
    return parts;
  }

  private renderOption(
    option: OptionItem<unknown>,
    position?: { index: number; total: number; height: number },
  ) {
    const active = this.tracker.active;
    const isActive = active?.id === option.id;
    const selected = this.model.has(this.optionModel.committedOf(option));
    const meta = this.optionMeta?.(option.item);
    const reason = option.disabled
      ? this.disabledReason?.(option.item)
      : undefined;
    return html`<div
        style=${ifDefined(
          [
            position
              ? `block-size:${position.height}px;box-sizing:border-box;overflow:hidden`
              : '',
            this.treeIndent(option)
              ? `padding-inline-start:${this.treeIndent(option)}px`
              : '',
          ]
            .filter(Boolean)
            .join(';') || undefined,
        )}
        aria-setsize=${ifDefined(position ? String(position.total) : undefined)}
        aria-posinset=${ifDefined(position ? String(position.index + 1) : undefined)}
        part=${isActive ? 'option option-active' : 'option'}
        tabindex=${ifDefined(this.focusStrategy === 'roving' ? (isActive ? '0' : '-1') : undefined)}
        @keydown=${(e: KeyboardEvent) => this.focusStrategy === 'roving' && this.onKeydown(e)}
        class=${ifDefined(this.optionClass?.(option.item))}
        data-selected=${ifDefined(selected ? '' : undefined)}
        role="option"
        id="${this.uid}-opt-${option.id}"
        aria-selected=${String(selected)}
        aria-disabled=${ifDefined(option.disabled ? 'true' : undefined)}
        title=${ifDefined(reason)}
        @mousedown=${(e: Event) => e.preventDefault()}
        @pointerdown=${(e: PointerEvent) => this.onOptionPointerDown(e, option)}
        @pointermove=${(e: PointerEvent) => this.onOptionPointerMove(e, option)}
        @click=${(e: MouseEvent) => this.onOptionClick(e, option)}
      >
        ${
          this.indicator === 'none'
            ? nothing
            : html`<span
                part="indicator indicator-${this.indicator}"
                aria-hidden="true"
                >${this.indicator === 'check' ? (selected ? '✓' : '') : ''}</span
              >`
        }
        ${this.renderLeading(option)}
        ${
          this.optionTemplate
            ? this.optionTemplate({
                option: option.item,
                label: option.label,
                selected,
                active: isActive,
                disabled: option.disabled,
                index: this.results.indexOf(option),
                query: this.query,
              })
            : html`<span part="option-label">${this.renderLabel(option)}</span>`
        }
        ${option.description ? html`<span part="description">${option.description}</span>` : nothing}
        ${meta ? html`<span part="option-meta">${meta}</span>` : nothing}
        ${reason ? html`<span part="disabled-reason">${reason}</span>` : nothing}
      </div>
      ${this.renderDivider(option)}`;
  }

  private renderLeading(option: OptionItem<unknown>) {
    const icon = this.optionIcon?.(option.item);
    const avatar = this.optionAvatar;
    const parts = [];
    if (icon)
      parts.push(
        html`<span part="option-icon" aria-hidden="true">${icon}</span>`,
      );
    if (avatar) {
      const url = avatar(option.item);
      parts.push(
        url && !this.failedAvatars.has(url)
          ? html`<img
              part="avatar"
              alt=""
              src=${url}
              @error=${() => {
                this.failedAvatars = new Set([...this.failedAvatars, url]);
              }}
            />`
          : html`<span part="avatar avatar-initials" aria-hidden="true"
              >${multiSelectInitials(option.label)}</span
            >`,
      );
    }
    return parts;
  }

  private renderDivider(option: OptionItem<unknown>) {
    if (!this.dividerAfter) return nothing;
    const d = this.dividerAfter(option.item, this.results.indexOf(option));
    if (!d) return nothing;
    return html`<div part="divider" role="separator">
      ${typeof d === 'string' ? html`<span part="divider-label">${d}</span>` : nothing}
    </div>`;
  }

  private renderGroups() {
    const groups: { header: GroupHeaderRow; options: OptionItem<unknown>[] }[] =
      [];
    for (const row of this.groupRows ?? []) {
      if (row.type === 'header') groups.push({ header: row, options: [] });
      else if (row.type === 'option') groups.at(-1)?.options.push(row.option);
    }
    return groups.map(
      ({ header, options }, index) =>
        html`<div
          part="group"
          role="group"
          aria-labelledby="${this.uid}-group-${index}"
        >
          ${this.renderGroupHeader(header, options, index)}
          ${options.map((option) => this.renderOption(option))}
        </div>`,
    );
  }

  private renderGroupHeader(
    header: GroupHeaderRow,
    options: OptionItem<unknown>[],
    index: number,
  ) {
    return html`
      <div
        part="group-label"
        class=${ifDefined(this.groupHeaderClass?.(header.key))}
        role=${this.groupKeyboard ? 'option' : 'presentation'}
        id="${this.uid}-group-${index}"
        aria-checked=${ifDefined(
          this.groupKeyboard ? this.kbGroupChecked(header.key) : undefined,
        )}
        ?data-active=${this.activeGroup === header.key}
      >
        ${
          this.collapsibleGroups
            ? html`<button
                part="group-toggle"
                type="button"
                aria-expanded=${String(!header.collapsed)}
                @mousedown=${(e: Event) => e.preventDefault()}
                @click=${() => this.toggleGroup(header.key)}
              >
                ${header.collapsed ? '▸' : '▾'}
              </button>`
            : nothing
        }
        ${
          this.groupHeaderTemplate
            ? this.groupHeaderTemplate({
                key: header.key,
                label: header.label,
                count: header.count,
                total: header.total,
                selected: options.filter((o) =>
                  this.model.has(this.optionModel.committedOf(o)),
                ).length,
                collapsed: Boolean(header.collapsed),
              })
            : header.label
        }
        ${
          this.groupCount
            ? html`<span part="group-badge"
                >${options.filter((o) => this.model.has(this.optionModel.committedOf(o))).length}/${header.total}</span
              >`
            : nothing
        }
      </div>
    `;
  }

  /** Flat rows (headers and options) of the grouped list with fixed heights (F22, F24). */
  private groupFlat() {
    const rows: {
      kind: 'header' | 'option';
      top: number;
      height: number;
      header?: GroupHeaderRow;
      options?: OptionItem<unknown>[];
      option?: OptionItem<unknown>;
      group: number;
    }[] = [];
    let top = 0;
    let group = -1;
    let current: OptionItem<unknown>[] | undefined;
    for (const row of this.groupRows ?? []) {
      if (row.type === 'header') {
        group += 1;
        const options: OptionItem<unknown>[] = [];
        rows.push({
          kind: 'header',
          top,
          height: this.groupHeaderHeight,
          header: row,
          options,
          group,
        });
        top += this.groupHeaderHeight;
      } else if (row.type === 'option') {
        current?.push(row.option);
        rows.push({
          kind: 'option',
          top,
          height: this.itemHeight,
          option: row.option,
          group,
        });
        top += this.itemHeight;
      }
    }
    return { rows, total: top };
  }

  /** Windowed grouped list: only rows near the viewport render (F22, F24). */
  private renderVirtualGroups() {
    const { rows, total } = this.groupFlat();
    const from = this.listScroll - this.itemHeight * 4;
    const to = this.listScroll + this.listHeight + this.itemHeight * 4;
    const shown = rows.filter((r) => r.top + r.height >= from && r.top <= to);
    return html`<div
      part="spacer"
      role="presentation"
      style=${styleMap({ position: 'relative', blockSize: `${total}px` })}
    >
      <div
        part="window"
        role="presentation"
        style=${styleMap({
          position: 'absolute',
          insetInline: '0',
          insetBlockStart: `${shown[0]?.top ?? 0}px`,
        })}
      >
        ${shown.map((r) =>
          r.kind === 'header' && r.header
            ? html`<div
                part="group"
                role="group"
                aria-labelledby="${this.uid}-group-${r.group}"
              >
                ${this.renderGroupHeader(r.header, r.options ?? [], r.group)}
              </div>`
            : r.option
              ? this.renderOption(r.option, {
                  index: this.results.indexOf(r.option),
                  total: this.results.length,
                  height: r.height,
                })
              : nothing,
        )}
      </div>
    </div>`;
  }

  /** Cascading columns of the tree along the open path (F21). */
  private renderColumns() {
    return html`<div part="columns" role="presentation">
      ${this.columns(this.columnPath).map(
        (col, depth) =>
          html`<div part="column" role="group" data-depth=${depth}>
            ${col.map((node) => {
              const has = Boolean(node.children?.length);
              const selected = this.model.has(node.id);
              return html`<button
                part=${selected ? 'column-node column-node-selected' : 'column-node'}
                type="button"
                ?disabled=${node.disabled}
                aria-selected=${String(selected)}
                @mousedown=${(e: Event) => e.preventDefault()}
                @click=${() => {
                  if (has)
                    this.columnPath = [
                      ...this.columnPath.slice(0, depth),
                      node.id,
                    ];
                  else if (selected) this.deselect(node.id);
                  else this.select(node.id);
                }}
              >
                ${node.label ?? String(node.id)}${has ? ' ›' : ''}
              </button>`;
            })}
          </div>`,
      )}
    </div>`;
  }

  private bulkPressed(): string {
    const state = this.bulk().state('visible');
    return state === 'some' ? 'mixed' : String(state === 'all');
  }

  private unresolvedMark(value: unknown): string | undefined {
    const reason = this.unresolved.get(value);
    if (!reason) return undefined;
    return reason === 'failed' || this.unresolvedStrategy === 'flag'
      ? reason
      : undefined;
  }

  private chipText(value: unknown) {
    const label = this.labelOf(value);
    return this.tagTemplate ? this.tagTemplate(value, label) : label;
  }

  private removeChip(value: unknown, index: number): void {
    if (!this.emit('tag-remove', { value, index }, { cancelable: true }))
      return;
    this.model.deselect(value);
  }

  /** Moves a created chip back into the input for editing (F15). */
  editCreated(value: unknown): boolean {
    if (!this.createdValues.has(value) || this.model.isLocked(value))
      return false;
    if (!this.model.deselect(value, 'api')) return false;
    this.createdValues = new Set(
      [...this.createdValues].filter((v) => v !== value),
    );
    this.setFilter(this.labelOf(value));
    this.input?.focus();
    return true;
  }

  private renderKeyHelp() {
    return html`<div
      part="key-help"
      role="dialog"
      aria-label="Keyboard shortcuts"
    >
      <dl>
        ${multiSelectHelpRows(this.keyBindings, this.apple).map(
          (row) =>
            html`<dt>${row.label}</dt>
              <dd>${row.keys.join(' / ')}</dd>`,
        )}
      </dl>
    </div>`;
  }

  private renderFailed() {
    return html`${this.failedEntries.map(
      (text) =>
        html`<span part="chip chip-failed" data-failed>
          <span part="chip-label">${text}</span>
          <button
            part="chip-retry"
            type="button"
            @click=${() => this.retryCreate(text)}
          >
            Retry
          </button>
          <button
            part="chip-dismiss"
            type="button"
            aria-label="Dismiss ${text}"
            @click=${() => this.dismissFailed(text)}
          >
            x
          </button>
        </span>`,
    )}${
      this.entryError
        ? html`<span part="entry-error" role="alert">${this.entryError}</span>`
        : nothing
    }`;
  }

  private renderCreateRow(position: 'first' | 'last') {
    const text = this.query.trim();
    if (!this.allowCreate || text === '' || this.createRowPosition !== position)
      return nothing;
    if (
      this.hideCreateOnExact &&
      this.optionModel.options.some(
        (o) => o.label.toLowerCase() === text.toLowerCase(),
      )
    )
      return nothing;
    return html`<button
      part="create-row"
      type="button"
      tabindex="-1"
      @mousedown=${(e: Event) => e.preventDefault()}
      @click=${() => this.create(text)}
    >
      ${this.createRowTemplate.replace('{text}', text)}
    </button>`;
  }

  private renderChips(values: readonly unknown[]) {
    if (this.displayMode === 'text')
      return values.length === 0
        ? nothing
        : html`<span part="summary"
            >${values.map((v) => this.labelOf(v)).join(', ')}</span
          >`;
    if (this.displayMode === 'count')
      return values.length === 0
        ? nothing
        : html`<span part="summary"
            >${this.countText.replace('{n}', String(values.length))}</span
          >`;
    const limit =
      this.tagOverflow === 'collapse' && !this.focused && !this.expanded
        ? (this.maxTagCount ?? 1)
        : this.expanded
          ? undefined
          : this.maxTagCount;
    const shown =
      limit !== undefined && values.length > limit
        ? values.slice(0, limit)
        : values;
    const hidden = values.length - shown.length;
    const locked = this.locked;
    return html`${shown.map((value, index) => {
      const fixed = locked || this.model.isLocked(value);
      const color = this.tagColorOf?.(value);
      const pinned = this.pinnedValues.includes(value);
      const drag = this.reorderable && !locked && !pinned;
      return html`<span
        part=${fixed && !locked ? 'chip chip-locked' : 'chip'}
        data-unresolved=${ifDefined(this.unresolvedMark(value))}
        data-pinned=${ifDefined(pinned ? '' : undefined)}
        @contextmenu=${(e: Event) => this.onTagContextMenu(e, index)}
        data-lifted=${ifDefined(this.touchLift === index ? '' : undefined)}
        @pointermove=${(e: PointerEvent) => this.touchMove(e)}
        @pointerup=${() => this.touchEnd(true)}
        @pointercancel=${() => this.touchEnd(false)}
        @touchmove=${(e: TouchEvent) => {
          if (this.touchLift >= 0 && e.cancelable) e.preventDefault();
        }}
        @pointerdown=${(e: PointerEvent) => {
          if (drag && multiSelectPointerType(e.pointerType) === 'touch') {
            this.touchTimer.ms = this.touchReorderDelay;
            this.touchTimer.start(() => this.liftTag(index));
          }
          if (
            !this.tagMenu ||
            multiSelectPointerType(e.pointerType) !== 'touch'
          )
            return;
          this.longPress.ms = this.longPressMs;
          this.longPress.start(() => (this.menuIndex = index));
        }}
        data-color=${ifDefined(color)}
        draggable=${ifDefined(drag ? 'true' : undefined)}
        @click=${() => this.emit('tag-click', { value, index })}
        @dblclick=${() => this.editCreated(value)}
        tabindex="-1"
        @keydown=${(e: KeyboardEvent) => this.onChipKeydown(e, value, index)}
        @dragstart=${(e: DragEvent) => {
          this.dragFrom = index;
          (e.currentTarget as HTMLElement).setAttribute('data-dragging', '');
          if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
        }}
        @dragover=${(e: DragEvent) => {
          if (this.dragFrom < 0) return;
          const ok = multiSelectCanReorder(
            this.model.values,
            this.dragFrom,
            index,
            new Set(this.pinnedValues),
            this.canReorder,
          );
          const el = e.currentTarget as HTMLElement;
          if (!ok) {
            el.setAttribute('data-invalid', '');
            return;
          }
          e.preventDefault();
          el.setAttribute('data-drop', '');
        }}
        @dragleave=${(e: DragEvent) => {
          (e.currentTarget as HTMLElement).removeAttribute('data-drop');
          (e.currentTarget as HTMLElement).removeAttribute('data-invalid');
        }}
        @drop=${(e: DragEvent) => {
          e.preventDefault();
          const from = this.dragFrom;
          this.dragFrom = -1;
          if (from >= 0 && from !== index) this.moveValue(from, index);
          this.requestUpdate();
        }}
        @dragend=${(e: DragEvent) => {
          this.dragFrom = -1;
          (e.currentTarget as HTMLElement).removeAttribute('data-dragging');
        }}
      >
        ${
          this.pendingValues.has(value)
            ? html`<span
                part="chip-spinner"
                role="progressbar"
                aria-label="Saving"
              ></span>`
            : nothing
        }
        <span
          part="chip-label"
          title=${this.labelOf(value)}
          data-truncate=${ifDefined(this.tagMaxWidth > 0 && this.truncate !== 'none' ? this.truncate : undefined)}
          >${
            this.bidiIsolation
              ? html`<bdi>${this.chipText(value)}</bdi>`
              : this.chipText(value)
          }</span
        >
        ${
          this.createdBadge && this.createdValues.has(value)
            ? html`<span part="chip-badge">${this.createdBadgeText}</span>`
            : nothing
        }
        ${
          fixed
            ? nothing
            : html`<button
                part="chip-remove"
                type="button"
                tabindex="-1"
                aria-label="Remove ${this.labelOf(value)}"
                @click=${(e: Event) => {
                  e.stopPropagation();
                  this.removeChip(value, index);
                }}
              >
                ×
              </button>`
        }
      </span>`;
    })}
    ${
      hidden > 0
        ? html`<button
            part="overflow"
            type="button"
            aria-expanded="false"
            aria-label=${new MsI18n(this.locale || 'en').t('overflow', { n: hidden })}
            @click=${() => (this.expanded = true)}
          >
            ${this.overflowText.replace('{n}', String(hidden))}
          </button>`
        : this.expanded &&
            this.maxTagCount !== undefined &&
            values.length > this.maxTagCount
          ? html`<button
              part="overflow"
              type="button"
              aria-expanded="true"
              @click=${() => (this.expanded = false)}
            >
              Show less
            </button>`
          : nothing
    }
    ${
      this.clearable && !locked && values.some((v) => !this.model.isLocked(v))
        ? html`<button
            part="clear"
            type="button"
            aria-label="Clear all selections"
            @click=${this.onClear}
          >
            ×
          </button>`
        : nothing
    }`;
  }

  private readonly onClear = (): void => {
    if (this.model.clear())
      this.emit('clear', { value: [...this.model.values] });
    this.input?.focus();
  };

  override render() {
    if (this.nativeActive) return this.renderNative();
    const listId = `${this.uid}-list`;
    const active = this.tracker.active;
    const values = this.model.values;
    return html`
      <div
        part="base"
        @pointerdown=${(e: PointerEvent) => this.noteModality(multiSelectPointerType(e.pointerType) === 'touch' ? 'touch' : 'mouse')}
        @keydown=${() => this.noteModality('keyboard')}
        @focusin=${(e: FocusEvent) => {
          if (!this.focused)
            this.emit('focus', { relatedTarget: e.relatedTarget });
          this.focused = true;
          if (this.openOn.includes('focus')) this.setOpen(true);
        }}
        @focusout=${this.onFocusout}
        @click=${(e: Event) => {
          if (e.target !== e.currentTarget || this.locked) return;
          this.input?.focus();
          if (this.openOn.includes('click')) this.setOpen(true);
        }}
      >
        ${this.label && this.labelPlacement !== 'top' ? html`<span part="label" data-placement=${this.labelPlacement}>${this.label}</span>` : nothing}
        ${this.prefixText ? html`<span part="prefix">${this.prefixText}</span>` : nothing}
        ${this.renderTagMenu()}${this.renderToolbar()}${this.renderChips(values)}${this.renderFailed()}
        <input
          part="input"
          type="text"
          role="combobox"
          autocomplete="off"
          aria-autocomplete="list"
          aria-haspopup="listbox"
          aria-expanded=${String(this.open)}
          aria-controls=${listId}
          aria-activedescendant=${ifDefined(this.open && this.focusStrategy !== 'roving' ? (this.activeGroup !== undefined ? `${this.uid}-group-${this.kbGroupKeys().indexOf(this.activeGroup)}` : active ? `${this.uid}-opt-${active.id}` : undefined) : undefined)}
          aria-label=${ifDefined(this.label || undefined)}
          aria-required=${ifDefined(this.required ? 'true' : undefined)}
          aria-invalid=${ifDefined(this.errorsVisible ? 'true' : undefined)}
          aria-describedby=${ifDefined(this.errorsVisible && this.errorPlacement !== 'none' ? `${this.uid}-error` : undefined)}
          .value=${this.query}
          dir=${ifDefined(this.inputDir === 'auto' ? 'auto' : undefined)}
          @compositionend=${() => {
            if (this.filterDuringComposition) return;
            this.source?.input(this.query);
            this.results = this.computeResults();
            this.tracker.update(this.results);
            this.requestUpdate();
          }}
          placeholder=${values.length === 0 ? multiSelectPlaceholderFor(this.viewWidth, this.placeholder, this.compactPlaceholder, this.compactThreshold) : ''}
          ?disabled=${this.disabled}
          ?readonly=${this.readonly || !this.filterable}
          @input=${this.onInput}
          @paste=${this.onPaste}
          @keydown=${this.onKeydown}
          @click=${() => {
            if (this.openOn.includes('click')) this.setOpen(true);
          }}
        />
        ${this.suffixText ? html`<span part="suffix">${this.suffixText}</span>` : nothing}
        ${
          this.chevron
            ? html`<button
                part="chevron"
                type="button"
                tabindex="-1"
                aria-hidden="true"
                ?disabled=${this.locked}
                @mousedown=${(e: Event) => e.preventDefault()}
                @click=${() => {
                  this.input?.focus();
                  this.setOpen(!this.open);
                }}
              >
                ▾
              </button>`
            : nothing
        }
        ${
          this.selectAll && !this.locked && this.results.length > 0
            ? html`<button
                part="bulk"
                type="button"
                aria-pressed=${this.bulkPressed()}
                @click=${this.onBulk}
              >
                ${
                  this.bulk().state('visible') === 'all'
                    ? this.clearAllText
                    : this.selectAllText
                }
              </button>`
            : nothing
        }
        ${
          this.filterPlacement === 'panel'
            ? html`<input
                part="panel-search"
                type="search"
                autocomplete="off"
                aria-label=${this.label || 'Search'}
                .value=${this.query}
                @input=${(e: Event) =>
                  this.setFilter((e.target as HTMLInputElement).value)}
              />`
            : nothing
        }
        <slot name="header" part="panel-header"></slot>
        <div
          part="listbox"
          role="listbox"
          id=${listId}
          aria-multiselectable="true"
          aria-busy=${ifDefined(this.source?.state === 'loading' ? 'true' : undefined)}
          aria-label=${ifDefined(this.label || undefined)}
          ?hidden=${!this.open}
          style=${styleMap(
            this.virtualActive || this.virtualGroups
              ? { blockSize: `${this.listHeight}px`, maxBlockSize: 'none' }
              : {},
          )}
          @scroll=${this.onScroll}
        >
          ${this.renderCreateRow('first')}
          ${
            this.results.length === 0
              ? this.source?.state === 'loading'
                ? html`<div part="empty loading" role="presentation">
                    ${this.loadingText}
                  </div>`
                : this.source?.state === 'error'
                  ? html`<div part="empty error" role="presentation">
                      ${this.errorText}
                      <button
                        part="retry"
                        type="button"
                        @click=${() => this.source?.retry()}
                      >
                        Retry
                      </button>
                    </div>`
                  : this.source && this.source.state !== 'empty'
                    ? nothing
                    : html`<div part="empty" role="presentation">
                        ${this.noResultsText}
                      </div>`
              : this.panelLayout === 'columns' && this.treeData.length > 0
                ? this.renderColumns()
                : this.virtualActive
                  ? this.renderVirtual()
                  : this.virtualGroups
                    ? this.renderVirtualGroups()
                    : this.groupRows
                      ? this.renderGroups()
                      : this.results.map((option) => this.renderOption(option))
          }
          ${this.renderCreateRow('last')}
        </div>
        ${this.offline ? html`<div part="offline" role="status">${this.offlineText}</div>` : nothing}
        ${
          this.serverTotal !== undefined
            ? html`<div part="total">${this.totalText}</div>`
            : nothing
        }
        <slot name="footer" part="panel-footer"></slot>
        ${
          this.applyMode === 'deferred' && this.open
            ? html`<div part="apply-bar">
                <button part="apply" type="button" @click=${() => this.apply()}>
                  Apply
                </button>
                <button
                  part="cancel"
                  type="button"
                  @click=${() => this.cancel()}
                >
                  Cancel
                </button>
              </div>`
            : nothing
        }
        ${this.helpOpen ? this.renderKeyHelp() : nothing}
        <span part="status" role="status" aria-live=${this.announcePoliteness}
          >${this.announcement}</span
        >
      </div>
      ${
        this.helperText && !this.errorsVisible
          ? html`<div part="helper" id="${this.uid}-helper">
              ${this.helperText}
            </div>`
          : nothing
      }
      ${
        this.showErrors && this.errorPlacement !== 'none' && this.errorsVisible
          ? html`<div part="error" id="${this.uid}-error" role="alert">
              <slot name="error">${this.errors[0]?.message}</slot>
            </div>`
          : nothing
      }
    `;
  }
}

defineWarElement('multi-select', WarMultiSelect);
