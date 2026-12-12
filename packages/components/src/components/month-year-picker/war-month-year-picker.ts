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

interface GridCellItem {
  label: string;
  hint?: string;
  value: WarMonthYearPickerValue;
  selected: boolean;
  disabled: boolean;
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
  declare panels: 1 | 2;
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

  private _mounted = false;
  private _pendingValue: WarMonthYearPickerValue | null = null;
  private _lastEmittedRange: WarMonthYearPickerPeriodRange | null = null;
  private _suppressPropModeChange = false;
  private _warnedMinMaxInverted = false;
  private _warnedMonthOnlyLimits = false;
  private _warnedSpanInverted = false;
  private _lastAnnouncement = '';
  private _dragMoved = false;
  private _dragOrigin: WarMonthYearPickerRangePoint | null = null;
  private _focusedRangePoint: WarMonthYearPickerRangePoint | null = null;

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
      this._internalView = this.view ?? this._defaultViewForMode(initialMode);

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
      this._decadeStartYear = Math.floor(this.viewYear / 100) * 100;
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
      this._internalView = this.view;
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
      this._internalRange = null;
      this._draftRange = null;
      this._hoverPoint = null;
      this._rangeInvalid = false;
      this._syncRangeInputsFromValue();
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
    this._inputInvalid = false;
    this._invalidMessage = '';
  }

  private _resolveConstraintBounds(): {
    minBounds: { start: string; end: string } | null;
    maxBounds: { start: string; end: string } | null;
  } {
    const cfg = this._fiscalConfig();
    const minVal = this.minPeriod
      ? normalizeValueInput(this.minPeriod, 'month-year', cfg, true).value
      : null;
    const maxVal = this.maxPeriod
      ? normalizeValueInput(this.maxPeriod, 'month-year', cfg, true).value
      : null;
    const minBounds = getInclusiveBounds(minVal);
    const maxBounds = getInclusiveBounds(maxVal);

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

    if (
      minBounds &&
      maxBounds &&
      minBounds.start > maxBounds.end &&
      !this._warnedMinMaxInverted
    ) {
      this._warnedMinMaxInverted = true;
      console.error(
        '[war-month-year-picker] minPeriod is later than maxPeriod; all periods are disabled.',
      );
    }

    return { minBounds, maxBounds };
  }

  private _isDisabledPeriod(candidate: WarMonthYearPickerValue): boolean {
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
    this.open = false;
    this._emit('war-close', { reason });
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
    if (this.panelNavigation === 'linked' || this.panels === 1) {
      const nextLeft = this.viewYear + delta;
      if (!this._canNavigateToYear(nextLeft)) return;
      this.viewYear = nextLeft;
      this._rightPanelYear = nextLeft + 1;
      this._emit('war-panel-view-change', { panelIndex, period: nextLeft });
    } else if (panelIndex === 0) {
      const nextLeft = this.viewYear + delta;
      if (nextLeft >= this._rightPanelYear) return;
      if (!this._canNavigateToYear(nextLeft)) return;
      this.viewYear = nextLeft;
      this._emit('war-panel-view-change', { panelIndex: 0, period: nextLeft });
    } else {
      const nextRight = this._rightPanelYear + delta;
      if (nextRight <= this.viewYear) return;
      if (!this._canNavigateToYear(nextRight)) return;
      this._rightPanelYear = nextRight;
      this._emit('war-panel-view-change', { panelIndex: 1, period: nextRight });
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

  private _handleDrillUp(): void {
    if (!this.allowDrillUp) return;
    if (this._internalView === 'month' && this._internalMode !== 'month') {
      this._setView('year');
    } else if (this._internalView === 'year') {
      this._setView('decade');
    }
  }

  private _buildCells(): GridCellItem[] {
    const selectedVal = this._pendingValue ? null : this._activeValue();
    const cfg = this._fiscalConfig();

    if (this._internalView === 'decade') {
      const items: GridCellItem[] = [];
      for (let i = 0; i < 10; i++) {
        const decadeStart = this._decadeStartYear + i * 10;
        const decadeEnd = decadeStart + 9;
        const val = createYearValue(decadeStart, this.rangeEndInclusive)!;
        items.push({
          label: `${decadeStart}–${decadeEnd}`,
          value: val,
          selected:
            this.viewYear >= decadeStart && this.viewYear <= decadeEnd,
          disabled: !this._canNavigateToYearRange(decadeStart, decadeEnd),
        });
      }
      return items;
    }

    if (this._internalView === 'year') {
      const perPage = Math.max(1, this.yearsPerPage);
      const items: GridCellItem[] = [];
      for (let i = 0; i < perPage; i++) {
        const yr = this._pageStartYear + i;
        const val = createYearValue(yr, this.rangeEndInclusive)!;
        const isSelected =
          this._internalMode === 'year'
            ? selectedVal?.mode === 'year' && selectedVal.year === yr
            : this.viewYear === yr;
        items.push({
          label: String(yr),
          value: val,
          selected: isSelected,
          disabled:
            this._internalMode === 'year'
              ? this._isDisabledPeriod(val)
              : !this._canNavigateToYear(yr),
        });
      }
      return items;
    }

    // Mode-specific primary grid ('month' view)
    switch (this._internalMode) {
      case 'month': {
        return SHORT_MONTH_NAMES.map((name, idx) => {
          const month = idx + 1;
          const val = createMonthValue(month)!;
          return {
            label: name,
            value: val,
            selected: selectedVal?.mode === 'month' && selectedVal.month === month,
            disabled: this._isDisabledPeriod(val),
          };
        });
      }
      case 'month-year': {
        return SHORT_MONTH_NAMES.map((name, idx) => {
          const month = idx + 1;
          const val = createMonthYearValue(
            this.viewYear,
            month,
            this.rangeEndInclusive,
          )!;
          return {
            label: name,
            value: val,
            selected:
              selectedVal?.mode === 'month-year' &&
              selectedVal.year === this.viewYear &&
              selectedVal.month === month,
            disabled: this._isDisabledPeriod(val),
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
    if (cell.disabled) return;

    if (this._internalView === 'decade') {
      const startYr = cell.value.year ?? this.viewYear;
      this.viewYear = startYr;
      this._pageStartYear = this._computePageStart(startYr, this.yearsPerPage);
      this._setView('year');
      return;
    }

    if (this._internalView === 'year' && this._internalMode !== 'year') {
      const pickedYear = cell.value.year ?? this.viewYear;
      const previousViewYear = this.viewYear;
      this.viewYear = pickedYear;
      if (pickedYear !== previousViewYear) {
        this._emit('war-view-year-change', {
          viewYear: pickedYear,
          previousViewYear,
        });
      }
      this._setView('month');
      return;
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

    switch (event.key) {
      case 'ArrowRight':
        move(1);
        break;
      case 'ArrowLeft':
        move(-1);
        break;
      case 'ArrowDown':
        move(cols);
        break;
      case 'ArrowUp':
        move(-cols);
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

    if (this._isDisabledPeriod(parsed)) {
      this._markInvalidInput(raw, 'Selected period is disabled');
      return;
    }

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
    if (this._internalView === 'decade') {
      return `${this._decadeStartYear}–${this._decadeStartYear + 99}`;
    }
    if (this._internalView === 'year') {
      const end = this._pageStartYear + Math.max(1, this.yearsPerPage) - 1;
      return `${this._pageStartYear}–${end}`;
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
    return String(this.viewYear);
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

  private _renderHeader(): WarMonthYearPickerTemplateResult | typeof nothing {
    if (this._internalMode === 'month' && this._internalView === 'month') {
      return nothing;
    }

    const onPrev = (): void => {
      if (this._internalView === 'decade') this._stepDecadePage(-1);
      else if (this._internalView === 'year') this._stepYearPage(-1);
      else this._stepViewYear(-1);
    };
    const onNext = (): void => {
      if (this._internalView === 'decade') this._stepDecadePage(1);
      else if (this._internalView === 'year') this._stepYearPage(1);
      else this._stepViewYear(1);
    };

    const prevDisabled =
      this._internalView === 'month'
        ? !this._canNavigateToYear(this.viewYear - 1)
        : this._internalView === 'year'
          ? !this._canNavigateToYearRange(
              this._pageStartYear - Math.max(1, this.yearsPerPage),
              this._pageStartYear - 1,
            )
          : false;
    const nextDisabled =
      this._internalView === 'month'
        ? !this._canNavigateToYear(this.viewYear + 1)
        : this._internalView === 'year'
          ? !this._canNavigateToYearRange(
              this._pageStartYear + Math.max(1, this.yearsPerPage),
              this._pageStartYear + Math.max(1, this.yearsPerPage) * 2 - 1,
            )
          : false;

    const canDrill =
      this.allowDrillUp && this._internalView !== 'decade';

    return html`
      <div class="myp-header" part="header">
        <button
          type="button"
          class="myp-nav-btn"
          data-nav="prev"
          aria-label="Previous"
          ?disabled=${prevDisabled}
          @click=${onPrev}
        >
          &lsaquo;
        </button>
        ${canDrill
          ? html`
              <button
                type="button"
                class="myp-header-btn"
                data-action="drill-up"
                @click=${() => this._handleDrillUp()}
              >
                ${this._headerTitle()}
              </button>
            `
          : html`
              <span class="myp-header-title">${this._headerTitle()}</span>
            `}
        <button
          type="button"
          class="myp-nav-btn"
          data-nav="next"
          aria-label="Next"
          ?disabled=${nextDisabled}
          @click=${onNext}
        >
          &rsaquo;
        </button>
      </div>
    `;
  }

  private _renderGrid(): WarMonthYearPickerTemplateResult {
    const cells = this._buildCells();
    const cols = this._gridColumns();
    return html`
      <div
        class="myp-grid"
        part="grid"
        role="grid"
        data-cols=${String(cols)}
        data-mode=${this._internalMode}
        data-view=${this._internalView}
        @keydown=${(e: KeyboardEvent) => this._handleGridKeyDown(e)}
      >
        ${cells.map(
          (cell, index) => html`
            <button
              type="button"
              class="myp-cell"
              part="cell"
              role="gridcell"
              tabindex=${index === this._focusedIndex ? '0' : '-1'}
              data-key=${cell.value.key}
              aria-selected=${cell.selected ? 'true' : 'false'}
              aria-disabled=${cell.disabled ? 'true' : 'false'}
              @click=${() => this._handleCellClick(cell, index)}
            >
              <span class="myp-cell-label">${cell.label}</span>
              ${cell.hint
                ? html`<span class="myp-cell-hint">${cell.hint}</span>`
                : nothing}
            </button>
          `,
        )}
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

    return html`
      <div class="kit myp-root">
        ${this.inline
          ? nothing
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
          ? html`<div class="myp-error" role="alert">${this._invalidMessage}</div>`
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
