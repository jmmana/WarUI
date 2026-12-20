import type { WarMonthYearPickerValue } from './month-year-picker-model.js';
import type { WarMonthYearPickerCellState, WarMonthYearPickerPeriodState } from './month-year-picker-constraints.js';

export interface GridCellItem {
  label: string;
  hint?: string;
  value: WarMonthYearPickerValue;
  selected: boolean;
  disabled: boolean;
  readOnly?: boolean;
  cellState?: WarMonthYearPickerCellState;
  reasonText?: string | null;
  periodState?: WarMonthYearPickerPeriodState;
  isToday?: boolean;
  isPartial?: boolean;
  isAdjacent?: boolean;
  endYear?: number;
  ariaLabel?: string;
}
