import { html, nothing, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { monthYearPickerStyles } from './month-year-picker-styles.js';
import {
  ALL_MONTH_YEAR_PICKER_MODES,
  DEFAULT_MODE_LABELS,
  SHORT_MONTH_NAMES,
  addMonthsToYm,
  clampMonth,
  convertValueToMode,
  createFiscalValue,
  createHalfYearValue,
  createMonthValue,
  createMonthYearValue,
  createQuarterValue,
  createYearValue,
  fiscalPeriodCount,
  formatPickerDisplayValue,
  getInclusiveBounds,
  getPeriodRangeFromValue,
  isPeriodOutsideBounds,
  isPickerMode,
  normalizeValueInput,
  parseTypedInput,
  resolveFiscalCalendarYears,
  stepPickerValue,
  type WarMonthYearPickerFiscalConfig,
  type WarMonthYearPickerFiscalGranularity,
  type WarMonthYearPickerFiscalYearLabelFormatter,
  type WarMonthYearPickerFiscalYearNaming,
  type WarMonthYearPickerMode,
  type WarMonthYearPickerModeLabels,
  type WarMonthYearPickerModeSource,
  type WarMonthYearPickerModeSwitchStrategy,
  type WarMonthYearPickerModeSwitcherPosition,
  type WarMonthYearPickerParseInputFn,
  type WarMonthYearPickerPartialPeriodPolicy,
  type WarMonthYearPickerPeriodDisabledFn,
  type WarMonthYearPickerPeriodRange,
  type WarMonthYearPickerQuarterLayout,
  type WarMonthYearPickerStorageAdapter,
  type WarMonthYearPickerTemplateResult,
  type WarMonthYearPickerValue,
  type WarMonthYearPickerValueInput,
  type WarMonthYearPickerView,
} from './month-year-picker-model.js';
import {
  compareRangePoints,
  computeInclusiveSpanLength,
  formatRangePointInput,
  formatRangePointLabel,
  normalizePointForGranularity,
  parseRangePointInput,
  rangePointToIndex,
  rangePointsEqual,
  rangeValuesEqual,
  snapRangeToStep,
  validateRange,
  type WarMonthYearPickerAnnouncementFormatter,
  type WarMonthYearPickerDisabledInRange,
  type WarMonthYearPickerGranularity,
  type WarMonthYearPickerPanelNavigation,
  type WarMonthYearPickerRangeEditMode,
  type WarMonthYearPickerRangeEndpoint,
  type WarMonthYearPickerRangePoint,
  type WarMonthYearPickerRangePreset,
  type WarMonthYearPickerRangeValue,
  type WarMonthYearPickerReverseSelection,
  type WarMonthYearPickerSelectionMode,
  type WarMonthYearPickerSpanLengthFormatter,
} from './month-year-picker-range.js';
import {
  computeMultiValidity,
  defaultPeriodShortcuts,
  formatMultiAccessibleLabel,
  formatMultiChipLabel,
  formatMultiOutput,
  indexToMultiItem,
  multiItemIndex,
  multiItemKey,
  multiListEquals,
  normalizeMultiItem,
  normalizeMultiList,
  type WarMonthYearPickerChipVariant,
  type WarMonthYearPickerClearPlacement,
  type WarMonthYearPickerCommitMode,
  type WarMonthYearPickerDisplayMode,
  type WarMonthYearPickerMaxBehavior,
  type WarMonthYearPickerMinEnforcement,
  type WarMonthYearPickerMultiApiOptions,
  type WarMonthYearPickerMultiApiResult,
  type WarMonthYearPickerMultiBeforeToggleFn,
  type WarMonthYearPickerMultiChipFormatter,
  type WarMonthYearPickerMultiItemDisabledFn,
  type WarMonthYearPickerMultiPeriodShortcut,
  type WarMonthYearPickerMultiPreset,
  type WarMonthYearPickerMultiSource,
  type WarMonthYearPickerMultiValidity,
  type WarMonthYearPickerMultiValueInput,
  type WarMonthYearPickerMultiValueItem,
  type WarMonthYearPickerPresetMode,
  type WarMonthYearPickerSelectAllScope,
  type WarMonthYearPickerSelectionModel,
  type WarMonthYearPickerValueFormat,
  type WarMonthYearPickerValueOrder,
} from './month-year-picker-multi.js';
import {
  broaderView,
  clampViewToBounds,
  deeperView,
  formatLocaleMonth,
  mypFormatLocaleNumber,
  formatLocaleYearRange,
  isPickerView,
  mypIsRtlLocale,
  sanitizeHeaderHtml,
  viewRank,
  type WarMonthYearPickerActivePeriod,
  type WarMonthYearPickerCellClassFn,
  type WarMonthYearPickerCellTemplateFn,
  type WarMonthYearPickerColumnsByView,
  type WarMonthYearPickerHeaderFormatFn,
  type WarMonthYearPickerInterruptPolicy,
  type WarMonthYearPickerPagingTransition,
  type WarMonthYearPickerReopenBehavior,
  type WarMonthYearPickerViewAnnouncementFormatFn,
  type WarMonthYearPickerViewCellContext,
  type WarMonthYearPickerViewTransition,
} from './month-year-picker-views.js';
import {
  MYP_SKIP_DISABLED_MAX_STEPS,
  MYP_SWIPE_THRESHOLD_PX,
  mypFormatNavMessage,
  mypFormatYearMonth,
  mypMatchesKeyBinding,
  mypParseViewDate,
  mypResolveFastNavStep,
  mypResolveNavStep,
  mypResolveYearSelectOptions,
  type WarMonthYearPickerAnimation,
  type WarMonthYearPickerDateDisabledFn,
  type WarMonthYearPickerHeaderMode,
  type WarMonthYearPickerHeaderTemplateContext,
  type WarMonthYearPickerHeaderTemplateFn,
  type WarMonthYearPickerIconRenderFn,
  type WarMonthYearPickerKeyBindings,
  type WarMonthYearPickerNavDirection,
  type WarMonthYearPickerNavKind,
  type WarMonthYearPickerNavStepMap,
  type WarMonthYearPickerOpenTo,
  type WarMonthYearPickerPageOrientation,
  type WarMonthYearPickerPanelStep,
  type WarMonthYearPickerTodayButtonMode,
  type WarMonthYearPickerVisibleRange,
  type WarMonthYearPickerYearListMode,
  type WarMonthYearPickerYearSelectOrder,
  type WarMonthYearPickerYearSelectRange,
} from './month-year-picker-nav.js';
import {
  mypCompileBlackouts,
  mypFormatAvailabilitySummary,
  mypMatchBlackout,
  mypParseYm,
  mypResolveNowInTimeZone,
  mypResolveReasonPrecedence,
  mypYmToIndex,
  type CompiledBlackouts,
  type WarMonthYearPickerAvailabilityLoader,
  type WarMonthYearPickerBlackoutEntry,
  type WarMonthYearPickerBlackoutRule,
  type WarMonthYearPickerCellState,
  type WarMonthYearPickerConstraintCallbackContext,
  type WarMonthYearPickerConstraintCode,
  type WarMonthYearPickerConstraintReason,
  type WarMonthYearPickerConstraintSource,
  type WarMonthYearPickerDependencyPolicy,
  type WarMonthYearPickerDisabledFocusMode,
  type WarMonthYearPickerLinkedField,
  type WarMonthYearPickerLocaleText,
  type WarMonthYearPickerMonthDisabledFn,
  type WarMonthYearPickerMonthReadOnlyFn,
  type WarMonthYearPickerOutOfRangeBehavior,
  type WarMonthYearPickerPeriodState,
  type WarMonthYearPickerReconcilePolicy,
  type WarMonthYearPickerRenderReasonFn,
  type WarMonthYearPickerValidationResult,
  type WarMonthYearPickerYearDisabledFn,
} from './month-year-picker-constraints.js';

interface GridCellItem {
  label: string;
  hint?: string;
  value: WarMonthYearPickerValue;
  selected: boolean;
  disabled: boolean;
  readOnly?: boolean;
  cellState?: WarMonthYearPickerCellState;
  reasonText?: string | null;
  periodState?: WarMonthYearPickerPeriodState;
  isToday?: boolean;
  isPartial?: boolean;
  isAdjacent?: boolean;
  endYear?: number;
  ariaLabel?: string;
}

/**
 * Selects a month, year, month-year pair, quarter, half-year, or fiscal period.
 *
 * @tag war-month-year-picker
 * @fires war-value-change - Emitted when the selected period changes.
 * @fires war-mode-change - Emitted when the active selection mode changes.
 * @fires war-before-mode-change - Cancelable event fired before a mode change.
 * @fires war-mode-rejected - Emitted when a requested mode is not in allowedModes.
 * @fires war-view-year-change - Emitted when the displayed year changes without selecting.
 * @fires war-view-change - Emitted when the drill-down view changes.
 * @fires war-page-change - Emitted when the year/decade grid page changes.
 * @fires war-invalid-value - Emitted when an invalid value is supplied programmatically.
 * @fires war-invalid-input - Emitted when typed input cannot be parsed or is rejected.
 * @fires war-open - Emitted when the picker popup opens.
 * @fires war-close - Emitted when the picker popup closes.
 * @fires war-range-start-change - Emitted when the range start endpoint changes.
 * @fires war-range-change - Emitted when the in-progress or committed range changes.
 * @fires war-range-commit - Emitted when a complete or open range is committed.
 * @fires war-hover-range-change - Emitted when the hover/focus preview range changes.
 * @fires war-range-swapped - Emitted when reverse selection swaps start and end.
 * @fires war-range-rejected - Emitted when a range pick or setRange is rejected.
 * @fires war-range-clear - Emitted when clearRange() clears the range.
 * @fires war-panel-view-change - Emitted when a panel navigates in dual-panel mode.
 * @fires war-preset-select - Emitted when a range preset is applied.
 * @fires war-input-error - Emitted when a typed range input is invalid.
 * @fires war-range-drag-start - Emitted when pointer drag range selection starts.
 * @fires war-range-drag-end - Emitted when pointer drag range selection ends.
 * @fires war-selection-change - Emitted when the multi-selection array changes.
 * @fires war-max-reached - Emitted when maxSelections is reached in multiple mode.
 * @fires war-validate - Emitted when multi-selection validity changes.
 * @fires war-chip-remove - Emitted when a chip is dismissed in multiple mode.
 * @fires war-clear - Emitted when clearSelection() clears the multi-selection.
 * @fires war-bulk-change - Emitted when selectAll or period shortcuts modify the selection.
 * @fires war-navigate - Emitted when navigating years/pages in multiple mode.
 * @fires war-apply - Emitted when staged multi-selection changes are applied.
 * @fires war-cancel - Emitted when staged multi-selection changes are canceled.
 * @fires war-draft-change - Emitted when the staged multi-selection draft changes.
 * @fires war-preset-apply - Emitted when a multi-selection preset is applied.
 * @fires war-active-period-change - Emitted when the viewed activePeriod changes.
 * @fires war-focus-change - Emitted when the focused cell period changes.
 * @fires war-transition-start - Emitted when an animated view transition starts.
 * @fires war-transition-end - Emitted when an animated view transition ends.
 * @fires war-transition-cancel - Emitted when an animated view transition is interrupted.
 * @fires war-view-navigate - Emitted when paging previous/next in a view.
 * @csspart control - The input control container.
 * @csspart input - The text input element.
 * @csspart popup - The calendar grid popup panel.
 * @csspart header - The navigation header bar.
 * @csspart grid - The period selection grid.
 * @csspart cell - An individual selectable cell in the grid.
 * @csspart switcher - The built-in mode switcher bar.
 */
export class WarMonthYearPicker extends WarKitElement {
  static readonly suffix = 'month-year-picker';

  static override styles = [WarKitElement.styles as never, monthYearPickerStyles];

  static override properties = {
    ...WarKitElement.properties,
    mode: { reflect: true },
    defaultMode: { attribute: 'default-mode' },
    value: { attribute: false },
    defaultValue: { attribute: false },
    viewYear: { type: Number, attribute: 'view-year' },
    view: { reflect: true },
    allowDrillUp: { type: Boolean, attribute: 'allow-drill-up' },
    monthGridColumns: { type: Number, attribute: 'month-grid-columns' },
    yearsPerPage: { type: Number, attribute: 'years-per-page' },
    quarterLayout: { attribute: 'quarter-layout' },
    showPeriodHints: { type: Boolean, attribute: 'show-period-hints' },
    fiscalYearStartMonth: { type: Number, attribute: 'fiscal-year-start-month' },
    fiscalGranularity: { attribute: 'fiscal-granularity' },
    fiscalYearNaming: { attribute: 'fiscal-year-naming' },
    fiscalYearLabelFormatter: { attribute: false },
    showModeSwitcher: { type: Boolean, attribute: 'show-mode-switcher' },
    modeSwitcherPosition: { attribute: 'mode-switcher-position' },
    modeLabels: { attribute: false },
    allowedModes: { attribute: false },
    modeSwitchValueStrategy: { attribute: 'mode-switch-value-strategy' },
    clearable: { type: Boolean },
    required: { type: Boolean },
    rangeEndInclusive: { type: Boolean, attribute: 'range-end-inclusive' },
    editable: { type: Boolean },
    parseInput: { attribute: false },
    inputPatterns: { attribute: false },
    autoSwitchModeOnInput: { type: Boolean, attribute: 'auto-switch-mode-on-input' },
    twoDigitYearPivot: { type: Number, attribute: 'two-digit-year-pivot' },
    persistMode: { type: Boolean, attribute: 'persist-mode' },
    storageAdapter: { attribute: false },
    minPeriod: { attribute: false },
    maxPeriod: { attribute: false },
    isPeriodDisabled: { attribute: false },
    partialPeriodPolicy: { attribute: 'partial-period-policy' },
    skipDisabled: { type: Boolean, attribute: 'skip-disabled' },
    open: { type: Boolean, reflect: true },
    inline: { type: Boolean, reflect: true },
    placeholder: {},
    disabled: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'read-only', reflect: true },
    selectionMode: { attribute: 'selection-mode', reflect: true },
    granularity: { reflect: true },
    rangeValue: { attribute: false },
    defaultRangeValue: { attribute: false },
    rangeHoverPreview: { type: Boolean, attribute: 'range-hover-preview' },
    previewClass: { attribute: 'preview-class' },
    reverseSelection: { attribute: 'reverse-selection' },
    allowSingleUnitRange: { type: Boolean, attribute: 'allow-single-unit-range' },
    minSpan: { type: Number, attribute: 'min-span' },
    maxSpan: { type: Number, attribute: 'max-span' },
    allowOpenEnd: { type: Boolean, attribute: 'allow-open-end' },
    allowOpenStart: { type: Boolean, attribute: 'allow-open-start' },
    panels: { type: Number },
    panelGap: { attribute: 'panel-gap' },
    responsivePanels: { type: Boolean, attribute: 'responsive-panels' },
    panelNavigation: { attribute: 'panel-navigation' },
    disabledMonths: { attribute: false },
    disabledInRange: { attribute: 'disabled-in-range' },
    editMode: { attribute: 'edit-mode' },
    activeEndpoint: { attribute: 'active-endpoint' },
    showSpanLength: { type: Boolean, attribute: 'show-span-length' },
    formatSpanLength: { attribute: false },
    presets: { attribute: false },
    presetReferenceDate: { attribute: false },
    showInputs: { type: Boolean, attribute: 'show-inputs' },
    inputFormat: { attribute: 'input-format' },
    spanStep: { type: Number, attribute: 'span-step' },
    stepAnchorMonth: { type: Number, attribute: 'step-anchor-month' },
    dragSelection: { type: Boolean, attribute: 'drag-selection' },
    announcements: { attribute: false },
    formatAnnouncement: { attribute: false },
    multiValue: { attribute: false },
    defaultMultiValue: { attribute: false },
    closeOnSelect: { type: Boolean, attribute: 'close-on-select' },
    toggleOnReselect: { type: Boolean, attribute: 'toggle-on-reselect' },
    valueOrder: { attribute: 'value-order' },
    valueFormat: { attribute: 'value-format' },
    maxSelections: { type: Number, attribute: 'max-selections' },
    maxBehavior: { attribute: 'max-behavior' },
    minSelections: { type: Number, attribute: 'min-selections' },
    minEnforcement: { attribute: 'min-enforcement' },
    displayMode: { attribute: 'display-mode' },
    chipVariant: { attribute: 'chip-variant' },
    chipRemovable: { type: Boolean, attribute: 'chip-removable' },
    backspaceRemoves: { type: Boolean, attribute: 'backspace-removes' },
    maxVisibleChips: { type: Number, attribute: 'max-visible-chips' },
    summaryTemplate: { attribute: 'summary-template' },
    formatChip: { attribute: false },
    monthFormat: { attribute: 'month-format' },
    clearButtonPlacement: { attribute: 'clear-button-placement' },
    showSelectAll: { type: Boolean, attribute: 'show-select-all' },
    selectAllScope: { attribute: 'select-all-scope' },
    showPeriodShortcuts: { type: Boolean, attribute: 'show-period-shortcuts' },
    periodShortcuts: { attribute: false },
    shiftRangeSelect: { type: Boolean, attribute: 'shift-range-select' },
    selectionModel: { attribute: 'selection-model' },
    isItemDisabled: { attribute: false },
    lockedValues: { attribute: false },
    showYearSelectionBadges: {
      type: Boolean,
      attribute: 'show-year-selection-badges',
    },
    showCounter: { type: Boolean, attribute: 'show-counter' },
    counterTemplate: { attribute: 'counter-template' },
    commitMode: { attribute: 'commit-mode' },
    name: {},
    beforeToggle: { attribute: false },
    multiPresets: { attribute: false },
    presetMode: { attribute: 'preset-mode' },
    startView: { attribute: 'start-view' },
    deepestView: { attribute: 'deepest-view' },
    topmostView: { attribute: 'topmost-view' },
    decadeStart: { type: Number, attribute: 'decade-start' },
    showAdjacentPeriods: { type: Boolean, attribute: 'show-adjacent-periods' },
    transition: {},
    transitionDuration: { type: Number, attribute: 'transition-duration' },
    transitionEasing: { attribute: 'transition-easing' },
    respectReducedMotion: { type: Boolean, attribute: 'respect-reduced-motion' },
    pagingTransition: { attribute: 'paging-transition' },
    activePeriod: { attribute: false },
    rememberDrillFocus: { type: Boolean, attribute: 'remember-drill-focus' },
    showToday: { type: Boolean, attribute: 'show-today' },
    today: { attribute: false },
    headerFormat: { attribute: false },
    cellTemplate: { attribute: false },
    cellClass: { attribute: false },
    columns: { type: Number },
    columnsByView: { attribute: false },
    reopenBehavior: { attribute: 'reopen-behavior' },
    announcementFormat: { attribute: false },
    interruptPolicy: { attribute: 'interrupt-policy' },
    prevLabel: { attribute: 'prev-label' },
    nextLabel: { attribute: 'next-label' },
    disabledPeriods: { attribute: false },
    showNavButtons: { type: Boolean, attribute: 'show-nav-buttons' },
    viewDate: { attribute: 'view-date' },
    navigationStep: { attribute: false },
    showFastNav: { type: Boolean, attribute: 'show-fast-nav' },
    fastNavStep: { attribute: false },
    fastPrevLabel: { attribute: 'fast-prev-label' },
    fastNextLabel: { attribute: 'fast-next-label' },
    headerZoom: { type: Boolean, attribute: 'header-zoom' },
    minView: { attribute: 'min-view' },
    maxView: { attribute: 'max-view' },
    selectionView: { attribute: 'selection-view' },
    minDate: { attribute: 'min-date' },
    maxDate: { attribute: 'max-date' },
    showTodayButton: { type: Boolean, attribute: 'show-today-button' },
    todayLabel: { attribute: 'today-label' },
    todayButtonMode: { attribute: 'today-button-mode' },
    headerMode: { attribute: 'header-mode' },
    yearSelectRange: { attribute: false },
    yearSelectOrder: { attribute: 'year-select-order' },
    keyboardNavigation: { type: Boolean, attribute: 'keyboard-navigation' },
    keyBindings: { attribute: false },
    yearListMode: { attribute: 'year-list-mode' },
    infiniteBuffer: { type: Number, attribute: 'infinite-buffer' },
    pageOrientation: { attribute: 'page-orientation' },
    initialViewDate: { attribute: 'initial-view-date' },
    openTo: { attribute: 'open-to' },
    virtualize: { type: Boolean },
    skipDisabledPages: { type: Boolean, attribute: 'skip-disabled-pages' },
    isDateDisabled: { attribute: false },
    animation: { attribute: 'animation' },
    animationDuration: { type: Number, attribute: 'animation-duration' },
    prevIcon: { attribute: false },
    nextIcon: { attribute: false },
    fastPrevIcon: { attribute: false },
    fastNextIcon: { attribute: false },
    headerTemplate: { attribute: false },
    panelStep: { attribute: 'panel-step' },
    linkedPanels: { type: Boolean, attribute: 'linked-panels' },
    wheelNavigation: { type: Boolean, attribute: 'wheel-navigation' },
    swipeNavigation: { type: Boolean, attribute: 'swipe-navigation' },
    announceNavigation: { type: Boolean, attribute: 'announce-navigation' },
    min: { attribute: 'min' },
    max: { attribute: 'max' },
    hideOutOfRange: { type: Boolean, attribute: 'hide-out-of-range' },
    disablePast: { type: Boolean, attribute: 'disable-past' },
    disableFuture: { type: Boolean, attribute: 'disable-future' },
    referenceDate: { attribute: 'reference-date' },
    isMonthDisabled: { attribute: false },
    isYearDisabled: { attribute: false },
    deriveYearDisabled: { type: Boolean, attribute: 'derive-year-disabled' },
    blackoutPeriods: { attribute: false },
    blackoutRules: { attribute: false },
    readOnlyPeriods: { attribute: false },
    isMonthReadOnly: { attribute: false },
    showDisabledReason: { type: Boolean, attribute: 'show-disabled-reason' },
    renderReason: { attribute: false },
    localeText: { attribute: false },
    disabledFocusMode: { attribute: 'disabled-focus-mode' },
    outOfRangeBehavior: { attribute: 'out-of-range-behavior' },
    linkedMin: { attribute: false },
    linkedMax: { attribute: false },
    dependencyPolicy: { attribute: 'dependency-policy' },
    reconcilePolicy: { attribute: 'reconcile-policy' },
    constraintContext: { attribute: false },
    constraintKey: { attribute: 'constraint-key' },
    loadAvailability: { attribute: false },
    availabilityCache: { type: Boolean, attribute: 'availability-cache' },
    announceAvailability: { type: Boolean, attribute: 'announce-availability' },
    reasonPrecedence: { attribute: false },
    _availabilityLoading: { state: true },
    _availabilityError: { state: true },
    _activeReasonText: { state: true },
    _activeReasonId: { state: true },
    _validationCode: { state: true },
    _validationReason: { state: true },
    _internalMode: { state: true },
    _internalValue: { state: true },
    _internalView: { state: true },
    _pageStartYear: { state: true },
    _decadeStartYear: { state: true },
    _focusedIndex: { state: true },
    _inputText: { state: true },
    _inputInvalid: { state: true },
    _invalidMessage: { state: true },
    _internalRange: { state: true },
    _draftRange: { state: true },
    _hoverPoint: { state: true },
    _rightPanelYear: { state: true },
    _rightPageStartYear: { state: true },
    _rangeStartInput: { state: true },
    _rangeEndInput: { state: true },
    _rangeStartError: { state: true },
    _rangeEndError: { state: true },
    _liveAnnouncement: { state: true },
    _rangeInvalid: { state: true },
    _dragging: { state: true },
    _internalMulti: { state: true },
    _multiDraft: { state: true },
    _multiFocusedIdx: { state: true },
    _multiActivePresetId: { state: true },
    _centuryStartYear: { state: true },
    _transitioning: { state: true },
    _lastSlideDir: { state: true },
  };

  declare mode: WarMonthYearPickerMode | undefined;
  declare defaultMode: WarMonthYearPickerMode | undefined;
  declare value: WarMonthYearPickerValueInput | undefined;
  declare defaultValue: WarMonthYearPickerValueInput | undefined;
  declare viewYear: number;
  declare view: WarMonthYearPickerView | undefined;
  declare allowDrillUp: boolean;
  declare monthGridColumns: 3 | 4 | 6;
  declare yearsPerPage: number;
  declare quarterLayout: WarMonthYearPickerQuarterLayout;
  declare showPeriodHints: boolean;
  declare fiscalYearStartMonth: number;
  declare fiscalGranularity: WarMonthYearPickerFiscalGranularity;
  declare fiscalYearNaming: WarMonthYearPickerFiscalYearNaming;
  declare fiscalYearLabelFormatter: WarMonthYearPickerFiscalYearLabelFormatter | null;
  declare showModeSwitcher: boolean;
  declare modeSwitcherPosition: WarMonthYearPickerModeSwitcherPosition;
  declare modeLabels: WarMonthYearPickerModeLabels | null;
  declare allowedModes: WarMonthYearPickerMode[] | null;
  declare modeSwitchValueStrategy: WarMonthYearPickerModeSwitchStrategy;
  declare clearable: boolean;
  declare required: boolean;
  declare rangeEndInclusive: boolean;
  declare editable: boolean;
  declare parseInput: WarMonthYearPickerParseInputFn | null;
  declare inputPatterns: string[] | null;
  declare autoSwitchModeOnInput: boolean;
  declare twoDigitYearPivot: number;
  declare persistMode: boolean;
  declare storageAdapter: WarMonthYearPickerStorageAdapter | null;
  declare minPeriod: WarMonthYearPickerValueInput | null;
  declare maxPeriod: WarMonthYearPickerValueInput | null;
  declare isPeriodDisabled: WarMonthYearPickerPeriodDisabledFn | null;
  declare partialPeriodPolicy: WarMonthYearPickerPartialPeriodPolicy;
  declare skipDisabled: boolean;
  declare open: boolean;
  declare inline: boolean;
  declare placeholder: string;
  declare disabled: boolean;
  declare readOnly: boolean;
  declare selectionMode: WarMonthYearPickerSelectionMode;
  declare granularity: WarMonthYearPickerGranularity;
  declare rangeValue: WarMonthYearPickerRangeValue | null | undefined;
  declare defaultRangeValue: WarMonthYearPickerRangeValue | null | undefined;
  declare rangeHoverPreview: boolean;
  declare previewClass: string;
  declare reverseSelection: WarMonthYearPickerReverseSelection;
  declare allowSingleUnitRange: boolean;
  declare minSpan: number | null;
  declare maxSpan: number | null;
  declare allowOpenEnd: boolean;
  declare allowOpenStart: boolean;
  declare panels: number;
  declare panelGap: string;
  declare responsivePanels: boolean;
  declare panelNavigation: WarMonthYearPickerPanelNavigation;
  declare disabledMonths: WarMonthYearPickerRangePoint[] | null;
  declare disabledInRange: WarMonthYearPickerDisabledInRange;
  declare editMode: WarMonthYearPickerRangeEditMode;
  declare activeEndpoint: WarMonthYearPickerRangeEndpoint;
  declare showSpanLength: boolean;
  declare formatSpanLength: WarMonthYearPickerSpanLengthFormatter | null;
  declare presets: WarMonthYearPickerRangePreset[] | null;
  declare presetReferenceDate: Date | null;
  declare showInputs: boolean;
  declare inputFormat: string;
  declare spanStep: number;
  declare stepAnchorMonth: number;
  declare dragSelection: boolean;
  declare announcements: Record<string, string> | null;
  declare formatAnnouncement: WarMonthYearPickerAnnouncementFormatter | null;
  declare multiValue:
    | WarMonthYearPickerMultiValueInput[]
    | WarMonthYearPickerMultiValueInput
    | null
    | undefined;
  declare defaultMultiValue:
    | WarMonthYearPickerMultiValueInput[]
    | WarMonthYearPickerMultiValueInput
    | null
    | undefined;
  declare closeOnSelect: boolean;
  declare toggleOnReselect: boolean;
  declare valueOrder: WarMonthYearPickerValueOrder;
  declare valueFormat: WarMonthYearPickerValueFormat;
  declare maxSelections: number | null;
  declare maxBehavior: WarMonthYearPickerMaxBehavior;
  declare minSelections: number | null;
  declare minEnforcement: WarMonthYearPickerMinEnforcement;
  declare displayMode: WarMonthYearPickerDisplayMode;
  declare chipVariant: WarMonthYearPickerChipVariant;
  declare chipRemovable: boolean;
  declare backspaceRemoves: boolean;
  declare maxVisibleChips: number;
  declare summaryTemplate: string;
  declare formatChip: WarMonthYearPickerMultiChipFormatter | null;
  declare monthFormat: 'short' | 'long' | 'numeric';
  declare clearButtonPlacement: WarMonthYearPickerClearPlacement;
  declare showSelectAll: boolean;
  declare selectAllScope: WarMonthYearPickerSelectAllScope;
  declare showPeriodShortcuts: boolean;
  declare periodShortcuts: WarMonthYearPickerMultiPeriodShortcut[] | null;
  declare shiftRangeSelect: boolean;
  declare selectionModel: WarMonthYearPickerSelectionModel;
  declare isItemDisabled: WarMonthYearPickerMultiItemDisabledFn | null;
  declare lockedValues: WarMonthYearPickerMultiValueInput[] | null;
  declare showYearSelectionBadges: boolean;
  declare showCounter: boolean;
  declare counterTemplate: string;
  declare commitMode: WarMonthYearPickerCommitMode;
  declare name: string;
  declare beforeToggle: WarMonthYearPickerMultiBeforeToggleFn | null;
  declare multiPresets: WarMonthYearPickerMultiPreset[] | null;
  declare presetMode: WarMonthYearPickerPresetMode;
  declare startView: WarMonthYearPickerView | undefined;
  declare deepestView: WarMonthYearPickerView;
  declare topmostView: WarMonthYearPickerView;
  declare decadeStart: number | null;
  declare showAdjacentPeriods: boolean;
  declare transition: WarMonthYearPickerViewTransition;
  declare transitionDuration: number;
  declare transitionEasing: string;
  declare respectReducedMotion: boolean;
  declare pagingTransition: WarMonthYearPickerPagingTransition;
  declare activePeriod: WarMonthYearPickerActivePeriod | null;
  declare rememberDrillFocus: boolean;
  declare showToday: boolean;
  declare today: Date | null;
  declare headerFormat: WarMonthYearPickerHeaderFormatFn | null;
  declare cellTemplate: WarMonthYearPickerCellTemplateFn | null;
  declare cellClass: WarMonthYearPickerCellClassFn | null;
  declare columns: number | null;
  declare columnsByView: WarMonthYearPickerColumnsByView | null;
  declare reopenBehavior: WarMonthYearPickerReopenBehavior;
  declare announcementFormat: WarMonthYearPickerViewAnnouncementFormatFn | null;
  declare interruptPolicy: WarMonthYearPickerInterruptPolicy;
  declare prevLabel: string;
  declare nextLabel: string;
  declare disabledPeriods: string[] | null;
  declare showNavButtons: boolean;
  declare viewDate: Date | string | null | undefined;
  declare navigationStep: WarMonthYearPickerNavStepMap | null;
  declare showFastNav: boolean;
  declare fastNavStep: WarMonthYearPickerNavStepMap | null;
  declare fastPrevLabel: string;
  declare fastNextLabel: string;
  declare headerZoom: boolean;
  declare minView: WarMonthYearPickerView | undefined;
  declare maxView: WarMonthYearPickerView | undefined;
  declare selectionView: WarMonthYearPickerView | undefined;
  declare minDate: WarMonthYearPickerValueInput | null;
  declare maxDate: WarMonthYearPickerValueInput | null;
  declare showTodayButton: boolean;
  declare todayLabel: string;
  declare todayButtonMode: WarMonthYearPickerTodayButtonMode;
  declare headerMode: WarMonthYearPickerHeaderMode;
  declare yearSelectRange: WarMonthYearPickerYearSelectRange | null;
  declare yearSelectOrder: WarMonthYearPickerYearSelectOrder;
  declare keyboardNavigation: boolean;
  declare keyBindings: WarMonthYearPickerKeyBindings | null;
  declare yearListMode: WarMonthYearPickerYearListMode;
  declare infiniteBuffer: number;
  declare pageOrientation: WarMonthYearPickerPageOrientation;
  declare initialViewDate: WarMonthYearPickerValueInput | null;
  declare openTo: WarMonthYearPickerOpenTo;
  declare virtualize: boolean;
  declare skipDisabledPages: boolean;
  declare isDateDisabled: WarMonthYearPickerDateDisabledFn | null;
  declare animation: WarMonthYearPickerAnimation | undefined;
  declare animationDuration: number | undefined;
  declare prevIcon: WarMonthYearPickerIconRenderFn | string | null;
  declare nextIcon: WarMonthYearPickerIconRenderFn | string | null;
  declare fastPrevIcon: WarMonthYearPickerIconRenderFn | string | null;
  declare fastNextIcon: WarMonthYearPickerIconRenderFn | string | null;
  declare headerTemplate: WarMonthYearPickerHeaderTemplateFn | null;
  declare panelStep: WarMonthYearPickerPanelStep;
  declare linkedPanels: boolean;
  declare wheelNavigation: boolean;
  declare swipeNavigation: boolean;
  declare announceNavigation: boolean;
  declare min: string | null;
  declare max: string | null;
  declare hideOutOfRange: boolean;
  declare disablePast: boolean;
  declare disableFuture: boolean;
  declare referenceDate: Date | string | null;
  declare isMonthDisabled: WarMonthYearPickerMonthDisabledFn | null;
  declare isYearDisabled: WarMonthYearPickerYearDisabledFn | null;
  declare deriveYearDisabled: boolean;
  declare blackoutPeriods: WarMonthYearPickerBlackoutEntry[] | null;
  declare blackoutRules: WarMonthYearPickerBlackoutRule[] | null;
  declare readOnlyPeriods: string[] | null;
  declare isMonthReadOnly: WarMonthYearPickerMonthReadOnlyFn | null;
  declare showDisabledReason: boolean;
  declare renderReason: WarMonthYearPickerRenderReasonFn | null;
  declare localeText: WarMonthYearPickerLocaleText | null;
  declare disabledFocusMode: WarMonthYearPickerDisabledFocusMode;
  declare outOfRangeBehavior: WarMonthYearPickerOutOfRangeBehavior;
  declare linkedMin: WarMonthYearPickerLinkedField | string | null;
  declare linkedMax: WarMonthYearPickerLinkedField | string | null;
  declare dependencyPolicy: WarMonthYearPickerDependencyPolicy;
  declare reconcilePolicy: WarMonthYearPickerReconcilePolicy;
  declare constraintContext: unknown;
  declare constraintKey: string | number | null;
  declare loadAvailability: WarMonthYearPickerAvailabilityLoader | null;
  declare availabilityCache: boolean;
  declare announceAvailability: boolean;
  declare reasonPrecedence: WarMonthYearPickerConstraintSource[] | null;

  declare _availabilityLoading: boolean;
  declare _availabilityError: string | null;
  declare _activeReasonText: string;
  declare _activeReasonId: string;
  declare _validationCode: WarMonthYearPickerConstraintCode | 'valueMissing' | null;
  declare _validationReason: string | null;

  declare _internalMode: WarMonthYearPickerMode;
  declare _internalValue: WarMonthYearPickerValue | null;
  declare _internalView: WarMonthYearPickerView;
  declare _pageStartYear: number;
  declare _decadeStartYear: number;
  declare _focusedIndex: number;
  declare _inputText: string;
  declare _inputInvalid: boolean;
  declare _invalidMessage: string;
  declare _internalRange: WarMonthYearPickerRangeValue | null;
  declare _draftRange: WarMonthYearPickerRangeValue | null;
  declare _hoverPoint: WarMonthYearPickerRangePoint | null;
  declare _rightPanelYear: number;
  declare _rightPageStartYear: number;
  declare _rangeStartInput: string;
  declare _rangeEndInput: string;
  declare _rangeStartError: string;
  declare _rangeEndError: string;
  declare _liveAnnouncement: string;
  declare _rangeInvalid: boolean;
  declare _dragging: boolean;
  declare _internalMulti: WarMonthYearPickerMultiValueItem[];
  declare _multiDraft: WarMonthYearPickerMultiValueItem[] | null;
  declare _multiFocusedIdx: number;
  declare _multiActivePresetId: string | null;
  declare _centuryStartYear: number;
  declare _transitioning: boolean;
  declare _lastSlideDir: '' | 'left' | 'right';

  private _mounted = false;
  private _pendingValue: WarMonthYearPickerValue | null = null;
  private _lastEmittedRange: WarMonthYearPickerPeriodRange | null = null;
  private _suppressPropModeChange = false;
  private _warnedMinMaxInverted = false;
  private _warnedMonthOnlyLimits = false;
  private _warnedSpanInverted = false;
  private _warnedMinMaxMulti = false;
  private _lastAnnouncement = '';
  private _dragMoved = false;
  private _dragOrigin: WarMonthYearPickerRangePoint | null = null;
  private _focusedRangePoint: WarMonthYearPickerRangePoint | null = null;
  private _multiAnchor: WarMonthYearPickerMultiValueItem | null = null;
  private _multiOrderLog: string[] = [];
  private _initialMultiSnapshot: WarMonthYearPickerMultiValueItem[] = [];
  private _wasMaxReached = false;
  private _rememberedChildByView = new Map<WarMonthYearPickerView, number>();
  private _lastClosedView: WarMonthYearPickerView | null = null;
  private _lastClosedYear: number | null = null;
  private _valueChangedWhileClosed = false;
  private _transitionTimer: ReturnType<typeof setTimeout> | null = null;
  private _transitionResolve: ((v: boolean) => void) | null = null;
  private _transitionFrom: WarMonthYearPickerView | null = null;
  private _transitionTo: WarMonthYearPickerView | null = null;
  private _transitionQueue: Array<{
    view: WarMonthYearPickerView;
    resolve: (v: boolean) => void;
  }> = [];
  private _destroyed = false;
  private _navAnnounceTimer: ReturnType<typeof setTimeout> | null = null;
  private _wheelCooldown = 0;
  private _touchStartX: number | null = null;
  private _touchStartY: number | null = null;
  private _infiniteStartYear = 0;
  private _infiniteEndYear = 0;
  private _warnedHeaderModeZoom = false;
  private _compiledBlackouts: CompiledBlackouts = { exact: new Map(), ranges: [] };
  private _compiledBlackoutsSrc: WarMonthYearPickerBlackoutEntry[] | null = null;
  private _availabilityData = new Map<number, Map<number, string>>();
  private _availabilityAbort: AbortController | null = null;
  private _availabilitySeq = 0;
  private _availabilityTimer: ReturnType<typeof setTimeout> | null = null;
  private _prevDisabledSnapshot = new Set<string>();

  constructor() {
    super();
    const nowYear = this._now().getFullYear();
    this.mode = undefined;
    this.defaultMode = undefined;
    this.value = undefined;
    this.defaultValue = undefined;
    this.viewYear = nowYear;
    this.view = undefined;
    this.allowDrillUp = true;
    this.monthGridColumns = 4;
    this.yearsPerPage = 12;
    this.quarterLayout = '2x2';
    this.showPeriodHints = true;
    this.fiscalYearStartMonth = 1;
    this.fiscalGranularity = 'month';
    this.fiscalYearNaming = 'end';
    this.fiscalYearLabelFormatter = null;
    this.showModeSwitcher = false;
    this.modeSwitcherPosition = 'top';
    this.modeLabels = null;
    this.allowedModes = null;
    this.modeSwitchValueStrategy = 'convert';
    this.clearable = false;
    this.required = false;
    this.rangeEndInclusive = true;
    this.editable = false;
    this.parseInput = null;
    this.inputPatterns = null;
    this.autoSwitchModeOnInput = false;
    this.twoDigitYearPivot = 49;
    this.persistMode = false;
    this.storageAdapter = null;
    this.minPeriod = null;
    this.maxPeriod = null;
    this.isPeriodDisabled = null;
    this.partialPeriodPolicy = 'allow';
    this.skipDisabled = false;
    this.open = false;
    this.inline = false;
    this.placeholder = 'Select period';
    this.disabled = false;
    this.readOnly = false;
    this.selectionMode = 'single';
    this.granularity = 'month';
    this.rangeValue = undefined;
    this.defaultRangeValue = undefined;
    this.rangeHoverPreview = true;
    this.previewClass = 'myp-cell-preview';
    this.reverseSelection = 'swap';
    this.allowSingleUnitRange = true;
    this.minSpan = null;
    this.maxSpan = null;
    this.allowOpenEnd = false;
    this.allowOpenStart = false;
    this.panels = 1;
    this.panelGap = '0.75rem';
    this.responsivePanels = false;
    this.panelNavigation = 'linked';
    this.disabledMonths = null;
    this.disabledInRange = 'block';
    this.editMode = 'auto';
    this.activeEndpoint = 'start';
    this.showSpanLength = false;
    this.formatSpanLength = null;
    this.presets = null;
    this.presetReferenceDate = null;
    this.showInputs = false;
    this.inputFormat = 'YYYY-MM';
    this.spanStep = 1;
    this.stepAnchorMonth = 1;
    this.dragSelection = false;
    this.announcements = null;
    this.formatAnnouncement = null;
    this.multiValue = undefined;
    this.defaultMultiValue = undefined;
    this.closeOnSelect = false;
    this.toggleOnReselect = true;
    this.valueOrder = 'chronological';
    this.valueFormat = 'object';
    this.maxSelections = null;
    this.maxBehavior = 'block';
    this.minSelections = null;
    this.minEnforcement = 'validate';
    this.displayMode = 'chips';
    this.chipVariant = 'outlined';
    this.chipRemovable = true;
    this.backspaceRemoves = true;
    this.maxVisibleChips = 3;
    this.summaryTemplate = '{count} selected';
    this.formatChip = null;
    this.monthFormat = 'short';
    this.clearButtonPlacement = 'input';
    this.showSelectAll = false;
    this.selectAllScope = 'page';
    this.showPeriodShortcuts = false;
    this.periodShortcuts = null;
    this.shiftRangeSelect = true;
    this.selectionModel = 'toggle';
    this.isItemDisabled = null;
    this.lockedValues = null;
    this.showYearSelectionBadges = false;
    this.showCounter = false;
    this.counterTemplate = '{count} selected';
    this.commitMode = 'immediate';
    this.name = '';
    this.beforeToggle = null;
    this.multiPresets = null;
    this.presetMode = 'replace';
    this.startView = undefined;
    this.deepestView = 'month';
    this.topmostView = 'decade';
    this.decadeStart = null;
    this.showAdjacentPeriods = false;
    this.transition = 'none';
    this.transitionDuration = 150;
    this.transitionEasing = 'ease';
    this.respectReducedMotion = true;
    this.pagingTransition = 'none';
    this.activePeriod = null;
    this.rememberDrillFocus = true;
    this.showToday = true;
    this.today = null;
    this.headerFormat = null;
    this.cellTemplate = null;
    this.cellClass = null;
    this.columns = null;
    this.columnsByView = null;
    this.reopenBehavior = 'reset';
    this.announcementFormat = null;
    this.interruptPolicy = 'cancel';
    this.prevLabel = 'Previous';
    this.nextLabel = 'Next';
    this.disabledPeriods = null;
    this.showNavButtons = true;
    this.viewDate = undefined;
    this.navigationStep = null;
    this.showFastNav = false;
    this.fastNavStep = null;
    this.fastPrevLabel = 'Previous fast';
    this.fastNextLabel = 'Next fast';
    this.headerZoom = true;
    this.minView = undefined;
    this.maxView = undefined;
    this.selectionView = undefined;
    this.minDate = null;
    this.maxDate = null;
    this.showTodayButton = false;
    this.todayLabel = 'This month';
    this.todayButtonMode = 'navigate';
    this.headerMode = 'label';
    this.yearSelectRange = null;
    this.yearSelectOrder = 'asc';
    this.keyboardNavigation = true;
    this.keyBindings = null;
    this.yearListMode = 'grid';
    this.infiniteBuffer = 2;
    this.pageOrientation = 'horizontal';
    this.initialViewDate = null;
    this.openTo = 'auto';
    this.virtualize = false;
    this.skipDisabledPages = false;
    this.isDateDisabled = null;
    this.animation = undefined;
    this.animationDuration = undefined;
    this.prevIcon = null;
    this.nextIcon = null;
    this.fastPrevIcon = null;
    this.fastNextIcon = null;
    this.headerTemplate = null;
    this.panelStep = 'one';
    this.linkedPanels = true;
    this.wheelNavigation = false;
    this.swipeNavigation = false;
    this.announceNavigation = true;
    this.min = null;
    this.max = null;
    this.hideOutOfRange = false;
    this.disablePast = false;
    this.disableFuture = false;
    this.referenceDate = null;
    this.isMonthDisabled = null;
    this.isYearDisabled = null;
    this.deriveYearDisabled = false;
    this.blackoutPeriods = null;
    this.blackoutRules = null;
    this.readOnlyPeriods = null;
    this.isMonthReadOnly = null;
    this.showDisabledReason = true;
    this.renderReason = null;
    this.localeText = null;
    this.disabledFocusMode = 'focusable';
    this.outOfRangeBehavior = 'keepInvalid';
    this.linkedMin = null;
    this.linkedMax = null;
    this.dependencyPolicy = 'markInvalid';
    this.reconcilePolicy = 'markInvalid';
    this.constraintContext = undefined;
    this.constraintKey = null;
    this.loadAvailability = null;
    this.availabilityCache = true;
    this.announceAvailability = false;
    this.reasonPrecedence = null;

    this._availabilityLoading = false;
    this._availabilityError = null;
    this._activeReasonText = '';
    this._activeReasonId = '';
    this._validationCode = null;
    this._validationReason = null;

    this._infiniteStartYear = nowYear - 2;
    this._infiniteEndYear = nowYear + 2;

    this._internalMode = 'month-year';
    this._internalValue = null;
    this._internalView = 'month';
    this._pageStartYear = this._computePageStart(nowYear, 12);
    this._decadeStartYear = Math.floor(nowYear / 100) * 100;
    this._focusedIndex = 0;
    this._inputText = '';
    this._inputInvalid = false;
    this._invalidMessage = '';
    this._internalRange = null;
    this._draftRange = null;
    this._hoverPoint = null;
    this._rightPanelYear = nowYear + 1;
    this._rightPageStartYear = this._pageStartYear + 12;
    this._rangeStartInput = '';
    this._rangeEndInput = '';
    this._rangeStartError = '';
    this._rangeEndError = '';
    this._liveAnnouncement = '';
    this._rangeInvalid = false;
    this._dragging = false;
    this._internalMulti = [];
    this._multiDraft = null;
    this._multiFocusedIdx = 0;
    this._multiActivePresetId = null;
    this._centuryStartYear = Math.floor(nowYear / 1000) * 1000;
    this._transitioning = false;
    this._lastSlideDir = '';
  }

  override disconnectedCallback(): void {
    this._destroyed = true;
    if (this._transitionTimer) {
      clearTimeout(this._transitionTimer);
      this._transitionTimer = null;
    }
    if (this._transitionResolve) {
      this._transitionResolve(false);
      this._transitionResolve = null;
    }
    for (const item of this._transitionQueue) {
      item.resolve(false);
    }
    if (this._navAnnounceTimer) {
      clearTimeout(this._navAnnounceTimer);
      this._navAnnounceTimer = null;
    }
    if (this._availabilityTimer) {
      clearTimeout(this._availabilityTimer);
      this._availabilityTimer = null;
    }
    if (this._availabilityAbort) {
      this._availabilityAbort.abort();
      this._availabilityAbort = null;
    }
    this._transitionQueue = [];
    super.disconnectedCallback();
  }

  private _now(): Date {
    return this.clock ? new Date(this.clock()) : new Date();
  }

  private _fiscalConfig(): WarMonthYearPickerFiscalConfig {
    return {
      fiscalYearStartMonth: clampMonth(this.fiscalYearStartMonth),
      fiscalGranularity: this.fiscalGranularity,
      fiscalYearNaming: this.fiscalYearNaming,
    };
  }

  private _getAllowedModes(): WarMonthYearPickerMode[] {
    if (!this.allowedModes) return [...ALL_MONTH_YEAR_PICKER_MODES];
    const valid = this.allowedModes.filter((m) => isPickerMode(m));
    if (valid.length === 0) {
      console.warn(
        '[war-month-year-picker] allowedModes is empty; falling back to all modes.',
      );
      return [...ALL_MONTH_YEAR_PICKER_MODES];
    }
    // Preserve stable unique order
    const seen = new Set<WarMonthYearPickerMode>();
    return valid.filter((m) => {
      if (seen.has(m)) return false;
      seen.add(m);
      return true;
    });
  }

  private _storage(): WarMonthYearPickerStorageAdapter | null {
    if (this.storageAdapter) return this.storageAdapter;
    try {
      return typeof localStorage !== 'undefined' ? localStorage : null;
    } catch {
      return null;
    }
  }

  private _readPersistedMode(): WarMonthYearPickerMode | null {
    if (!this.persistMode || !this.persistKey) return null;
    const store = this._storage();
    if (!store) return null;
    try {
      const saved = store.getItem(this.persistKey);
      if (isPickerMode(saved)) return saved;
    } catch {
      // Storage failure must not throw
    }
    return null;
  }

  private _writePersistedMode(mode: WarMonthYearPickerMode): void {
    if (!this.persistMode || !this.persistKey) return;
    const store = this._storage();
    if (!store) return;
    try {
      store.setItem(this.persistKey, mode);
    } catch {
      // Storage failure must not throw
    }
  }

  private _computePageStart(year: number, perPage: number): number {
    const size = Math.max(1, perPage);
    return Math.floor(year / size) * size;
  }

  private _defaultViewForMode(mode: WarMonthYearPickerMode): WarMonthYearPickerView {
    return mode === 'year' ? 'year' : 'month';
  }

  private _isControlledValue(): boolean {
    return this.value !== undefined;
  }

  private _activeValue(): WarMonthYearPickerValue | null {
    if (this._isControlledValue()) {
      const normalized = normalizeValueInput(
        this.value ?? null,
        this._internalMode,
        this._fiscalConfig(),
        this.rangeEndInclusive,
      );
      return normalized.value;
    }
    return this._internalValue;
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);

    if (!this._mounted) {
      this._mounted = true;
      const allowed = this._getAllowedModes();

      if (this.mode !== undefined && this.defaultMode !== undefined) {
        console.warn(
          '[war-month-year-picker] Both mode and defaultMode are set; mode takes precedence.',
        );
      }

      let initialMode: WarMonthYearPickerMode = 'month-year';
      if (this.mode !== undefined && isPickerMode(this.mode)) {
        initialMode = this.mode;
      } else {
        const persisted = this._readPersistedMode();
        if (persisted && allowed.includes(persisted)) {
          initialMode = persisted;
        } else if (this.defaultMode !== undefined && isPickerMode(this.defaultMode)) {
          initialMode = this.defaultMode;
        }
      }

      if (!allowed.includes(initialMode)) {
        initialMode = allowed[0] ?? 'month-year';
      }

      this._internalMode = initialMode;
      if (this.minView !== undefined) this.deepestView = this.minView;
      if (this.selectionView !== undefined) this.deepestView = this.selectionView;
      if (this.maxView !== undefined) this.topmostView = this.maxView;
      if (!this.headerZoom) this.allowDrillUp = false;
      if (this.animation !== undefined) {
        this.transition = this.animation === 'fade' ? 'fade' : 'none';
        this.pagingTransition = this.animation === 'slide' ? 'slide' : 'none';
      }
      if (this.animationDuration !== undefined) {
        this.transitionDuration = this.animationDuration;
      }
      if (!this.linkedPanels && this.panelNavigation === 'linked') {
        this.panelNavigation = 'independent';
      }
      if (viewRank(this.topmostView) < viewRank(this.deepestView)) {
        console.warn(
          '[war-month-year-picker] topmostView cannot be deeper than deepestView; clamping.',
        );
        this.topmostView = this.deepestView;
      }
      const requestedInitialView =
        this.view ??
        this.startView ??
        this._defaultViewForMode(initialMode);
      this._internalView = clampViewToBounds(
        requestedInitialView,
        this.deepestView,
        this.topmostView,
      );
      if (this.activePeriod) {
        this.viewYear = this.activePeriod.year;
      } else if (this.viewDate !== undefined && this.viewDate !== null) {
        const parsedVd = mypParseViewDate(this.viewDate);
        if (parsedVd) this.viewYear = parsedVd.year;
      } else if (this.openTo === 'initialViewDate' && this.initialViewDate) {
        const parsedInit = mypParseViewDate(
          this.initialViewDate as Date | string | { year: number; month?: number },
        );
        if (parsedInit) this.viewYear = parsedInit.year;
      } else if (this.openTo === 'today') {
        this.viewYear = this._todayDate().getFullYear();
      }

      const initialRaw =
        this.value !== undefined ? this.value : (this.defaultValue ?? null);
      if (initialRaw !== null && initialRaw !== undefined) {
        const res = normalizeValueInput(
          initialRaw,
          initialMode,
          this._fiscalConfig(),
          this.rangeEndInclusive,
        );
        if (res.warning) console.warn(`[war-month-year-picker] ${res.warning}`);
        if (res.error) {
          this._emit('war-invalid-value', { raw: initialRaw, reason: res.error });
        } else if (res.value) {
          this._internalValue = res.value;
          this._lastEmittedRange = getPeriodRangeFromValue(
            res.value,
            this.rangeEndInclusive,
          );
          const yr = res.value.year ?? res.value.fiscalYear;
          if (yr !== undefined && !changed.has('viewYear')) {
            this.viewYear = yr;
          }
        }
      }

      this._pageStartYear = this._computePageStart(
        this._activeValue()?.year ?? this.viewYear,
        this.yearsPerPage,
      );
      this._decadeStartYear =
        this.decadeStart !== null
          ? this.decadeStart
          : Math.floor(this.viewYear / 100) * 100;
      this._centuryStartYear = Math.floor(this.viewYear / 1000) * 1000;
      this._rightPanelYear = this.viewYear + 1;
      this._rightPageStartYear = this._pageStartYear + Math.max(1, this.yearsPerPage);
      const initRange =
        this.rangeValue !== undefined
          ? this.rangeValue
          : (this.defaultRangeValue ?? null);
      if (initRange) {
        this._internalRange = {
          start: initRange.start ? { ...initRange.start } : null,
          end: initRange.end ? { ...initRange.end } : null,
        };
        this._syncRangeInputsFromValue();
      }
      const initMultiRaw =
        this.multiValue !== undefined
          ? this.multiValue
          : (this.defaultMultiValue ?? []);
      this._internalMulti = normalizeMultiList(
        initMultiRaw,
        this.granularity,
        this.valueOrder,
      );
      this._multiOrderLog = this._internalMulti.map((i) =>
        multiItemKey(i, this.granularity),
      );
      this._initialMultiSnapshot = this._internalMulti.map((i) => ({ ...i }));
      this._checkMultiMinMaxWarning();
      this._checkSpanConfigWarning();
      this._syncInputTextFromValue();
      return;
    }

    // Subsequent updates after mount
    if (changed.has('allowedModes')) {
      const allowed = this._getAllowedModes();
      if (!allowed.includes(this._internalMode)) {
        const target = allowed[0] ?? 'month-year';
        this._applyModeTransition(target, 'config');
      }
    }

    if (
      changed.has('mode') &&
      !this._suppressPropModeChange &&
      this.mode !== undefined &&
      isPickerMode(this.mode) &&
      this.mode !== this._internalMode
    ) {
      const previousProp = changed.get('mode') as WarMonthYearPickerMode | undefined;
      const accepted = this._applyModeTransition(this.mode, 'prop');
      if (!accepted) {
        this._suppressPropModeChange = true;
        this.mode = previousProp ?? this._internalMode;
        this._suppressPropModeChange = false;
      }
    }

    if (changed.has('value')) {
      const raw = this.value;
      if (raw === null || raw === undefined) {
        this._internalValue = null;
        this._lastEmittedRange = null;
      } else {
        const res = normalizeValueInput(
          raw,
          this._internalMode,
          this._fiscalConfig(),
          this.rangeEndInclusive,
        );
        if (res.warning) console.warn(`[war-month-year-picker] ${res.warning}`);
        if (res.error) {
          this._emit('war-invalid-value', { raw, reason: res.error });
        } else {
          this._internalValue = res.value;
          this._lastEmittedRange = getPeriodRangeFromValue(
            res.value,
            this.rangeEndInclusive,
          );
        }
      }
      this._syncInputTextFromValue();
    }

    if (changed.has('view') && this.view !== undefined) {
      this._internalView = clampViewToBounds(
        this.view,
        this.deepestView,
        this.topmostView,
      );
    }

    if (changed.has('topmostView') || changed.has('deepestView') || changed.has('minView') || changed.has('maxView') || changed.has('selectionView')) {
      if (changed.has('minView') && this.minView !== undefined) {
        this.deepestView = this.minView;
      }
      if (changed.has('selectionView') && this.selectionView !== undefined) {
        if (viewRank(this.selectionView) > viewRank(this.maxView ?? this.topmostView)) {
          console.warn(
            '[war-month-year-picker] selectionView cannot be broader than maxView; clamping.',
          );
          this.deepestView = this.maxView ?? this.topmostView;
        } else {
          this.deepestView = this.selectionView;
        }
      }
      if (changed.has('maxView') && this.maxView !== undefined) {
        this.topmostView = this.maxView;
      }
      if (viewRank(this.topmostView) < viewRank(this.deepestView)) {
        console.warn(
          '[war-month-year-picker] topmostView cannot be deeper than deepestView; rejecting.',
        );
        this.topmostView = this.deepestView;
      }
      this._internalView = clampViewToBounds(
        this._internalView,
        this.deepestView,
        this.topmostView,
      );
    }

    if (changed.has('headerZoom')) {
      this.allowDrillUp = this.headerZoom;
    }

    if (changed.has('animation') && this.animation !== undefined) {
      this.transition = this.animation === 'fade' ? 'fade' : 'none';
      this.pagingTransition = this.animation === 'slide' ? 'slide' : 'none';
    }

    if (changed.has('animationDuration') && this.animationDuration !== undefined) {
      this.transitionDuration = this.animationDuration;
    }

    if (changed.has('linkedPanels')) {
      this.panelNavigation = this.linkedPanels ? 'linked' : 'independent';
      if (this.linkedPanels) {
        this._rightPanelYear = this.viewYear + 1;
        this._rightPageStartYear = this._pageStartYear + Math.max(1, this.yearsPerPage);
      }
    }

    if (changed.has('viewDate') && this.viewDate !== undefined && this.viewDate !== null) {
      const parsedVd = mypParseViewDate(this.viewDate);
      if (parsedVd) {
        this.viewYear = parsedVd.year;
        this._pageStartYear = this._computePageStart(parsedVd.year, this.yearsPerPage);
        this._decadeStartYear = Math.floor(parsedVd.year / 100) * 100;
        this._centuryStartYear = Math.floor(parsedVd.year / 1000) * 1000;
      }
    }

    if (changed.has('activePeriod') && this.activePeriod) {
      this.viewYear = this.activePeriod.year;
      this._pageStartYear = this._computePageStart(
        this.viewYear,
        this.yearsPerPage,
      );
      this._decadeStartYear =
        this.decadeStart !== null
          ? this.decadeStart
          : Math.floor(this.viewYear / 100) * 100;
      this._centuryStartYear = Math.floor(this.viewYear / 1000) * 1000;
    }

    if (changed.has('decadeStart') && this.decadeStart !== null) {
      this._decadeStartYear = this.decadeStart;
    }

    if (changed.has('value') && !this.open) {
      this._valueChangedWhileClosed = true;
    }

    if (changed.has('yearsPerPage')) {
      const anchor = this._activeValue()?.year ?? this.viewYear;
      this._pageStartYear = this._computePageStart(anchor, this.yearsPerPage);
    }

    if (changed.has('rangeEndInclusive') && this._internalValue) {
      const rebuilt = normalizeValueInput(
        this._internalValue,
        this._internalMode,
        this._fiscalConfig(),
        this.rangeEndInclusive,
      );
      if (rebuilt.value) {
        this._internalValue = rebuilt.value;
        this._lastEmittedRange = getPeriodRangeFromValue(
          rebuilt.value,
          this.rangeEndInclusive,
        );
      }
    }

    if (
      changed.has('fiscalYearNaming') &&
      this._internalValue &&
      this._internalValue.mode === 'fiscal' &&
      this._internalValue.start
    ) {
      // Changing fiscalYearNaming never changes start/end dates; update fiscalYear label/key
      const startMatch = /^(-?\d{4})-(\d{2})-\d{2}$/.exec(this._internalValue.start);
      if (startMatch) {
        const startYear = Number(startMatch[1]);
        const startMonth = Number(startMatch[2]);
        const cfg = this._fiscalConfig();
        const calStartYear =
          startMonth >= cfg.fiscalYearStartMonth ? startYear : startYear - 1;
        const nextFy =
          cfg.fiscalYearStartMonth === 1
            ? calStartYear
            : cfg.fiscalYearNaming === 'start'
              ? calStartYear
              : calStartYear + 1;
        const rebuilt = createFiscalValue(
          nextFy,
          this._internalValue.fiscalPeriod ?? 1,
          cfg,
          this.rangeEndInclusive,
        );
        if (rebuilt) {
          this._internalValue = rebuilt;
          this._syncInputTextFromValue();
        }
      }
    }

    if (changed.has('fiscalYearLabelFormatter')) {
      this._syncInputTextFromValue();
    }

    if (changed.has('minSpan') || changed.has('maxSpan')) {
      this._checkSpanConfigWarning();
    }

    if (changed.has('selectionMode') && this.selectionMode === 'single') {
      const prevSelectionMode = changed.get('selectionMode') as
        | WarMonthYearPickerSelectionMode
        | undefined;
      if (prevSelectionMode === 'multiple') {
        const currentMulti = this._activeMultiList();
        const last = currentMulti[currentMulti.length - 1] ?? null;
        this._internalMulti = [];
        this._multiDraft = null;
        if (last) {
          const singleVal =
            this.granularity === 'year'
              ? createYearValue(last.year, this.rangeEndInclusive)
              : createMonthYearValue(
                  last.year,
                  last.month ?? 1,
                  this.rangeEndInclusive,
                );
          if (singleVal) {
            this._commitSelection(singleVal, false);
          }
        }
      }
      this._internalRange = null;
      this._draftRange = null;
      this._hoverPoint = null;
      this._rangeInvalid = false;
      this._syncRangeInputsFromValue();
    }

    if (changed.has('minSelections') || changed.has('maxSelections')) {
      this._checkMultiMinMaxWarning();
      this._emit('war-validate', { validity: this.validity });
    }

    if (changed.has('multiValue')) {
      this._internalMulti = normalizeMultiList(
        this.multiValue ?? [],
        this.granularity,
        this.valueOrder,
      );
      this._multiOrderLog = this._internalMulti.map((i) =>
        multiItemKey(i, this.granularity),
      );
    }

    if (changed.has('valueOrder') && this.selectionMode === 'multiple') {
      this._internalMulti = this._orderMultiList(this._internalMulti);
    }

    if (changed.has('open') && this.open && this.selectionMode === 'multiple') {
      if (this.commitMode === 'apply') {
        this._multiDraft = this._activeMultiList().map((i) => ({ ...i }));
      }
    }

    if (changed.has('granularity') && this.selectionMode === 'range') {
      // Clear incomplete range, normalize complete range
      this._draftRange = null;
      this._hoverPoint = null;
      const cur = this._activeRange();
      if (cur && cur.start && cur.end) {
        const normalized: WarMonthYearPickerRangeValue = {
          start: normalizePointForGranularity(cur.start, this.granularity, false),
          end: normalizePointForGranularity(cur.end, this.granularity, true),
        };
        if (this.rangeValue === undefined) {
          this._internalRange = normalized;
        }
      } else if (this.rangeValue === undefined) {
        this._internalRange = null;
      }
      this._syncRangeInputsFromValue();
    }

    if (changed.has('viewYear')) {
      if (this.panelNavigation === 'linked') {
        this._rightPanelYear = this.viewYear + 1;
      } else if (this._rightPanelYear <= this.viewYear) {
        this._rightPanelYear = this.viewYear + 1;
      }
    }

    if (changed.has('panelNavigation') && this.panelNavigation === 'linked') {
      this._rightPanelYear = this.viewYear + 1;
      this._rightPageStartYear =
        this._pageStartYear + Math.max(1, this.yearsPerPage);
    }

    if (changed.has('rangeValue')) {
      if (this.rangeValue === null || this.rangeValue === undefined) {
        this._internalRange = null;
        this._rangeInvalid = false;
      } else {
        const check = this._validateRangeCandidate(this.rangeValue);
        this._rangeInvalid = !check.ok;
        this._internalRange = {
          start: this.rangeValue.start ? { ...this.rangeValue.start } : null,
          end: this.rangeValue.end ? { ...this.rangeValue.end } : null,
        };
      }
      this._syncRangeInputsFromValue();
    }

    if (changed.has('disabledFocusMode')) {
      this.skipDisabled = this.disabledFocusMode === 'skip';
    }

    const constraintPropChanged =
      changed.has('min') ||
      changed.has('max') ||
      changed.has('minDate') ||
      changed.has('maxDate') ||
      changed.has('minPeriod') ||
      changed.has('maxPeriod') ||
      changed.has('disablePast') ||
      changed.has('disableFuture') ||
      changed.has('referenceDate') ||
      changed.has('timeZone') ||
      changed.has('blackoutPeriods') ||
      changed.has('blackoutRules') ||
      changed.has('readOnlyPeriods') ||
      changed.has('isMonthDisabled') ||
      changed.has('isYearDisabled') ||
      changed.has('isMonthReadOnly') ||
      changed.has('linkedMin') ||
      changed.has('linkedMax') ||
      changed.has('constraintKey') ||
      changed.has('constraintContext');

    if (constraintPropChanged) {
      if (changed.has('min') && this.min && !mypParseYm(this.min)) {
        console.warn(`[war-month-year-picker] Invalid min string "${this.min}"; ignoring.`);
      }
      if (changed.has('max') && this.max && !mypParseYm(this.max)) {
        console.warn(`[war-month-year-picker] Invalid max string "${this.max}"; ignoring.`);
      }
      this._reconcileConstraints(
        changed.has('linkedMin') || changed.has('linkedMax'),
        changed.has('constraintKey') || changed.has('constraintContext'),
      );
    }

    if (changed.has('value') && this._internalValue) {
      const check = this.validate();
      if (!check.valid) {
        this._validationCode = check.code;
        this._validationReason = check.reason;
        this._inputInvalid = true;
        this._invalidMessage = check.reason ?? 'Invalid value';
        this._emit('war-validation-error', check);
      } else {
        this._validationCode = null;
        this._validationReason = null;
      }
    }

    if (
      this.loadAvailability &&
      (changed.has('viewYear') || changed.has('loadAvailability') || (changed.has('open') && this.open))
    ) {
      void this._triggerAvailabilityLoad(this.viewYear);
    }

    if (
      this.announceAvailability &&
      (changed.has('viewYear') || changed.has('announceAvailability') || (changed.has('open') && this.open))
    ) {
      this._scheduleAvailabilitySummary(this.viewYear);
    }
  }

  private _emit<T>(name: string, detail: T, cancelable = false): boolean {
    const event = new CustomEvent<T>(name, {
      detail,
      bubbles: true,
      composed: true,
      cancelable,
    });
    return this.dispatchEvent(event);
  }

  private _syncInputTextFromValue(): void {
    const val = this._activeValue();
    this._inputText = formatPickerDisplayValue(
      val,
      this.fiscalYearLabelFormatter,
      this._fiscalConfig(),
    );
    const inp = this.shadowRoot?.querySelector<HTMLInputElement>('.myp-input');
    if (inp && inp.value !== this._inputText) {
      inp.value = this._inputText;
    }
    this._inputInvalid = false;
    this._invalidMessage = '';
  }

  private _resolveLinkedBound(
    linked: WarMonthYearPickerLinkedField | string | null | undefined,
  ): { ym: { year: number; month: number } | null; label: string | null } {
    if (!linked) return { ym: null, label: null };
    if (typeof linked === 'string') {
      return { ym: mypParseYm(linked), label: null };
    }
    return {
      ym: linked.value ? mypParseYm(linked.value) : null,
      label: linked.label ?? null,
    };
  }

  private _effectiveMinMaxYm(): {
    minYm: { year: number; month: number } | null;
    maxYm: { year: number; month: number } | null;
    minSource: 'min' | 'past' | 'linked' | null;
    maxSource: 'max' | 'future' | 'linked' | null;
    linkedMinLabel: string | null;
    linkedMaxLabel: string | null;
    inverted: boolean;
  } {
    const cfg = this._fiscalConfig();
    const rawMin = this.minPeriod ?? this.minDate ?? this.min;
    const rawMax = this.maxPeriod ?? this.maxDate ?? this.max;
    const minParsed =
      typeof rawMin === 'string'
        ? mypParseYm(rawMin)
        : rawMin
          ? (() => {
              const v = normalizeValueInput(rawMin, 'month-year', cfg, true).value;
              return v?.year !== undefined && v.month !== undefined
                ? { year: v.year, month: v.month }
                : null;
            })()
          : null;
    const maxParsed =
      typeof rawMax === 'string'
        ? mypParseYm(rawMax)
        : rawMax
          ? (() => {
              const v = normalizeValueInput(rawMax, 'month-year', cfg, true).value;
              return v?.year !== undefined && v.month !== undefined
                ? { year: v.year, month: v.month }
                : null;
            })()
          : null;

    let minYm = minParsed;
    let maxYm = maxParsed;
    let minSource: 'min' | 'past' | 'linked' | null = minYm ? 'min' : null;
    let maxSource: 'max' | 'future' | 'linked' | null = maxYm ? 'max' : null;

    const nowYm = mypResolveNowInTimeZone(
      this.referenceDate,
      this.timeZone,
      this._todayDate(),
    );

    if (this.disablePast) {
      if (!minYm || mypYmToIndex(nowYm.year, nowYm.month) > mypYmToIndex(minYm.year, minYm.month)) {
        minYm = nowYm;
        minSource = 'past';
      }
    }
    if (this.disableFuture) {
      if (!maxYm || mypYmToIndex(nowYm.year, nowYm.month) < mypYmToIndex(maxYm.year, maxYm.month)) {
        maxYm = nowYm;
        maxSource = 'future';
      }
    }

    const lMin = this._resolveLinkedBound(this.linkedMin);
    const lMax = this._resolveLinkedBound(this.linkedMax);
    if (lMin.ym) {
      if (!minYm || mypYmToIndex(lMin.ym.year, lMin.ym.month) > mypYmToIndex(minYm.year, minYm.month)) {
        minYm = lMin.ym;
        minSource = 'linked';
      }
    }
    if (lMax.ym) {
      if (!maxYm || mypYmToIndex(lMax.ym.year, lMax.ym.month) < mypYmToIndex(maxYm.year, maxYm.month)) {
        maxYm = lMax.ym;
        maxSource = 'linked';
      }
    }

    const inverted = Boolean(
      minYm && maxYm && mypYmToIndex(minYm.year, minYm.month) > mypYmToIndex(maxYm.year, maxYm.month),
    );

    return {
      minYm,
      maxYm,
      minSource,
      maxSource,
      linkedMinLabel: lMin.label,
      linkedMaxLabel: lMax.label,
      inverted,
    };
  }

  private _getCompiledBlackouts(): CompiledBlackouts {
    if (this._compiledBlackoutsSrc !== this.blackoutPeriods) {
      this._compiledBlackoutsSrc = this.blackoutPeriods;
      this._compiledBlackouts = mypCompileBlackouts(
        this.blackoutPeriods,
        this.localeText?.blackout ?? 'Blackout period',
      );
    }
    return this._compiledBlackouts;
  }

  private _evalYearCallback(
    year: number,
  ): { disabled: boolean; reason?: string } {
    if (!this.isYearDisabled) return { disabled: false };
    const { minYm, maxYm } = this._effectiveMinMaxYm();
    const ctx: WarMonthYearPickerConstraintCallbackContext = {
      view: this._internalView,
      min: minYm ? mypFormatYearMonth(minYm.year, minYm.month) : null,
      max: maxYm ? mypFormatYearMonth(maxYm.year, maxYm.month) : null,
      constraintContext: this.constraintContext,
    };
    try {
      const res = this.isYearDisabled(year, ctx);
      if (typeof res === 'boolean') return { disabled: res };
      return { disabled: Boolean(res?.disabled), reason: res?.reason };
    } catch (err) {
      console.error('[war-month-year-picker] isYearDisabled threw an error:', err);
      return { disabled: false };
    }
  }

  /** Evaluates all constraints for a period and returns its deterministic state and reasons (A06-F25). */
  getPeriodState(
    period: string | { year: number; month?: number },
  ): WarMonthYearPickerPeriodState {
    const parsed =
      typeof period === 'string'
        ? mypParseYm(period)
        : { year: period.year, month: period.month ?? 1 };
    if (!parsed) {
      return {
        disabled: false,
        readOnly: false,
        state: 'available',
        reasons: [],
        winningReason: null,
        winningCode: null,
      };
    }

    const { year, month } = parsed;
    const key = mypFormatYearMonth(year, month);
    const reasons: WarMonthYearPickerConstraintReason[] = [];
    const bounds = this._effectiveMinMaxYm();
    const lt = this.localeText;

    let disabled = false;
    let readOnly = false;
    let isOutOfRange = false;
    let isBlackout = false;

    if (bounds.inverted) {
      disabled = true;
      isOutOfRange = true;
      reasons.push({
        source: 'invalidConfig',
        code: 'invalidConfig',
        text: 'Invalid min/max configuration',
      });
    }

    const idx = mypYmToIndex(year, month);
    if (bounds.minYm && idx < mypYmToIndex(bounds.minYm.year, bounds.minYm.month)) {
      disabled = true;
      isOutOfRange = true;
      if (bounds.minSource === 'past') {
        reasons.push({
          source: 'pastFuture',
          code: 'past',
          text: lt?.disabledPast ?? 'Unavailable, past period',
        });
      } else if (bounds.minSource === 'linked' && bounds.linkedMinLabel) {
        const mName = formatLocaleMonth(bounds.minYm.year, bounds.minYm.month, this.locale, 'short');
        reasons.push({
          source: 'minMax',
          code: 'beforeMin',
          text: `Must be on or after ${bounds.linkedMinLabel} (${mName} ${bounds.minYm.year})`,
        });
      } else {
        reasons.push({
          source: 'minMax',
          code: 'beforeMin',
          text: lt?.beforeMin ?? lt?.outOfRange ?? 'Before earliest allowed period',
        });
      }
    }

    if (bounds.maxYm && idx > mypYmToIndex(bounds.maxYm.year, bounds.maxYm.month)) {
      disabled = true;
      isOutOfRange = true;
      if (bounds.maxSource === 'future') {
        reasons.push({
          source: 'pastFuture',
          code: 'future',
          text: lt?.disabledFuture ?? 'Unavailable, future period',
        });
      } else if (bounds.maxSource === 'linked' && bounds.linkedMaxLabel) {
        const mName = formatLocaleMonth(bounds.maxYm.year, bounds.maxYm.month, this.locale, 'short');
        reasons.push({
          source: 'minMax',
          code: 'afterMax',
          text: `Must be on or before ${bounds.linkedMaxLabel} (${mName} ${bounds.maxYm.year})`,
        });
      } else {
        reasons.push({
          source: 'minMax',
          code: 'afterMax',
          text: lt?.afterMax ?? lt?.outOfRange ?? 'After latest allowed period',
        });
      }
    }

    // Year-level callback
    const yearCb = this._evalYearCallback(year);
    if (yearCb.disabled) {
      disabled = true;
      reasons.push({
        source: 'yearDisabled',
        code: 'yearDisabled',
        text: yearCb.reason ?? `Year ${year} is unavailable`,
      });
    }

    // Blackout periods & rules
    const blackoutLabel = mypMatchBlackout(
      year,
      month,
      this._getCompiledBlackouts(),
      this.blackoutRules,
      lt?.blackout ?? 'Blackout period',
    );
    if (blackoutLabel !== null) {
      disabled = true;
      isBlackout = true;
      reasons.push({
        source: 'blackout',
        code: 'blackout',
        text: blackoutLabel,
      });
    }

    // Async availability map
    const asyncMap = this._availabilityData.get(year);
    if (asyncMap?.has(month)) {
      disabled = true;
      reasons.push({
        source: 'callback',
        code: 'disabled',
        text: asyncMap.get(month) || 'Unavailable',
      });
    }

    // Month-level callback (short-circuit when already disabled by min/max or disabled year)
    if (!isOutOfRange && !yearCb.disabled && this.isMonthDisabled) {
      const ctx: WarMonthYearPickerConstraintCallbackContext = {
        view: this._internalView,
        min: bounds.minYm ? mypFormatYearMonth(bounds.minYm.year, bounds.minYm.month) : null,
        max: bounds.maxYm ? mypFormatYearMonth(bounds.maxYm.year, bounds.maxYm.month) : null,
        constraintContext: this.constraintContext,
      };
      try {
        const res = this.isMonthDisabled({ year, month }, ctx);
        const cbDisabled = typeof res === 'boolean' ? res : Boolean(res?.disabled);
        if (cbDisabled) {
          disabled = true;
          reasons.push({
            source: 'callback',
            code: 'disabled',
            text:
              typeof res === 'object' && res?.reason
                ? res.reason
                : 'Unavailable',
          });
        }
      } catch (err) {
        console.error('[war-month-year-picker] isMonthDisabled threw an error:', err);
      }
    }

    // Legacy disabledPeriods / isDateDisabled
    if (this.disabledPeriods?.includes(key) || this.isDateDisabled?.(year, month)) {
      disabled = true;
      reasons.push({
        source: 'callback',
        code: 'disabled',
        text: 'Unavailable',
      });
    }

    // Read-only periods / callback (disabled always outranks read-only)
    const inRoList = this.readOnlyPeriods?.includes(key) ?? false;
    let roReason: string | undefined;
    let cbRo = false;
    if (this.isMonthReadOnly) {
      const ctx: WarMonthYearPickerConstraintCallbackContext = {
        view: this._internalView,
        min: bounds.minYm ? mypFormatYearMonth(bounds.minYm.year, bounds.minYm.month) : null,
        max: bounds.maxYm ? mypFormatYearMonth(bounds.maxYm.year, bounds.maxYm.month) : null,
        constraintContext: this.constraintContext,
      };
      try {
        const res = this.isMonthReadOnly({ year, month }, ctx);
        if (typeof res === 'boolean') cbRo = res;
        else if (res?.readOnly) {
          cbRo = true;
          roReason = res.reason;
        }
      } catch (err) {
        console.error('[war-month-year-picker] isMonthReadOnly threw an error:', err);
      }
    }
    if (inRoList || cbRo) {
      readOnly = !disabled;
      reasons.push({
        source: 'readOnly',
        code: 'readOnly',
        text: roReason ?? lt?.readOnly ?? 'Read-only period',
      });
    }

    // Sort reasons by precedence
    const precedence = mypResolveReasonPrecedence(this.reasonPrecedence);
    reasons.sort(
      (a, b) => precedence.indexOf(a.source) - precedence.indexOf(b.source),
    );

    let state: WarMonthYearPickerCellState = 'available';
    if (disabled) {
      if (isBlackout && !isOutOfRange) state = 'blackout';
      else if (isOutOfRange) state = 'out-of-range';
      else state = 'disabled';
    } else if (readOnly) {
      state = 'read-only';
    }

    return {
      disabled,
      readOnly,
      state,
      reasons,
      winningReason: reasons[0]?.text ?? null,
      winningCode: reasons[0]?.code ?? null,
    };
  }

  private _isYearDerivedDisabled(year: number): boolean {
    if (!this.deriveYearDisabled) return false;
    for (let m = 1; m <= 12; m++) {
      const st = this.getPeriodState({ year, month: m });
      if (!st.disabled && !st.readOnly) return false;
    }
    return true;
  }

  /** Validates the current value against required and all constraints (A06-F18/F22). */
  validate(): WarMonthYearPickerValidationResult {
    const val = this._activeValue();
    if (!val) {
      if (this.required) {
        return {
          valid: false,
          code: 'valueMissing',
          reason: 'Please select a period',
        };
      }
      return { valid: true, code: null, reason: null };
    }
    if (val.year !== undefined && val.month !== undefined) {
      const st = this.getPeriodState({ year: val.year, month: val.month });
      if (st.disabled || st.readOnly) {
        return {
          valid: false,
          code: st.winningCode ?? 'disabled',
          reason: st.winningReason ?? 'Selected period is unavailable',
        };
      }
    }
    return { valid: true, code: null, reason: null };
  }

  /** HTML form constraint validation check (A06-F22). */
  checkValidity(): boolean {
    if (this.selectionMode === 'multiple') {
      return this.validity.valid;
    }
    return this.validate().valid;
  }

  /** Reports validation errors, focusing the input field when invalid (A06-F22). */
  reportValidity(): boolean {
    const res = this.validate();
    if (!res.valid) {
      this._validationCode = res.code;
      this._validationReason = res.reason;
      this._inputInvalid = true;
      this._invalidMessage = res.reason ?? 'Invalid value';
      this._emit('war-validation-error', res);
      this._scheduleNavAnnouncement(this._invalidMessage);
      this.shadowRoot?.querySelector<HTMLInputElement>('.myp-input')?.focus();
      return false;
    }
    this._validationCode = null;
    this._validationReason = null;
    this._inputInvalid = false;
    this._invalidMessage = '';
    return true;
  }

  /** Retries the asynchronous availability loader for the current year (A06-F21). */
  retryAvailability(): Promise<void> {
    this._availabilityData.delete(this.viewYear);
    return this._triggerAvailabilityLoad(this.viewYear);
  }

  private async _triggerAvailabilityLoad(year: number): Promise<void> {
    if (!this.loadAvailability) return;
    if (this.availabilityCache && this._availabilityData.has(year)) {
      this._availabilityLoading = false;
      this._availabilityError = null;
      return;
    }

    if (this._availabilityAbort) {
      this._availabilityAbort.abort();
    }
    const ctrl = new AbortController();
    this._availabilityAbort = ctrl;
    const seq = ++this._availabilitySeq;
    this._availabilityLoading = true;
    this._availabilityError = null;
    this._scheduleNavAnnouncement('Loading availability');

    try {
      const result = await this.loadAvailability(year, ctrl.signal);
      if (this._destroyed || seq !== this._availabilitySeq || ctrl.signal.aborted) {
        return;
      }
      const map = new Map<number, string>();
      if (Array.isArray(result)) {
        for (const m of result) {
          if (Number.isInteger(m) && m >= 1 && m <= 12) {
            map.set(m, 'Unavailable');
          }
        }
      } else if (result && typeof result === 'object') {
        for (const [k, v] of Object.entries(result)) {
          const m = Number(k);
          if (Number.isInteger(m) && m >= 1 && m <= 12 && v) {
            map.set(m, typeof v === 'string' ? v : 'Unavailable');
          }
        }
      }
      this._availabilityData.set(year, map);
      this._availabilityLoading = false;
      this._availabilityError = null;
      this._scheduleNavAnnouncement('Availability loaded');
    } catch (err) {
      if (this._destroyed || seq !== this._availabilitySeq || ctrl.signal.aborted) {
        return;
      }
      this._availabilityLoading = false;
      const msg = err instanceof Error ? err.message : 'Failed to load availability';
      this._availabilityError = msg;
      this._emit('war-availability-error', { year, error: err, message: msg });
    }
  }

  private _scheduleAvailabilitySummary(year: number): void {
    if (!this.announceAvailability) return;
    if (this._availabilityTimer) clearTimeout(this._availabilityTimer);
    this._availabilityTimer = setTimeout(() => {
      this._availabilityTimer = null;
      if (this._destroyed) return;
      let available = 0;
      for (let m = 1; m <= 12; m++) {
        const st = this.getPeriodState({ year, month: m });
        if (!st.disabled && !st.readOnly) available++;
      }
      const summary = mypFormatAvailabilitySummary(
        year,
        available,
        12,
        this.localeText,
      );
      this._scheduleNavAnnouncement(summary);
    }, 0);
  }

  private _reconcileConstraints(
    fromDependency: boolean,
    fromContext: boolean,
  ): void {
    // Compute affected periods diff in current year
    const currentDisabled = new Set<string>();
    for (let m = 1; m <= 12; m++) {
      const st = this.getPeriodState({ year: this.viewYear, month: m });
      if (st.disabled || st.readOnly) {
        currentDisabled.add(mypFormatYearMonth(this.viewYear, m));
      }
    }
    const added: string[] = [];
    const removed: string[] = [];
    for (const k of currentDisabled) {
      if (!this._prevDisabledSnapshot.has(k)) added.push(k);
    }
    for (const k of this._prevDisabledSnapshot) {
      if (!currentDisabled.has(k)) removed.push(k);
    }
    this._prevDisabledSnapshot = currentDisabled;
    if (added.length > 0 || removed.length > 0) {
      this._emit('war-constraints-change', { added, removed });
    }

    if (fromContext && this.open) {
      this._scheduleNavAnnouncement('Available months updated');
    }

    // Reconcile current value if invalidated
    const val = this._activeValue();
    if (!val || val.year === undefined || val.month === undefined) return;
    const check = this.validate();
    if (check.valid) {
      this._validationCode = null;
      this._validationReason = null;
      this._inputInvalid = false;
      this._invalidMessage = '';
      return;
    }

    if (fromDependency) {
      this._emit('war-dependency-invalidate', {
        value: val.key,
        policy: this.dependencyPolicy,
        code: check.code,
        reason: check.reason,
      });
      if (this.dependencyPolicy === 'clear') {
        this.clear();
        this._scheduleNavAnnouncement('Selected period cleared due to dependency change');
        return;
      }
      if (this.dependencyPolicy === 'shift') {
        const { minYm, maxYm } = this._effectiveMinMaxYm();
        const target = check.code === 'beforeMin' ? minYm : maxYm;
        if (target) {
          const shifted = createMonthYearValue(
            target.year,
            target.month,
            this.rangeEndInclusive,
          );
          if (shifted) {
            this._commitSelection(shifted, false);
            this._scheduleNavAnnouncement(`Adjusted to ${shifted.key}`);
            return;
          }
        }
      }
    } else if (this.reconcilePolicy === 'clear') {
      this.clear();
      this._scheduleNavAnnouncement('Availability changed; selected period was cleared');
      return;
    }

    this._validationCode = check.code;
    this._validationReason = check.reason;
    this._inputInvalid = true;
    this._invalidMessage = check.reason ?? 'Selected period is unavailable';
    this._emit('war-validation-error', check);
    if (this.open) {
      this._scheduleNavAnnouncement(
        `Availability changed; selected period ${val.key} is now unavailable`,
      );
    }
  }

  private _resolveConstraintBounds(): {
    minBounds: { start: string; end: string } | null;
    maxBounds: { start: string; end: string } | null;
  } {
    const { minYm, maxYm, inverted } = this._effectiveMinMaxYm();
    const minBounds = minYm
      ? getInclusiveBounds(
          createMonthYearValue(minYm.year, minYm.month, true),
        )
      : null;
    const maxBounds = maxYm
      ? getInclusiveBounds(
          createMonthYearValue(maxYm.year, maxYm.month, true),
        )
      : null;

    if (
      this._internalMode === 'month' &&
      (minBounds || maxBounds) &&
      !this._warnedMonthOnlyLimits
    ) {
      this._warnedMonthOnlyLimits = true;
      console.warn(
        '[war-month-year-picker] Year-specific minPeriod/maxPeriod limits are ignored in month-only mode.',
      );
    }

    if (inverted && !this._warnedMinMaxInverted) {
      this._warnedMinMaxInverted = true;
      console.error(
        '[war-month-year-picker] minPeriod is later than maxPeriod; all periods are disabled.',
      );
    }

    return { minBounds, maxBounds };
  }

  private _isDisabledPeriod(candidate: WarMonthYearPickerValue): boolean {
    if (candidate.year !== undefined && candidate.month !== undefined) {
      return this.getPeriodState({
        year: candidate.year,
        month: candidate.month,
      }).disabled;
    }
    if (candidate.year !== undefined) {
      if (this._evalYearCallback(candidate.year).disabled) return true;
      if (this._isYearDerivedDisabled(candidate.year)) return true;
    }
    if (this.disabledPeriods?.includes(candidate.key)) {
      return true;
    }
    if (this.isDateDisabled && candidate.year !== undefined) {
      let allDisabled = true;
      for (let m = 1; m <= 12; m++) {
        if (!this.isDateDisabled(candidate.year, m)) {
          allDisabled = false;
          break;
        }
      }
      if (allDisabled) return true;
    }
    const { minBounds, maxBounds } = this._resolveConstraintBounds();
    if (
      isPeriodOutsideBounds(
        candidate,
        minBounds,
        maxBounds,
        this.partialPeriodPolicy,
      )
    ) {
      return true;
    }
    if (this.isPeriodDisabled && this.isPeriodDisabled(candidate)) {
      return true;
    }
    return false;
  }

  /** Text alternative for assistive technologies. */
  override asText(): string[] {
    const val = this._activeValue();
    const text = formatPickerDisplayValue(
      val,
      this.fiscalYearLabelFormatter,
      this._fiscalConfig(),
    );
    return text ? [text] : [];
  }

  /** Returns the active selection mode synchronously. */
  getMode(): WarMonthYearPickerMode {
    return this._internalMode;
  }

  /** Switches the active mode programmatically. Returns false if rejected or vetoed. */
  setMode(nextMode: WarMonthYearPickerMode): boolean {
    if (!isPickerMode(nextMode)) {
      this._emit('war-mode-rejected', {
        requestedMode: String(nextMode),
        allowedModes: this._getAllowedModes(),
      });
      return false;
    }
    return this._applyModeTransition(nextMode, 'api');
  }

  /** Returns the current canonical value or null. */
  getValue(): WarMonthYearPickerValue | null {
    return this._activeValue();
  }

  /** Returns the ISO period range for the current/last value, or null in month-only mode. */
  getPeriodRange(): WarMonthYearPickerPeriodRange | null {
    const val = this._activeValue();
    if (val) {
      return getPeriodRangeFromValue(val, this.rangeEndInclusive);
    }
    return this._lastEmittedRange;
  }

  /** Clears the current selection without changing the mode. */
  clear(): void {
    this._pendingValue = null;
    if (!this._isControlledValue()) {
      this._internalValue = null;
    }
    this._lastEmittedRange = null;
    this._syncInputTextFromValue();
    this._emit('war-value-change', {
      value: null,
      range: null,
      mode: this._internalMode,
    });
  }

  /** Selects a period programmatically. Returns false if invalid, incompatible, or disabled. */
  selectPeriod(input: WarMonthYearPickerValueInput): boolean {
    if (input === null) {
      this.clear();
      return true;
    }
    const res = normalizeValueInput(
      input,
      this._internalMode,
      this._fiscalConfig(),
      this.rangeEndInclusive,
    );
    if (res.warning) console.warn(`[war-month-year-picker] ${res.warning}`);
    if (res.error || !res.value) {
      this._emit('war-invalid-value', {
        raw: input,
        reason: res.error ?? 'Invalid period',
      });
      return false;
    }
    if (res.value.mode !== this._internalMode) {
      return false;
    }
    if (this._isDisabledPeriod(res.value)) {
      return false;
    }
    this._commitSelection(res.value, false);
    return true;
  }

  /** Steps the current selection by delta periods in the active mode. */
  stepPeriod(delta: number): boolean {
    const current = this._activeValue();
    const next = stepPickerValue(
      current,
      delta,
      this._internalMode,
      this._now(),
      this._fiscalConfig(),
      this.rangeEndInclusive,
    );
    if (!next || this._isDisabledPeriod(next)) {
      return false;
    }
    this._commitSelection(next, false);
    return true;
  }

  /** Opens the picker popup. */
  show(): void {
    if (this.disabled || this.open) return;
    if (this.selectionMode === 'single') {
      const val = this._activeValue();
      const parsedInit = this.initialViewDate
        ? mypParseViewDate(
            this.initialViewDate as Date | string | { year: number; month?: number },
          )
        : null;
      const todayYr = this._todayDate().getFullYear();
      let targetYear = val?.year ?? val?.fiscalYear ?? parsedInit?.year ?? todayYr;
      if (this.openTo === 'today') {
        targetYear = todayYr;
      } else if (this.openTo === 'initialViewDate' && parsedInit) {
        targetYear = parsedInit.year;
      } else if (this.openTo === 'value' && (val?.year ?? val?.fiscalYear) !== undefined) {
        targetYear = val?.year ?? val?.fiscalYear ?? todayYr;
      }
      if (
        this.reopenBehavior === 'resume' &&
        this._lastClosedView !== null &&
        !this._valueChangedWhileClosed
      ) {
        if (this.view === undefined) {
          this._internalView = clampViewToBounds(
            this._lastClosedView,
            this.deepestView,
            this.topmostView,
          );
        }
        if (this._lastClosedYear !== null) {
          this.viewYear = this._lastClosedYear;
        }
      } else {
        const startV =
          this.view ??
          this.startView ??
          this._defaultViewForMode(this._internalMode);
        if (this.view === undefined) {
          this._internalView = clampViewToBounds(
            startV,
            this.deepestView,
            this.topmostView,
          );
        }
        if (
          val?.year !== undefined ||
          this._valueChangedWhileClosed ||
          this.openTo !== 'auto' ||
          parsedInit !== null
        ) {
          this.viewYear = targetYear;
          if (val?.month !== undefined) {
            this._focusedIndex = Math.max(0, Math.min(11, val.month - 1));
          }
        }
      }
      this._pageStartYear = this._computePageStart(
        this.viewYear,
        this.yearsPerPage,
      );
      this._decadeStartYear =
        this.decadeStart !== null
          ? this.decadeStart
          : Math.floor(this.viewYear / 100) * 100;
      this._centuryStartYear = Math.floor(this.viewYear / 1000) * 1000;
      this._valueChangedWhileClosed = false;
    }
    this.open = true;
    this._syncFocusToSelected();
    this._emit('war-open', {
      mode: this._internalMode,
      view: this._internalView,
    });
  }

  /** Closes the picker popup. */
  hide(reason = 'api'): void {
    if (!this.open) return;
    if (this._availabilityAbort) {
      this._availabilityAbort.abort();
      this._availabilityAbort = null;
      this._availabilityLoading = false;
    }
    this._lastClosedView = this._internalView;
    this._lastClosedYear = this.viewYear;
    if (
      this.selectionMode === 'multiple' &&
      this.commitMode === 'apply' &&
      this._multiDraft !== null &&
      reason !== 'apply'
    ) {
      const discarded = this._multiDraft;
      this._multiDraft = null;
      this._emit('war-cancel', { discarded });
    }
    this.open = false;
    this._emit('war-close', { reason });
  }

  private _todayDate(): Date {
    return this.today ?? this._now();
  }

  private _isReducedMotion(): boolean {
    if (!this.respectReducedMotion) return false;
    if (this.motion === 'reduce') return true;
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      try {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      } catch {
        return false;
      }
    }
    return false;
  }

  private _announceView(view: WarMonthYearPickerView): void {
    if (!this.announce) return;
    const label = this._headerTitle();
    const loc = this.locale || 'en-US';
    const text = this.announcementFormat
      ? this.announcementFormat({ view, label, locale: loc })
      : (this.messages?.viewChange ?? `${view} view, ${label}`)
          .replace('{view}', view)
          .replace('{label}', label);
    if (text && text !== this._lastAnnouncement) {
      this._lastAnnouncement = text;
      this._liveAnnouncement = text;
    }
  }

  /** Returns the currently displayed panel view. */
  getView(): WarMonthYearPickerView {
    return this._internalView;
  }

  /** Programmatically changes the view. Returns a promise resolving after any transition. */
  setView(
    nextView: WarMonthYearPickerView,
    reason: 'drill-up' | 'drill-down' | 'api' | 'reopen' | 'prop' = 'api',
  ): Promise<boolean> {
    if (!isPickerView(nextView)) {
      return Promise.reject(
        Object.assign(new Error(`Invalid view: "${String(nextView)}"`), {
          code: 'INVALID_VIEW',
        }),
      );
    }
    const clamped = clampViewToBounds(
      nextView,
      this.deepestView,
      this.topmostView,
    );
    const previousView = this._internalView;
    if (clamped === previousView) return Promise.resolve(false);

    if (this._transitioning) {
      if (this.interruptPolicy === 'ignore') {
        return Promise.resolve(false);
      }
      if (this.interruptPolicy === 'queue') {
        return new Promise<boolean>((resolve) => {
          this._transitionQueue.push({ view: clamped, resolve });
        });
      }
      // 'cancel'
      if (this._transitionTimer) {
        clearTimeout(this._transitionTimer);
        this._transitionTimer = null;
      }
      if (this._transitionResolve) {
        this._transitionResolve(false);
        this._transitionResolve = null;
      }
      this._transitioning = false;
      this._emit('war-transition-cancel', {
        from: this._transitionFrom ?? previousView,
        to: this._transitionTo ?? clamped,
      });
    }

    const allowed = this._emit(
      'war-view-change',
      { view: clamped, previousView, reason },
      true,
    );
    if (!allowed) return Promise.resolve(false);

    // Controlled view prop: only updates when host updates view prop
    if (this.view !== undefined && reason !== 'prop') {
      return Promise.resolve(true);
    }

    this._internalView = clamped;
    if (clamped === 'year') {
      this._pageStartYear = this._computePageStart(
        this.viewYear,
        this.yearsPerPage,
      );
    } else if (clamped === 'decade') {
      this._decadeStartYear =
        this.decadeStart !== null
          ? this.decadeStart
          : Math.floor(this.viewYear / 100) * 100;
    } else if (clamped === 'century') {
      this._centuryStartYear = Math.floor(this.viewYear / 1000) * 1000;
    }

    this._announceView(clamped);

    const shouldAnimate =
      this.transition !== 'none' &&
      this.transitionDuration > 0 &&
      !this._isReducedMotion();

    if (!shouldAnimate) {
      return Promise.resolve(true);
    }

    this._transitioning = true;
    this._transitionFrom = previousView;
    this._transitionTo = clamped;
    this._emit('war-transition-start', {
      from: previousView,
      to: clamped,
      transition: this.transition,
    });

    return new Promise<boolean>((resolve) => {
      this._transitionResolve = resolve;
      this._transitionTimer = setTimeout(() => {
        this._transitionTimer = null;
        this._transitionResolve = null;
        this._transitioning = false;
        if (this._destroyed) {
          resolve(false);
          return;
        }
        this._emit('war-transition-end', { view: this._internalView });
        resolve(true);
        const queued = this._transitionQueue.shift();
        if (queued) {
          void this.setView(queued.view, 'api').then(queued.resolve);
        }
      }, this.transitionDuration);
    });
  }

  /** Drills up one view level toward topmostView. Resolves false if already at topmostView. */
  drillUp(): Promise<boolean> {
    if (!this.allowDrillUp) return Promise.resolve(false);
    const next = broaderView(this._internalView, this.topmostView);
    if (!next) return Promise.resolve(false);
    this._rememberedChildByView.set(this._internalView, this._focusedIndex);
    return this.setView(next, 'drill-up');
  }

  /** Drills down one view level toward deepestView. Resolves false if already at deepestView. */
  drillDown(targetYear?: number): Promise<boolean> {
    const next = deeperView(this._internalView, this.deepestView);
    if (!next) return Promise.resolve(false);
    if (targetYear !== undefined) {
      const previousViewYear = this.viewYear;
      this.viewYear = targetYear;
      if (targetYear !== previousViewYear) {
        this._emit('war-view-year-change', {
          viewYear: targetYear,
          previousViewYear,
        });
        this._emit('war-active-period-change', {
          activePeriod: { year: targetYear },
        });
      }
    }
    const remembered = this.rememberDrillFocus
      ? this._rememberedChildByView.get(next)
      : undefined;
    if (remembered !== undefined) {
      this._focusedIndex = remembered;
    }
    return this.setView(next, 'drill-down');
  }

  private _resolvedDir(): 'ltr' | 'rtl' {
    if (this.dir === 'rtl' || this.dir === 'ltr') return this.dir;
    if (this.dir === 'auto' && typeof this.closest === 'function') {
      const ancestor = this.closest('[dir]');
      const ancDir = ancestor?.getAttribute('dir');
      if (ancDir === 'rtl' || ancDir === 'ltr') return ancDir;
    }
    return mypIsRtlLocale(this.locale, this.dir) ? 'rtl' : 'ltr';
  }

  private _isYearFullyDisabled(year: number): boolean {
    if (!this._canNavigateToYear(year)) return true;
    for (let m = 1; m <= 12; m++) {
      const val = createMonthYearValue(year, m, this.rangeEndInclusive);
      if (val && !this._isDisabledPeriod(val)) {
        return false;
      }
    }
    return true;
  }

  private _findNextEnabledYear(
    fromYear: number,
    sign: 1 | -1,
    stepYears: number,
  ): number | null {
    const { minPoint, maxPoint } = this._rangeBoundsPoints();
    let candidate = fromYear + sign * stepYears;
    if (candidate < 1) candidate = 1;
    if (candidate > 9999) candidate = 9999;

    // Clamp to bounds if we overshot (e.g. fast jump)
    if (minPoint && candidate < minPoint.year) candidate = minPoint.year;
    if (maxPoint && candidate > maxPoint.year) candidate = maxPoint.year;

    if (!this.skipDisabledPages) {
      if (!this._canNavigateToYear(candidate)) return null;
      return candidate;
    }

    for (let i = 0; i < MYP_SKIP_DISABLED_MAX_STEPS; i++) {
      if (candidate < 1 || candidate > 9999) return null;
      if (minPoint && candidate < minPoint.year) return null;
      if (maxPoint && candidate > maxPoint.year) return null;
      if (!this._isYearFullyDisabled(candidate)) {
        return candidate;
      }
      candidate += sign;
    }
    return null;
  }

  private _scheduleNavAnnouncement(text: string): void {
    if (!this.announce || !this.announceNavigation || !text) return;
    if (this._navAnnounceTimer) {
      clearTimeout(this._navAnnounceTimer);
    }
    this._navAnnounceTimer = setTimeout(() => {
      this._navAnnounceTimer = null;
      if (this._destroyed) return;
      if (text !== this._lastAnnouncement) {
        this._lastAnnouncement = text;
        this._liveAnnouncement = text;
      }
    }, 0);
  }

  /** Returns the inclusive start and end year/month of the currently visible page. */
  getVisibleRange(): WarMonthYearPickerVisibleRange {
    if (this._internalView === 'century') {
      return {
        startYear: this._centuryStartYear,
        startMonth: 1,
        endYear: this._centuryStartYear + 999,
        endMonth: 12,
      };
    }
    if (this._internalView === 'decade') {
      return {
        startYear: this._decadeStartYear,
        startMonth: 1,
        endYear: this._decadeStartYear + 99,
        endMonth: 12,
      };
    }
    if (this._internalView === 'year') {
      const perPage = Math.max(1, this.yearsPerPage);
      return {
        startYear: this._pageStartYear,
        startMonth: 1,
        endYear: this._pageStartYear + perPage - 1,
        endMonth: 12,
      };
    }
    const panelCount = Math.max(1, Math.min(4, Math.floor(this.panels || 1)));
    return {
      startYear: this.viewYear,
      startMonth: 1,
      endYear: this.viewYear + panelCount - 1,
      endMonth: 12,
    };
  }

  /** Pages the current view forward or backward by its view-aware step or fast-jump step. */
  navigate(
    stepOrDirection: number | 'prev' | 'next',
    kind: WarMonthYearPickerNavKind = 'step',
    panelIndex?: number,
  ): {
    view: WarMonthYearPickerView;
    direction: WarMonthYearPickerNavDirection;
    periodStart: number;
    periodEnd: number;
    canceled?: boolean;
  } {
    const rawStep =
      stepOrDirection === 'prev'
        ? -1
        : stepOrDirection === 'next'
          ? 1
          : stepOrDirection;
    const sign: 1 | -1 = rawStep >= 0 ? 1 : -1;
    const count = Math.max(1, Math.abs(rawStep));
    const dir: WarMonthYearPickerNavDirection = sign >= 0 ? 'next' : 'prev';
    const isRtl = this._resolvedDir() === 'rtl';

    const fromYear =
      this._internalView === 'century'
        ? this._centuryStartYear
        : this._internalView === 'decade'
          ? this._decadeStartYear
          : this._internalView === 'year'
            ? this._pageStartYear
            : this.viewYear;

    const panelCount = Math.max(1, Math.min(4, Math.floor(this.panels || 1)));
    const panelMult =
      this._internalView === 'month' && panelCount > 1 && this.panelStep === 'all'
        ? panelCount
        : 1;

    const unitYears =
      kind === 'fast'
        ? mypResolveFastNavStep(this._internalView, this.fastNavStep)
        : mypResolveNavStep(this._internalView, this.navigationStep, this.yearsPerPage);
    const totalYears = unitYears * count * panelMult;

    let targetStart = fromYear + sign * totalYears;
    const { minPoint, maxPoint } = this._rangeBoundsPoints();

    if (this._internalView === 'month') {
      const resolved = this._findNextEnabledYear(fromYear, sign, totalYears);
      if (resolved === null || resolved === fromYear) {
        return {
          view: this._internalView,
          direction: dir,
          periodStart: fromYear,
          periodEnd: fromYear + panelCount - 1,
        };
      }
      targetStart = resolved;
    } else {
      if (minPoint && targetStart + unitYears - 1 < minPoint.year) {
        if (kind === 'fast' && fromYear > minPoint.year) {
          targetStart = minPoint.year;
        } else {
          return {
            view: this._internalView,
            direction: dir,
            periodStart: fromYear,
            periodEnd: fromYear + unitYears - 1,
          };
        }
      }
      if (maxPoint && targetStart > maxPoint.year) {
        if (kind === 'fast' && fromYear < maxPoint.year) {
          targetStart = maxPoint.year;
        } else {
          return {
            view: this._internalView,
            direction: dir,
            periodStart: fromYear,
            periodEnd: fromYear + unitYears - 1,
          };
        }
      }
    }

    const navDetail = {
      from: { year: fromYear, month: 1 },
      to: { year: targetStart, month: 1 },
      direction: dir,
      kind,
      view: this._internalView,
      viewYear: targetStart,
      viewDate: mypFormatYearMonth(targetStart, 1),
      ...(panelIndex !== undefined ? { panelIndex } : {}),
    };

    const allowed = this._emit('war-navigate', navDetail, true);
    if (!allowed) {
      return {
        view: this._internalView,
        direction: dir,
        periodStart: fromYear,
        periodEnd: fromYear,
        canceled: true,
      };
    }

    // Controlled viewDate: do not mutate internal viewYear without host updating viewDate
    if (this.viewDate !== undefined && this.viewDate !== null) {
      return {
        view: this._internalView,
        direction: dir,
        periodStart: fromYear,
        periodEnd: fromYear,
      };
    }

    if (
      (this.pagingTransition === 'slide' || this.animation === 'slide') &&
      !this._isReducedMotion()
    ) {
      this._lastSlideDir =
        dir === 'next' ? (isRtl ? 'right' : 'left') : isRtl ? 'left' : 'right';
    } else {
      this._lastSlideDir = '';
    }

    const periodStart = targetStart;
    let periodEnd = targetStart;
    if (this._internalView === 'century') {
      this._centuryStartYear = targetStart;
      periodEnd = targetStart + 999;
      this._emit('war-page-change', {
        startYear: periodStart,
        endYear: periodEnd,
        yearsPerPage: 1000,
      });
    } else if (this._internalView === 'decade') {
      this._decadeStartYear = targetStart;
      periodEnd = targetStart + 99;
      this._emit('war-page-change', {
        startYear: periodStart,
        endYear: periodEnd,
        yearsPerPage: 100,
      });
    } else if (this._internalView === 'year') {
      const perPage = Math.max(1, this.yearsPerPage);
      this._pageStartYear = targetStart;
      periodEnd = targetStart + perPage - 1;
      this._emit('war-page-change', {
        startYear: periodStart,
        endYear: periodEnd,
        yearsPerPage: perPage,
      });
    } else {
      const previousViewYear = this.viewYear;
      this.viewYear = targetStart;
      periodEnd = targetStart + panelCount - 1;
      this._emit('war-view-year-change', {
        viewYear: targetStart,
        previousViewYear,
      });
    }

    const detail = {
      view: this._internalView,
      direction: dir,
      periodStart,
      periodEnd,
    };
    this._emit('war-view-navigate', detail);
    this._emit('war-active-period-change', {
      activePeriod: { year: periodStart },
    });

    const annText = mypFormatNavMessage(
      this.messages?.navAnnouncement,
      periodStart === periodEnd
        ? 'Showing {year}'
        : 'Showing {range}',
      {
        year: String(periodStart),
        range: `${periodStart} to ${periodEnd}`,
      },
    );
    this._scheduleNavAnnouncement(annText);

    void this.updateComplete.then(() => {
      if (!this._destroyed) {
        this._emit('war-navigated', navDetail);
      }
    });

    return detail;
  }

  /** Navigates directly to a target date, clamping to bounds and throwing a typed error on invalid input. */
  goTo(
    target: Date | string | { year: number; month?: number },
  ): { year: number; month: number; clamped: boolean } {
    const parsed = mypParseViewDate(target);
    if (!parsed) {
      throw Object.assign(
        new Error(`Invalid date target for goTo(): "${typeof target === 'string' ? target : JSON.stringify(target)}"`),
        { code: 'INVALID_DATE' },
      );
    }
    const { minPoint, maxPoint } = this._rangeBoundsPoints();
    let { year, month } = parsed;
    let clamped = false;
    if (
      minPoint &&
      (year < minPoint.year || (year === minPoint.year && month < minPoint.month))
    ) {
      year = minPoint.year;
      month = minPoint.month;
      clamped = true;
    }
    if (
      maxPoint &&
      (year > maxPoint.year || (year === maxPoint.year && month > maxPoint.month))
    ) {
      year = maxPoint.year;
      month = maxPoint.month;
      clamped = true;
    }

    const fromYear = this.viewYear;
    const navDetail = {
      from: { year: fromYear, month: 1 },
      to: { year, month },
      direction: 'jump' as const,
      kind: 'api' as const,
      view: this._internalView,
      viewYear: year,
      viewDate: mypFormatYearMonth(year, month),
    };
    const allowed = this._emit('war-navigate', navDetail, true);
    if (!allowed) {
      return { year: fromYear, month: 1, clamped: false };
    }

    if (this.viewDate === undefined || this.viewDate === null) {
      this.viewYear = year;
      this._pageStartYear = this._computePageStart(year, this.yearsPerPage);
      this._decadeStartYear = Math.floor(year / 100) * 100;
      this._centuryStartYear = Math.floor(year / 1000) * 1000;
      this._infiniteStartYear = year - Math.max(1, this.infiniteBuffer);
      this._infiniteEndYear = year + Math.max(1, this.infiniteBuffer);
    }

    this._scheduleNavAnnouncement(`Showing ${year}`);
    void this.updateComplete.then(() => {
      if (!this._destroyed) {
        this._emit('war-navigated', navDetail);
      }
    });
    return { year, month, clamped };
  }

  /** Navigates to the page containing today (and optionally selects today when todayButtonMode='select'). */
  goToToday(): boolean {
    const today = this._todayDate();
    const yr = today.getFullYear();
    const mo = today.getMonth() + 1;
    const candidate =
      this.deepestView === 'year' || this._internalMode === 'year'
        ? createYearValue(yr, this.rangeEndInclusive)
        : createMonthYearValue(yr, mo, this.rangeEndInclusive);
    if (!candidate || this._isDisabledPeriod(candidate)) {
      return false;
    }

    const fromYear = this.viewYear;
    const navDetail = {
      from: { year: fromYear, month: 1 },
      to: { year: yr, month: mo },
      direction: 'jump' as const,
      kind: 'today' as const,
      view: this._internalView,
      viewYear: yr,
      viewDate: mypFormatYearMonth(yr, mo),
    };
    const allowed = this._emit('war-navigate', navDetail, true);
    if (!allowed) return false;

    if (this.viewDate === undefined || this.viewDate === null) {
      this.viewYear = yr;
      this._pageStartYear = this._computePageStart(yr, this.yearsPerPage);
      this._decadeStartYear = Math.floor(yr / 100) * 100;
      this._centuryStartYear = Math.floor(yr / 1000) * 1000;
    }

    if (this.todayButtonMode === 'select') {
      const current = this._activeValue();
      if (!current || current.key !== candidate.key) {
        this._commitSelection(candidate, true);
      }
    }

    this._scheduleNavAnnouncement(`Showing ${yr}`);
    void this.updateComplete.then(() => {
      if (!this._destroyed) {
        this._emit('war-navigated', navDetail);
      }
    });
    return true;
  }

  /** Re-centers the active view or scroll list on the currently selected value (or initialViewDate/today). */
  scrollToValue(): void {
    const val = this._activeValue();
    const parsedInit = this.initialViewDate
      ? mypParseViewDate(
          this.initialViewDate as Date | string | { year: number; month?: number },
        )
      : null;
    const yr = val?.year ?? val?.fiscalYear ?? parsedInit?.year ?? this._todayDate().getFullYear();
    const mo = val?.month ?? parsedInit?.month ?? this._todayDate().getMonth() + 1;
    this.viewYear = yr;
    this._pageStartYear = this._computePageStart(yr, this.yearsPerPage);
    this._infiniteStartYear = yr - Math.max(1, this.infiniteBuffer);
    this._infiniteEndYear = yr + Math.max(1, this.infiniteBuffer);
    this._focusedIndex = Math.max(0, Math.min(11, mo - 1));
    void this.updateComplete.then(() => {
      const targetBlock = this.shadowRoot?.querySelector<HTMLElement>(
        `[data-year-block="${String(yr)}"]`,
      );
      if (targetBlock && typeof targetBlock.scrollIntoView === 'function') {
        targetBlock.scrollIntoView({ block: 'center' });
      }
      this._focusCell(this._focusedIndex);
    });
  }

  private _handleGridWheel(event: WheelEvent): void {
    if (!this.wheelNavigation) return;
    const now = Date.now();
    if (now - this._wheelCooldown < 80) return;
    const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
    if (delta === 0) return;
    event.preventDefault();
    this._wheelCooldown = now;
    this.navigate(delta > 0 ? 'next' : 'prev', 'gesture');
  }

  private _handleGridTouchStart(event: TouchEvent): void {
    if (!this.swipeNavigation) return;
    const touch = event.touches[0];
    if (!touch) return;
    this._touchStartX = touch.clientX;
    this._touchStartY = touch.clientY;
  }

  private _handleGridTouchEnd(event: TouchEvent): void {
    if (!this.swipeNavigation || this._touchStartX === null || this._touchStartY === null) {
      return;
    }
    const touch = event.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - this._touchStartX;
    const dy = touch.clientY - this._touchStartY;
    this._touchStartX = null;
    this._touchStartY = null;
    const dist = Math.abs(dx) >= Math.abs(dy) ? dx : dy;
    if (Math.abs(dist) < MYP_SWIPE_THRESHOLD_PX) return;
    const isRtl = this._resolvedDir() === 'rtl';
    const nextDir =
      Math.abs(dx) >= Math.abs(dy)
        ? (dx < 0 ? (isRtl ? 'prev' : 'next') : (isRtl ? 'next' : 'prev'))
        : dy < 0
          ? 'next'
          : 'prev';
    this.navigate(nextDir, 'gesture');
  }

  /** Navigates the active period to target year/month, clamping to minPeriod/maxPeriod if set. */
  navigateTo(target: {
    year: number;
    month?: number;
  }): Promise<{ year: number; month?: number; clamped: boolean }> {
    if (!target || !Number.isInteger(target.year)) {
      return Promise.reject(
        Object.assign(new Error('Invalid target period'), {
          code: 'INVALID_PERIOD',
        }),
      );
    }
    const { minPoint, maxPoint } = this._rangeBoundsPoints();
    let yr = target.year;
    let mo = target.month;
    let clamped = false;
    if (minPoint && yr < minPoint.year) {
      yr = minPoint.year;
      if (mo !== undefined) mo = minPoint.month;
      clamped = true;
    }
    if (maxPoint && yr > maxPoint.year) {
      yr = maxPoint.year;
      if (mo !== undefined) mo = maxPoint.month;
      clamped = true;
    }
    this.viewYear = yr;
    this._pageStartYear = this._computePageStart(yr, this.yearsPerPage);
    this._decadeStartYear =
      this.decadeStart !== null ? this.decadeStart : Math.floor(yr / 100) * 100;
    this._centuryStartYear = Math.floor(yr / 1000) * 1000;
    this._emit('war-active-period-change', {
      activePeriod: { year: yr, ...(mo !== undefined ? { month: mo } : {}) },
    });
    return Promise.resolve({ year: yr, ...(mo !== undefined ? { month: mo } : {}), clamped });
  }

  /** Focuses a cell by index in the current grid and emits war-focus-change. */
  focusCell(index: number): void {
    const cells = this._buildCells();
    if (index < 0 || index >= cells.length) return;
    this._focusCell(index);
    const cell = cells[index];
    if (cell) {
      this._emit('war-focus-change', {
        view: this._internalView,
        period: {
          year: cell.value.year ?? this.viewYear,
          ...(cell.value.month !== undefined ? { month: cell.value.month } : {}),
        },
      });
    }
  }

  /** Validity state for form integration (A03-F23). */
  get validity(): WarMonthYearPickerMultiValidity {
    const count =
      this.selectionMode === 'multiple'
        ? this._activeMultiList().length
        : this.selectionMode === 'range'
          ? this._activeRange()
            ? 1
            : 0
          : this._activeValue()
            ? 1
            : 0;
    return computeMultiValidity(
      count,
      this.required,
      this.minSelections,
      this.maxSelections,
    );
  }

  private _checkMultiMinMaxWarning(): void {
    if (
      this.minSelections !== null &&
      this.maxSelections !== null &&
      this.minSelections > this.maxSelections &&
      !this._warnedMinMaxMulti
    ) {
      this._warnedMinMaxMulti = true;
      console.error(
        '[war-month-year-picker] minSelections cannot be greater than maxSelections.',
      );
    }
  }

  private _isControlledMulti(): boolean {
    return this.multiValue !== undefined;
  }

  private _activeMultiList(): WarMonthYearPickerMultiValueItem[] {
    if (this._isControlledMulti()) {
      return normalizeMultiList(
        this.multiValue ?? [],
        this.granularity,
        this.valueOrder,
      );
    }
    return this._internalMulti;
  }

  private _workingMultiList(): WarMonthYearPickerMultiValueItem[] {
    if (this.commitMode === 'apply' && this._multiDraft !== null) {
      return this._multiDraft;
    }
    return this._activeMultiList();
  }

  private _lockedKeys(): Set<string> {
    const items = normalizeMultiList(
      this.lockedValues ?? [],
      this.granularity,
      'selection',
    );
    return new Set(items.map((i) => multiItemKey(i, this.granularity)));
  }

  private _isMultiItemLocked(item: WarMonthYearPickerMultiValueItem): boolean {
    return this._lockedKeys().has(multiItemKey(item, this.granularity));
  }

  private _isMultiItemDateDisabled(
    item: WarMonthYearPickerMultiValueItem,
  ): boolean {
    const { minPoint, maxPoint } = this._rangeBoundsPoints();
    const pt: WarMonthYearPickerRangePoint = {
      year: item.year,
      month: item.month ?? 1,
    };
    if (minPoint && compareRangePoints(pt, minPoint, this.granularity) < 0) {
      return true;
    }
    if (maxPoint && compareRangePoints(pt, maxPoint, this.granularity) > 0) {
      return true;
    }
    if (this.isItemDisabled && this.isItemDisabled(item)) {
      return true;
    }
    return false;
  }

  private _orderMultiList(
    items: WarMonthYearPickerMultiValueItem[],
  ): WarMonthYearPickerMultiValueItem[] {
    const copy = items.map((i) =>
      this.granularity === 'year'
        ? { year: i.year }
        : { year: i.year, month: i.month ?? 1 },
    );
    if (this.valueOrder === 'chronological') {
      copy.sort(
        (a, b) =>
          multiItemIndex(a, this.granularity) -
          multiItemIndex(b, this.granularity),
      );
    }
    return copy;
  }

  private _commitMultiList(
    nextRaw: WarMonthYearPickerMultiValueItem[],
    source: WarMonthYearPickerMultiSource,
    options: WarMonthYearPickerMultiApiOptions = {},
  ): boolean {
    const prev = this._workingMultiList();
    const next = this._orderMultiList(nextRaw);
    const prevKeys = new Set(prev.map((i) => multiItemKey(i, this.granularity)));
    const nextKeys = new Set(next.map((i) => multiItemKey(i, this.granularity)));
    const added = next.filter(
      (i) => !prevKeys.has(multiItemKey(i, this.granularity)),
    );
    const removed = prev.filter(
      (i) => !nextKeys.has(multiItemKey(i, this.granularity)),
    );

    if (added.length === 0 && removed.length === 0) return false;

    if (this.beforeToggle) {
      const ok = this.beforeToggle({ added, removed, next, source });
      if (ok === false) return false;
    }

    // Track selection-time order for replace-oldest/replace-newest
    for (const r of removed) {
      const k = multiItemKey(r, this.granularity);
      this._multiOrderLog = this._multiOrderLog.filter((x) => x !== k);
    }
    for (const a of added) {
      const k = multiItemKey(a, this.granularity);
      this._multiOrderLog = this._multiOrderLog.filter((x) => x !== k);
      this._multiOrderLog.push(k);
    }

    if (source !== 'preset') {
      this._multiActivePresetId = null;
    }

    if (this.commitMode === 'apply' && this.open) {
      this._multiDraft = next;
      this._emit('war-draft-change', { draft: next });
      return true;
    }

    if (!this._isControlledMulti()) {
      this._internalMulti = next;
    }

    const formatted = formatMultiOutput(next, this.granularity, this.valueFormat);
    if (!options.silent) {
      this._emit('war-selection-change', {
        value: formatted,
        added,
        removed,
        source,
      });
    }

    const reached =
      this.maxSelections !== null && next.length >= this.maxSelections;
    if (reached && !this._wasMaxReached) {
      this._emit('war-max-reached', {
        maxSelections: this.maxSelections!,
        count: next.length,
      });
    }
    this._wasMaxReached = reached;

    this._emit('war-validate', { validity: this.validity });

    if (source !== 'api' || options.announce) {
      const msg = (
        this.messages?.selectedCount ?? `${next.length} selected`
      ).replace('{count}', String(next.length));
      if (msg !== this._lastAnnouncement) {
        this._lastAnnouncement = msg;
        this._liveAnnouncement = msg;
      }
    }

    if (this.closeOnSelect && source === 'click' && !this.inline) {
      this.hide('select');
    }
    return true;
  }

  /** Returns the current multi-selection formatted according to valueFormat. */
  getSelection(): (WarMonthYearPickerMultiValueItem | string)[] {
    return formatMultiOutput(
      this._workingMultiList(),
      this.granularity,
      this.valueFormat,
    );
  }

  /** Serializes the multi-selection for form submission matching valueFormat. */
  serializeSelection(): string[] {
    const items = this._activeMultiList();
    return items.map((i) => multiItemKey(i, this.granularity));
  }

  /** Resets the multi-selection to its initial default value (for form reset). */
  resetForm(): void {
    const prev = this._activeMultiList();
    if (multiListEquals(prev, this._initialMultiSnapshot, this.granularity)) {
      return;
    }
    this._multiDraft = null;
    this._commitMultiList(
      this._initialMultiSnapshot.map((i) => ({ ...i })),
      'form-reset',
    );
  }

  /** Programmatically selects items in multiple mode. */
  selectValues(
    inputs: WarMonthYearPickerMultiValueInput[],
    options: WarMonthYearPickerMultiApiOptions = {},
  ): WarMonthYearPickerMultiApiResult {
    const current = this._workingMultiList().map((i) => ({ ...i }));
    const keys = new Set(current.map((i) => multiItemKey(i, this.granularity)));
    const rejected: { item: WarMonthYearPickerMultiValueItem; reason: string }[] =
      [];

    for (const raw of inputs) {
      const item = normalizeMultiItem(raw, this.granularity);
      if (!item) continue;
      const key = multiItemKey(item, this.granularity);
      if (keys.has(key)) continue;
      if (!options.force && this._isMultiItemDateDisabled(item)) {
        rejected.push({ item, reason: 'disabled' });
        continue;
      }
      if (
        !options.force &&
        this.maxSelections !== null &&
        current.length >= this.maxSelections
      ) {
        if (this.maxBehavior === 'block') {
          rejected.push({ item, reason: 'max-selections' });
          continue;
        }
        const evictKey =
          this.maxBehavior === 'replace-oldest'
            ? this._multiOrderLog.find((k) => keys.has(k) && !this._lockedKeys().has(k))
            : [...this._multiOrderLog]
                .reverse()
                .find((k) => keys.has(k) && !this._lockedKeys().has(k));
        if (!evictKey) {
          rejected.push({ item, reason: 'max-selections' });
          continue;
        }
        const idx = current.findIndex(
          (i) => multiItemKey(i, this.granularity) === evictKey,
        );
        if (idx >= 0) {
          current.splice(idx, 1);
          keys.delete(evictKey);
        }
      }
      current.push(item);
      keys.add(key);
    }

    this._commitMultiList(current, 'api', options);
    return { selection: this._workingMultiList(), rejected };
  }

  /** Programmatically deselects items in multiple mode. */
  deselectValues(
    inputs: WarMonthYearPickerMultiValueInput[],
    options: WarMonthYearPickerMultiApiOptions = {},
  ): WarMonthYearPickerMultiApiResult {
    const current = this._workingMultiList().map((i) => ({ ...i }));
    const rejected: { item: WarMonthYearPickerMultiValueItem; reason: string }[] =
      [];
    const locked = this._lockedKeys();

    for (const raw of inputs) {
      const item = normalizeMultiItem(raw, this.granularity);
      if (!item) continue;
      const key = multiItemKey(item, this.granularity);
      const idx = current.findIndex(
        (i) => multiItemKey(i, this.granularity) === key,
      );
      if (idx < 0) continue;
      if (!options.force && locked.has(key)) {
        rejected.push({ item, reason: 'locked' });
        continue;
      }
      if (
        !options.force &&
        this.minSelections !== null &&
        this.minEnforcement === 'prevent-deselect' &&
        current.length - 1 < this.minSelections
      ) {
        rejected.push({ item, reason: 'min-selections' });
        continue;
      }
      current.splice(idx, 1);
    }

    this._commitMultiList(current, 'api', options);
    return { selection: this._workingMultiList(), rejected };
  }

  /** Programmatically toggles items in multiple mode. */
  toggleValues(
    inputs: WarMonthYearPickerMultiValueInput[],
    options: WarMonthYearPickerMultiApiOptions = {},
  ): WarMonthYearPickerMultiApiResult {
    const existingKeys = new Set(
      this._workingMultiList().map((i) => multiItemKey(i, this.granularity)),
    );
    const toAdd: WarMonthYearPickerMultiValueInput[] = [];
    const toRemove: WarMonthYearPickerMultiValueInput[] = [];
    for (const raw of inputs) {
      const item = normalizeMultiItem(raw, this.granularity);
      if (!item) continue;
      if (existingKeys.has(multiItemKey(item, this.granularity))) {
        toRemove.push(item);
      } else {
        toAdd.push(item);
      }
    }
    const r1 = toRemove.length ? this.deselectValues(toRemove, options) : { selection: this._workingMultiList(), rejected: [] };
    const r2 = toAdd.length ? this.selectValues(toAdd, options) : { selection: this._workingMultiList(), rejected: [] };
    return {
      selection: this._workingMultiList(),
      rejected: [...r1.rejected, ...r2.rejected],
    };
  }

  /** Clears all removable selections in multiple mode, preserving locked/disabled items unless force:true. */
  clearSelection(options: WarMonthYearPickerMultiApiOptions = {}): void {
    if (
      !options.force &&
      this.minSelections !== null &&
      this.minEnforcement === 'prevent-deselect' &&
      this.minSelections > 0
    ) {
      return;
    }
    const current = this._workingMultiList();
    const locked = this._lockedKeys();
    const preserved = options.force
      ? []
      : current.filter(
          (i) =>
            locked.has(multiItemKey(i, this.granularity)) ||
            this._isMultiItemDateDisabled(i),
        );
    this._commitMultiList(preserved, 'bulk', options);
    this._emit('war-clear', { preserved });
  }

  private _visibleMultiItems(): WarMonthYearPickerMultiValueItem[] {
    if (this.granularity === 'year') {
      const perPage = Math.max(1, this.yearsPerPage);
      return Array.from({ length: perPage }, (_, i) => ({
        year: this._pageStartYear + i,
      }));
    }
    return Array.from({ length: 12 }, (_, i) => ({
      year: this.viewYear,
      month: i + 1,
    }));
  }

  /** Selects or deselects all selectable visible items on the current page/year. */
  selectAll(options: WarMonthYearPickerMultiApiOptions = {}): void {
    const visible = this._visibleMultiItems().filter(
      (i) => !this._isMultiItemDateDisabled(i),
    );
    const current = this._workingMultiList();
    const curKeys = new Set(
      current.map((i) => multiItemKey(i, this.granularity)),
    );
    const allSelected =
      visible.length > 0 &&
      visible.every((i) => curKeys.has(multiItemKey(i, this.granularity)));

    const locked = this._lockedKeys();
    let next: WarMonthYearPickerMultiValueItem[];
    let truncated = false;
    let action: 'select-all' | 'deselect-all';

    if (allSelected) {
      action = 'deselect-all';
      const visKeys = new Set(
        visible.map((i) => multiItemKey(i, this.granularity)),
      );
      next = current.filter((i) => {
        const k = multiItemKey(i, this.granularity);
        return !visKeys.has(k) || locked.has(k);
      });
      if (
        !options.force &&
        this.minSelections !== null &&
        this.minEnforcement === 'prevent-deselect' &&
        next.length < this.minSelections
      ) {
        return;
      }
    } else {
      action = 'select-all';
      next = [...current];
      const existing = new Set(curKeys);
      const toAdd = visible
        .filter((i) => !existing.has(multiItemKey(i, this.granularity)))
        .sort(
          (a, b) =>
            multiItemIndex(a, this.granularity) -
            multiItemIndex(b, this.granularity),
        );
      for (const item of toAdd) {
        if (
          !options.force &&
          this.maxSelections !== null &&
          next.length >= this.maxSelections
        ) {
          truncated = true;
          break;
        }
        next.push(item);
      }
    }

    const prevKeys = new Set(curKeys);
    const nextKeys = new Set(
      next.map((i) => multiItemKey(i, this.granularity)),
    );
    const added = next.filter(
      (i) => !prevKeys.has(multiItemKey(i, this.granularity)),
    );
    const removed = current.filter(
      (i) => !nextKeys.has(multiItemKey(i, this.granularity)),
    );
    if (this._commitMultiList(next, 'bulk', options)) {
      this._emit('war-bulk-change', { action, added, removed, truncated });
    }
  }

  /** Applies staged multi-selection draft when commitMode='apply'. */
  applyDraft(): void {
    if (this.commitMode !== 'apply' || this._multiDraft === null) return;
    const draft = this._multiDraft;
    this._multiDraft = null;
    if (!this._isControlledMulti()) {
      this._internalMulti = draft;
    }
    const formatted = formatMultiOutput(draft, this.granularity, this.valueFormat);
    this._emit('war-selection-change', {
      value: formatted,
      added: draft,
      removed: [],
      source: 'api',
    });
    this._emit('war-apply', { value: formatted });
    this.hide('apply');
  }

  /** Discards staged multi-selection draft when commitMode='apply'. */
  cancelDraft(): void {
    if (this.commitMode !== 'apply') return;
    const discarded = this._multiDraft ?? [];
    this._multiDraft = null;
    this._emit('war-cancel', { discarded });
    this.hide('cancel');
  }

  /** Jumps viewYear chronologically to the next year containing a selected month, wrapping around. */
  jumpToNextSelectedYear(): number | null {
    const years = Array.from(
      new Set(this._workingMultiList().map((i) => i.year)),
    ).sort((a, b) => a - b);
    if (years.length === 0) return null;
    const next = years.find((y) => y > this.viewYear) ?? years[0]!;
    this.viewYear = next;
    this._emit('war-navigate', {
      viewYear: this.viewYear,
      pageStartYear: this._pageStartYear,
    });
    return next;
  }

  /** Applies a multi-selection preset by id (A03-F26). */
  applyMultiPreset(presetId: string): boolean {
    const preset = this.multiPresets?.find((p) => p.id === presetId);
    if (!preset) return false;
    const ref = this.presetReferenceDate ?? this._now();
    let rawItems: WarMonthYearPickerMultiValueInput[];
    try {
      rawItems = preset.resolve(ref);
    } catch {
      return false;
    }

    const candidates = normalizeMultiList(
      rawItems,
      this.granularity,
      'chronological',
    );
    const skipped: WarMonthYearPickerMultiValueItem[] = [];
    const valid: WarMonthYearPickerMultiValueItem[] = [];
    for (const item of candidates) {
      if (this._isMultiItemDateDisabled(item)) {
        skipped.push(item);
      } else {
        valid.push(item);
      }
    }

    const base =
      this.presetMode === 'merge'
        ? this._workingMultiList().map((i) => ({ ...i }))
        : this._workingMultiList().filter((i) => this._isMultiItemLocked(i));
    const existingKeys = new Set(
      base.map((i) => multiItemKey(i, this.granularity)),
    );
    let truncated = false;
    const added: WarMonthYearPickerMultiValueItem[] = [];

    for (const item of valid) {
      const k = multiItemKey(item, this.granularity);
      if (existingKeys.has(k)) continue;
      if (this.maxSelections !== null && base.length >= this.maxSelections) {
        truncated = true;
        break;
      }
      base.push(item);
      existingKeys.add(k);
      added.push(item);
    }

    this._multiActivePresetId = preset.id;
    this._commitMultiList(base, 'preset');
    this._emit('war-preset-apply', {
      id: preset.id,
      added,
      skipped,
      truncated,
    });
    return true;
  }

  private _togglePeriodShortcut(shortcut: WarMonthYearPickerMultiPeriodShortcut): void {
    const items: WarMonthYearPickerMultiValueItem[] = [];
    const startMonth = clampMonth(this.fiscalYearStartMonth);
    for (const m of shortcut.months) {
      // Handle fiscal wrap across calendar year boundary
      const yr =
        startMonth > 1 && m < startMonth ? this.viewYear + 1 : this.viewYear;
      const item = { year: yr, month: m };
      if (!this._isMultiItemDateDisabled(item)) {
        items.push(item);
      }
    }
    const current = this._workingMultiList();
    const curKeys = new Set(
      current.map((i) => multiItemKey(i, this.granularity)),
    );
    const allSelected =
      items.length > 0 &&
      items.every((i) => curKeys.has(multiItemKey(i, this.granularity)));
    const locked = this._lockedKeys();

    let next: WarMonthYearPickerMultiValueItem[];
    let truncated = false;
    if (allSelected) {
      const targetKeys = new Set(
        items.map((i) => multiItemKey(i, this.granularity)),
      );
      next = current.filter((i) => {
        const k = multiItemKey(i, this.granularity);
        return !targetKeys.has(k) || locked.has(k);
      });
    } else {
      next = [...current];
      for (const item of items) {
        const k = multiItemKey(item, this.granularity);
        if (curKeys.has(k)) continue;
        if (this.maxSelections !== null && next.length >= this.maxSelections) {
          truncated = true;
          break;
        }
        next.push(item);
      }
    }

    const prevKeys = new Set(curKeys);
    const nextKeys = new Set(
      next.map((i) => multiItemKey(i, this.granularity)),
    );
    const added = next.filter(
      (i) => !prevKeys.has(multiItemKey(i, this.granularity)),
    );
    const removed = current.filter(
      (i) => !nextKeys.has(multiItemKey(i, this.granularity)),
    );
    if (this._commitMultiList(next, 'bulk')) {
      this._emit('war-bulk-change', {
        action: 'period-shortcut',
        added,
        removed,
        truncated,
      });
    }
  }

  private _handleMultiCellClick(
    item: WarMonthYearPickerMultiValueItem,
    event?: MouseEvent,
  ): void {
    if (this._isMultiItemDateDisabled(item)) return;
    const key = multiItemKey(item, this.granularity);
    const current = this._workingMultiList().map((i) => ({ ...i }));
    const existingIdx = current.findIndex(
      (i) => multiItemKey(i, this.granularity) === key,
    );

    // Shift-click contiguous run (A03-F16)
    if (this.shiftRangeSelect && event?.shiftKey && this._multiAnchor) {
      const a = multiItemIndex(this._multiAnchor, this.granularity);
      const b = multiItemIndex(item, this.granularity);
      const lo = Math.min(a, b);
      const hi = Math.max(a, b);
      const curKeys = new Set(
        current.map((i) => multiItemKey(i, this.granularity)),
      );
      for (let idx = lo; idx <= hi; idx++) {
        const pt = indexToMultiItem(idx, this.granularity);
        if (this._isMultiItemDateDisabled(pt)) continue;
        const pk = multiItemKey(pt, this.granularity);
        if (curKeys.has(pk)) continue;
        if (
          this.maxSelections !== null &&
          current.length >= this.maxSelections
        ) {
          break;
        }
        current.push(pt);
        curKeys.add(pk);
      }
      this._commitMultiList(current, 'click');
      return;
    }

    // Modifier-key selection model (A03-F17)
    const isTouch = event && 'pointerType' in event && (event as PointerEvent).pointerType === 'touch';
    const hasMod = Boolean(event?.metaKey || event?.ctrlKey);
    if (this.selectionModel === 'modifier' && !hasMod && !isTouch) {
      const locked = current.filter((i) => this._isMultiItemLocked(i));
      const next = [...locked];
      if (!next.some((i) => multiItemKey(i, this.granularity) === key)) {
        next.push(item);
      }
      this._multiAnchor = item;
      this._commitMultiList(next, 'click');
      return;
    }

    // Toggle semantics
    if (existingIdx >= 0) {
      if (!this.toggleOnReselect) return;
      if (this._isMultiItemLocked(item)) return;
      if (
        this.minSelections !== null &&
        this.minEnforcement === 'prevent-deselect' &&
        current.length - 1 < this.minSelections
      ) {
        return;
      }
      current.splice(existingIdx, 1);
      this._multiAnchor = item;
      this._commitMultiList(current, 'click');
      return;
    }

    // Adding new item
    if (
      this.maxSelections !== null &&
      current.length >= this.maxSelections
    ) {
      if (this.maxBehavior === 'block') return;
      const locked = this._lockedKeys();
      const curKeys = new Set(
        current.map((i) => multiItemKey(i, this.granularity)),
      );
      const evictKey =
        this.maxBehavior === 'replace-oldest'
          ? this._multiOrderLog.find((k) => curKeys.has(k) && !locked.has(k))
          : [...this._multiOrderLog]
              .reverse()
              .find((k) => curKeys.has(k) && !locked.has(k));
      if (!evictKey) return;
      const evictIdx = current.findIndex(
        (i) => multiItemKey(i, this.granularity) === evictKey,
      );
      if (evictIdx >= 0) current.splice(evictIdx, 1);
    }

    current.push(item);
    this._multiAnchor = item;
    this._commitMultiList(current, 'click');
  }

  private _handleChipDismiss(item: WarMonthYearPickerMultiValueItem): void {
    if (!this.chipRemovable || this._isMultiItemLocked(item)) return;
    const current = this._workingMultiList().map((i) => ({ ...i }));
    if (
      this.minSelections !== null &&
      this.minEnforcement === 'prevent-deselect' &&
      current.length - 1 < this.minSelections
    ) {
      return;
    }
    const key = multiItemKey(item, this.granularity);
    const next = current.filter(
      (i) => multiItemKey(i, this.granularity) !== key,
    );
    if (this._commitMultiList(next, 'chip')) {
      this._emit('war-chip-remove', { item });
      void this.updateComplete.then(() => {
        const nextBtn =
          this.shadowRoot?.querySelector<HTMLElement>('.myp-chip-remove') ??
          this.shadowRoot?.querySelector<HTMLElement>('.myp-control');
        nextBtn?.focus();
      });
    }
  }

  private _handleMultiGridKeyDown(event: KeyboardEvent): void {
    const items = this._visibleMultiItems();
    const count = items.length;
    if (count === 0) return;
    const cols = this.granularity === 'year' ? 4 : this._gridColumns();

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'a') {
      event.preventDefault();
      this.selectAll();
      return;
    }

    switch (event.key) {
      case 'ArrowRight':
        event.preventDefault();
        this._multiFocusedIdx = (this._multiFocusedIdx + 1) % count;
        break;
      case 'ArrowLeft':
        event.preventDefault();
        this._multiFocusedIdx = (this._multiFocusedIdx - 1 + count) % count;
        break;
      case 'ArrowDown':
        event.preventDefault();
        this._multiFocusedIdx = (this._multiFocusedIdx + cols) % count;
        break;
      case 'ArrowUp':
        event.preventDefault();
        this._multiFocusedIdx = (this._multiFocusedIdx - cols + count) % count;
        break;
      case 'Enter':
      case ' ': {
        event.preventDefault();
        const target = items[this._multiFocusedIdx];
        if (target) this._handleMultiCellClick(target);
        break;
      }
      case 'Escape':
        event.preventDefault();
        this.hide('escape');
        break;
      default:
        break;
    }
  }

  private _renderMultiControl(): WarMonthYearPickerTemplateResult {
    const items = this._activeMultiList();
    const years = new Set(items.map((i) => i.year));
    const includeYear = years.size > 1;
    const showClearBtn =
      this.clearable &&
      this.clearButtonPlacement === 'input' &&
      items.length > 0 &&
      !this.disabled &&
      !this.readOnly;
    const clearDisabled =
      this.minSelections !== null &&
      this.minEnforcement === 'prevent-deselect' &&
      this.minSelections > 0;

    const summaryText = this.summaryTemplate.replace(
      '{count}',
      String(items.length),
    );
    const visibleChips =
      this.displayMode === 'chips-with-overflow'
        ? items.slice(0, Math.max(0, this.maxVisibleChips))
        : items;
    const overflowCount =
      this.displayMode === 'chips-with-overflow'
        ? Math.max(0, items.length - visibleChips.length)
        : 0;

    return html`
      <div
        class="myp-control"
        part="control"
        tabindex="0"
        role="combobox"
        aria-label=${`${this.label || 'Month and year picker'} (${items.length} selected)`}
        aria-expanded=${this.open ? 'true' : 'false'}
        @click=${(e: Event) => {
          if (
            (e.target as HTMLElement).closest('button') ||
            this.disabled ||
            this.readOnly
          ) {
            return;
          }
          if (!this.open) this.show();
        }}
        @keydown=${(e: KeyboardEvent) => {
          if (
            e.key === 'Backspace' &&
            this.backspaceRemoves &&
            items.length > 0
          ) {
            e.preventDefault();
            const last = items[items.length - 1];
            if (last) this._handleChipDismiss(last);
          } else if (e.key === 'Enter' || e.key === 'ArrowDown') {
            e.preventDefault();
            if (!this.open) this.show();
          }
        }}
      >
        ${this.displayMode === 'summary'
          ? html`<span class="myp-summary">${summaryText}</span>`
          : html`
              <div
                class="myp-chips"
                data-fixed-height=${this.displayMode === 'chips-with-overflow'
                  ? 'true'
                  : 'false'}
              >
                ${items.length === 0
                  ? html`<span class="myp-summary">${this.placeholder}</span>`
                  : visibleChips.map((item) => {
                      const label = formatMultiChipLabel(
                        item,
                        this.granularity,
                        includeYear,
                        this.monthFormat,
                        this.locale,
                        this.formatChip,
                      );
                      const a11yLabel = formatMultiAccessibleLabel(
                        item,
                        this.granularity,
                        this.locale,
                      );
                      const locked = this._isMultiItemLocked(item);
                      return html`
                        <span
                          class="myp-chip"
                          data-variant=${this.chipVariant}
                          data-multi-key=${multiItemKey(item, this.granularity)}
                          aria-label=${a11yLabel}
                        >
                          <span>${label}</span>
                          ${this.chipRemovable && !locked
                            ? html`
                                <button
                                  type="button"
                                  class="myp-chip-remove"
                                  aria-label=${`Remove ${a11yLabel}`}
                                  @click=${(e: Event) => {
                                    e.stopPropagation();
                                    this._handleChipDismiss(item);
                                  }}
                                >
                                  &times;
                                </button>
                              `
                            : nothing}
                        </span>
                      `;
                    })}
                ${overflowCount > 0
                  ? html`
                      <span class="myp-overflow-badge">+${overflowCount}</span>
                    `
                  : nothing}
              </div>
            `}
        ${showClearBtn
          ? html`
              <button
                type="button"
                class="myp-icon-btn"
                data-action="clear-multi"
                aria-label="Clear all"
                ?disabled=${clearDisabled}
                @click=${() => this.clearSelection()}
              >
                &times;
              </button>
            `
          : nothing}
        <button
          type="button"
          class="myp-icon-btn"
          data-action="toggle"
          aria-label=${this.open ? 'Close picker' : 'Open picker'}
          ?disabled=${this.disabled || this.readOnly}
          @click=${() => {
            if (this.open) this.hide('toggle');
            else this.show();
          }}
        >
          ▾
        </button>
      </div>
    `;
  }

  private _renderMultiPopup(): WarMonthYearPickerTemplateResult {
    const items = this._visibleMultiItems();
    const working = this._workingMultiList();
    const selectedKeys = new Set(
      working.map((i) => multiItemKey(i, this.granularity)),
    );
    const lockedKeys = this._lockedKeys();
    const atMaxBlock =
      this.maxSelections !== null &&
      this.maxBehavior === 'block' &&
      working.length >= this.maxSelections;
    const isYear = this.granularity === 'year';
    const perPage = Math.max(1, this.yearsPerPage);
    const cols = isYear ? 4 : this._gridColumns();
    const headerTitle = isYear
      ? `${this._pageStartYear}–${this._pageStartYear + perPage - 1}`
      : String(this.viewYear);

    const selectableVisible = items.filter(
      (i) => !this._isMultiItemDateDisabled(i),
    );
    const selectedOnPage = selectableVisible.filter((i) =>
      selectedKeys.has(multiItemKey(i, this.granularity)),
    ).length;
    const selectAllState =
      selectedOnPage === 0
        ? 'false'
        : selectedOnPage === selectableVisible.length
          ? 'true'
          : 'mixed';

    const yearCounts = new Map<number, number>();
    for (const sel of working) {
      yearCounts.set(sel.year, (yearCounts.get(sel.year) ?? 0) + 1);
    }
    const sortedYearEntries = Array.from(yearCounts.entries()).sort(
      (a, b) => a[0] - b[0],
    );

    const shortcuts =
      this.periodShortcuts ?? defaultPeriodShortcuts(this.fiscalYearStartMonth);
    const counterText = this.counterTemplate.replace(
      '{count}',
      String(working.length),
    );
    const clearDisabled =
      working.length === 0 ||
      (this.minSelections !== null &&
        this.minEnforcement === 'prevent-deselect' &&
        this.minSelections > 0);

    const onPrev = (): void => {
      if (isYear) this._pageStartYear -= perPage;
      else this.viewYear -= 1;
      this._emit('war-navigate', {
        viewYear: this.viewYear,
        pageStartYear: this._pageStartYear,
      });
    };
    const onNext = (): void => {
      if (isYear) this._pageStartYear += perPage;
      else this.viewYear += 1;
      this._emit('war-navigate', {
        viewYear: this.viewYear,
        pageStartYear: this._pageStartYear,
      });
    };

    return html`
      ${this.multiPresets && this.multiPresets.length > 0
        ? html`
            <div class="myp-presets" role="group" aria-label="Selection presets">
              ${this.multiPresets.map(
                (p) => html`
                  <button
                    type="button"
                    class="myp-preset-btn"
                    data-multi-preset=${p.id}
                    aria-pressed=${this._multiActivePresetId === p.id
                      ? 'true'
                      : 'false'}
                    @click=${() => this.applyMultiPreset(p.id)}
                  >
                    ${p.label}
                  </button>
                `,
              )}
            </div>
          `
        : nothing}
      <div class="myp-header" part="header">
        <button
          type="button"
          class="myp-nav-btn"
          data-nav="prev"
          aria-label="Previous"
          @click=${onPrev}
        >
          &lsaquo;
        </button>
        <span class="myp-header-title">${headerTitle}</span>
        <button
          type="button"
          class="myp-nav-btn"
          data-nav="next"
          aria-label="Next"
          @click=${onNext}
        >
          &rsaquo;
        </button>
      </div>
      ${this.showSelectAll ||
      (this.clearable && this.clearButtonPlacement === 'header')
        ? html`
            <div class="myp-bulk-bar">
              ${this.showSelectAll
                ? html`
                    <button
                      type="button"
                      class="myp-preset-btn"
                      data-action="select-all"
                      role="checkbox"
                      aria-checked=${selectAllState}
                      @click=${() => this.selectAll()}
                    >
                      Select all
                    </button>
                  `
                : nothing}
              ${this.clearable && this.clearButtonPlacement === 'header'
                ? html`
                    <button
                      type="button"
                      class="myp-preset-btn"
                      data-action="clear-multi"
                      ?disabled=${clearDisabled}
                      @click=${() => this.clearSelection()}
                    >
                      Clear all
                    </button>
                  `
                : nothing}
            </div>
          `
        : nothing}
      ${this.showPeriodShortcuts && !isYear
        ? html`
            <div
              class="myp-shortcuts-bar"
              role="group"
              aria-label="Period shortcuts"
            >
              ${shortcuts.map(
                (sc) => html`
                  <button
                    type="button"
                    class="myp-preset-btn"
                    data-shortcut-id=${sc.id}
                    @click=${() => this._togglePeriodShortcut(sc)}
                  >
                    ${sc.label}
                  </button>
                `,
              )}
            </div>
          `
        : nothing}
      ${this.showYearSelectionBadges && sortedYearEntries.length > 0
        ? html`
            <div class="myp-year-badges" role="group" aria-label="Selected years">
              ${sortedYearEntries.map(
                ([yr, cnt]) => html`
                  <button
                    type="button"
                    class="myp-year-badge-btn"
                    data-year-badge=${String(yr)}
                    @click=${() => {
                      this.viewYear = yr;
                      this._emit('war-navigate', {
                        viewYear: this.viewYear,
                        pageStartYear: this._pageStartYear,
                      });
                    }}
                  >
                    ${yr} (${cnt})
                  </button>
                `,
              )}
            </div>
          `
        : nothing}
      <div
        class="myp-grid"
        part="grid"
        role="grid"
        aria-multiselectable="true"
        data-cols=${String(cols)}
        @keydown=${(e: KeyboardEvent) => this._handleMultiGridKeyDown(e)}
      >
        ${items.map((item, idx) => {
          const key = multiItemKey(item, this.granularity);
          const selected = selectedKeys.has(key);
          const dateDisabled = this._isMultiItemDateDisabled(item);
          const locked = lockedKeys.has(key);
          const limitDisabled = !selected && !dateDisabled && atMaxBlock;
          const label = isYear
            ? String(item.year)
            : (SHORT_MONTH_NAMES[(item.month ?? 1) - 1] ?? '');
          return html`
            <button
              type="button"
              class="myp-cell"
              part="cell"
              role="gridcell"
              tabindex=${idx === this._multiFocusedIdx ? '0' : '-1'}
              data-multi-key=${key}
              data-limit-disabled=${limitDisabled ? 'true' : 'false'}
              data-locked=${locked ? 'true' : 'false'}
              aria-selected=${selected ? 'true' : 'false'}
              aria-disabled=${dateDisabled || limitDisabled ? 'true' : 'false'}
              @click=${(e: MouseEvent) => this._handleMultiCellClick(item, e)}
            >
              <span class="myp-cell-label">${label}</span>
              ${selected
                ? html`<span class="myp-cell-check" aria-hidden="true">✓</span>`
                : nothing}
            </button>
          `;
        })}
      </div>
      ${this.showCounter ||
      this.commitMode === 'apply' ||
      (this.clearable && this.clearButtonPlacement === 'footer')
        ? html`
            <div class="myp-footer">
              ${this.showCounter
                ? html`<span class="myp-counter">${counterText}</span>`
                : nothing}
              ${this.clearable && this.clearButtonPlacement === 'footer'
                ? html`
                    <button
                      type="button"
                      class="myp-preset-btn"
                      data-action="clear-multi"
                      ?disabled=${clearDisabled}
                      @click=${() => this.clearSelection()}
                    >
                      Clear all
                    </button>
                  `
                : nothing}
              ${this.commitMode === 'apply'
                ? html`
                    <div>
                      <button
                        type="button"
                        class="myp-preset-btn"
                        data-action="cancel-draft"
                        @click=${() => this.cancelDraft()}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        class="myp-preset-btn"
                        data-action="apply-draft"
                        @click=${() => this.applyDraft()}
                      >
                        Apply
                      </button>
                    </div>
                  `
                : nothing}
            </div>
          `
        : nothing}
      <div class="sr-only" role="status" aria-live="polite">
        ${this._liveAnnouncement}
      </div>
    `;
  }

  private _checkSpanConfigWarning(): void {
    if (
      this.minSpan !== null &&
      this.maxSpan !== null &&
      this.minSpan > this.maxSpan &&
      !this._warnedSpanInverted
    ) {
      this._warnedSpanInverted = true;
      console.warn(
        '[war-month-year-picker] minSpan is greater than maxSpan; falling back to unbounded span.',
      );
    }
  }

  private _isControlledRange(): boolean {
    return this.rangeValue !== undefined;
  }

  private _activeRange(): WarMonthYearPickerRangeValue | null {
    if (this._isControlledRange()) {
      return this.rangeValue ?? null;
    }
    return this._internalRange;
  }

  private _rangeBoundsPoints(): {
    minPoint: WarMonthYearPickerRangePoint | null;
    maxPoint: WarMonthYearPickerRangePoint | null;
  } {
    const { minBounds, maxBounds } = this._resolveConstraintBounds();
    const parseIso = (iso: string): WarMonthYearPickerRangePoint | null => {
      const m = /^(-?\d{4})-(\d{2})-\d{2}$/.exec(iso);
      if (!m || !m[1] || !m[2]) return null;
      return { year: Number(m[1]), month: Number(m[2]) };
    };
    return {
      minPoint: minBounds ? parseIso(minBounds.start) : null,
      maxPoint: maxBounds ? parseIso(maxBounds.end) : null,
    };
  }

  private _validateRangeCandidate(range: WarMonthYearPickerRangeValue) {
    const { minPoint, maxPoint } = this._rangeBoundsPoints();
    return validateRange(range, {
      granularity: this.granularity,
      allowSingleUnitRange: this.allowSingleUnitRange,
      minSpan: this.minSpan,
      maxSpan: this.maxSpan,
      allowOpenEnd: this.allowOpenEnd,
      allowOpenStart: this.allowOpenStart,
      minPoint,
      maxPoint,
      disabledMonths: this.disabledMonths,
      disabledInRange: this.disabledInRange,
    });
  }

  private _isRangePointDisabled(pt: WarMonthYearPickerRangePoint): boolean {
    const { minPoint, maxPoint } = this._rangeBoundsPoints();
    if (
      minPoint &&
      compareRangePoints(pt, minPoint, this.granularity) < 0
    ) {
      return true;
    }
    if (
      maxPoint &&
      compareRangePoints(pt, maxPoint, this.granularity) > 0
    ) {
      return true;
    }
    if (
      this.disabledMonths?.some((d) =>
        rangePointsEqual(d, pt, this.granularity),
      )
    ) {
      return true;
    }
    return false;
  }

  private _announceRange(
    key: string,
    range: WarMonthYearPickerRangeValue,
  ): void {
    const startText = formatRangePointLabel(range.start, this.granularity);
    const endText = formatRangePointLabel(range.end, this.granularity);
    const length = computeInclusiveSpanLength(range, this.granularity) ?? 0;
    const template =
      this.announcements?.[key] ??
      (key === 'commit'
        ? `Selected range {start} to {end}, {length} ${this.granularity === 'year' ? 'years' : 'months'}`
        : `Range start {start}`);
    const message = this.formatAnnouncement
      ? this.formatAnnouncement(template, {
          start: startText,
          end: endText,
          length,
        })
      : template
          .replace('{start}', startText)
          .replace('{end}', endText)
          .replace('{length}', String(length));
    if (message && message !== this._lastAnnouncement) {
      this._lastAnnouncement = message;
      this._liveAnnouncement = message;
    }
  }

  private _syncRangeInputsFromValue(): void {
    const active = this._draftRange ?? this._activeRange();
    this._rangeStartInput = formatRangePointInput(
      active?.start ?? null,
      this.granularity,
    );
    this._rangeEndInput = formatRangePointInput(
      active?.end ?? null,
      this.granularity,
    );
    this._rangeStartError = '';
    this._rangeEndError = '';
  }

  /** Returns the current committed (or in-progress) range value. */
  getRangeValue(): WarMonthYearPickerRangeValue | null {
    return this._draftRange ?? this._activeRange();
  }

  /** Returns true if the supplied range satisfies span limits, bounds, and disabled-month rules. */
  isRangeValid(range: WarMonthYearPickerRangeValue): boolean {
    return this._validateRangeCandidate(range).ok;
  }

  /** Clears the current range selection and resets to idle. */
  clearRange(): void {
    this._draftRange = null;
    this._hoverPoint = null;
    this._rangeInvalid = false;
    if (!this._isControlledRange()) {
      this._internalRange = null;
    }
    this._syncRangeInputsFromValue();
    this._emit('war-range-clear', {});
  }

  /** Validates and commits a range programmatically. Returns false if invalid. */
  setRange(range: WarMonthYearPickerRangeValue | null): boolean {
    if (range === null) {
      this.clearRange();
      return true;
    }
    const normalized: WarMonthYearPickerRangeValue = {
      start: range.start
        ? normalizePointForGranularity(range.start, this.granularity, false)
        : null,
      end: range.end
        ? normalizePointForGranularity(range.end, this.granularity, true)
        : null,
    };
    const snapped = snapRangeToStep(
      normalized,
      this.spanStep,
      this.stepAnchorMonth,
      this.granularity,
    );
    const check = this._validateRangeCandidate(snapped);
    if (!check.ok) {
      this._emit('war-range-rejected', {
        reason: check.reason ?? 'invalid',
        attempted: snapped,
      });
      return false;
    }
    this._commitRange(snapped, check.disabledInSpan);
    return true;
  }

  /** Commits an open-ended, open-start, or fully unbounded range when permitted. */
  commitOpenRange(side: 'end' | 'start' | 'both' = 'end'): boolean {
    const current = this._draftRange ?? this._activeRange();
    let candidate: WarMonthYearPickerRangeValue;
    if (side === 'both') {
      candidate = { start: null, end: null };
    } else if (side === 'start') {
      const endPt = current?.end ?? current?.start ?? null;
      candidate = { start: null, end: endPt };
    } else {
      const startPt = current?.start ?? null;
      candidate = { start: startPt, end: null };
    }
    const check = this._validateRangeCandidate(candidate);
    if (!check.ok) {
      this._emit('war-range-rejected', {
        reason: check.reason ?? 'open-range-disallowed',
        attempted: candidate,
      });
      return false;
    }
    this._commitRange(candidate, check.disabledInSpan);
    return true;
  }

  /** Moves keyboard focus to the start or end cell of the current range. */
  focusEndpoint(endpoint: WarMonthYearPickerRangeEndpoint): void {
    this.activeEndpoint = endpoint;
    const cur = this._draftRange ?? this._activeRange();
    const target = endpoint === 'start' ? cur?.start : cur?.end;
    if (!target) return;
    this._focusedRangePoint = { ...target };
    if (this.granularity === 'month') {
      this.viewYear = target.year;
    } else {
      this._pageStartYear = this._computePageStart(
        target.year,
        this.yearsPerPage,
      );
    }
    void this.updateComplete.then(() => {
      const key = formatRangePointInput(target, this.granularity);
      const cell = this.shadowRoot?.querySelector<HTMLButtonElement>(
        `.myp-cell[data-range-key='${key}']`,
      );
      cell?.focus();
    });
  }

  /** Applies a range preset by its id. Returns false if not found or invalid. */
  applyPreset(presetId: string): boolean {
    const preset = this.presets?.find((p) => p.id === presetId);
    if (!preset) return false;
    const ref = this.presetReferenceDate ?? this._now();
    const resolved = preset.resolve(ref);
    const ok = this.setRange(resolved);
    if (ok) {
      this._emit('war-preset-select', { id: preset.id, range: resolved });
    }
    return ok;
  }

  private _commitRange(
    range: WarMonthYearPickerRangeValue,
    disabledInSpan?: WarMonthYearPickerRangePoint[],
  ): void {
    this._draftRange = null;
    this._hoverPoint = null;
    this._rangeInvalid = false;
    if (!this._isControlledRange()) {
      this._internalRange = {
        start: range.start ? { ...range.start } : null,
        end: range.end ? { ...range.end } : null,
      };
    }
    this._syncRangeInputsFromValue();
    const length = computeInclusiveSpanLength(range, this.granularity);
    this._emit('war-range-change', { range });
    this._emit('war-range-commit', {
      start: range.start,
      end: range.end,
      length,
      ...(disabledInSpan && disabledInSpan.length > 0
        ? { disabledInSpan }
        : {}),
    });
    this._announceRange('commit', range);
  }

  private _setHoverPoint(pt: WarMonthYearPickerRangePoint | null): void {
    if (!this.rangeHoverPreview) return;
    const prev = this._hoverPoint;
    if (
      (prev === null && pt === null) ||
      (prev && pt && rangePointsEqual(prev, pt, this.granularity))
    ) {
      return;
    }
    this._hoverPoint = pt;
    const draft = this._draftRange;
    if (!pt || !draft?.start || draft.end !== null) {
      this._emit('war-hover-range-change', { range: null });
      return;
    }
    const preview = this._computePreviewRange(draft.start, pt);
    this._emit('war-hover-range-change', { range: preview });
  }

  private _computePreviewRange(
    anchor: WarMonthYearPickerRangePoint,
    cursor: WarMonthYearPickerRangePoint,
  ): WarMonthYearPickerRangeValue | null {
    const cmp = compareRangePoints(cursor, anchor, this.granularity);
    if (cmp < 0 && this.reverseSelection === 'reject') {
      return null;
    }
    const raw: WarMonthYearPickerRangeValue =
      cmp < 0
        ? {
            start: normalizePointForGranularity(cursor, this.granularity, false),
            end: normalizePointForGranularity(anchor, this.granularity, true),
          }
        : {
            start: normalizePointForGranularity(anchor, this.granularity, false),
            end: normalizePointForGranularity(cursor, this.granularity, true),
          };
    return snapRangeToStep(
      raw,
      this.spanStep,
      this.stepAnchorMonth,
      this.granularity,
    );
  }

  private _handleRangeCellPick(rawPt: WarMonthYearPickerRangePoint): void {
    if (this._isRangePointDisabled(rawPt)) {
      this._emit('war-range-rejected', {
        reason: 'out-of-bounds',
        attempted: rawPt,
      });
      return;
    }

    // Endpoint editing mode (F17)
    if (this.editMode === 'endpoint') {
      const cur = this._activeRange();
      if (cur && cur.start && cur.end) {
        let nextStart = cur.start;
        let nextEnd = cur.end;
        let swapped = false;
        if (this.activeEndpoint === 'start') {
          const cmp = compareRangePoints(rawPt, cur.end, this.granularity);
          if (cmp > 0) {
            if (this.reverseSelection === 'reject') {
              this._emit('war-range-rejected', {
                reason: 'reversed',
                attempted: { start: rawPt, end: cur.end },
              });
              return;
            }
            if (this.reverseSelection === 'swap') {
              nextStart = normalizePointForGranularity(
                cur.end,
                this.granularity,
                false,
              );
              nextEnd = normalizePointForGranularity(
                rawPt,
                this.granularity,
                true,
              );
              swapped = true;
            } else {
              this._startNewDraftRange(rawPt);
              return;
            }
          } else {
            nextStart = normalizePointForGranularity(
              rawPt,
              this.granularity,
              false,
            );
          }
        } else {
          const cmp = compareRangePoints(rawPt, cur.start, this.granularity);
          if (cmp < 0) {
            if (this.reverseSelection === 'reject') {
              this._emit('war-range-rejected', {
                reason: 'reversed',
                attempted: { start: cur.start, end: rawPt },
              });
              return;
            }
            if (this.reverseSelection === 'swap') {
              nextStart = normalizePointForGranularity(
                rawPt,
                this.granularity,
                false,
              );
              nextEnd = normalizePointForGranularity(
                cur.start,
                this.granularity,
                true,
              );
              swapped = true;
            } else {
              this._startNewDraftRange(rawPt);
              return;
            }
          } else {
            nextEnd = normalizePointForGranularity(
              rawPt,
              this.granularity,
              true,
            );
          }
        }
        const candidate = snapRangeToStep(
          { start: nextStart, end: nextEnd },
          this.spanStep,
          this.stepAnchorMonth,
          this.granularity,
        );
        const check = this._validateRangeCandidate(candidate);
        if (!check.ok) {
          this._emit('war-range-rejected', {
            reason: check.reason ?? 'invalid',
            attempted: candidate,
          });
          return;
        }
        if (swapped && candidate.start && candidate.end) {
          this._emit('war-range-swapped', {
            start: candidate.start,
            end: candidate.end,
          });
        }
        this._commitRange(candidate, check.disabledInSpan);
        return;
      }
    }

    // Standard 2-click flow: idle / committed -> start-picked -> committed
    if (!this._draftRange || this._draftRange.end !== null) {
      this._startNewDraftRange(rawPt);
      return;
    }

    const startPt = this._draftRange.start!;
    const cmp = compareRangePoints(rawPt, startPt, this.granularity);
    let finalStart = normalizePointForGranularity(startPt, this.granularity, false);
    let finalEnd = normalizePointForGranularity(rawPt, this.granularity, true);
    let swapped = false;

    if (cmp < 0) {
      if (this.reverseSelection === 'reject') {
        this._emit('war-range-rejected', {
          reason: 'reversed',
          attempted: { start: startPt, end: rawPt },
        });
        return;
      }
      if (this.reverseSelection === 'reset') {
        this._startNewDraftRange(rawPt);
        return;
      }
      // 'swap'
      finalStart = normalizePointForGranularity(rawPt, this.granularity, false);
      finalEnd = normalizePointForGranularity(startPt, this.granularity, true);
      swapped = true;
    }

    const candidate = snapRangeToStep(
      { start: finalStart, end: finalEnd },
      this.spanStep,
      this.stepAnchorMonth,
      this.granularity,
    );
    const check = this._validateRangeCandidate(candidate);
    if (!check.ok) {
      this._emit('war-range-rejected', {
        reason: check.reason ?? 'invalid',
        attempted: candidate,
      });
      return;
    }
    if (swapped && candidate.start && candidate.end) {
      this._emit('war-range-swapped', {
        start: candidate.start,
        end: candidate.end,
      });
    }
    this._commitRange(candidate, check.disabledInSpan);
  }

  private _startNewDraftRange(rawPt: WarMonthYearPickerRangePoint): void {
    const start = normalizePointForGranularity(rawPt, this.granularity, false);
    const snapped = snapRangeToStep(
      { start, end: null },
      this.spanStep,
      this.stepAnchorMonth,
      this.granularity,
    );
    this._draftRange = snapped;
    this._hoverPoint = null;
    this._syncRangeInputsFromValue();
    this._emit('war-range-start-change', { start: snapped.start });
    this._emit('war-range-change', { range: snapped });
    this._announceRange('start', snapped);
  }

  private _handlePanelNav(panelIndex: number, delta: number): void {
    if (this.granularity === 'year') {
      const perPage = Math.max(1, this.yearsPerPage);
      if (this.panelNavigation === 'linked' || this.panels === 1) {
        const nextLeft = this._pageStartYear + delta * perPage;
        if (!this._canNavigateToYearRange(nextLeft, nextLeft + perPage - 1)) {
          return;
        }
        this._pageStartYear = nextLeft;
        this._rightPageStartYear = nextLeft + perPage;
        this._emit('war-panel-view-change', { panelIndex, period: nextLeft });
      } else if (panelIndex === 0) {
        const nextLeft = this._pageStartYear + delta * perPage;
        if (nextLeft >= this._rightPageStartYear) return;
        this._pageStartYear = nextLeft;
        this._emit('war-panel-view-change', { panelIndex: 0, period: nextLeft });
      } else {
        const nextRight = this._rightPageStartYear + delta * perPage;
        if (nextRight <= this._pageStartYear) return;
        this._rightPageStartYear = nextRight;
        this._emit('war-panel-view-change', {
          panelIndex: 1,
          period: nextRight,
        });
      }
      return;
    }

    // Month granularity
    const navDir: WarMonthYearPickerNavDirection = delta >= 0 ? 'next' : 'prev';
    if (this.panelNavigation === 'linked' || this.panels === 1) {
      const nextLeft = this.viewYear + delta;
      if (!this._canNavigateToYear(nextLeft)) return;
      this.viewYear = nextLeft;
      this._rightPanelYear = nextLeft + 1;
      this._emit('war-panel-view-change', { panelIndex, period: nextLeft });
      this._emit('war-navigate', {
        panelIndex,
        direction: navDir,
        kind: 'step',
        view: this._internalView,
        viewYear: nextLeft,
        viewDate: mypFormatYearMonth(nextLeft, 1),
      });
    } else if (panelIndex === 0) {
      const nextLeft = this.viewYear + delta;
      if (nextLeft >= this._rightPanelYear) return;
      if (!this._canNavigateToYear(nextLeft)) return;
      this.viewYear = nextLeft;
      this._emit('war-panel-view-change', { panelIndex: 0, period: nextLeft });
      this._emit('war-navigate', {
        panelIndex: 0,
        direction: navDir,
        kind: 'step',
        view: this._internalView,
        viewYear: nextLeft,
        viewDate: mypFormatYearMonth(nextLeft, 1),
      });
    } else {
      const nextRight = this._rightPanelYear + delta;
      if (nextRight <= this.viewYear) return;
      if (!this._canNavigateToYear(nextRight)) return;
      this._rightPanelYear = nextRight;
      this._emit('war-panel-view-change', { panelIndex: 1, period: nextRight });
      this._emit('war-navigate', {
        panelIndex: 1,
        direction: navDir,
        kind: 'step',
        view: this._internalView,
        viewYear: nextRight,
        viewDate: mypFormatYearMonth(nextRight, 1),
      });
    }
  }

  private _handleRangeGridKeyDown(
    event: KeyboardEvent,
    panelIndex: number,
  ): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      if (this._draftRange) {
        // Restore previous committed value
        this._draftRange = null;
        this._hoverPoint = null;
        this._syncRangeInputsFromValue();
        this._emit('war-hover-range-change', { range: null });
      } else {
        this.hide('escape');
      }
      return;
    }

    const panelYear =
      panelIndex === 0 ? this.viewYear : this._rightPanelYear;
    const current = this._focusedRangePoint ?? {
      year:
        this.granularity === 'year'
          ? panelIndex === 0
            ? this._pageStartYear
            : this._rightPageStartYear
          : panelYear,
      month: 1,
    };

    const cols = this.granularity === 'year' ? 4 : this._gridColumns();
    let delta = 0;
    if (event.key === 'ArrowRight') delta = 1;
    else if (event.key === 'ArrowLeft') delta = -1;
    else if (event.key === 'ArrowDown') delta = cols;
    else if (event.key === 'ArrowUp') delta = -cols;

    if (delta !== 0) {
      event.preventDefault();
      const idx = rangePointToIndex(current, this.granularity) + delta;
      const nextPt: WarMonthYearPickerRangePoint =
        this.granularity === 'year'
          ? { year: idx, month: 1 }
          : {
              year: Math.floor(idx / 12),
              month: (((idx % 12) + 12) % 12) + 1,
            };

      if (event.shiftKey) {
        if (!this._draftRange) {
          this._startNewDraftRange(current);
        }
        const preview = this._computePreviewRange(
          this._draftRange!.start!,
          nextPt,
        );
        if (preview && this.isRangeValid(preview)) {
          this._focusedRangePoint = nextPt;
          this._setHoverPoint(nextPt);
        } else if (preview) {
          this._emit('war-range-rejected', {
            reason: 'span-limit',
            attempted: preview,
          });
        }
      } else {
        this._focusedRangePoint = nextPt;
        if (this.granularity === 'month' && nextPt.year !== this.viewYear) {
          if (this.panels === 1 || nextPt.year < this.viewYear) {
            this.viewYear = nextPt.year;
          } else if (nextPt.year > this._rightPanelYear) {
            this.viewYear = nextPt.year - 1;
          }
        }
        if (this._draftRange?.start && this._draftRange.end === null) {
          this._setHoverPoint(nextPt);
        }
      }
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this._handleRangeCellPick(current);
    }
  }

  private _handleRangeInputCommit(field: 'start' | 'end'): void {
    const raw =
      field === 'start' ? this._rangeStartInput.trim() : this._rangeEndInput.trim();
    const cur = this._draftRange ?? this._activeRange() ?? { start: null, end: null };

    if (!raw) {
      if (field === 'end' && this.allowOpenEnd && cur.start) {
        this.commitOpenRange('end');
        return;
      }
      if (field === 'start' && this.allowOpenStart && cur.end) {
        this.commitOpenRange('start');
        return;
      }
      this._setRangeInputError(field, raw, 'Required');
      return;
    }

    const parsed = parseRangePointInput(raw, this.granularity, field === 'end');
    if (!parsed) {
      this._setRangeInputError(field, raw, 'Invalid format');
      return;
    }

    const candidate: WarMonthYearPickerRangeValue =
      field === 'start'
        ? { start: parsed, end: cur.end }
        : { start: cur.start, end: parsed };

    if (candidate.start && candidate.end) {
      const check = this._validateRangeCandidate(candidate);
      if (!check.ok) {
        this._setRangeInputError(field, raw, check.reason ?? 'Invalid range');
        return;
      }
      this._commitRange(candidate, check.disabledInSpan);
    } else if (candidate.start && !candidate.end && this.allowOpenEnd) {
      this._commitRange(candidate);
    } else if (!candidate.start && candidate.end && this.allowOpenStart) {
      this._commitRange(candidate);
    } else {
      this._draftRange = candidate;
      this._syncRangeInputsFromValue();
    }
  }

  private _setRangeInputError(
    field: 'start' | 'end',
    raw: string,
    reason: string,
  ): void {
    if (field === 'start') this._rangeStartError = reason;
    else this._rangeEndError = reason;
    this._emit('war-input-error', { field, raw, reason });
  }

  private _handleRangePointerDown(pt: WarMonthYearPickerRangePoint): void {
    if (!this.dragSelection || this._isRangePointDisabled(pt)) return;
    this._dragging = true;
    this._dragMoved = false;
    this._dragOrigin = pt;
    this._startNewDraftRange(pt);
    this._emit('war-range-drag-start', { start: pt });
  }

  private _handleRangePointerEnter(pt: WarMonthYearPickerRangePoint): void {
    if (this._dragging && this._dragOrigin) {
      if (!rangePointsEqual(pt, this._dragOrigin, this.granularity)) {
        this._dragMoved = true;
      }
      this._setHoverPoint(pt);
    } else {
      this._setHoverPoint(pt);
    }
  }

  private _handleRangePointerUp(
    pt: WarMonthYearPickerRangePoint | null,
  ): void {
    if (!this._dragging) return;
    this._dragging = false;
    const moved = this._dragMoved;
    this._dragMoved = false;
    this._dragOrigin = null;

    if (!pt) {
      // Released outside grid -> cancel in-progress drag
      this._draftRange = null;
      this._hoverPoint = null;
      this._emit('war-range-drag-end', { range: null, committed: false });
      return;
    }
    if (!moved) {
      // Tap without movement falls back to 2-click flow
      this._emit('war-range-drag-end', {
        range: this._draftRange,
        committed: false,
      });
      return;
    }
    // Commit dragged range respecting span limits
    const beforeRange = this._activeRange();
    this._handleRangeCellPick(pt);
    const afterRange = this._activeRange();
    const committed = !rangeValuesEqual(beforeRange, afterRange, this.granularity);
    this._emit('war-range-drag-end', {
      range: committed ? afterRange : null,
      committed,
    });
  }

  private _renderRangePanel(panelIndex: number): WarMonthYearPickerTemplateResult {
    const isYear = this.granularity === 'year';
    const perPage = Math.max(1, this.yearsPerPage);
    const panelStart = isYear
      ? panelIndex === 0
        ? this._pageStartYear
        : this._rightPageStartYear
      : panelIndex === 0
        ? this.viewYear
        : this._rightPanelYear;
    const title = isYear
      ? `${panelStart}–${panelStart + perPage - 1}`
      : String(panelStart);

    const activeRange = this._draftRange ?? this._activeRange();
    const previewRange =
      this.rangeHoverPreview &&
      this._draftRange?.start &&
      this._draftRange.end === null &&
      this._hoverPoint
        ? this._computePreviewRange(this._draftRange.start, this._hoverPoint)
        : null;

    const points: { label: string; pt: WarMonthYearPickerRangePoint }[] = isYear
      ? Array.from({ length: perPage }, (_, i) => ({
          label: String(panelStart + i),
          pt: { year: panelStart + i, month: 1 },
        }))
      : SHORT_MONTH_NAMES.map((name, i) => ({
          label: name,
          pt: { year: panelStart, month: i + 1 },
        }));

    const { minPoint } = this._rangeBoundsPoints();
    const cols = isYear ? 4 : this._gridColumns();

    const prevDisabled = isYear
      ? !this._canNavigateToYearRange(panelStart - perPage, panelStart - 1)
      : !this._canNavigateToYear(panelStart - 1);
    const nextDisabled = isYear
      ? !this._canNavigateToYearRange(panelStart + perPage, panelStart + perPage * 2 - 1)
      : !this._canNavigateToYear(panelStart + 1);

    return html`
      <div class="myp-panel" data-panel=${String(panelIndex)}>
        <div class="myp-header" part="header">
          <button
            type="button"
            class="myp-nav-btn"
            data-nav="prev"
            data-panel-nav=${String(panelIndex)}
            aria-label="Previous"
            ?disabled=${prevDisabled}
            @click=${() => this._handlePanelNav(panelIndex, -1)}
          >
            &lsaquo;
          </button>
          <span class="myp-header-title">${title}</span>
          <button
            type="button"
            class="myp-nav-btn"
            data-nav="next"
            data-panel-nav=${String(panelIndex)}
            aria-label="Next"
            ?disabled=${nextDisabled}
            @click=${() => this._handlePanelNav(panelIndex, 1)}
          >
            &rsaquo;
          </button>
        </div>
        <div
          class="myp-grid"
          part="grid"
          role="grid"
          data-cols=${String(cols)}
          data-drag=${this.dragSelection ? 'true' : 'false'}
          @keydown=${(e: KeyboardEvent) =>
            this._handleRangeGridKeyDown(e, panelIndex)}
          @mouseleave=${() => {
            if (!this._dragging) this._setHoverPoint(null);
          }}
        >
          ${points.map(({ label, pt }) => {
            const idx = rangePointToIndex(pt, this.granularity);
            const disabled = this._isRangePointDisabled(pt);
            const startIdx = activeRange?.start
              ? rangePointToIndex(activeRange.start, this.granularity)
              : null;
            const endIdx = activeRange?.end
              ? rangePointToIndex(activeRange.end, this.granularity)
              : null;

            let rangeState = '';
            if (startIdx !== null && endIdx !== null) {
              if (idx === startIdx && idx === endIdx) rangeState = 'single';
              else if (idx === startIdx) rangeState = 'start';
              else if (idx === endIdx) rangeState = 'end';
              else if (idx > startIdx && idx < endIdx) rangeState = 'in-range';
            } else if (startIdx !== null && endIdx === null) {
              if (idx === startIdx) rangeState = 'start';
              else if (!this._draftRange && this.allowOpenEnd && idx > startIdx) {
                rangeState = 'in-range';
              }
            } else if (startIdx === null && endIdx !== null) {
              const minClamp = minPoint
                ? rangePointToIndex(minPoint, this.granularity)
                : -Infinity;
              if (idx === endIdx) rangeState = 'end';
              else if (
                !this._draftRange &&
                this.allowOpenStart &&
                idx < endIdx &&
                idx >= minClamp
              ) {
                rangeState = 'in-range';
              }
            }

            let inPreview = false;
            if (previewRange?.start && previewRange.end) {
              const pLo = rangePointToIndex(previewRange.start, this.granularity);
              const pHi = rangePointToIndex(previewRange.end, this.granularity);
              inPreview = idx >= pLo && idx <= pHi;
            }

            const reverseHint =
              Boolean(
                this._draftRange?.start &&
                  this._draftRange.end === null &&
                  this.reverseSelection === 'reject' &&
                  idx < rangePointToIndex(this._draftRange.start, this.granularity),
              );

            const isEndpoint =
              rangeState === 'start' ||
              rangeState === 'end' ||
              rangeState === 'single';

            const key = formatRangePointInput(pt, this.granularity);
            const classes = inPreview
              ? `myp-cell ${this.previewClass}`
              : 'myp-cell';

            return html`
              <button
                type="button"
                class=${classes}
                part="cell"
                role="gridcell"
                data-range-key=${key}
                data-range-state=${rangeState || nothing}
                data-range-preview=${inPreview ? 'true' : 'false'}
                data-reverse-hint=${reverseHint ? 'true' : 'false'}
                aria-selected=${isEndpoint ? 'true' : 'false'}
                aria-disabled=${disabled ? 'true' : 'false'}
                @click=${() => {
                  if (!this.dragSelection) this._handleRangeCellPick(pt);
                }}
                @mouseenter=${() => this._handleRangePointerEnter(pt)}
                @focus=${() => {
                  this._focusedRangePoint = pt;
                  this._setHoverPoint(pt);
                }}
                @pointerdown=${() => this._handleRangePointerDown(pt)}
                @pointerenter=${() => this._handleRangePointerEnter(pt)}
                @pointerup=${() => this._handleRangePointerUp(pt)}
              >
                <span class="myp-cell-label">${label}</span>
              </button>
            `;
          })}
        </div>
      </div>
    `;
  }

  private _renderRangePopup(): WarMonthYearPickerTemplateResult {
    const active = this._draftRange ?? this._activeRange();
    const preview =
      this.rangeHoverPreview &&
      this._draftRange?.start &&
      this._draftRange.end === null &&
      this._hoverPoint
        ? this._computePreviewRange(this._draftRange.start, this._hoverPoint)
        : null;
    const displayRange = preview ?? active;
    const spanLen = displayRange
      ? computeInclusiveSpanLength(displayRange, this.granularity)
      : null;

    let limitState: 'ok' | 'under-min' | 'over-max' = 'ok';
    if (spanLen !== null) {
      if (this.minSpan !== null && spanLen < this.minSpan) {
        limitState = 'under-min';
      } else if (this.maxSpan !== null && spanLen > this.maxSpan) {
        limitState = 'over-max';
      }
    }

    const spanText =
      spanLen !== null
        ? this.formatSpanLength
          ? this.formatSpanLength(spanLen, this.granularity, limitState)
          : `${spanLen} ${this.granularity === 'year' ? (spanLen === 1 ? 'year' : 'years') : spanLen === 1 ? 'month' : 'months'}`
        : '';

    const refDate = this.presetReferenceDate ?? this._now();
    const effectivePanels =
      this.panels === 2 && (!this.responsivePanels || this.hostWidth === 0 || this.hostWidth >= 560)
        ? 2
        : 1;

    return html`
      ${this.presets && this.presets.length > 0
        ? html`
            <div class="myp-presets" role="group" aria-label="Range presets">
              ${this.presets.map((p) => {
                const resolved = p.resolve(refDate);
                const isActive = rangeValuesEqual(
                  this._activeRange(),
                  resolved,
                  this.granularity,
                );
                return html`
                  <button
                    type="button"
                    class="myp-preset-btn"
                    data-preset-id=${p.id}
                    aria-pressed=${isActive ? 'true' : 'false'}
                    @click=${() => this.applyPreset(p.id)}
                  >
                    ${p.label}
                  </button>
                `;
              })}
            </div>
          `
        : nothing}
      ${this.showInputs
        ? html`
            <div class="myp-range-inputs">
              <input
                type="text"
                class="myp-range-input"
                data-range-input="start"
                aria-label="Range start"
                aria-invalid=${this._rangeStartError ? 'true' : 'false'}
                placeholder=${this.inputFormat}
                .value=${this._rangeStartInput}
                @input=${(e: Event) => {
                  this._rangeStartInput = (e.target as HTMLInputElement).value;
                  this._rangeStartError = '';
                }}
                @blur=${() => this._handleRangeInputCommit('start')}
                @keydown=${(e: KeyboardEvent) => {
                  if (e.key === 'Enter') this._handleRangeInputCommit('start');
                }}
              />
              <span>–</span>
              <input
                type="text"
                class="myp-range-input"
                data-range-input="end"
                aria-label="Range end"
                aria-invalid=${this._rangeEndError ? 'true' : 'false'}
                placeholder=${this.inputFormat}
                .value=${this._rangeEndInput}
                @input=${(e: Event) => {
                  this._rangeEndInput = (e.target as HTMLInputElement).value;
                  this._rangeEndError = '';
                }}
                @blur=${() => this._handleRangeInputCommit('end')}
                @keydown=${(e: KeyboardEvent) => {
                  if (e.key === 'Enter') this._handleRangeInputCommit('end');
                }}
              />
            </div>
          `
        : nothing}
      <div
        class="myp-panels"
        data-panels=${String(effectivePanels)}
        @pointerup=${(e: PointerEvent) => {
          if (this._dragging && e.target === e.currentTarget) {
            this._handleRangePointerUp(null);
          }
        }}
      >
        ${this._renderRangePanel(0)}
        ${effectivePanels === 2 ? this._renderRangePanel(1) : nothing}
      </div>
      ${this.showSpanLength && spanText
        ? html`
            <div class="myp-range-bar">
              <span
                class="myp-span-indicator"
                data-limit-state=${limitState}
              >
                ${spanText}
              </span>
            </div>
          `
        : nothing}
      <div class="sr-only" role="status" aria-live="polite">
        ${this._liveAnnouncement}
      </div>
    `;
  }

  private _applyModeTransition(
    nextMode: WarMonthYearPickerMode,
    source: WarMonthYearPickerModeSource,
  ): boolean {
    const allowed = this._getAllowedModes();
    if (!allowed.includes(nextMode)) {
      this._emit('war-mode-rejected', {
        requestedMode: nextMode,
        allowedModes: allowed,
      });
      return false;
    }

    const previousMode = this._internalMode;
    if (nextMode === previousMode) return true;

    const proceed = this._emit(
      'war-before-mode-change',
      { previousMode, mode: nextMode, source },
      true,
    );
    if (!proceed) return false;

    this._internalMode = nextMode;
    const nextView = this._defaultViewForMode(nextMode);
    if (this._internalView !== nextView) {
      this._internalView = nextView;
    }
    if (nextMode === 'year') {
      const anchor = this._activeValue()?.year ?? this.viewYear;
      this._pageStartYear = this._computePageStart(anchor, this.yearsPerPage);
    }

    if (source !== 'prop') {
      this._writePersistedMode(nextMode);
    }

    this._emit('war-mode-change', {
      previousMode,
      mode: nextMode,
      source,
    });

    // Apply modeSwitchValueStrategy unless triggered by auto-switch input (which sets the parsed value directly)
    if (source !== 'input') {
      const curVal = this._activeValue();
      if (this.modeSwitchValueStrategy === 'convert') {
        if (curVal) {
          const converted = convertValueToMode(
            curVal,
            nextMode,
            this.viewYear,
            this._fiscalConfig(),
            this.rangeEndInclusive,
          );
          if (converted && !this._isDisabledPeriod(converted)) {
            this._commitSelection(converted, false);
          } else {
            // Converting to a disabled period clears the value (F24)
            this.clear();
          }
        }
      } else if (this.modeSwitchValueStrategy === 'clear') {
        this._pendingValue = null;
        if (!this._isControlledValue()) {
          this._internalValue = null;
        }
        this._lastEmittedRange = null;
        this._syncInputTextFromValue();
        this._emit('war-value-change', {
          value: null,
          range: null,
          mode: nextMode,
        });
      } else if (this.modeSwitchValueStrategy === 'keep-pending') {
        this._pendingValue = curVal;
      }
    }

    return true;
  }

  private _commitSelection(
    nextValue: WarMonthYearPickerValue,
    closeAfter: boolean,
  ): void {
    this._pendingValue = null;
    if (!this._isControlledValue()) {
      this._internalValue = nextValue;
    }
    const range = getPeriodRangeFromValue(nextValue, this.rangeEndInclusive);
    this._lastEmittedRange = range;
    const yr = nextValue.year ?? nextValue.fiscalYear;
    if (yr !== undefined) {
      this.viewYear = yr;
    }
    this._syncInputTextFromValue();
    this._emit('war-value-change', {
      value: nextValue,
      range,
      mode: this._internalMode,
    });
    if (closeAfter && !this.inline) {
      this.hide('select');
    }
  }

  private _stepViewYear(delta: number): void {
    const previousViewYear = this.viewYear;
    const nextYear = previousViewYear + delta;
    if (!this._canNavigateToYear(nextYear)) return;
    this.viewYear = nextYear;
    this._emit('war-view-year-change', {
      viewYear: nextYear,
      previousViewYear,
    });
  }

  private _stepYearPage(deltaPages: number): void {
    const perPage = Math.max(1, this.yearsPerPage);
    const nextStart = this._pageStartYear + deltaPages * perPage;
    if (!this._canNavigateToYearRange(nextStart, nextStart + perPage - 1)) {
      return;
    }
    this._pageStartYear = nextStart;
    this._emit('war-page-change', {
      startYear: nextStart,
      endYear: nextStart + perPage - 1,
      yearsPerPage: perPage,
    });
  }

  private _stepDecadePage(deltaPages: number): void {
    const nextStart = this._decadeStartYear + deltaPages * 100;
    this._decadeStartYear = nextStart;
    this._emit('war-page-change', {
      startYear: nextStart,
      endYear: nextStart + 99,
      yearsPerPage: 100,
    });
  }

  private _canNavigateToYear(year: number): boolean {
    if (this._internalMode === 'month') return false;
    const { minBounds, maxBounds } = this._resolveConstraintBounds();
    if (!minBounds && !maxBounds) return true;
    const yearBounds = {
      start: `${String(year).padStart(4, '0')}-01-01`,
      end: `${String(year).padStart(4, '0')}-12-31`,
    };
    if (minBounds && yearBounds.end < minBounds.start) return false;
    if (maxBounds && yearBounds.start > maxBounds.end) return false;
    return true;
  }

  private _canNavigateToYearRange(startYear: number, endYear: number): boolean {
    const { minBounds, maxBounds } = this._resolveConstraintBounds();
    if (!minBounds && !maxBounds) return true;
    const rangeStart = `${String(startYear).padStart(4, '0')}-01-01`;
    const rangeEnd = `${String(endYear).padStart(4, '0')}-12-31`;
    if (minBounds && rangeEnd < minBounds.start) return false;
    if (maxBounds && rangeStart > maxBounds.end) return false;
    return true;
  }

  private _setView(nextView: WarMonthYearPickerView): void {
    const previousView = this._internalView;
    if (previousView === nextView) return;
    this._internalView = nextView;
    if (nextView === 'year') {
      this._pageStartYear = this._computePageStart(this.viewYear, this.yearsPerPage);
    } else if (nextView === 'decade') {
      this._decadeStartYear = Math.floor(this.viewYear / 100) * 100;
    }
    this._emit('war-view-change', { view: nextView, previousView });
  }

  private _isSpanPartial(startYear: number, endYear: number): boolean {
    const { minBounds, maxBounds } = this._resolveConstraintBounds();
    if (!minBounds && !maxBounds) return false;
    const spanStart = `${String(startYear).padStart(4, '0')}-01-01`;
    const spanEnd = `${String(endYear).padStart(4, '0')}-12-31`;
    const completelyOut =
      (minBounds && spanEnd < minBounds.start) ||
      (maxBounds && spanStart > maxBounds.end);
    if (completelyOut) return false;
    const partialMin = Boolean(minBounds && spanStart < minBounds.start);
    const partialMax = Boolean(maxBounds && spanEnd > maxBounds.end);
    return partialMin || partialMax;
  }

  private _handleDrillUp(): void {
    if (!this.allowDrillUp) return;
    void this.drillUp();
  }

  private _buildCells(): GridCellItem[] {
    const selectedVal = this._pendingValue ? null : this._activeValue();
    const cfg = this._fiscalConfig();
    const todayDate = this._todayDate();
    const todayYear = todayDate.getFullYear();
    const todayMonth = todayDate.getMonth() + 1;
    const selYear = selectedVal?.year ?? selectedVal?.fiscalYear;

    if (this._internalView === 'century') {
      const items: GridCellItem[] = [];
      for (let i = 0; i < 10; i++) {
        const cStart = this._centuryStartYear + i * 100;
        const cEnd = cStart + 99;
        const val = createYearValue(cStart, this.rangeEndInclusive)!;
        items.push({
          label: formatLocaleYearRange(
            cStart,
            cEnd,
            this.locale,
            this.numberingSystem,
          ),
          value: val,
          endYear: cEnd,
          selected:
            selYear !== undefined && selYear >= cStart && selYear <= cEnd,
          isToday:
            this.showToday && todayYear >= cStart && todayYear <= cEnd,
          isPartial: this._isSpanPartial(cStart, cEnd),
          disabled: !this._canNavigateToYearRange(cStart, cEnd),
        });
      }
      return items;
    }

    if (this._internalView === 'decade') {
      const items: GridCellItem[] = [];
      if (this.showAdjacentPeriods) {
        const prevStart = this._decadeStartYear - 10;
        const prevEnd = prevStart + 9;
        items.push({
          label: formatLocaleYearRange(
            prevStart,
            prevEnd,
            this.locale,
            this.numberingSystem,
          ),
          value: createYearValue(prevStart, this.rangeEndInclusive)!,
          endYear: prevEnd,
          selected:
            selYear !== undefined && selYear >= prevStart && selYear <= prevEnd,
          isToday:
            this.showToday && todayYear >= prevStart && todayYear <= prevEnd,
          isPartial: this._isSpanPartial(prevStart, prevEnd),
          isAdjacent: true,
          disabled: !this._canNavigateToYearRange(prevStart, prevEnd),
        });
      }
      for (let i = 0; i < 10; i++) {
        const decadeStart = this._decadeStartYear + i * 10;
        const decadeEnd = decadeStart + 9;
        const val = createYearValue(decadeStart, this.rangeEndInclusive)!;
        items.push({
          label: formatLocaleYearRange(
            decadeStart,
            decadeEnd,
            this.locale,
            this.numberingSystem,
          ),
          value: val,
          endYear: decadeEnd,
          selected:
            selYear !== undefined
              ? selYear >= decadeStart && selYear <= decadeEnd
              : this.viewYear >= decadeStart && this.viewYear <= decadeEnd,
          isToday:
            this.showToday &&
            todayYear >= decadeStart &&
            todayYear <= decadeEnd,
          isPartial: this._isSpanPartial(decadeStart, decadeEnd),
          disabled: !this._canNavigateToYearRange(decadeStart, decadeEnd),
        });
      }
      if (this.showAdjacentPeriods) {
        const nextStart = this._decadeStartYear + 100;
        const nextEnd = nextStart + 9;
        items.push({
          label: formatLocaleYearRange(
            nextStart,
            nextEnd,
            this.locale,
            this.numberingSystem,
          ),
          value: createYearValue(nextStart, this.rangeEndInclusive)!,
          endYear: nextEnd,
          selected:
            selYear !== undefined && selYear >= nextStart && selYear <= nextEnd,
          isToday:
            this.showToday && todayYear >= nextStart && todayYear <= nextEnd,
          isPartial: this._isSpanPartial(nextStart, nextEnd),
          isAdjacent: true,
          disabled: !this._canNavigateToYearRange(nextStart, nextEnd),
        });
      }
      return items;
    }

    if (this._internalView === 'year') {
      const perPage = Math.max(1, this.yearsPerPage);
      const items: GridCellItem[] = [];
      if (this.showAdjacentPeriods) {
        const prevYr = this._pageStartYear - 1;
        const val = createYearValue(prevYr, this.rangeEndInclusive)!;
        items.push({
          label: mypFormatLocaleNumber(prevYr, this.locale, this.numberingSystem),
          value: val,
          selected: selYear === prevYr,
          isToday: this.showToday && todayYear === prevYr,
          isPartial: this._isSpanPartial(prevYr, prevYr),
          isAdjacent: true,
          disabled:
            this._internalMode === 'year' || this.deepestView === 'year'
              ? this._isDisabledPeriod(val)
              : !this._canNavigateToYear(prevYr),
        });
      }
      for (let i = 0; i < perPage; i++) {
        const yr = this._pageStartYear + i;
        const val = createYearValue(yr, this.rangeEndInclusive)!;
        const canNavYr = this._canNavigateToYear(yr);
        if (this.hideOutOfRange && !canNavYr) continue;
        const cbYr = this._evalYearCallback(yr);
        const derivedDis = this._isYearDerivedDisabled(yr);
        const isYearDis =
          cbYr.disabled ||
          derivedDis ||
          (this._internalMode === 'year' || this.deepestView === 'year'
            ? this._isDisabledPeriod(val)
            : !canNavYr);
        const isSelected =
          selYear !== undefined
            ? selYear === yr
            : this._internalMode !== 'year' && this.viewYear === yr;
        items.push({
          label: mypFormatLocaleNumber(yr, this.locale, this.numberingSystem),
          value: val,
          selected: isSelected,
          isToday: this.showToday && todayYear === yr,
          isPartial: this._isSpanPartial(yr, yr),
          disabled: isYearDis,
          cellState: isYearDis
            ? !canNavYr
              ? 'out-of-range'
              : 'disabled'
            : 'available',
          reasonText: cbYr.disabled
            ? (cbYr.reason ?? `Year ${yr} is unavailable`)
            : derivedDis
              ? `No available months in ${yr}`
              : !canNavYr
                ? 'Out of range'
                : null,
        });
      }
      if (this.showAdjacentPeriods) {
        const nextYr = this._pageStartYear + perPage;
        const val = createYearValue(nextYr, this.rangeEndInclusive)!;
        items.push({
          label: mypFormatLocaleNumber(nextYr, this.locale, this.numberingSystem),
          value: val,
          selected: selYear === nextYr,
          isToday: this.showToday && todayYear === nextYr,
          isPartial: this._isSpanPartial(nextYr, nextYr),
          isAdjacent: true,
          disabled:
            this._internalMode === 'year' || this.deepestView === 'year'
              ? this._isDisabledPeriod(val)
              : !this._canNavigateToYear(nextYr),
        });
      }
      return items;
    }

    // Mode-specific primary grid ('month' view)
    switch (this._internalMode) {
      case 'month': {
        return SHORT_MONTH_NAMES.map((_name, idx) => {
          const month = idx + 1;
          const val = createMonthValue(month)!;
          return {
            label: formatLocaleMonth(this.viewYear, month, this.locale, 'short'),
            ariaLabel: formatLocaleMonth(this.viewYear, month, this.locale, 'long'),
            value: val,
            selected: selectedVal?.mode === 'month' && selectedVal.month === month,
            isToday: this.showToday && todayMonth === month,
            disabled: this._isDisabledPeriod(val),
          };
        });
      }
      case 'month-year': {
        return SHORT_MONTH_NAMES.map((_name, idx) => {
          const month = idx + 1;
          const val = createMonthYearValue(
            this.viewYear,
            month,
            this.rangeEndInclusive,
          )!;
          const longMonth = formatLocaleMonth(
            this.viewYear,
            month,
            this.locale,
            'long',
          );
          const yrLabel = mypFormatLocaleNumber(
            this.viewYear,
            this.locale,
            this.numberingSystem,
          );
          const pState = this.getPeriodState({
            year: this.viewYear,
            month,
          });
          const isSelected =
            selectedVal?.mode === 'month-year' &&
            selectedVal.year === this.viewYear &&
            selectedVal.month === month;
          const cellState: WarMonthYearPickerCellState =
            isSelected && (pState.disabled || pState.readOnly)
              ? 'invalid-selected'
              : pState.state;
          return {
            label: formatLocaleMonth(this.viewYear, month, this.locale, 'short'),
            ariaLabel: `${longMonth} ${yrLabel}`,
            value: val,
            selected: isSelected,
            isToday:
              this.showToday &&
              todayYear === this.viewYear &&
              todayMonth === month,
            disabled: pState.disabled,
            readOnly: pState.readOnly,
            cellState,
            reasonText: pState.winningReason,
            periodState: pState,
          };
        });
      }
      case 'quarter': {
        const hints = ['Jan – Mar', 'Apr – Jun', 'Jul – Sep', 'Oct – Dec'];
        return [1, 2, 3, 4].map((q) => {
          const val = createQuarterValue(
            this.viewYear,
            q,
            this.rangeEndInclusive,
          )!;
          return {
            label: `Q${q}`,
            hint: this.showPeriodHints ? hints[q - 1] : undefined,
            value: val,
            selected:
              selectedVal?.mode === 'quarter' &&
              selectedVal.year === this.viewYear &&
              selectedVal.quarter === q,
            disabled: this._isDisabledPeriod(val),
          };
        });
      }
      case 'half-year': {
        const hints = ['Jan – Jun', 'Jul – Dec'];
        return [1, 2].map((h) => {
          const val = createHalfYearValue(
            this.viewYear,
            h,
            this.rangeEndInclusive,
          )!;
          return {
            label: `H${h}`,
            hint: this.showPeriodHints ? hints[h - 1] : undefined,
            value: val,
            selected:
              selectedVal?.mode === 'half-year' &&
              selectedVal.year === this.viewYear &&
              selectedVal.half === h,
            disabled: this._isDisabledPeriod(val),
          };
        });
      }
      case 'fiscal': {
        const count = fiscalPeriodCount(cfg.fiscalGranularity);
        const span =
          cfg.fiscalGranularity === 'quarter'
            ? 3
            : cfg.fiscalGranularity === 'half'
              ? 6
              : 1;
        const { calendarStartYear } = resolveFiscalCalendarYears(
          this.viewYear,
          cfg.fiscalYearStartMonth,
          cfg.fiscalYearNaming,
        );
        const items: GridCellItem[] = [];
        for (let p = 1; p <= count; p++) {
          const val = createFiscalValue(
            this.viewYear,
            p,
            cfg,
            this.rangeEndInclusive,
          )!;
          const startYm = addMonthsToYm(
            calendarStartYear,
            cfg.fiscalYearStartMonth,
            (p - 1) * span,
          );
          const endYm = addMonthsToYm(startYm.year, startYm.month, span - 1);
          const label =
            cfg.fiscalGranularity === 'quarter'
              ? `Q${p}`
              : cfg.fiscalGranularity === 'half'
                ? `H${p}`
                : `P${p}`;
          const hint = this.showPeriodHints
            ? span === 1
              ? SHORT_MONTH_NAMES[startYm.month - 1]
              : `${SHORT_MONTH_NAMES[startYm.month - 1]} – ${SHORT_MONTH_NAMES[endYm.month - 1]}`
            : undefined;
          items.push({
            label,
            hint,
            value: val,
            selected:
              selectedVal?.mode === 'fiscal' &&
              selectedVal.fiscalYear === this.viewYear &&
              selectedVal.fiscalPeriod === p &&
              selectedVal.fiscalGranularity === cfg.fiscalGranularity,
            disabled: this._isDisabledPeriod(val),
          });
        }
        return items;
      }
      default:
        return [];
    }
  }

  private _gridColumns(): number {
    const override =
      this.columnsByView?.[this._internalView] ?? this.columns;
    if (override !== null && override !== undefined) {
      if (Number.isInteger(override) && override >= 1 && override <= 6) {
        return override;
      }
      console.warn(
        `[war-month-year-picker] Invalid columns value (${String(override)}); using default.`,
      );
    }
    if (this._internalView === 'century') return 2;
    if (this._internalView === 'decade') return 2;
    if (this._internalView === 'year') {
      return this.yearsPerPage === 10 ? 2 : this.yearsPerPage % 4 === 0 ? 4 : 3;
    }
    switch (this._internalMode) {
      case 'month':
      case 'month-year':
        return this.monthGridColumns === 3 ||
          this.monthGridColumns === 4 ||
          this.monthGridColumns === 6
          ? this.monthGridColumns
          : 4;
      case 'quarter':
        return this.quarterLayout === '1x4' ? 4 : 2;
      case 'half-year':
        return 2;
      case 'fiscal':
        if (this.fiscalGranularity === 'half') return 2;
        if (this.fiscalGranularity === 'quarter') {
          return this.quarterLayout === '1x4' ? 4 : 2;
        }
        return this.monthGridColumns === 3 ||
          this.monthGridColumns === 4 ||
          this.monthGridColumns === 6
          ? this.monthGridColumns
          : 4;
      default:
        return 4;
    }
  }

  private _syncFocusToSelected(): void {
    const cells = this._buildCells();
    const idx = cells.findIndex((c) => c.selected);
    this._focusedIndex = idx >= 0 ? idx : 0;
  }

  private _focusCell(index: number): void {
    this._focusedIndex = index;
    void this.updateComplete.then(() => {
      const buttons = this.shadowRoot?.querySelectorAll<HTMLButtonElement>('.myp-cell');
      buttons?.[index]?.focus();
    });
  }

  private _handleCellClick(cell: GridCellItem, index: number): void {
    this._focusedIndex = index;
    if (this._availabilityLoading || this._availabilityError) return;
    if (cell.disabled) return;
    if (cell.readOnly) {
      this._emit('war-readonly-activate', {
        year: cell.value.year ?? this.viewYear,
        month: cell.value.month,
        key: cell.value.key,
        reason: cell.reasonText ?? 'Read-only period',
      });
      return;
    }

    if (cell.isAdjacent && cell.value.year !== undefined) {
      const dir =
        cell.value.year <
        (this._internalView === 'decade'
          ? this._decadeStartYear
          : this._pageStartYear)
          ? -1
          : 1;
      this.navigate(dir);
    }

    if (this._internalView === 'century') {
      const startYr = cell.value.year ?? this.viewYear;
      this._decadeStartYear = startYr;
      if (this.deepestView === 'century') {
        this._commitSelection(cell.value, true);
        return;
      }
      void this.drillDown(startYr);
      return;
    }

    if (this._internalView === 'decade') {
      const startYr = cell.value.year ?? this.viewYear;
      this._pageStartYear = this._computePageStart(startYr, this.yearsPerPage);
      if (this.deepestView === 'decade') {
        this._commitSelection(cell.value, true);
        return;
      }
      void this.drillDown(startYr);
      return;
    }

    if (
      this._internalView === 'year' &&
      this._internalMode !== 'year' &&
      this.deepestView !== 'year'
    ) {
      const pickedYear = cell.value.year ?? this.viewYear;
      void this.drillDown(pickedYear);
      return;
    }

    // At deepestView (or year mode): commit value normalized to start of period
    if (
      this.deepestView === 'year' &&
      this._internalMode === 'month-year' &&
      cell.value.year !== undefined
    ) {
      const normalized = createMonthYearValue(
        cell.value.year,
        1,
        this.rangeEndInclusive,
      );
      if (normalized) {
        this._commitSelection(normalized, true);
        return;
      }
    }

    this._commitSelection(cell.value, true);
  }

  private _handleGridKeyDown(event: KeyboardEvent): void {
    const cells = this._buildCells();
    const count = cells.length;
    if (count === 0) return;

    const cols = this._gridColumns();
    const next = this._focusedIndex;

    const move = (delta: number): void => {
      event.preventDefault();
      let candidate = next + delta;
      if (candidate < 0) {
        if (this._internalMode === 'month') {
          candidate = (candidate + count) % count;
        } else if (this._internalView === 'year') {
          this._stepYearPage(-1);
          candidate = count + candidate;
        } else if (this._internalView === 'decade') {
          this._stepDecadePage(-1);
          candidate = count + candidate;
        } else {
          this._stepViewYear(-1);
          candidate = count + candidate;
        }
      } else if (candidate >= count) {
        if (this._internalMode === 'month') {
          candidate = candidate % count;
        } else if (this._internalView === 'year') {
          this._stepYearPage(1);
          candidate = candidate - count;
        } else if (this._internalView === 'decade') {
          this._stepDecadePage(1);
          candidate = candidate - count;
        } else {
          this._stepViewYear(1);
          candidate = candidate - count;
        }
      }
      candidate = Math.max(0, Math.min(count - 1, candidate));
      if (this.skipDisabled) {
        const updatedCells = this._buildCells();
        const stepDir = delta >= 0 ? 1 : -1;
        let tries = 0;
        while (updatedCells[candidate]?.disabled && tries < count) {
          candidate = (candidate + stepDir + count) % count;
          tries++;
        }
      }
      this._focusCell(candidate);
    };

    const isRtl = this._resolvedDir() === 'rtl';

    if (this.keyboardNavigation) {
      const kb = this.keyBindings;
      const clampFocusAfterPage = (): void => {
        const updated = this._buildCells();
        let idx = Math.min(this._focusedIndex, Math.max(0, updated.length - 1));
        if (updated[idx]?.disabled) {
          const enabledIdx = updated.findIndex((c) => !c.disabled);
          if (enabledIdx >= 0) idx = enabledIdx;
        }
        this._focusCell(idx);
      };

      if (
        (kb?.fastPrev && mypMatchesKeyBinding(event, kb.fastPrev)) ||
        (!kb?.fastPrev && event.key === 'PageUp' && event.shiftKey)
      ) {
        event.preventDefault();
        this.navigate('prev', 'fast');
        clampFocusAfterPage();
        return;
      }
      if (
        (kb?.fastNext && mypMatchesKeyBinding(event, kb.fastNext)) ||
        (!kb?.fastNext && event.key === 'PageDown' && event.shiftKey)
      ) {
        event.preventDefault();
        this.navigate('next', 'fast');
        clampFocusAfterPage();
        return;
      }
      if (
        (kb?.prevPage && mypMatchesKeyBinding(event, kb.prevPage)) ||
        (!kb?.prevPage && event.key === 'PageUp' && !event.shiftKey)
      ) {
        event.preventDefault();
        this.navigate('prev', 'step');
        clampFocusAfterPage();
        return;
      }
      if (
        (kb?.nextPage && mypMatchesKeyBinding(event, kb.nextPage)) ||
        (!kb?.nextPage && event.key === 'PageDown' && !event.shiftKey)
      ) {
        event.preventDefault();
        this.navigate('next', 'step');
        clampFocusAfterPage();
        return;
      }
      if (kb?.zoomOut && mypMatchesKeyBinding(event, kb.zoomOut)) {
        event.preventDefault();
        void this.drillUp();
        return;
      }
      if (kb?.zoomIn && mypMatchesKeyBinding(event, kb.zoomIn)) {
        event.preventDefault();
        const focused = cells[this._focusedIndex];
        if (focused && !focused.disabled) {
          void this.drillDown(focused.value.year);
        }
        return;
      }
    }

    switch (event.key) {
      case 'ArrowRight':
        move(isRtl ? -1 : 1);
        break;
      case 'ArrowLeft':
        move(isRtl ? 1 : -1);
        break;
      case 'ArrowDown':
        if (event.ctrlKey) {
          event.preventDefault();
          const focused = cells[this._focusedIndex];
          if (focused && !focused.disabled) {
            void this.drillDown(focused.value.year);
          }
        } else {
          move(cols);
        }
        break;
      case 'ArrowUp':
        if (event.ctrlKey) {
          event.preventDefault();
          void this.drillUp();
        } else {
          move(-cols);
        }
        break;
      case 'Home':
        event.preventDefault();
        if (event.ctrlKey) {
          this._focusCell(0);
        } else {
          const rowStart = Math.floor(this._focusedIndex / cols) * cols;
          this._focusCell(rowStart);
        }
        break;
      case 'End':
        event.preventDefault();
        if (event.ctrlKey) {
          this._focusCell(count - 1);
        } else {
          const rowEnd = Math.min(
            count - 1,
            Math.floor(this._focusedIndex / cols) * cols + cols - 1,
          );
          this._focusCell(rowEnd);
        }
        break;
      case 'Enter':
      case ' ': {
        event.preventDefault();
        const focusedCell = cells[this._focusedIndex];
        if (focusedCell) {
          this._handleCellClick(focusedCell, this._focusedIndex);
        }
        break;
      }
      case 'Escape':
        event.preventDefault();
        if (this._activeReasonText) {
          this._activeReasonText = '';
          this._activeReasonId = '';
          return;
        }
        this.hide('escape');
        this.shadowRoot?.querySelector<HTMLInputElement>('.myp-input')?.focus();
        break;
      default:
        break;
    }
  }

  private _handleInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this._inputText = input.value;
    this._inputInvalid = false;
    this._invalidMessage = '';
  }

  private _commitTypedInput(): void {
    const raw = this._inputText.trim();
    if (!raw) {
      if (this.clearable) {
        this.clear();
      }
      return;
    }

    const allowed = this._getAllowedModes();
    const cfg = this._fiscalConfig();
    const context = {
      mode: this._internalMode,
      allowedModes: allowed,
      viewYear: this.viewYear,
      fiscalYearStartMonth: cfg.fiscalYearStartMonth,
      fiscalGranularity: cfg.fiscalGranularity,
      fiscalYearNaming: cfg.fiscalYearNaming,
      rangeEndInclusive: this.rangeEndInclusive,
      twoDigitYearPivot: this.twoDigitYearPivot,
    };

    let parsed: WarMonthYearPickerValue | null = null;
    let detectedMode: WarMonthYearPickerMode | undefined;

    if (this.parseInput) {
      parsed = this.parseInput(raw, context);
      detectedMode = parsed?.mode;
    } else {
      const result = parseTypedInput(raw, context, this.autoSwitchModeOnInput);
      parsed = result.value;
      detectedMode = result.detectedMode;
    }

    if (!parsed) {
      this._markInvalidInput(raw, 'Unrecognized period format');
      return;
    }

    if (parsed.mode !== this._internalMode) {
      if (!this.autoSwitchModeOnInput || !detectedMode) {
        this._markInvalidInput(
          raw,
          `Input matches mode "${parsed.mode}", expected "${this._internalMode}"`,
        );
        return;
      }
      if (!allowed.includes(detectedMode)) {
        this._markInvalidInput(
          raw,
          `Detected mode "${detectedMode}" is not allowed`,
        );
        return;
      }
      const switched = this._applyModeTransition(detectedMode, 'input');
      if (!switched) {
        this._markInvalidInput(raw, 'Mode change was vetoed');
        return;
      }
    }

    if (parsed.year !== undefined && parsed.month !== undefined) {
      const pState = this.getPeriodState({
        year: parsed.year,
        month: parsed.month,
      });
      if (pState.disabled || pState.readOnly) {
        const code = pState.winningCode ?? 'disabled';
        const reason = pState.winningReason ?? 'Selected period is disabled';
        const isBoundViolation =
          code === 'beforeMin' ||
          code === 'afterMax' ||
          code === 'past' ||
          code === 'future';

        if (this.outOfRangeBehavior === 'clamp' && isBoundViolation) {
          const { minYm, maxYm } = this._effectiveMinMaxYm();
          const bound =
            code === 'beforeMin' || code === 'past' ? minYm : maxYm;
          if (bound) {
            const boundState = this.getPeriodState(bound);
            if (!boundState.disabled && !boundState.readOnly) {
              const clampedVal = createMonthYearValue(
                bound.year,
                bound.month,
                this.rangeEndInclusive,
              );
              if (clampedVal) {
                this._commitSelection(clampedVal, false);
                const mName = formatLocaleMonth(
                  bound.year,
                  bound.month,
                  this.locale,
                  'long',
                );
                this._scheduleNavAnnouncement(
                  `Adjusted to ${mName} ${bound.year}`,
                );
                return;
              }
            } else {
              this._validationCode = boundState.winningCode ?? 'blackout';
              this._validationReason =
                boundState.winningReason ?? 'Clamped period is unavailable';
              this._emit('war-validation-error', {
                valid: false,
                code: this._validationCode,
                reason: this._validationReason,
              });
              this._markInvalidInput(raw, this._validationReason);
              return;
            }
          }
        }

        if (this.outOfRangeBehavior === 'reject') {
          this._syncInputTextFromValue();
          this._emit('war-validation-error', { valid: false, code, reason });
          this._scheduleNavAnnouncement(reason);
          return;
        }

        // 'keepInvalid' (default)
        this._validationCode = code;
        this._validationReason = reason;
        this._emit('war-validation-error', { valid: false, code, reason });
        this._markInvalidInput(raw, reason);
        this._scheduleNavAnnouncement(reason);
        return;
      }
    }

    if (this._isDisabledPeriod(parsed)) {
      this._markInvalidInput(raw, 'Selected period is disabled');
      return;
    }

    this._validationCode = null;
    this._validationReason = null;
    this._commitSelection(parsed, false);
  }

  private _markInvalidInput(raw: string, reason: string): void {
    this._inputInvalid = true;
    this._invalidMessage = reason;
    this._emit('war-invalid-input', { raw, reason });
  }

  private _handleInputKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      if (this.editable) {
        event.preventDefault();
        this._commitTypedInput();
      } else {
        event.preventDefault();
        if (this.open) this.hide('toggle');
        else this.show();
      }
    } else if (event.key === 'Escape' && this.open) {
      event.preventDefault();
      this.hide('escape');
    } else if (event.key === 'ArrowDown' && !this.open) {
      event.preventDefault();
      this.show();
    }
  }

  private _headerTitle(): string {
    const loc = this.locale || 'en-US';
    let periodStart = this.viewYear;
    let periodEnd = this.viewYear;
    if (this._internalView === 'century') {
      periodStart = this._centuryStartYear;
      periodEnd = this._centuryStartYear + 999;
    } else if (this._internalView === 'decade') {
      periodStart = this._decadeStartYear;
      periodEnd = this._decadeStartYear + 99;
    } else if (this._internalView === 'year') {
      periodStart = this._pageStartYear;
      periodEnd = this._pageStartYear + Math.max(1, this.yearsPerPage) - 1;
    }

    if (this.headerFormat) {
      try {
        const formatted = sanitizeHeaderHtml(
          this.headerFormat({
            view: this._internalView,
            periodStart,
            periodEnd,
            locale: loc,
          }),
        );
        if (formatted.length > 0) return formatted;
      } catch (err) {
        console.warn('[war-month-year-picker] headerFormat threw an error; using default header label.', err);
      }
    }

    if (this._internalView === 'century' || this._internalView === 'decade' || this._internalView === 'year') {
      return formatLocaleYearRange(
        periodStart,
        periodEnd,
        this.locale,
        this.numberingSystem,
      );
    }
    if (this._internalMode === 'fiscal') {
      const cfg = this._fiscalConfig();
      const { calendarStartYear, calendarEndYear } = resolveFiscalCalendarYears(
        this.viewYear,
        cfg.fiscalYearStartMonth,
        cfg.fiscalYearNaming,
      );
      if (this.fiscalYearLabelFormatter) {
        return this.fiscalYearLabelFormatter(
          this.viewYear,
          calendarStartYear,
          calendarEndYear,
        );
      }
      return `FY ${this.viewYear}`;
    }
    return mypFormatLocaleNumber(this.viewYear, this.locale, this.numberingSystem);
  }

  private _renderSwitcher(): WarMonthYearPickerTemplateResult | typeof nothing {
    if (!this.showModeSwitcher) return nothing;
    const allowed = this._getAllowedModes();
    return html`
      <div
        class="myp-switcher"
        part="switcher"
        role="group"
        aria-label="Selection mode"
      >
        ${allowed.map((m) => {
          const text = this.modeLabels?.[m] ?? DEFAULT_MODE_LABELS[m];
          const active = m === this._internalMode;
          return html`
            <button
              type="button"
              class="myp-mode-btn"
              data-mode=${m}
              aria-pressed=${active ? 'true' : 'false'}
              @click=${() => this._applyModeTransition(m, 'user')}
            >
              ${text}
            </button>
          `;
        })}
      </div>
    `;
  }

  private _renderNavIcon(
    custom: WarMonthYearPickerIconRenderFn | string | null,
    fallback: string,
  ): WarMonthYearPickerTemplateResult {
    const content = typeof custom === 'function' ? custom() : (custom ?? fallback);
    return html`<span class="myp-nav-icon" aria-hidden="true">${content}</span>`;
  }

  private _renderHeader(): WarMonthYearPickerTemplateResult | typeof nothing {
    if (this._internalMode === 'month' && this._internalView === 'month') {
      return nothing;
    }

    const panelCount = Math.max(1, Math.min(4, Math.floor(this.panels || 1)));
    const isRtl = this._resolvedDir() === 'rtl';
    const onPrev = (): void => {
      this.navigate('prev', 'step');
    };
    const onNext = (): void => {
      this.navigate('next', 'step');
    };
    const onFastPrev = (): void => {
      this.navigate('prev', 'fast');
    };
    const onFastNext = (): void => {
      this.navigate('next', 'fast');
    };

    const stepYears = mypResolveNavStep(
      this._internalView,
      this.navigationStep,
      this.yearsPerPage,
    );
    const fastYears = mypResolveFastNavStep(
      this._internalView,
      this.fastNavStep,
    );

    const prevTargetYear =
      this._internalView === 'month'
        ? this._findNextEnabledYear(this.viewYear, -1, stepYears)
        : null;
    const nextTargetYear =
      this._internalView === 'month'
        ? this._findNextEnabledYear(this.viewYear, 1, stepYears)
        : null;

    const prevDisabled =
      this._internalView === 'month'
        ? prevTargetYear === null || prevTargetYear === this.viewYear
        : this._internalView === 'year'
          ? !this._canNavigateToYearRange(
              this._pageStartYear - stepYears,
              this._pageStartYear - 1,
            )
          : this._internalView === 'decade'
            ? !this._canNavigateToYearRange(
                this._decadeStartYear - stepYears,
                this._decadeStartYear - 1,
              )
            : false;

    const outermostEndYear = this.viewYear + panelCount - 1;
    const nextDisabled =
      this._internalView === 'month'
        ? nextTargetYear === null ||
          nextTargetYear === this.viewYear ||
          !this._canNavigateToYear(outermostEndYear + 1)
        : this._internalView === 'year'
          ? !this._canNavigateToYearRange(
              this._pageStartYear + stepYears,
              this._pageStartYear + stepYears * 2 - 1,
            )
          : this._internalView === 'decade'
            ? !this._canNavigateToYearRange(
                this._decadeStartYear + stepYears,
                this._decadeStartYear + stepYears * 2 - 1,
              )
            : false;

    const fastPrevDisabled = prevDisabled;
    const fastNextDisabled = nextDisabled;

    const atTopmost = broaderView(this._internalView, this.topmostView) === null;
    const canDrill = this.allowDrillUp && this.headerZoom && !atTopmost;
    const title =
      panelCount > 1 && this._internalView === 'month'
        ? formatLocaleYearRange(
            this.viewYear,
            this.viewYear + panelCount - 1,
            this.locale,
            this.numberingSystem,
          )
        : this._headerTitle();

    if (this.headerTemplate) {
      try {
        const ctx: WarMonthYearPickerHeaderTemplateContext = {
          view: this._internalView,
          visibleRange: this.getVisibleRange(),
          title,
          canPrev: !prevDisabled,
          canNext: !nextDisabled,
          canFastPrev: !fastPrevDisabled,
          canFastNext: !fastNextDisabled,
          prev: onPrev,
          next: onNext,
          fastPrev: onFastPrev,
          fastNext: onFastNext,
          zoomOut: () => this._handleDrillUp(),
          today: () => {
            this.goToToday();
          },
        };
        return html`<div class="myp-header" part="header">${this.headerTemplate(ctx)}</div>`;
      } catch (err) {
        console.warn(
          '[war-month-year-picker] headerTemplate threw an error; falling back to default header.',
          err,
        );
      }
    }

    const prevAria = mypFormatNavMessage(
      this.messages?.prevLabel,
      prevTargetYear !== null && this.skipDisabledPages
        ? `Previous available year, ${prevTargetYear}`
        : this.prevLabel,
      {
        year: prevTargetYear ?? this.viewYear - stepYears,
        range: `${this._pageStartYear - stepYears}–${this._pageStartYear - 1}`,
      },
    );
    const nextAria = mypFormatNavMessage(
      this.messages?.nextLabel,
      nextTargetYear !== null && this.skipDisabledPages
        ? `Next available year, ${nextTargetYear}`
        : this.nextLabel,
      {
        year: nextTargetYear ?? this.viewYear + stepYears,
        range: `${this._pageStartYear + stepYears}–${this._pageStartYear + stepYears * 2 - 1}`,
      },
    );
    const fastPrevAria = mypFormatNavMessage(
      this.messages?.fastPrevLabel,
      this.fastPrevLabel === 'Previous fast'
        ? `Back ${fastYears} years`
        : this.fastPrevLabel,
      { year: this.viewYear - fastYears, range: String(fastYears) },
    );
    const fastNextAria = mypFormatNavMessage(
      this.messages?.fastNextLabel,
      this.fastNextLabel === 'Next fast'
        ? `Forward ${fastYears} years`
        : this.fastNextLabel,
      { year: this.viewYear + fastYears, range: String(fastYears) },
    );

    const renderCenter = (): WarMonthYearPickerTemplateResult => {
      if (this.headerMode === 'selects' && this._internalView === 'month') {
        if (this.headerZoom && !this._warnedHeaderModeZoom) {
          this._warnedHeaderModeZoom = true;
          console.warn(
            '[war-month-year-picker] headerZoom is ignored when headerMode is "selects".',
          );
        }
        const { minPoint, maxPoint } = this._rangeBoundsPoints();
        const { years, empty } = mypResolveYearSelectOptions(
          this.yearSelectRange,
          this.yearSelectOrder,
          this._todayDate().getFullYear(),
          minPoint ? minPoint.year : null,
          maxPoint ? maxPoint.year : null,
        );
        return html`
          <div class="myp-header-selects">
            <select
              class="myp-year-select"
              aria-label=${this.messages?.yearSelectLabel ?? 'Year'}
              ?disabled=${empty}
              @change=${(e: Event) => {
                const yr = Number((e.target as HTMLSelectElement).value);
                if (!Number.isInteger(yr)) return;
                const fromYear = this.viewYear;
                const navDetail = {
                  from: { year: fromYear, month: 1 },
                  to: { year: yr, month: 1 },
                  direction: (yr >= fromYear ? 'next' : 'prev') as WarMonthYearPickerNavDirection,
                  kind: 'select' as const,
                  view: this._internalView,
                  viewYear: yr,
                  viewDate: mypFormatYearMonth(yr, 1),
                };
                if (!this._emit('war-navigate', navDetail, true)) return;
                if (this.viewDate === undefined || this.viewDate === null) {
                  this.viewYear = yr;
                  this._pageStartYear = this._computePageStart(yr, this.yearsPerPage);
                }
                this._scheduleNavAnnouncement(`Showing ${yr}`);
                void this.updateComplete.then(() => {
                  if (!this._destroyed) this._emit('war-navigated', navDetail);
                });
              }}
            >
              ${empty
                ? html`<option disabled selected>No years available</option>`
                : years.map(
                    (y) =>
                      html`<option value=${String(y)} ?selected=${y === this.viewYear}>
                        ${mypFormatLocaleNumber(y, this.locale, this.numberingSystem)}
                      </option>`,
                  )}
            </select>
          </div>
        `;
      }

      if (canDrill) {
        return html`
          <button
            type="button"
            class="myp-header-btn"
            data-action="drill-up"
            aria-label=${`Switch to broader view from ${title}`}
            @click=${() => this._handleDrillUp()}
          >
            ${title}
          </button>
        `;
      }
      return html`
        <span
          class="myp-header-title"
          aria-disabled=${atTopmost ? 'true' : nothing}
        >
          ${title}
        </span>
      `;
    };

    return html`
      <div class="myp-header" part="header" data-rtl=${isRtl ? 'true' : 'false'}>
        <div class="myp-nav-group">
          ${this.showFastNav && this.showNavButtons
            ? html`
                <button
                  type="button"
                  class="myp-nav-btn"
                  data-nav="fast-prev"
                  aria-label=${fastPrevAria}
                  aria-disabled=${fastPrevDisabled ? 'true' : nothing}
                  ?disabled=${fastPrevDisabled}
                  @click=${onFastPrev}
                >
                  ${this._renderNavIcon(this.fastPrevIcon, isRtl ? '»' : '«')}
                </button>
              `
            : nothing}
          ${this.showNavButtons
            ? html`
                <button
                  type="button"
                  class="myp-nav-btn"
                  data-nav="prev"
                  aria-label=${prevAria}
                  aria-disabled=${prevDisabled ? 'true' : nothing}
                  ?disabled=${prevDisabled}
                  @click=${onPrev}
                >
                  ${this._renderNavIcon(this.prevIcon, isRtl ? '›' : '‹')}
                </button>
              `
            : nothing}
        </div>
        ${renderCenter()}
        <div class="myp-nav-group">
          ${this.showNavButtons
            ? html`
                <button
                  type="button"
                  class="myp-nav-btn"
                  data-nav="next"
                  aria-label=${nextAria}
                  aria-disabled=${nextDisabled ? 'true' : nothing}
                  ?disabled=${nextDisabled}
                  @click=${onNext}
                >
                  ${this._renderNavIcon(this.nextIcon, isRtl ? '‹' : '›')}
                </button>
              `
            : nothing}
          ${this.showFastNav && this.showNavButtons
            ? html`
                <button
                  type="button"
                  class="myp-nav-btn"
                  data-nav="fast-next"
                  aria-label=${fastNextAria}
                  aria-disabled=${fastNextDisabled ? 'true' : nothing}
                  ?disabled=${fastNextDisabled}
                  @click=${onFastNext}
                >
                  ${this._renderNavIcon(this.fastNextIcon, isRtl ? '«' : '»')}
                </button>
              `
            : nothing}
        </div>
      </div>
    `;
  }

  private _renderTodayFooter(): WarMonthYearPickerTemplateResult | typeof nothing {
    if (!this.showTodayButton) return nothing;
    const today = this._todayDate();
    const yr = today.getFullYear();
    const mo = today.getMonth() + 1;
    const candidate =
      this.deepestView === 'year' || this._internalMode === 'year'
        ? createYearValue(yr, this.rangeEndInclusive)
        : createMonthYearValue(yr, mo, this.rangeEndInclusive);
    const todayDisabled = !candidate || this._isDisabledPeriod(candidate);
    const monthLabel = formatLocaleMonth(yr, mo, this.locale, 'long');
    const btnText =
      this.todayButtonMode === 'select' && this.todayLabel === 'This month'
        ? 'Select this month'
        : this.todayLabel;
    const ariaText =
      this.todayButtonMode === 'select'
        ? `Select this month, ${monthLabel} ${yr}`
        : `Go to this month, ${monthLabel} ${yr}`;

    return html`
      <div class="myp-footer" part="footer">
        <button
          type="button"
          class="myp-today-btn"
          data-action="today"
          aria-label=${ariaText}
          aria-disabled=${todayDisabled ? 'true' : nothing}
          ?disabled=${todayDisabled}
          title=${todayDisabled ? 'Current date is outside allowed range' : nothing}
          @click=${() => {
            this.goToToday();
          }}
        >
          ${btnText}
        </button>
      </div>
    `;
  }

  private _renderYearList(): WarMonthYearPickerTemplateResult {
    const { minPoint, maxPoint } = this._rangeBoundsPoints();
    const minY = minPoint ? minPoint.year : Math.max(1, this.viewYear - 50);
    const maxY = maxPoint ? maxPoint.year : Math.min(9999, this.viewYear + 50);
    const totalYears = Math.max(1, maxY - minY + 1);
    const buf = Math.max(1, this.infiniteBuffer);

    let startY: number;
    let endY: number;
    if (this.virtualize) {
      startY = Math.max(minY, this.viewYear - buf);
      endY = Math.min(maxY, this.viewYear + buf);
    } else {
      startY = Math.max(minY, Math.min(this._infiniteStartYear, this.viewYear - buf));
      endY = Math.min(maxY, Math.max(this._infiniteEndYear, this.viewYear + buf));
    }

    const years: number[] = [];
    for (let y = startY; y <= endY; y++) years.push(y);

    const cols = this._gridColumns();
    const selectedVal = this._activeValue();
    const todayDate = this._todayDate();
    const todayY = todayDate.getFullYear();
    const todayM = todayDate.getMonth() + 1;

    return html`
      <div
        class="myp-year-list"
        role="grid"
        aria-rowcount=${String(totalYears)}
        data-mode=${this.yearListMode}
        data-orientation=${this.pageOrientation}
        data-virtualized=${this.virtualize ? 'true' : 'false'}
        @scroll=${(e: Event) => {
          const el = e.currentTarget as HTMLElement;
          if (this.yearListMode === 'infinite') {
            if (el.scrollTop < 40 && startY > minY) {
              const nextStart = Math.max(minY, startY - buf);
              this._infiniteStartYear = nextStart;
              this._emit('war-load-range', {
                startYear: nextStart,
                endYear: endY,
                direction: 'prev',
              });
              this.requestUpdate();
            } else if (
              el.scrollHeight - el.scrollTop - el.clientHeight < 40 &&
              endY < maxY
            ) {
              const nextEnd = Math.min(maxY, endY + buf);
              this._infiniteEndYear = nextEnd;
              this._emit('war-load-range', {
                startYear: startY,
                endYear: nextEnd,
                direction: 'next',
              });
              this.requestUpdate();
            }
          } else if (this.yearListMode === 'paged') {
            const pageSize =
              this.pageOrientation === 'vertical'
                ? Math.max(1, el.clientHeight)
                : Math.max(1, el.clientWidth);
            const offset =
              this.pageOrientation === 'vertical' ? el.scrollTop : el.scrollLeft;
            const pageIdx = Math.round(offset / pageSize);
            const settledYear = years[Math.max(0, Math.min(years.length - 1, pageIdx))];
            if (settledYear !== undefined && settledYear !== this.viewYear) {
              const fromYear = this.viewYear;
              const navDetail = {
                from: { year: fromYear, month: 1 },
                to: { year: settledYear, month: 1 },
                direction: (settledYear > fromYear ? 'next' : 'prev') as WarMonthYearPickerNavDirection,
                kind: 'scroll' as const,
                view: this._internalView,
                viewYear: settledYear,
                viewDate: mypFormatYearMonth(settledYear, 1),
              };
              if (this._emit('war-navigate', navDetail, true)) {
                this.viewYear = settledYear;
                this._scheduleNavAnnouncement(`Showing ${settledYear}`);
                void this.updateComplete.then(() => {
                  if (!this._destroyed) this._emit('war-navigated', navDetail);
                });
              }
            }
          }
        }}
      >
        ${minPoint && startY <= minPoint.year
          ? html`<div class="myp-end-marker" data-end-marker="start">Start of range (${minPoint.year})</div>`
          : nothing}
        ${years.map((yr) => {
          const rowIndex = yr - minY + 1;
          return html`
            <div
              class="myp-year-block"
              role="row"
              aria-rowindex=${String(rowIndex)}
              data-year-block=${String(yr)}
            >
              <div class="myp-year-sticky">
                ${mypFormatLocaleNumber(yr, this.locale, this.numberingSystem)}
              </div>
              <div class="myp-grid" data-cols=${String(cols)}>
                ${SHORT_MONTH_NAMES.map((_n, idx) => {
                  const m = idx + 1;
                  const val = createMonthYearValue(yr, m, this.rangeEndInclusive)!;
                  const disabled = this._isDisabledPeriod(val);
                  const selected =
                    selectedVal?.year === yr && selectedVal?.month === m;
                  const isToday = this.showToday && todayY === yr && todayM === m;
                  return html`
                    <button
                      type="button"
                      class="myp-cell"
                      part="cell"
                      role="gridcell"
                      data-key=${val.key}
                      data-today=${isToday ? 'true' : nothing}
                      aria-current=${isToday ? 'date' : nothing}
                      aria-selected=${selected ? 'true' : 'false'}
                      aria-disabled=${disabled ? 'true' : 'false'}
                      @click=${() => {
                        if (!disabled) this._commitSelection(val, true);
                      }}
                    >
                      <span class="myp-cell-label">
                        ${formatLocaleMonth(yr, m, this.locale, 'short')}
                      </span>
                    </button>
                  `;
                })}
              </div>
            </div>
          `;
        })}
        ${maxPoint && endY >= maxPoint.year
          ? html`<div class="myp-end-marker" data-end-marker="end">End of range (${maxPoint.year})</div>`
          : nothing}
      </div>
      ${this._renderTodayFooter()}
      <div class="sr-only" role="status" aria-live="polite" aria-atomic="true">
        ${this._liveAnnouncement}
      </div>
    `;
  }

  private _renderMultiPanels(panelCount: number): WarMonthYearPickerTemplateResult {
    const cols = this._gridColumns();
    const selectedVal = this._activeValue();
    const todayDate = this._todayDate();
    const todayY = todayDate.getFullYear();
    const todayM = todayDate.getMonth() + 1;
    const panelYears = Array.from({ length: panelCount }, (_v, i) => this.viewYear + i);

    return html`
      <div class="myp-multi-panels" data-panels=${String(panelCount)}>
        ${panelYears.map(
          (yr, pIdx) => html`
            <div class="myp-panel" data-panel=${String(pIdx)} data-year=${String(yr)}>
              <div class="myp-header-title">
                ${mypFormatLocaleNumber(yr, this.locale, this.numberingSystem)}
              </div>
              <div
                class="myp-grid"
                part="grid"
                role="grid"
                aria-label=${String(yr)}
                data-cols=${String(cols)}
                data-view="month"
                @keydown=${(e: KeyboardEvent) => this._handleGridKeyDown(e)}
                @wheel=${(e: WheelEvent) => this._handleGridWheel(e)}
                @touchstart=${(e: TouchEvent) => this._handleGridTouchStart(e)}
                @touchend=${(e: TouchEvent) => this._handleGridTouchEnd(e)}
              >
                ${SHORT_MONTH_NAMES.map((_n, idx) => {
                  const m = idx + 1;
                  const val = createMonthYearValue(yr, m, this.rangeEndInclusive)!;
                  const disabled = this._isDisabledPeriod(val);
                  const selected =
                    selectedVal?.year === yr && selectedVal?.month === m;
                  const isToday = this.showToday && todayY === yr && todayM === m;
                  return html`
                    <button
                      type="button"
                      class="myp-cell"
                      part="cell"
                      role="gridcell"
                      data-key=${val.key}
                      data-today=${isToday ? 'true' : nothing}
                      aria-current=${isToday ? 'date' : nothing}
                      aria-selected=${selected ? 'true' : 'false'}
                      aria-disabled=${disabled ? 'true' : 'false'}
                      @click=${() => {
                        if (!disabled) this._commitSelection(val, true);
                      }}
                    >
                      <span class="myp-cell-label">
                        ${formatLocaleMonth(yr, m, this.locale, 'short')}
                      </span>
                    </button>
                  `;
                })}
              </div>
            </div>
          `,
        )}
      </div>
      ${this._renderTodayFooter()}
      <div class="sr-only" role="status" aria-live="polite" aria-atomic="true">
        ${this._liveAnnouncement}
      </div>
    `;
  }

  private _renderGrid(): WarMonthYearPickerTemplateResult {
    if (
      (this.yearListMode === 'infinite' || this.yearListMode === 'paged') &&
      this._internalView === 'month'
    ) {
      return this._renderYearList();
    }
    const panelCount = Math.max(1, Math.min(4, Math.floor(this.panels || 1)));
    if (panelCount > 1 && this._internalView === 'month') {
      return this._renderMultiPanels(panelCount);
    }

    const cells = this._buildCells();
    const cols = this._gridColumns();
    const availCount = cells.filter((c) => !c.disabled && !c.readOnly).length;
    const summaryText = this.announceAvailability
      ? mypFormatAvailabilitySummary(
          this.viewYear,
          availCount,
          cells.length,
          this.localeText,
        )
      : '';
    return html`
      ${this._availabilityError
        ? html`
            <div class="myp-availability-error" role="alert">
              <span>${this._availabilityError}</span>
              <button
                type="button"
                class="myp-retry-btn"
                data-action="retry-availability"
                @click=${() => {
                  void this.retryAvailability();
                }}
              >
                Retry
              </button>
            </div>
          `
        : nothing}
      ${summaryText
        ? html`<div id="myp-avail-summary" class="sr-only">${summaryText}</div>`
        : nothing}
      <div
        class="myp-grid"
        part="grid"
        role="grid"
        aria-busy=${this._availabilityLoading ? 'true' : nothing}
        aria-describedby=${summaryText ? 'myp-avail-summary' : nothing}
        data-cols=${String(cols)}
        data-mode=${this._internalMode}
        data-view=${this._internalView}
        data-transition=${this.transition}
        data-slide-dir=${this._lastSlideDir || nothing}
        @keydown=${(e: KeyboardEvent) => this._handleGridKeyDown(e)}
        @wheel=${(e: WheelEvent) => this._handleGridWheel(e)}
        @touchstart=${(e: TouchEvent) => this._handleGridTouchStart(e)}
        @touchend=${(e: TouchEvent) => this._handleGridTouchEnd(e)}
      >
        ${cells.map((cell, index) => {
          const ctx: WarMonthYearPickerViewCellContext = {
            view: this._internalView,
            period: {
              year: cell.value.year ?? this.viewYear,
              ...(cell.value.month !== undefined
                ? { month: cell.value.month }
                : {}),
              ...(cell.endYear !== undefined ? { endYear: cell.endYear } : {}),
            },
            label: cell.label,
            isDisabled: cell.disabled,
            isSelected: cell.selected,
            isToday: Boolean(cell.isToday),
            isPartial: Boolean(cell.isPartial),
            isAdjacent: Boolean(cell.isAdjacent),
          };
          const extraClass = this.cellClass ? this.cellClass(ctx) : '';
          const className = extraClass ? `myp-cell ${extraClass}` : 'myp-cell';
          const reasonId =
            this.showDisabledReason && cell.reasonText
              ? `myp-reason-${cell.value.key}`
              : '';
          const setReason = (): void => {
            if (this.showDisabledReason && cell.reasonText) {
              this._activeReasonText = cell.reasonText;
              this._activeReasonId = reasonId;
            } else {
              this._activeReasonText = '';
              this._activeReasonId = '';
            }
          };
          return html`
            <button
              type="button"
              class=${className}
              part="cell"
              role="gridcell"
              tabindex=${index === this._focusedIndex ? '0' : '-1'}
              data-key=${cell.value.key}
              data-state=${cell.cellState ?? (cell.disabled ? 'disabled' : 'available')}
              data-today=${cell.isToday ? 'true' : nothing}
              data-partial=${cell.isPartial ? 'true' : nothing}
              data-adjacent=${cell.isAdjacent ? 'true' : nothing}
              aria-label=${cell.ariaLabel ?? nothing}
              aria-current=${cell.isToday ? 'date' : nothing}
              aria-selected=${cell.selected ? 'true' : 'false'}
              aria-disabled=${cell.disabled ? 'true' : 'false'}
              aria-readonly=${cell.readOnly ? 'true' : nothing}
              aria-describedby=${reasonId || nothing}
              @focus=${setReason}
              @mouseenter=${setReason}
              @click=${() => this._handleCellClick(cell, index)}
            >
              ${this.cellTemplate
                ? this.cellTemplate(ctx)
                : html`
                    <span class="myp-cell-label">${cell.label}</span>
                    ${cell.cellState === 'read-only'
                      ? html`<span class="myp-cell-state-cue" aria-hidden="true">🔒</span>`
                      : cell.cellState === 'blackout'
                        ? html`<span class="myp-cell-state-cue" aria-hidden="true">⊘</span>`
                        : nothing}
                    ${cell.hint
                      ? html`<span class="myp-cell-hint">${cell.hint}</span>`
                      : nothing}
                  `}
            </button>
          `;
        })}
      </div>
      ${this.showDisabledReason && this._activeReasonText
        ? html`
            <div
              id=${this._activeReasonId || 'myp-reason-tooltip'}
              class="myp-reason-tooltip"
              role="tooltip"
            >
              ${this._activeReasonText}
            </div>
          `
        : nothing}
      ${this._renderTodayFooter()}
      <div class="sr-only" role="status" aria-live="polite" aria-atomic="true">
        ${this._liveAnnouncement}
      </div>
    `;
  }

  protected override render(): WarMonthYearPickerTemplateResult {
    const activeVal = this._activeValue();
    const showClear = this.clearable && activeVal !== null && !this.disabled && !this.readOnly;
    const showPopup = this.inline || this.open;
    const ariaValLabel = activeVal
      ? formatPickerDisplayValue(
          activeVal,
          this.fiscalYearLabelFormatter,
          this._fiscalConfig(),
        )
      : '';

    const resolvedDir = this._resolvedDir();
    return html`
      <div
        class="kit myp-root"
        lang=${this.locale || nothing}
        dir=${resolvedDir}
      >
        ${this.inline
          ? nothing
          : this.selectionMode === 'multiple'
            ? this._renderMultiControl()
            : html`
              <div
                class="myp-control"
                part="control"
                data-invalid=${this._inputInvalid ? 'true' : 'false'}
              >
                <input
                  class="myp-input"
                  part="input"
                  type="text"
                  role="combobox"
                  aria-label=${this.label || 'Month and year picker'}
                  aria-expanded=${this.open ? 'true' : 'false'}
                  aria-invalid=${this._inputInvalid ? 'true' : 'false'}
                  aria-required=${this.required ? 'true' : nothing}
                  aria-describedby=${this._inputInvalid && this._invalidMessage ? 'myp-error-msg' : nothing}
                  aria-valuetext=${ariaValLabel}
                  data-editable=${this.editable ? 'true' : 'false'}
                  .value=${this._inputText}
                  placeholder=${this.placeholder}
                  ?readonly=${!this.editable || this.readOnly}
                  ?disabled=${this.disabled}
                  ?required=${this.required}
                  @click=${() => {
                    if (!this.open && !this.disabled && !this.readOnly) {
                      this.show();
                    }
                  }}
                  @input=${(e: Event) => this._handleInputChange(e)}
                  @blur=${() => {
                    if (this.editable) this._commitTypedInput();
                  }}
                  @keydown=${(e: KeyboardEvent) => this._handleInputKeyDown(e)}
                />
                ${showClear
                  ? html`
                      <button
                        type="button"
                        class="myp-icon-btn"
                        data-action="clear"
                        aria-label="Clear selection"
                        @click=${() => this.clear()}
                      >
                        &times;
                      </button>
                    `
                  : nothing}
                <button
                  type="button"
                  class="myp-icon-btn"
                  data-action="toggle"
                  aria-label=${this.open ? 'Close picker' : 'Open picker'}
                  ?disabled=${this.disabled || this.readOnly}
                  @click=${() => {
                    if (this.open) this.hide('toggle');
                    else this.show();
                  }}
                >
                  ▾
                </button>
              </div>
            `}
        ${this._inputInvalid && this._invalidMessage
          ? html`<div id="myp-error-msg" class="myp-error" role="alert">${this._invalidMessage}</div>`
          : nothing}
        ${showPopup
          ? html`
              <div
                class="myp-popup"
                part="popup"
                data-inline=${this.inline ? 'true' : 'false'}
                data-range-invalid=${this._rangeInvalid ? 'true' : 'false'}
              >
                ${this.selectionMode === 'range'
                  ? this._renderRangePopup()
                  : this.selectionMode === 'multiple'
                    ? this._renderMultiPopup()
                    : html`
                      ${this.modeSwitcherPosition === 'top'
                        ? this._renderSwitcher()
                        : nothing}
                      ${this._renderHeader()}
                      ${this._renderGrid()}
                      ${this.modeSwitcherPosition === 'bottom'
                        ? this._renderSwitcher()
                        : nothing}
                    `}
              </div>
            `
          : nothing}
      </div>
    `;
  }
}

defineWarElement('month-year-picker', WarMonthYearPicker);

declare global {
  interface HTMLElementTagNameMap {
    'war-month-year-picker': WarMonthYearPicker;
  }
}
