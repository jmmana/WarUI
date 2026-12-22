/** The calendar dialog, loaded on the first opening. */
import { css, type TemplateResult } from 'lit';
import { todayIso } from '@warlockcode/warui-core/datetime/plain-date';
import { getFeatureController } from '../../../base/features.js';
import { CalendarPopup } from '../../../date-fields/calendar-popup.js';
import { asideStyles, calendarStyles } from '../../../date-fields/calendar-styles.js';
import { popupStyles } from '../../../date-fields/popup-styles.js';
import type { WarDatePicker } from '../war-date-picker.js';

export const styles = css`
  ${popupStyles}${calendarStyles}${asideStyles}
`;

/** Creates the dialog behaviour of one picker. */
export function createController(host: WarDatePicker): CalendarPopup {
  const pick = (date: string): void => {
    host.commit(date);
    host.setUserOpen(false);
  };
  return new CalendarPopup(
    {
      host,
      get label() {
        return host.label || host.text('ChooseDate');
      },
      get min() {
        return host.min;
      },
      get max() {
        return host.max;
      },
      get firstDayOfWeek() {
        return host.firstDayOfWeek;
      },
      months: () => 1,
      isDisabled: (date) => host.isDateUnavailable(date),
      isSelected: (date) => date === host.value,
      mark: () => undefined,
      pick,
      preview: () => undefined,
    },
    { initialDate: () => host.value, today: () => pick(todayIso()) },
  );
}

/** Renders the dialog of the picker. */
export function render(host: WarDatePicker): TemplateResult | undefined {
  return getFeatureController<CalendarPopup>(host, 'popup')?.render();
}
