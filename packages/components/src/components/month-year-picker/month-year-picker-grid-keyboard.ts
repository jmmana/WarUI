import type { MonthYearPickerHost } from './month-year-picker-host.js';

export { handleGridKeyDown as _handleGridKeyDown } from './month-year-picker-grid-keys.js';

/** Executes _handleInputChange for WarMonthYearPicker. */
export function _handleInputChange(
  host: MonthYearPickerHost,
  event: Event,
): void {
  const input = event.target as HTMLInputElement;
  host._inputText = input.value;
  host._inputInvalid = false;
  host._invalidMessage = '';
}
