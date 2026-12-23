import { html, nothing, type TemplateResult } from 'lit';
import {
  renderTimeColumn,
  type TimeColumnOption,
} from '../../date-fields/time-column.js';
import {
  formatTwoDigits,
  getShownHour,
  getValueDay,
  getValueSeconds,
  isTwelveHour,
} from './time-clock.js';
import { formatDigits } from './time-digits.js';
import { getWallText } from './time-zone.js';
import { getNowTarget } from './time-now.js';
import { renderOffsets } from './time-offsets.js';
import { renderMillis } from './time-millis.js';
import { getHourCycle, getPeriodLabels } from './time-text.js';
import type { TimeFieldController } from './time-field-controller.js';

/** What the columns are drawn from. */
interface View {
  time: TimeFieldController;
  day: string;
  chosen: number | undefined;
  /** The hour minutes and seconds belong to. */
  hour: number;
}

function getOption(
  view: View,
  label: string,
  selected: boolean,
  at: number | undefined,
): TimeColumnOption {
  const { host } = view.time;
  return {
    label: formatDigits(host, label),
    selected,
    disabled: at === undefined || !host.isEditable,
    reason:
      at === undefined && host.disabledReason
        ? html` <small part="option-reason">${host.disabledReason}</small>`
        : nothing,
    pick: () => {
      if (at !== undefined) view.time.handleTimePick(at);
    },
  };
}

function renderColumn(
  view: View,
  label: string,
  options: TimeColumnOption[],
): TemplateResult {
  const shown = view.time.host.hideDisabled
    ? options.filter((o) => !o.disabled)
    : options;
  return renderTimeColumn(label, shown);
}

function getUnitLabel(view: View, key: string, step: number): string {
  const { host } = view.time;
  const own = host.columnLabels?.[key.slice(0, -1).toLowerCase() as 'hour'];
  if (own) return own;
  return step > 1 ? host.text(`Step${key}`, { step }) : host.text(key);
}

function renderHours(view: View): TemplateResult {
  const { time, day, chosen, hour } = view;
  const cycle = getHourCycle(time.host);
  const minute =
    chosen === undefined ? undefined : Math.floor(chosen / 60) % 60;
  const second = chosen === undefined ? undefined : chosen % 60;
  let hours = time.slots.getHours();
  if (isTwelveHour(cycle)) hours = hours.filter((h) => h >= 12 === hour >= 12);
  if (cycle === 'h24') hours = [...hours.slice(1), hours[0]!];
  const options = hours.map((h) =>
    getOption(
      view,
      formatTwoDigits(getShownHour(h, cycle)),
      chosen !== undefined && h === hour,
      time.slots.getFreeInHour(day, h, minute, second),
    ),
  );
  return renderColumn(
    view,
    getUnitLabel(view, 'Hours', time.host.hourStep),
    options,
  );
}

function renderMinutes(view: View): TemplateResult {
  const { time, day, chosen, hour } = view;
  const minute =
    chosen === undefined ? undefined : Math.floor(chosen / 60) % 60;
  const options = time.slots.getMinutes().map((m) => {
    const at = time.slots
      .getSeconds()
      .map((s) => hour * 3600 + m * 60 + s)
      .find((value) => time.slots.isFree(day, value));
    return getOption(view, formatTwoDigits(m), m === minute, at);
  });
  return renderColumn(
    view,
    getUnitLabel(view, 'Minutes', time.host.minuteStep),
    options,
  );
}

function renderSeconds(view: View): TemplateResult {
  const { time, day, chosen, hour } = view;
  const base = hour * 3600 + (Math.floor((chosen ?? 0) / 60) % 60) * 60;
  const fraction = (chosen ?? 0) % 1;
  const options = time.slots.getSeconds().map((s) => {
    const value = base + s + fraction;
    const at = time.slots.isFree(day, value) ? value : undefined;
    return getOption(
      view,
      formatTwoDigits(s),
      chosen !== undefined && s === Math.floor(chosen % 60),
      at,
    );
  });
  return renderColumn(
    view,
    getUnitLabel(view, 'Seconds', time.host.secondStep),
    options,
  );
}

/** AM and PM; a period whose same time is taken cannot be chosen. */
function renderPeriods(view: View): TemplateResult {
  const { time, day, chosen, hour } = view;
  const labels = getPeriodLabels(time.host);
  const options = [false, true].map((pm) => {
    const to = (hour % 12) + (pm ? 12 : 0);
    const same = chosen === undefined ? undefined : to * 3600 + (chosen % 3600);
    const at =
      same === undefined
        ? time.slots.getFreeInHour(day, to)
        : time.slots.isFree(day, same)
          ? same
          : undefined;
    return getOption(
      view,
      pm ? labels.pm : labels.am,
      chosen !== undefined && pm === hour >= 12,
      at,
    );
  });
  return renderTimeColumn(
    time.host.columnLabels?.period ?? time.host.text('DayPeriod'),
    options,
  );
}

function renderNow(time: TimeFieldController): TemplateResult {
  const { host } = time;
  const free = getNowTarget(time) !== undefined;
  return html`<button
    type="button"
    part="now"
    title=${free ? nothing : host.disabledReason || host.text('Unavailable')}
    aria-label=${host.nowLabel ? nothing : host.text('SetNow')}
    ?disabled=${!free || !host.isEditable}
    @click=${() => time.handleNowClick()}
  >
    ${host.nowLabel || host.text('Now')}
  </button>`;
}

/** Cancel and Apply of `commitMode="confirm"`. */
function renderActions(time: TimeFieldController): TemplateResult {
  const { host } = time;
  return html`<div part="actions" role="group">
    <button
      type="button"
      part="cancel"
      @click=${() => time.draft.handleCancel()}
    >
      ${host.cancelLabel || host.text('Cancel')}
    </button>
    <button
      type="button"
      part="apply"
      ?disabled=${!time.draft.canApply}
      @click=${() => time.draft.handleApply()}
    >
      ${host.applyLabel || host.text('Apply')}
    </button>
  </div>`;
}

/** What the columns say about the allowed times. */
function renderBounds(
  time: TimeFieldController,
  day: string,
): TemplateResult | typeof nothing {
  const { host } = time;
  const { minTime, maxTime, minDateTime } = host;
  const earliest = minDateTime ? getWallText(host, minDateTime) : '';
  const first = day && earliest.startsWith(day) ? earliest : '';
  if (!minTime && !maxTime && !first) return nothing;
  return html`<p class="sr" id="time-bounds">
    ${
      minTime || maxTime
        ? host.text('TimeBounds', {
            min: minTime || '00:00',
            max: maxTime || '23:59',
          })
        : nothing
    }
    ${
      first
        ? host.text('TimeEarliest', { time: first.slice(11, 16) || '00:00' })
        : nothing
    }
  </p>`;
}

/** Whether the language writes AM and PM before the hour, as Korean does. */
function isPeriodFirst(locale: string): boolean {
  const parts = new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    hour12: true,
  }).formatToParts(0);
  return parts[0]?.type === 'dayPeriod';
}

/** The columns in the order of the language. */
function renderColumns(view: View): unknown[] {
  const { time } = view;
  const { host } = time;
  const twelve = isTwelveHour(getHourCycle(host)) && host.showMeridiem;
  const periods = twelve ? renderPeriods(view) : nothing;
  const clock = [
    renderHours(view),
    time.slots.hasMinutes() ? renderMinutes(view) : nothing,
    host.showSeconds ? renderSeconds(view) : nothing,
    host.showMilliseconds ? renderMillis(time, view.chosen) : nothing,
  ];
  return isPeriodFirst(host.locale) ? [periods, ...clock] : [...clock, periods];
}

/** Lists side by side, with the keys that move among them. */
function renderKeyed(view: View, lists: unknown): TemplateResult {
  return html`<div
    class="columns"
    @keydown=${(event: KeyboardEvent) => view.time.input.handleColumnKey(event)}
  >
    ${lists}
  </div>`;
}

/** The dial has no ring for milliseconds: they keep their list beside it. */
function renderFace(view: View): unknown[] {
  const { time } = view;
  return [
    time.renderDial(),
    time.host.showMilliseconds
      ? renderKeyed(view, renderMillis(time, view.chosen))
      : nothing,
  ];
}

/** The columns of hours, minutes, seconds and day periods, with the Now button. */
export function renderTimePanel(time: TimeFieldController): TemplateResult {
  const { host } = time;
  const chosen = getValueSeconds(time.current);
  const day = host.mode === 'datetime' ? getValueDay(time.current) : '';
  const first =
    time.slots
      .getHours()
      .find((h) => time.slots.getFreeInHour(day, h) !== undefined) ?? 0;
  const view: View = {
    time,
    day,
    chosen,
    hour: chosen === undefined ? first : Math.floor(chosen / 3600),
  };
  return html`<div part="time">
    ${host.timePresentation === 'clock' ? renderFace(view) : renderKeyed(view, renderColumns(view))}
    ${renderOffsets(time)} ${host.showNowButton ? renderNow(time) : nothing}
    ${host.commitMode === 'confirm' ? renderActions(time) : nothing}
    ${renderBounds(time, day)}
    <p class="sr" role="status">${time.notice}</p>
  </div>`;
}
