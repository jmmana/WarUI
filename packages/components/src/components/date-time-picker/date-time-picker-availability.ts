import { wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { WarDateTimePickerCalendarContext } from './calendar-context.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { DAY_MS, dayProblem, dayWall, isoDay } from './day-rules.js';
import { html, nothing } from 'lit';
import { handleRules } from './date-time-picker-constraints.js';
import { getPanelCount, handleFirstMonth } from './date-time-picker-month-panels.js';
import { handleMonthBlocked } from './date-time-picker-calendar-cell.js';
import { handleClearFromPanel } from './date-time-picker-range-values.js';

/** Executes reloadAvailability for WarDateTimePicker. */
export function handleReloadAvailability(host: DateTimePickerHost): void {
  host.availability.clear();
}

/** Executes getDisabledReason for WarDateTimePicker. */
export function getDisabledReason(host: DateTimePickerHost, day: string): string | undefined {
  const wall = dayWall(day);
  if (wall === undefined) return undefined;
  if (host.blocked(wall, wall + DAY_MS - 1))
    return (
      dayProblem(wall, handleRules(host))?.message ??
      'This date is outside the allowed range.'
    );
  return dayProblem(wall, handleRules(host))?.message;
}

/** Executes getCalendarContext for WarDateTimePicker. */
export function getCalendarContext(host: DateTimePickerHost): WarDateTimePickerCalendarContext {
  const first = wallParts(handleFirstMonth(host));
  const open = (offset: number) => {
    const p = wallParts(Date.UTC(first.year, first.month - 1 + offset, 1));
    return !handleMonthBlocked(host, p.year, p.month);
  };
  return {
    viewDate: isoDay(Date.UTC(first.year, first.month - 1, 1)),
    view: host.view,
    value: host.getValue(),
    canPrevious: open(-1),
    canNext: open(getPanelCount(host)),
    previous: () => {
      host.navigate('previous');
    },
    next: () => {
      host.navigate('next');
    },
    goTo: (year, month) => host.goToMonth(year, month),
    setValue: (day) => {
      const wall = dayWall(day);
      if (wall === undefined || host.locked) return false;
      if (host.blocked(wall, wall + DAY_MS - 1)) return false;
      if (dayProblem(wall, handleRules(host))) return false;
      const p = wallParts(wall);
      host.selectDate({ year: p.year, month: p.month, day: p.day });
      host.cursor = wall;
      return true;
    },
    clear: () => {
      handleClearFromPanel(host);
    },
    close: () => {
      host.hide();
    },
  };
}

/** Executes reportContext for WarDateTimePicker. */
export function handleReportContext(host: DateTimePickerHost): void {
  if (
    !host.querySelector(
      ':scope > [slot="header"], :scope > [slot="navigation"], :scope > [slot="footer"]',
    )
  )
    return;
  const context = host.getCalendarContext();
  const { viewDate, view, value, canPrevious, canNext } = context;
  const key = [viewDate, view, String(value), canPrevious, canNext].join();
  if (key === host.contextKey) return;
  host.contextKey = key;
  host.emit('calendar-update', context);
}

/** Executes renderAvailability for WarDateTimePicker. */
export function renderAvailability(host: DateTimePickerHost) {
  if (!host.loadUnavailable) return nothing;
  const { year, month } = wallParts(host.cursor);
  const key = `${year}-${month}`;
  const status = host.availability.status(key);
  if (status === 'loading')
    return html`<div part="loading" role="status">
      Checking availability…
    </div>`;
  if (status !== 'error') return nothing;
  return html`<div part="load-error" role="alert">
    Availability could not be loaded.
    <button
      type="button"
      part="retry"
      @click=${() => {
        const load = host.loadUnavailable;
        if (load)
          host.availability.load(
            key,
            () => load({ year, month }),
            (error) =>
              host.emit('availability-error', { year, month, error }),
          );
      }}
    >
      Retry
    </button>
  </div>`;
}
