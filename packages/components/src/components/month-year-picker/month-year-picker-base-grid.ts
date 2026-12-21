import { createCells } from './month-year-picker-build-cells.js';
import type { GridCellItem } from './month-year-picker-types.js';
import { getMonthYearPickerHost } from './month-year-picker-host.js';
import { _gridColumns } from './month-year-picker-cell-focus.js';
import { MonthYearPickerNavigationBase } from './month-year-picker-base-navigation.js';

/** Holds the grid cells, focus, cell click, keyboard and typed input handling of the month-year picker. */
export abstract class MonthYearPickerGridBase extends MonthYearPickerNavigationBase {
  protected _buildCells(): GridCellItem[] {
    return createCells(getMonthYearPickerHost(this));
  }

  protected _gridColumns(): number {
    return _gridColumns(getMonthYearPickerHost(this));
  }
}
