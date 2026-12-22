/** The calendar dialog, loaded on the first opening. */
import { css, type TemplateResult } from 'lit';
import { getFeatureController } from '../../../base/features.js';
import type { CalendarPopup } from '../../../date-fields/calendar-popup.js';
import { asideStyles, calendarStyles } from '../../../date-fields/calendar-styles.js';
import { popupStyles } from '../../../date-fields/popup-styles.js';
import { createRangePopup } from '../range-popup.js';
import type { WarDateRangePicker } from '../war-date-range-picker.js';

export const styles = css`
  ${popupStyles}${calendarStyles}${asideStyles}
`;

export const createController = createRangePopup;

/** Renders the dialog of the picker. */
export function render(host: WarDateRangePicker): TemplateResult | undefined {
  return getFeatureController<CalendarPopup>(host, 'popup')?.render();
}
