import { handlePanelCall } from './date-time-picker-panel-loader.js';

import { addUnits, periodBounds, startOfDay } from '@warlockcode/warui-core/datetime/period';
import { partsToWall, wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { DAY_MS, dayProblem, dayWall, isoDay } from './day-rules.js';

import { formatTodayWall } from './date-time-picker-formatting.js';
import { handleRules } from './date-time-picker-constraints.js';
import { handleWarnOnce } from './date-time-picker-validation.js';
import { getMultiplePeriods, getPeriodOptions, handleChangeView, handlePeriodKey } from './date-time-picker-periods.js';
import { handlePickDates } from './date-time-picker-day-selection.js';
import { getMultiple, getSelectionMode } from './date-time-picker-multi-select.js';

import { handleClampWall, handleShiftCursor } from './date-time-picker-time-limits.js';
import { getPanelCount, handleMonthStep, handleMovePanels } from './date-time-picker-month-panels.js';

/** Executes yearPage for WarDateTimePicker. */
export function handleYearPage(host: DateTimePickerHost, year: number): { start: number; count: number; padded: boolean; first: number; last: number; } {
  let n = Math.max(1, Math.floor(host.yearsPerPage));
  const align = host.yearWindowAlign;
  if (align && (n < 4 || n > 40)) {
    handleWarnOnce(host, 'yearsPerPage', `war-date-time-picker: yearsPerPage ${n} is outside 4-40; 12 is used.`);
    n = 12;
  }
  if (align === 'centered' || align === 'fixed') {
    const from = host.yearWindowStart ?? 2000;
    const first = align === 'centered' ? year - Math.floor((n - 1) / 2) : from + Math.floor((year - from) / n) * n;
    return { start: first, count: n, padded: false, first, last: first + n - 1 };
  }
  if (n === 12) {
    const d = Math.floor(year / 10) * 10;
    return { start: d - 1, count: 12, padded: true, first: d, last: d + 9 };
  }
  const start = Math.floor(year / n) * n;
  return {
    start,
    count: n,
    padded: false,
    first: start,
    last: start + n - 1,
  };
}

/** First and last moment of what the view shows, adjacent years and decades apart. */
export function getViewWindow(host: DateTimePickerHost): { start: number; end: number } {
  const view = host.view;
  const { year, month } = wallParts(host.cursor);
  const span = (first: number, last: number, from = 1) => ({
    start: partsToWall({ year: first, month: from, day: 1 }) ?? 0,
    end: (partsToWall({ year: last + 1, month: from, day: 1 }) ?? 0) - 1,
  });
  if (view === 'day') return periodBounds('month', host.cursor, getPeriodOptions(host));
  if (view === 'month') return span(year, year);
  if (view === 'quarter') {
    const from = host.fiscalYearStartMonth;
    const started = month >= from ? year : year - 1;
    return span(started, started, from);
  }
  if (view === 'year') {
    const page = handleYearPage(host, year);
    return span(page.first, page.last);
  }
  const century = Math.floor(year / 100) * 100;
  return span(century, century + 99);
}

/** Executes chooseToday for WarDateTimePicker. */
export function handleChooseToday(host: DateTimePickerHost): void {
  const today = formatTodayWall(host);
  host.goToToday();
  if (host.locked || host.blocked(today, today + DAY_MS - 1)) return;
  if (dayProblem(today, handleRules(host))) return;
  if (getMultiplePeriods(host))
    handlePickDates(host, [handlePeriodKey(host, today)], 'keyboard', false);
  else if (getMultiple(host)) handlePickDates(host, [isoDay(today)], 'keyboard', false);
  else if (getSelectionMode(host) === 'range') host.handlePickRangeDay(today);
  else host.pickCell('day', today);
}

/** Executes loadMonth for WarDateTimePicker. */
export function loadMonth(host: DateTimePickerHost): void {
  const load = host.loadUnavailable;
  if (
    !load ||
    host.view !== 'day' ||
    (host.display === 'popup' && !host.open)
  )
    return;
  const { year, month } = wallParts(host.cursor);
  const key = `${year}-${month}`;
  if (host.availability.status(key)) return;
  host.availability.load(
    key,
    () => load({ year, month }),
    (error) => host.emit('availability-error', { year, month, error }),
  );
}

/** Executes navigate for WarDateTimePicker. */
export function handleNavigate(host: DateTimePickerHost, direction: 'previous' | 'next', source: 'button' | 'keyboard' | 'swipe' | 'api' | 'drag' = 'button',): void {
  const before = host.cursor;
  const sign = direction === 'next' ? 1 : -1;
  const paged =
    host.view === 'day' &&
    (host.numberOfMonths !== undefined || host.navigationStep !== undefined);
  if (paged)
    handleMovePanels(host, sign, handleMonthStep(host, host.navigationStep, host.pagedNavigation ? getPanelCount(host) : 1));
  else if (host.weekStrip && host.view === 'day')
    host.cursor = host.cursor + sign * 7 * 86_400_000;
  else handleShiftCursor(host, sign);
  if (host.view === 'day' && !paged && !host.weekStrip) {
    const month = periodBounds('month', host.cursor, getPeriodOptions(host));
    // A month wholly outside min/max has nothing to pick.
    if (host.blocked(month.start, month.end)) host.cursor = before;
  }
  let redirect: string | undefined;
  if (
    !host.emit(
      'before-navigate',
      {
        direction,
        source,
        view: host.view,
        target: isoDay(host.cursor),
        redirectTo: (day: string) => {
          redirect = day;
        },
      },
      { cancelable: true },
    )
  ) {
    host.cursor = before;
    return;
  }
  const redirected = redirect === undefined ? undefined : dayWall(redirect);
  if (redirected !== undefined) host.cursor = handleClampWall(host, redirected);
  host.slideKey = `${direction}-${host.slideCount++ % 2}`;
  host.pendingFocus = false;
  const shown = getViewWindow(host);
  host.emit('navigation', { view: host.view, direction, start: isoDay(shown.start), end: isoDay(shown.end) });
  host.requestUpdate();
}

/** Computes activeDate for WarDateTimePicker. */
export function getActiveDate(host: DateTimePickerHost): Date {
  return new Date(host.cursor);
}

/** Executes navigateTo for WarDateTimePicker. */
export function handleNavigateTo(host: DateTimePickerHost, date: Date | number | string, options: { clamp?: boolean } = {},): boolean {
  let ms = date instanceof Date ? date.getTime() : new Date(date).getTime();
  if (!Number.isFinite(ms) || !host.model) return false;
  if (options.clamp) {
    for (const [bound, pick] of [
      [host.min, Math.max],
      [host.max, Math.min],
    ] as const) {
      const b =
        bound === undefined ? NaN : new Date(bound as never).getTime();
      if (Number.isFinite(b)) ms = pick(ms, b);
    }
  }
  const target = startOfDay(host.model.toWall(ms));
  const proceed = host.emit(
    'before-navigate',
    {
      from: isoDay(host.cursor).slice(0, 7),
      to: isoDay(target).slice(0, 7),
    },
    { cancelable: true },
  );
  if (!proceed) return false;
  host.cursor = target;
  host.emit('navigation', {
    view: host.view,
    direction: 'api',
    month: isoDay(host.cursor).slice(0, 7),
  });
  return true;
}

/** Executes focusDate for WarDateTimePicker. */
export function focusDate(host: DateTimePickerHost, date: Date | number | string): boolean {
  const ms =
    typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)
      ? new Date(`${date}T00:00:00`).getTime()
      : date instanceof Date
        ? date.getTime()
        : new Date(date).getTime();
  if (!Number.isFinite(ms) || !host.model) return false;
  host.cursor = handleClampWall(host, startOfDay(host.model.toWall(ms)));
  host.pendingFocus = true;
  host.requestUpdate();
  // The cell takes focus once the panel is there.
  handlePanelCall(host, () => focusDate(host, date));
  return true;
}

/** Executes getFocusedDate for WarDateTimePicker. */
export function getFocusedDateValue(host: DateTimePickerHost): string {
  return isoDay(host.cursor);
}

/** Executes goToMonth for WarDateTimePicker. */
export function handleGoToMonth(host: DateTimePickerHost, year: number, month: number): boolean {
  if (!Number.isInteger(year) || !Number.isInteger(month)) return false;
  if (month < 1 || month > 12) return false;
  const p = wallParts(host.cursor);
  host.cursor = addUnits(
    host.cursor,
    (year - p.year) * 12 + (month - p.month),
    'month',
  );
  host.pendingFocus = false;
  host.emit('view-change', {
    view: host.view,
    previousView: host.view,
    reason: 'goToMonth',
    year,
    month,
  });
  host.requestUpdate();
  return true;
}

/** Executes goToToday for WarDateTimePicker. */
export function handleGoToToday(host: DateTimePickerHost): void {
  if (host.view !== 'day') handleChangeView(host, 'day', 'goToToday');
  host.cursor = formatTodayWall(host);
  host.pendingFocus = true;
  host.requestUpdate();
}

/** Computes focusedDate for WarDateTimePicker. */
export function getFocusedDate(host: DateTimePickerHost): Date {
  return new Date(host.cursor);
}
