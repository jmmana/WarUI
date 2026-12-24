import type { WarMonthYearPickerTemplateResult } from './month-year-picker-model.js';
import type {
  WarMonthYearPickerConstraintCode,
  CompiledBlackouts,
  WarMonthYearPickerBlackoutEntry,
} from './month-year-picker-constraints.js';
import type {
  WarMonthYearPickerMode,
  WarMonthYearPickerValue,
  WarMonthYearPickerView,
  WarMonthYearPickerPeriodRange,
} from './month-year-picker-model.js';
import type {
  WarMonthYearPickerRangeValue,
  WarMonthYearPickerRangePoint,
} from './month-year-picker-range.js';
import type { WarMonthYearPickerMultiValueItem } from './month-year-picker-multi.js';
import { MonthYearPickerConstraintPropertiesBase } from './month-year-picker-base-constraint-properties.js';

/** Holds the private selection, draft, transition, drag, warning and availability state of the month-year picker. */
export abstract class MonthYearPickerInternalStateBase extends MonthYearPickerConstraintPropertiesBase {
  static override properties = {
    ...MonthYearPickerConstraintPropertiesBase.properties,
    _availabilityError: { state: true },
    _isFormDisabled: { state: true },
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

  declare _availabilityError: string | null;

  declare _activeReasonText: string | WarMonthYearPickerTemplateResult;

  declare _activeReasonId: string;

  declare _validationCode:
    WarMonthYearPickerConstraintCode | 'valueMissing' | null;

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

  protected _mounted = false;

  protected _pendingValue: WarMonthYearPickerValue | null = null;

  protected _lastEmittedRange: WarMonthYearPickerPeriodRange | null = null;

  protected _suppressPropModeChange = false;

  protected _warnedMinMaxInverted = false;

  protected _warnedMonthOnlyLimits = false;

  protected _warnedSpanInverted = false;

  protected _warnedMinMaxMulti = false;

  protected _lastAnnouncement = '';

  protected _dragMoved = false;

  protected _dragOrigin: WarMonthYearPickerRangePoint | null = null;

  protected _focusedRangePoint: WarMonthYearPickerRangePoint | null = null;

  protected _multiAnchor: WarMonthYearPickerMultiValueItem | null = null;

  protected _multiOrderLog: string[] = [];

  protected _initialMultiSnapshot: WarMonthYearPickerMultiValueItem[] = [];

  protected _wasMaxReached = false;

  protected _rememberedChildByView = new Map<WarMonthYearPickerView, number>();

  protected _lastClosedView: WarMonthYearPickerView | null = null;

  protected _lastClosedYear: number | null = null;

  protected _valueChangedWhileClosed = false;

  protected _transitionTimer: ReturnType<typeof setTimeout> | null = null;

  protected _transitionResolve: ((v: boolean) => void) | null = null;

  protected _transitionFrom: WarMonthYearPickerView | null = null;

  protected _transitionTo: WarMonthYearPickerView | null = null;

  protected _transitionQueue: Array<{
    view: WarMonthYearPickerView;
    resolve: (v: boolean) => void;
  }> = [];

  protected _destroyed = false;

  protected _navAnnounceTimer: ReturnType<typeof setTimeout> | null = null;

  protected _wheelCooldown = 0;

  protected _touchStartX: number | null = null;

  protected _touchStartY: number | null = null;

  protected _infiniteStartYear = 0;

  protected _infiniteEndYear = 0;

  protected _warnedHeaderModeZoom = false;

  protected _compiledBlackouts: CompiledBlackouts = {
    exact: new Map(),
    ranges: [],
  };

  protected _compiledBlackoutsSrc: WarMonthYearPickerBlackoutEntry[] | null =
    null;

  protected _availabilityData = new Map<number, Map<number, string>>();

  protected _availabilityAbort: AbortController | null = null;

  protected _availabilitySeq = 0;

  protected _availabilityTimer: ReturnType<typeof setTimeout> | null = null;

  protected _prevDisabledSnapshot = new Set<string>();

  protected _snapshotYear: number | null = null;

  /** Set by the owning form or fieldset, apart from `disabled`. */
  declare _isFormDisabled: boolean;

  constructor() {
    super();
    this._availabilityError = null;
    this._isFormDisabled = false;
    this._activeReasonText = '';
    this._activeReasonId = '';
    this._validationCode = null;
    this._validationReason = null;
    this._internalMode = 'month-year';
    this._internalValue = null;
    this._internalView = 'month';
    this._focusedIndex = 0;
    this._inputText = '';
    this._inputInvalid = false;
    this._invalidMessage = '';
    this._internalRange = null;
    this._draftRange = null;
    this._hoverPoint = null;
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
    this._transitioning = false;
    this._lastSlideDir = '';
  }
}
