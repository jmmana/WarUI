import { _canNavigateToYear, _canNavigateToYearRange } from './month-year-picker-view-stepping.js';
import { getMonthYearPickerHost } from './month-year-picker-host.js';
import { MonthYearPickerRangeBase } from './month-year-picker-base-range.js';

/** Holds the mode transition, commit, view stepping and drill handling of the month-year picker. */
export abstract class MonthYearPickerNavigationBase extends MonthYearPickerRangeBase {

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
}
