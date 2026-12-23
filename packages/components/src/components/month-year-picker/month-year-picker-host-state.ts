import type { WarMonthYearPickerPeriodRange, WarMonthYearPickerValue, WarMonthYearPickerView } from './month-year-picker-model.js';
import type { WarMonthYearPickerRangePoint } from './month-year-picker-range.js';
import type { WarMonthYearPickerMultiValueItem } from './month-year-picker-multi.js';
import type { CompiledBlackouts, WarMonthYearPickerBlackoutEntry } from './month-year-picker-constraints.js';

/** Private fields of WarMonthYearPicker. */
export interface MonthYearPickerHostState {
  _mounted: boolean;
  _pendingValue: WarMonthYearPickerValue | null;
  _lastEmittedRange: WarMonthYearPickerPeriodRange | null;
  _suppressPropModeChange: boolean;
  _warnedMinMaxInverted: boolean;
  _warnedMonthOnlyLimits: boolean;
  _warnedSpanInverted: boolean;
  _warnedMinMaxMulti: boolean;
  _lastAnnouncement: string;
  _dragMoved: boolean;
  _dragOrigin: WarMonthYearPickerRangePoint | null;
  _focusedRangePoint: WarMonthYearPickerRangePoint | null;
  _multiAnchor: WarMonthYearPickerMultiValueItem | null;
  _multiOrderLog: string[];
  _initialMultiSnapshot: WarMonthYearPickerMultiValueItem[];
  _wasMaxReached: boolean;
  _rememberedChildByView: Map<WarMonthYearPickerView, number>;
  _lastClosedView: WarMonthYearPickerView | null;
  _lastClosedYear: number | null;
  _valueChangedWhileClosed: boolean;
  _transitionTimer: number | null;
  _transitionResolve: ((v: boolean) => void) | null;
  _transitionFrom: WarMonthYearPickerView | null;
  _transitionTo: WarMonthYearPickerView | null;
  _transitionQueue: { view: WarMonthYearPickerView; resolve: (v: boolean) => void; }[];
  _destroyed: boolean;
  _navAnnounceTimer: number | null;
  _wheelCooldown: number;
  _touchStartX: number | null;
  _touchStartY: number | null;
  _infiniteStartYear: number;
  _infiniteEndYear: number;
  _warnedHeaderModeZoom: boolean;
  _compiledBlackouts: CompiledBlackouts;
  _compiledBlackoutsSrc: WarMonthYearPickerBlackoutEntry[] | null;
  _availabilityData: Map<number, Map<number, string>>;
  _availabilityAbort: AbortController | null;
  _availabilitySeq: number;
  _availabilityTimer: number | null;
  _prevDisabledSnapshot: Set<string>;
}
