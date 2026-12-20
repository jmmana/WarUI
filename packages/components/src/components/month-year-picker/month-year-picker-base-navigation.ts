import { _applyModeTransition, _commitSelection, _stepViewYear, _stepYearPage, _stepDecadePage, _canNavigateToYear, _canNavigateToYearRange } from './month-year-picker-view-stepping.js';
import type {
  WarMonthYearPickerMode,
  WarMonthYearPickerModeSource,
  WarMonthYearPickerValue,
  WarMonthYearPickerView,
} from './month-year-picker-model.js';
import { getMonthYearPickerHost } from './month-year-picker-host.js';
import { _setView, _isSpanPartial, _handleDrillUp } from './month-year-picker-cell-focus.js';
import { MonthYearPickerRangeBase } from './month-year-picker-base-range.js';

/** Holds the mode transition, commit, view stepping and drill handling of the month-year picker. */
export abstract class MonthYearPickerNavigationBase extends MonthYearPickerRangeBase {
  protected _applyModeTransition(
    nextMode: WarMonthYearPickerMode,
    source: WarMonthYearPickerModeSource,
  ): boolean {
    return _applyModeTransition(getMonthYearPickerHost(this), nextMode, source);
  }

  protected _commitSelection(
    nextValue: WarMonthYearPickerValue,
    closeAfter: boolean,
  ): void {
    _commitSelection(getMonthYearPickerHost(this), nextValue, closeAfter);
  }

  protected _stepViewYear(delta: number): void {
    _stepViewYear(getMonthYearPickerHost(this), delta);
  }

  protected _stepYearPage(deltaPages: number): void {
    _stepYearPage(getMonthYearPickerHost(this), deltaPages);
  }

  protected _stepDecadePage(deltaPages: number): void {
    _stepDecadePage(getMonthYearPickerHost(this), deltaPages);
  }

  protected _canNavigateToYear(year: number): boolean {
    return _canNavigateToYear(getMonthYearPickerHost(this), year);
  }

  protected _canNavigateToYearRange(
    startYear: number,
    endYear: number,
  ): boolean {
    return _canNavigateToYearRange(
      getMonthYearPickerHost(this),
      startYear,
      endYear,
    );
  }

  protected _setView(nextView: WarMonthYearPickerView): void {
    _setView(getMonthYearPickerHost(this), nextView);
  }

  protected _isSpanPartial(startYear: number, endYear: number): boolean {
    return _isSpanPartial(getMonthYearPickerHost(this), startYear, endYear);
  }

  protected _handleDrillUp(): void {
    _handleDrillUp(getMonthYearPickerHost(this));
  }
}
