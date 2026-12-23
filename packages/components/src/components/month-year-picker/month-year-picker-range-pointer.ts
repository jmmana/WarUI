import type { MonthYearPickerHost } from './month-year-picker-host.js';

/** Executes _renderRangePopup for WarMonthYearPicker. */
export function _renderRangePopup(host: MonthYearPickerHost) {
  return host.renderFeature('range');
}
