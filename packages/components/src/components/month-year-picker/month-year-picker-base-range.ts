import { _checkSpanConfigWarning, _isControlledRange, _activeRange, _rangeBoundsPoints, _validateRangeCandidate, _isRangePointDisabled, _announceRange, _syncRangeInputsFromValue, getRangeValue, isRangeValid, clearRange } from './month-year-picker-range-state.js';
import { getMonthYearPickerHost } from './month-year-picker-host.js';
import type {
  WarMonthYearPickerRangeValue,
  WarMonthYearPickerRangePoint,
  WarMonthYearPickerRangeEndpoint,
} from './month-year-picker-range.js';
import { setRange, commitOpenRange, focusEndpoint, applyPreset, _commitRange, _setHoverPoint, _computePreviewRange } from './month-year-picker-range-commit.js';
import { _handleRangeCellPick, _startNewDraftRange } from './month-year-picker-range-draft.js';
import { _handlePanelNav, _handleRangeGridKeyDown, _handleRangeInputCommit, _setRangeInputError } from './month-year-picker-range-keyboard-input.js';
import { _handleRangePointerDown } from './month-year-picker-range-pointer.js';
import { _handleRangePointerEnter, _handleRangePointerUp, _renderRangePopup } from './month-year-picker-range-pointer.js';
import { MonthYearPickerMultiBase } from './month-year-picker-base-multi.js';

/** Holds the range selection, preview, panel navigation and pointer handling of the month-year picker. */
export abstract class MonthYearPickerRangeBase extends MonthYearPickerMultiBase {
  protected _checkSpanConfigWarning(): void {
    _checkSpanConfigWarning(getMonthYearPickerHost(this));
  }

  protected _isControlledRange(): boolean {
    return _isControlledRange(getMonthYearPickerHost(this));
  }

  protected _activeRange(): WarMonthYearPickerRangeValue | null {
    return _activeRange(getMonthYearPickerHost(this));
  }

  protected _rangeBoundsPoints(): {
    minPoint: WarMonthYearPickerRangePoint | null;
    maxPoint: WarMonthYearPickerRangePoint | null;
  } {
    return _rangeBoundsPoints(getMonthYearPickerHost(this));
  }

  protected _validateRangeCandidate(range: WarMonthYearPickerRangeValue) {
    return _validateRangeCandidate(getMonthYearPickerHost(this), range);
  }

  protected _isRangePointDisabled(pt: WarMonthYearPickerRangePoint): boolean {
    return _isRangePointDisabled(getMonthYearPickerHost(this), pt);
  }

  protected _announceRange(
    key: string,
    range: WarMonthYearPickerRangeValue,
  ): void {
    _announceRange(getMonthYearPickerHost(this), key, range);
  }

  protected _syncRangeInputsFromValue(): void {
    _syncRangeInputsFromValue(getMonthYearPickerHost(this));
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
    clearRange(getMonthYearPickerHost(this));
  }

  /** Validates and commits a range programmatically. Returns false if invalid. */
  setRange(range: WarMonthYearPickerRangeValue | null): boolean {
    return setRange(getMonthYearPickerHost(this), range);
  }

  /** Commits an open-ended, open-start, or fully unbounded range when permitted. */
  commitOpenRange(side: 'end' | 'start' | 'both' = 'end'): boolean {
    return commitOpenRange(getMonthYearPickerHost(this), side);
  }

  /** Moves keyboard focus to the start or end cell of the current range. */
  focusEndpoint(endpoint: WarMonthYearPickerRangeEndpoint): void {
    focusEndpoint(getMonthYearPickerHost(this), endpoint);
  }

  /** Applies a range preset by its id. Returns false if not found or invalid. */
  applyPreset(presetId: string): boolean {
    return applyPreset(getMonthYearPickerHost(this), presetId);
  }

  protected _commitRange(
    range: WarMonthYearPickerRangeValue,
    disabledInSpan?: WarMonthYearPickerRangePoint[],
  ): void {
    _commitRange(getMonthYearPickerHost(this), range, disabledInSpan);
  }

  protected _setHoverPoint(pt: WarMonthYearPickerRangePoint | null): void {
    _setHoverPoint(getMonthYearPickerHost(this), pt);
  }

  protected _computePreviewRange(
    anchor: WarMonthYearPickerRangePoint,
    cursor: WarMonthYearPickerRangePoint,
  ): WarMonthYearPickerRangeValue | null {
    return _computePreviewRange(getMonthYearPickerHost(this), anchor, cursor);
  }

  protected _handleRangeCellPick(rawPt: WarMonthYearPickerRangePoint): void {
    _handleRangeCellPick(getMonthYearPickerHost(this), rawPt);
  }

  protected _startNewDraftRange(rawPt: WarMonthYearPickerRangePoint): void {
    _startNewDraftRange(getMonthYearPickerHost(this), rawPt);
  }

  protected _handlePanelNav(panelIndex: number, delta: number): void {
    _handlePanelNav(getMonthYearPickerHost(this), panelIndex, delta);
  }

  protected _handleRangeGridKeyDown(
    event: KeyboardEvent,
    panelIndex: number,
  ): void {
    _handleRangeGridKeyDown(getMonthYearPickerHost(this), event, panelIndex);
  }

  protected _handleRangeInputCommit(field: 'start' | 'end'): void {
    _handleRangeInputCommit(getMonthYearPickerHost(this), field);
  }

  protected _setRangeInputError(
    field: 'start' | 'end',
    raw: string,
    reason: string,
  ): void {
    _setRangeInputError(getMonthYearPickerHost(this), field, raw, reason);
  }

  protected _handleRangePointerDown(pt: WarMonthYearPickerRangePoint): void {
    _handleRangePointerDown(getMonthYearPickerHost(this), pt);
  }

  protected _handleRangePointerEnter(pt: WarMonthYearPickerRangePoint): void {
    _handleRangePointerEnter(getMonthYearPickerHost(this), pt);
  }

  protected _handleRangePointerUp(
    pt: WarMonthYearPickerRangePoint | null,
  ): void {
    _handleRangePointerUp(getMonthYearPickerHost(this), pt);
  }

  protected _renderRangePopup() {
    return _renderRangePopup(getMonthYearPickerHost(this));
  }
}
