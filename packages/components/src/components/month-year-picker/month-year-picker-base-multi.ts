import { getCommitMultiList } from './month-year-picker-multi-list.js';
import { getMonthYearPickerHost } from './month-year-picker-host.js';
import type { WarMonthYearPickerMultiValueItem, WarMonthYearPickerMultiSource, WarMonthYearPickerMultiApiOptions, WarMonthYearPickerMultiValueInput, WarMonthYearPickerMultiApiResult } from './month-year-picker-multi.js';
import { getSelection, getSerializeSelection, updateForm, setValues, getDeselectValues, toggleValues, closeSelection } from './month-year-picker-multi-selection-api.js';
import { setAll, applyDraft, cancelDraft, getJumpToNextSelectedYear, applyMultiPreset } from './month-year-picker-multi-draft.js';
import { MonthYearPickerApiBase } from './month-year-picker-base-api.js';

/** Holds the multi selection list, draft, shortcut and chip handling of the month-year picker. */
export abstract class MonthYearPickerMultiBase extends MonthYearPickerApiBase {

  protected _commitMultiList(
    nextRaw: WarMonthYearPickerMultiValueItem[],
    source: WarMonthYearPickerMultiSource,
    options: WarMonthYearPickerMultiApiOptions = {},
  ): boolean {
    return getCommitMultiList(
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
    return getSerializeSelection(getMonthYearPickerHost(this));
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
    return getDeselectValues(getMonthYearPickerHost(this), inputs, options);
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
    return getJumpToNextSelectedYear(getMonthYearPickerHost(this));
  }

  /** Applies a multi-selection preset by id (A03-F26). */
  applyMultiPreset(presetId: string): boolean {
    return applyMultiPreset(getMonthYearPickerHost(this), presetId);
  }
}
