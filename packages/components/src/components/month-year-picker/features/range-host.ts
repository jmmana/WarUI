/** MonthYearPicker range popup: internal host contract used by the range renderers. */
import type {
  WarMonthYearPickerRangePoint,
  WarMonthYearPickerRangeValue,
} from '../month-year-picker-range.js';
import type { WarMonthYearPicker } from '../war-month-year-picker.js';

export interface RangeHost {
  readonly hostWidth: number;
  _pageStartYear: number;
  _rightPageStartYear: number;
  _rightPanelYear: number;
  _draftRange: WarMonthYearPickerRangeValue | null;
  _hoverPoint: WarMonthYearPickerRangePoint | null;
  _focusedRangePoint: WarMonthYearPickerRangePoint | null;
  _dragging: boolean;
  _rangeStartInput: string;
  _rangeEndInput: string;
  _rangeStartError: string;
  _rangeEndError: string;
  _liveAnnouncement: string;
  _now(): Date;
  _activeRange(): WarMonthYearPickerRangeValue | null;
  _computePreviewRange(
    start: WarMonthYearPickerRangePoint,
    hover: WarMonthYearPickerRangePoint,
  ): WarMonthYearPickerRangeValue;
  _rangeBoundsPoints(): {
    minPoint: WarMonthYearPickerRangePoint | null;
    maxPoint: WarMonthYearPickerRangePoint | null;
  };
  _gridColumns(): number;
  _canNavigateToYearRange(start: number, end: number): boolean;
  _canNavigateToYear(year: number): boolean;
  _handlePanelNav(panelIndex: number, delta: -1 | 1): void;
  _handleRangeGridKeyDown(event: KeyboardEvent, panelIndex: number): void;
  _setHoverPoint(pt: WarMonthYearPickerRangePoint | null): void;
  _isRangePointDisabled(pt: WarMonthYearPickerRangePoint): boolean;
  _handleRangeCellPick(pt: WarMonthYearPickerRangePoint): void;
  _handleRangePointerEnter(pt: WarMonthYearPickerRangePoint): void;
  _handleRangePointerDown(pt: WarMonthYearPickerRangePoint): void;
  _handleRangePointerUp(pt: WarMonthYearPickerRangePoint | null): void;
  _handleRangeInputCommit(which: 'start' | 'end'): void;
}

/** Cast the picker to its internal range host contract. */
export const internal = (host: WarMonthYearPicker) =>
  host as unknown as RangeHost;
