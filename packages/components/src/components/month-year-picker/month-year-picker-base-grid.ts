import { _buildCells } from './month-year-picker-build-cells.js';
import type { GridCellItem } from './month-year-picker-types.js';
import { getMonthYearPickerHost } from './month-year-picker-host.js';
import { _gridColumns, _syncFocusToSelected, _focusCell, _handleCellClick } from './month-year-picker-cell-focus.js';
import { _handleGridKeyDown, _handleInputChange } from './month-year-picker-grid-keyboard.js';
import { _commitTypedInput, _markInvalidInput, _handleInputKeyDown } from './month-year-picker-typed-input.js';
import { MonthYearPickerNavigationBase } from './month-year-picker-base-navigation.js';

/** Holds the grid cells, focus, cell click, keyboard and typed input handling of the month-year picker. */
export abstract class MonthYearPickerGridBase extends MonthYearPickerNavigationBase {
  protected _buildCells(): GridCellItem[] {
    return _buildCells(getMonthYearPickerHost(this));
  }

  protected _gridColumns(): number {
    return _gridColumns(getMonthYearPickerHost(this));
  }

  protected _syncFocusToSelected(): void {
    _syncFocusToSelected(getMonthYearPickerHost(this));
  }

  protected _focusCell(index: number): void {
    _focusCell(getMonthYearPickerHost(this), index);
  }

  protected _handleCellClick(cell: GridCellItem, index: number): void {
    _handleCellClick(getMonthYearPickerHost(this), cell, index);
  }

  protected _handleGridKeyDown(event: KeyboardEvent): void {
    _handleGridKeyDown(getMonthYearPickerHost(this), event);
  }

  protected _handleInputChange(event: Event): void {
    _handleInputChange(getMonthYearPickerHost(this), event);
  }

  protected _commitTypedInput(): void {
    _commitTypedInput(getMonthYearPickerHost(this));
  }

  protected _markInvalidInput(raw: string, reason: string): void {
    _markInvalidInput(getMonthYearPickerHost(this), raw, reason);
  }

  protected _handleInputKeyDown(event: KeyboardEvent): void {
    _handleInputKeyDown(getMonthYearPickerHost(this), event);
  }
}
