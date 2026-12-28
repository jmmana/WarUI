import { periodBounds } from '@warlockcode/warui-core/datetime/period';
import { wallParts } from '@warlockcode/warui-core/datetime/zone';
import { getPeriodOptions } from './date-time-picker-periods.js';
import type { WarDateTimePickerCalendarContext } from './calendar-context.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { DAY_MS, dayProblem, dayWall, isoDay } from './day-rules.js';

import { handleRules } from './date-time-picker-constraints.js';
import { getPanelCount, handleFirstMonth, handleMonthBlocked } from './date-time-picker-month-panels.js';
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

/** On opening with no selection, a disabled today gives the focus to the first enabled day. */
export function syncOpenCursor(host: DateTimePickerHost): void {
  if (host.view !== 'day' || !host.model || host.model.displayMs != null) return;
  const off = (wall: number) =>
    !!dayProblem(wall, handleRules(host)) || host.blocked(wall, wall + DAY_MS - 1);
  if (!host.cursor || !off(host.cursor)) return;
  const month = periodBounds('month', host.cursor, getPeriodOptions(host));
  for (let wall = month.start; wall <= month.end; wall += DAY_MS)
    if (!off(wall)) {
      host.cursor = wall;
      return;
    }
}
