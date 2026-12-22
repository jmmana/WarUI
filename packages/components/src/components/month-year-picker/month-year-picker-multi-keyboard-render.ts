import type { MonthYearPickerHost } from './month-year-picker-host.js';

/** Executes _renderMultiControl for WarMonthYearPicker. */
export function _renderMultiControl(host: MonthYearPickerHost) {
  return host.renderFeature('multi', 'control');
}
/** Executes _renderMultiPopup for WarMonthYearPicker. */
export function _renderMultiPopup(host: MonthYearPickerHost) {
  return host.renderFeature('multi');
}
