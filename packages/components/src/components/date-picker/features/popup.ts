/** The calendar dialog, loaded on the first opening. */
import { css, html, nothing, type TemplateResult } from 'lit';
import { todayIso } from '@warlockcode/warui-core/datetime/plain-date';
import { getFeatureController } from '../../../base/features.js';
import { CalendarPopup } from '../../../date-fields/calendar-popup.js';
import {
  asideStyles,
  calendarStyles,
} from '../../../date-fields/calendar-styles.js';
import { popupStyles } from '../../../date-fields/popup-styles.js';
import type { WarDatePicker } from '../war-date-picker.js';

export const styles = css`
  ${popupStyles}${calendarStyles}${asideStyles}
  .time-slot {
    min-inline-size: 11rem;
    min-block-size: 16rem;
  }
  .layout:has(> .time-slot[data-position='bottom']) {
    flex-wrap: wrap;
  }
  .time-slot[data-position='bottom'] {
    flex-basis: 100%;
  }
`;

/** The time columns, or room kept for them while their code arrives. */
function renderTimeSlot(host: WarDatePicker): TemplateResult | typeof nothing {
  if (host.mode === 'date') return nothing;
  const time = host.time;
  const waiting =
    !host.time && host['hasLoadFailed']
      ? html`<p role="alert">
          ${host.text('LoadError')}
          <button
            type="button"
            part="retry"
            @click=${() => void host['handlePopupLoad']()}
          >
            ${host.text('Retry')}
          </button>
        </p>`
      : html`<span role="status">${host.text('Loading')}</span>`;
  return html`<div class="time-slot" data-position=${host.timePanelPosition}>
    ${time ? time.renderPanel() : waiting}
  </div>`;
}

/** Creates the dialog behaviour of one picker. */
export function createController(host: WarDatePicker): CalendarPopup {
  const pick = (date: string): void => {
    if (host.mode !== 'date') return host.setDate(date);
    host.commit(date);
    host.setUserOpen(false);
  };
  return new CalendarPopup(
    {
      host,
      get label() {
        return host.label || host.getPopupTitle();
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
      isDisabled: (date) =>
        host.isDateUnavailable(date) || !!host.time?.isDayOutside(date),
      isSelected: (date) =>
        date === (host.time?.current ?? host.value).slice(0, 10),
      mark: () => undefined,
      pick,
      preview: () => undefined,
    },
    {
      initialDate: () => (host.time?.current ?? host.value).slice(0, 10),
      today: () => pick(todayIso()),
      calendar: () => host.mode !== 'time',
      end: () => renderTimeSlot(host),
    },
  );
}

/** Renders the dialog of the picker. */
export function render(host: WarDatePicker): TemplateResult | undefined {
  return getFeatureController<CalendarPopup>(host, 'popup')?.render();
}
