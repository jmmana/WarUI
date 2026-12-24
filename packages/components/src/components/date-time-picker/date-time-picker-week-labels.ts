import { periodBounds, weekNumber, weekSystem } from '@warlockcode/warui-core/datetime/period';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { dayProblem } from './day-rules.js';
import { handleSystem } from './date-time-picker-api-events.js';
import { handleWarnOnce } from './date-time-picker-validation.js';
import { getPeriodOptions } from './date-time-picker-periods.js';
import { handleRules } from './date-time-picker-constraints.js';
import { getFormatLocale, handleLocaleWeek } from './date-time-picker-locale.js';

/** Executes weekendDays for WarDateTimePicker. */
export function handleWeekendDays(host: DateTimePickerHost): number[] {
  const locale = new Intl.Locale(getFormatLocale(host) ?? host.i18n.locale);
  const info = locale as unknown as {
    getWeekInfo?: () => { weekend?: number[] };
    weekInfo?: { weekend?: number[] };
  };
  const days = info.getWeekInfo?.().weekend ?? info.weekInfo?.weekend;
  return (days ?? [6, 7]).map((d) => d % 7);
}

/** Executes numberSystem for WarDateTimePicker. */
export function handleNumberSystem(host: DateTimePickerHost) {
  const grid = handleSystem(host);
  if (host.weekNumberMode === 'iso') return weekSystem('iso');
  if (host.weekNumberMode === 'locale')
    return {
      weekStartsOn: grid.weekStartsOn,
      minimalDaysInFirstWeek:
        host.minimalDaysInFirstWeek ?? handleLocaleWeek(host)?.minimalDays ?? 1,
    };
  return grid;
}

/** Executes weekLabel for WarDateTimePicker. */
export function handleWeekLabel(host: DateTimePickerHost, week: { wall: number }[]): { text: string; week: number; weekYear: number; } {
  const system = handleNumberSystem(host);
  const grid = handleSystem(host);
  let anchor = week[0]?.wall ?? 0;
  if (host.weekNumberMode === 'iso') {
    if (grid.weekStartsOn !== 1)
      handleWarnOnce(host, 'isoWeekStart', 'war-date-time-picker: ISO week numbers use the Thursday of each row when the week does not start on Monday');
    anchor = week[(4 - grid.weekStartsOn + 7) % 7]?.wall ?? anchor;
  }
  const n = weekNumber(anchor, system);
  const custom = host.weekNumberFn?.(week.map((c) => new Date(c.wall)));
  return { text: String(custom ?? n.week), ...n };
}

/** Executes onWeekNumber for WarDateTimePicker. */
export function handleWeekNumber(host: DateTimePickerHost, week: { wall: number }[], n: { week: number; weekYear: number },) {
  const dates: Date[] = [];
  const disabledDates: Date[] = [];
  for (const c of week) {
    const bounds = periodBounds('date', c.wall, getPeriodOptions(host));
    (host.blocked(bounds.start, bounds.end) ||
    dayProblem(c.wall, handleRules(host))
      ? disabledDates
      : dates
    ).push(new Date(c.wall));
  }
  host.emit('week-number-click', {
    weekNumber: n.week,
    weekYear: n.weekYear,
    dates,
    disabledDates,
  });
  if (host.selectWeekOnWeekNumberClick && host.mode === 'week' && week[0])
    host.pickCell('day', week[0].wall);
}
