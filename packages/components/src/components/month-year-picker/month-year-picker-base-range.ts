import { getRangeValue, isRangeValid, closeRange } from './month-year-picker-range-state.js';
import { getMonthYearPickerHost } from './month-year-picker-host.js';
import type { WarMonthYearPickerRangeValue, WarMonthYearPickerRangeEndpoint } from './month-year-picker-range.js';
import { setRange, getCommitOpenRange, focusEndpoint, applyPreset } from './month-year-picker-range-commit.js';
import { MonthYearPickerMultiBase } from './month-year-picker-base-multi.js';

/** Holds the range selection, preview, panel navigation and pointer handling of the month-year picker. */
export abstract class MonthYearPickerRangeBase extends MonthYearPickerMultiBase {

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
    return getCommitOpenRange(getMonthYearPickerHost(this), side);
  }

  /** Moves keyboard focus to the start or end cell of the current range. */
  focusEndpoint(endpoint: WarMonthYearPickerRangeEndpoint): void {
    focusEndpoint(getMonthYearPickerHost(this), endpoint);
  }

  /** Applies a range preset by its id. Returns false if not found or invalid. */
  applyPreset(presetId: string): boolean {
    return applyPreset(getMonthYearPickerHost(this), presetId);
  }
}
