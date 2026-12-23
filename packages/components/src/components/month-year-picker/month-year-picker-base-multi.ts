import { getActiveMultiList, _workingMultiList, _lockedKeys, _isMultiItemLocked, _isMultiItemDateDisabled } from './month-year-picker-multi-list.js';
import { getMonthYearPickerHost } from './month-year-picker-host.js';
import type { WarMonthYearPickerMultiValueItem, WarMonthYearPickerMultiApiOptions, WarMonthYearPickerMultiValueInput, WarMonthYearPickerMultiApiResult, WarMonthYearPickerMultiPeriodShortcut } from './month-year-picker-multi.js';
import { getSelection, serializeSelection, updateForm, setValues, applyDeselectValues, toggleValues, closeSelection, _visibleMultiItems } from './month-year-picker-multi-selection-api.js';
import { setAll, applyDraft, cancelDraft, jumpToNextSelectedYear, applyMultiPreset } from './month-year-picker-multi-draft.js';
import type * as MultiActions from './month-year-picker-multi-cell-actions.js';
import type * as MultiKeys from './month-year-picker-multi-grid-keys.js';
import { MonthYearPickerApiBase } from './month-year-picker-base-api.js';

/** Holds the multi selection list, draft, shortcut and chip handling of the month-year picker. */
export abstract class MonthYearPickerMultiBase extends MonthYearPickerApiBase {

  protected _activeMultiList(): WarMonthYearPickerMultiValueItem[] {
    return getActiveMultiList(getMonthYearPickerHost(this));
  }

  protected _workingMultiList(): WarMonthYearPickerMultiValueItem[] {
    return _workingMultiList(getMonthYearPickerHost(this));
  }

  protected _lockedKeys(): Set<string> {
    return _lockedKeys(getMonthYearPickerHost(this));
  }

  protected _isMultiItemLocked(
    item: WarMonthYearPickerMultiValueItem,
  ): boolean {
    return _isMultiItemLocked(getMonthYearPickerHost(this), item);
  }

  protected _isMultiItemDateDisabled(
    item: WarMonthYearPickerMultiValueItem,
  ): boolean {
    return _isMultiItemDateDisabled(getMonthYearPickerHost(this), item);
  }

  /** Returns the current multi-selection formatted according to valueFormat. */
  getSelection(): (WarMonthYearPickerMultiValueItem | string)[] {
    return getSelection(getMonthYearPickerHost(this));
  }

  /** Serializes the multi-selection for form submission matching valueFormat. */
  serializeSelection(): string[] {
    return serializeSelection(getMonthYearPickerHost(this));
  }

  /** Resets the multi-selection to its initial default value (for form reset). */
  resetForm(): void {
    updateForm(getMonthYearPickerHost(this));
  }

  /** Programmatically selects items in multiple mode. */
  selectValues(
    inputs: WarMonthYearPickerMultiValueInput[],
    options: WarMonthYearPickerMultiApiOptions = {},
  ): WarMonthYearPickerMultiApiResult {
    return setValues(getMonthYearPickerHost(this), inputs, options);
  }

  /** Programmatically deselects items in multiple mode. */
  deselectValues(
    inputs: WarMonthYearPickerMultiValueInput[],
    options: WarMonthYearPickerMultiApiOptions = {},
  ): WarMonthYearPickerMultiApiResult {
    return applyDeselectValues(getMonthYearPickerHost(this), inputs, options);
  }

  /** Programmatically toggles items in multiple mode. */
  toggleValues(
    inputs: WarMonthYearPickerMultiValueInput[],
    options: WarMonthYearPickerMultiApiOptions = {},
  ): WarMonthYearPickerMultiApiResult {
    return toggleValues(getMonthYearPickerHost(this), inputs, options);
  }

  /** Clears all removable selections in multiple mode, preserving locked/disabled items unless force:true. */
  clearSelection(options: WarMonthYearPickerMultiApiOptions = {}): void {
    closeSelection(getMonthYearPickerHost(this), options);
  }

  protected _visibleMultiItems(): WarMonthYearPickerMultiValueItem[] {
    return _visibleMultiItems(getMonthYearPickerHost(this));
  }

  /** Selects or deselects all selectable visible items on the current page/year. */
  selectAll(options: WarMonthYearPickerMultiApiOptions = {}): void {
    setAll(getMonthYearPickerHost(this), options);
  }

  /** Applies staged multi-selection draft when commitMode='apply'. */
  applyDraft(): void {
    applyDraft(getMonthYearPickerHost(this));
  }

  /** Discards staged multi-selection draft when commitMode='apply'. */
  cancelDraft(): void {
    cancelDraft(getMonthYearPickerHost(this));
  }

  /** Jumps viewYear chronologically to the next year containing a selected month, wrapping around. */
  jumpToNextSelectedYear(): number | null {
    return jumpToNextSelectedYear(getMonthYearPickerHost(this));
  }

  /** Applies a multi-selection preset by id (A03-F26). */
  applyMultiPreset(presetId: string): boolean {
    return applyMultiPreset(getMonthYearPickerHost(this), presetId);
  }

  protected _togglePeriodShortcut(
    shortcut: WarMonthYearPickerMultiPeriodShortcut,
  ): void {
    this.feature<typeof MultiActions>('multi')?._togglePeriodShortcut(getMonthYearPickerHost(this), shortcut);
  }

  protected _handleMultiCellClick(
    item: WarMonthYearPickerMultiValueItem,
    event?: MouseEvent,
  ): void {
    this.feature<typeof MultiActions>('multi')?._handleMultiCellClick(getMonthYearPickerHost(this), item, event);
  }

  protected _handleChipDismiss(item: WarMonthYearPickerMultiValueItem): void {
    this.feature<typeof MultiActions>('multi')?._handleChipDismiss(getMonthYearPickerHost(this), item);
  }

  protected _handleMultiGridKeyDown(event: KeyboardEvent): void {
    this.feature<typeof MultiKeys>('multi')?._handleMultiGridKeyDown(getMonthYearPickerHost(this), event);
  }
}
