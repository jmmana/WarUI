import { _checkMultiMinMaxWarning, _isControlledMulti, _activeMultiList, _workingMultiList, _lockedKeys, _isMultiItemLocked, _isMultiItemDateDisabled, _orderMultiList, _commitMultiList } from './month-year-picker-multi-list.js';
import { getMonthYearPickerHost } from './month-year-picker-host.js';
import type {
  WarMonthYearPickerMultiValueItem,
  WarMonthYearPickerMultiSource,
  WarMonthYearPickerMultiApiOptions,
  WarMonthYearPickerMultiValueInput,
  WarMonthYearPickerMultiApiResult,
  WarMonthYearPickerMultiPeriodShortcut,
} from './month-year-picker-multi.js';
import { getSelection, serializeSelection, resetForm, selectValues, deselectValues, toggleValues, clearSelection, _visibleMultiItems } from './month-year-picker-multi-selection-api.js';
import { selectAll, applyDraft, cancelDraft, jumpToNextSelectedYear, applyMultiPreset } from './month-year-picker-multi-draft.js';
import { _togglePeriodShortcut, _handleMultiCellClick, _handleChipDismiss } from './month-year-picker-multi-cell-actions.js';
import { _handleMultiGridKeyDown, _renderMultiControl, _renderMultiPopup } from './month-year-picker-multi-keyboard-render.js';
import { MonthYearPickerApiBase } from './month-year-picker-base-api.js';

/** Holds the multi selection list, draft, shortcut and chip handling of the month-year picker. */
export abstract class MonthYearPickerMultiBase extends MonthYearPickerApiBase {
  protected _checkMultiMinMaxWarning(): void {
    _checkMultiMinMaxWarning(getMonthYearPickerHost(this));
  }

  protected _isControlledMulti(): boolean {
    return _isControlledMulti(getMonthYearPickerHost(this));
  }

  protected _activeMultiList(): WarMonthYearPickerMultiValueItem[] {
    return _activeMultiList(getMonthYearPickerHost(this));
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

  protected _orderMultiList(
    items: WarMonthYearPickerMultiValueItem[],
  ): WarMonthYearPickerMultiValueItem[] {
    return _orderMultiList(getMonthYearPickerHost(this), items);
  }

  protected _commitMultiList(
    nextRaw: WarMonthYearPickerMultiValueItem[],
    source: WarMonthYearPickerMultiSource,
    options: WarMonthYearPickerMultiApiOptions = {},
  ): boolean {
    return _commitMultiList(
      getMonthYearPickerHost(this),
      nextRaw,
      source,
      options,
    );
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
    resetForm(getMonthYearPickerHost(this));
  }

  /** Programmatically selects items in multiple mode. */
  selectValues(
    inputs: WarMonthYearPickerMultiValueInput[],
    options: WarMonthYearPickerMultiApiOptions = {},
  ): WarMonthYearPickerMultiApiResult {
    return selectValues(getMonthYearPickerHost(this), inputs, options);
  }

  /** Programmatically deselects items in multiple mode. */
  deselectValues(
    inputs: WarMonthYearPickerMultiValueInput[],
    options: WarMonthYearPickerMultiApiOptions = {},
  ): WarMonthYearPickerMultiApiResult {
    return deselectValues(getMonthYearPickerHost(this), inputs, options);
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
    clearSelection(getMonthYearPickerHost(this), options);
  }

  protected _visibleMultiItems(): WarMonthYearPickerMultiValueItem[] {
    return _visibleMultiItems(getMonthYearPickerHost(this));
  }

  /** Selects or deselects all selectable visible items on the current page/year. */
  selectAll(options: WarMonthYearPickerMultiApiOptions = {}): void {
    selectAll(getMonthYearPickerHost(this), options);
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
    _togglePeriodShortcut(getMonthYearPickerHost(this), shortcut);
  }

  protected _handleMultiCellClick(
    item: WarMonthYearPickerMultiValueItem,
    event?: MouseEvent,
  ): void {
    _handleMultiCellClick(getMonthYearPickerHost(this), item, event);
  }

  protected _handleChipDismiss(item: WarMonthYearPickerMultiValueItem): void {
    _handleChipDismiss(getMonthYearPickerHost(this), item);
  }

  protected _handleMultiGridKeyDown(event: KeyboardEvent): void {
    _handleMultiGridKeyDown(getMonthYearPickerHost(this), event);
  }

  protected _renderMultiControl() {
    return _renderMultiControl(getMonthYearPickerHost(this));
  }

  protected _renderMultiPopup() {
    return _renderMultiPopup(getMonthYearPickerHost(this));
  }
}
