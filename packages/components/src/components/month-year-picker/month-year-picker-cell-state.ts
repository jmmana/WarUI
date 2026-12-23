import type { WarMonthYearPickerCellState } from './month-year-picker-constraints.js';

/** Picks the final cell state from the disabled, read-only and reason flags. */
export function resolveCellState(
  state: WarMonthYearPickerCellState,
  disabled: boolean,
  readOnly: boolean,
  isBlackout: boolean,
  isOutOfRange: boolean,
): WarMonthYearPickerCellState {
  if (disabled) {
    if (isBlackout && !isOutOfRange) return 'blackout';
    if (isOutOfRange) return 'out-of-range';
    return 'disabled';
  }
  if (readOnly) return 'read-only';
  return state;
}
