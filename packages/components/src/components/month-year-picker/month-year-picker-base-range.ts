import { getActiveRange, getRangeBoundsPoints, _isRangePointDisabled, getRangeValue, isRangeValid, closeRange } from './month-year-picker-range-state.js';
import { getMonthYearPickerHost } from './month-year-picker-host.js';
import type {
  WarMonthYearPickerRangeValue,
  WarMonthYearPickerRangePoint,
  WarMonthYearPickerRangeEndpoint,
} from './month-year-picker-range.js';
import { setRange, applyOpenRange, focusEndpoint, applyPreset } from './month-year-picker-range-commit.js';
import type * as RangeKeys from './month-year-picker-range-keyboard-input.js';
import type * as RangeDraft from './month-year-picker-range-draft.js';
import type * as RangeDrag from './month-year-picker-range-drag.js';
import type * as RangeHover from './month-year-picker-range-hover.js';
import { MonthYearPickerMultiBase } from './month-year-picker-base-multi.js';

/** Holds the range selection, preview, panel navigation and pointer handling of the month-year picker. */
export abstract class MonthYearPickerRangeBase extends MonthYearPickerMultiBase {

  protected _activeRange(): WarMonthYearPickerRangeValue | null {
    return getActiveRange(getMonthYearPickerHost(this));
  }

  protected _rangeBoundsPoints(): {
    minPoint: WarMonthYearPickerRangePoint | null;
    maxPoint: WarMonthYearPickerRangePoint | null;
  } {
    return getRangeBoundsPoints(getMonthYearPickerHost(this));
  }

  protected _isRangePointDisabled(pt: WarMonthYearPickerRangePoint): boolean {
    return _isRangePointDisabled(getMonthYearPickerHost(this), pt);
  }

  /** Returns the current committed (or in-progress) range value. */
  getRangeValue(): WarMonthYearPickerRangeValue | null {
    return getRangeValue(getMonthYearPickerHost(this));
  }

  /** Returns true if the supplied range satisfies span limits, bounds, and disabled-month rules. */
  isRangeValid(range: WarMonthYearPickerRangeValue): boolean {
    return isRangeValid(getMonthYearPickerHost(this), range);
  }

  /** Clears the current range selection and resets to idle. */
  clearRange(): void {
    closeRange(getMonthYearPickerHost(this));
  }

  /** Validates and commits a range programmatically. Returns false if invalid. */
  setRange(range: WarMonthYearPickerRangeValue | null): boolean {
    return setRange(getMonthYearPickerHost(this), range);
  }

  /** Commits an open-ended, open-start, or fully unbounded range when permitted. */
  commitOpenRange(side: 'end' | 'start' | 'both' = 'end'): boolean {
    return applyOpenRange(getMonthYearPickerHost(this), side);
  }

  /** Moves keyboard focus to the start or end cell of the current range. */
  focusEndpoint(endpoint: WarMonthYearPickerRangeEndpoint): void {
    focusEndpoint(getMonthYearPickerHost(this), endpoint);
  }

  /** Applies a range preset by its id. Returns false if not found or invalid. */
  applyPreset(presetId: string): boolean {
    return applyPreset(getMonthYearPickerHost(this), presetId);
  }

  protected _setHoverPoint(pt: WarMonthYearPickerRangePoint | null): void {
    this.feature<typeof RangeHover>('range')?._setHoverPoint(getMonthYearPickerHost(this), pt);
  }

  protected _computePreviewRange(
    anchor: WarMonthYearPickerRangePoint,
    cursor: WarMonthYearPickerRangePoint,
  ): WarMonthYearPickerRangeValue | null {
    return this.feature<typeof RangeHover>('range')?._computePreviewRange(getMonthYearPickerHost(this), anchor, cursor) ?? null;
  }

  protected _handleRangeCellPick(rawPt: WarMonthYearPickerRangePoint): void {
    this.feature<typeof RangeDraft>('range')?._handleRangeCellPick(getMonthYearPickerHost(this), rawPt);
  }

  protected _handlePanelNav(panelIndex: number, delta: number): void {
    // Only the range templates call these three, and they load with that code.
    this.feature<typeof RangeKeys>('range')?._handlePanelNav(getMonthYearPickerHost(this), panelIndex, delta);
  }

  protected _handleRangeGridKeyDown(
    event: KeyboardEvent,
    panelIndex: number,
  ): void {
    this.feature<typeof RangeKeys>('range')?._handleRangeGridKeyDown(getMonthYearPickerHost(this), event, panelIndex);
  }

  protected _handleRangeInputCommit(field: 'start' | 'end'): void {
    this.feature<typeof RangeKeys>('range')?._handleRangeInputCommit(getMonthYearPickerHost(this), field);
  }

  protected _handleRangePointerDown(pt: WarMonthYearPickerRangePoint): void {
    this.feature<typeof RangeDrag>('range')?._handleRangePointerDown(getMonthYearPickerHost(this), pt);
  }

  protected _handleRangePointerEnter(pt: WarMonthYearPickerRangePoint): void {
    this.feature<typeof RangeDrag>('range')?._handleRangePointerEnter(getMonthYearPickerHost(this), pt);
  }

  protected _handleRangePointerUp(
    pt: WarMonthYearPickerRangePoint | null,
  ): void {
    this.feature<typeof RangeDrag>('range')?._handleRangePointerUp(getMonthYearPickerHost(this), pt);
  }
}
