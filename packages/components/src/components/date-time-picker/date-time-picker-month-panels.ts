import { handlePanelCall } from './date-time-picker-panel-loader.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { dayWall, isoDay } from './day-rules.js';
import { offsetOfMonth, topMonthAt } from './range-more.js';

import { handleWarnOnce } from './date-time-picker-validation.js';
import { addUnits, periodBounds } from '@warlockcode/warui-core/datetime/period';
import { partsToWall, wallParts } from '@warlockcode/warui-core/datetime/zone';
import { getPeriodOptions } from './date-time-picker-periods.js';
import { handleClampWall } from './date-time-picker-time-limits.js';

/** Executes scrollToMonth for WarDateTimePicker. */
export function handleScrollToMonth(host: DateTimePickerHost, target: number | string, options: { focus?: boolean } = {}): boolean {
  const el = host.renderRoot.querySelector<HTMLElement>(
    '.months[data-scroll]',
  );
  if (!host.scrollMode) return false;
  if (!el)
    return handlePanelCall(host, () => handleScrollToMonth(host, target, options));
  let index = target;
  const extend = host.mode === 'date';
  if (extend && typeof target === 'string') {
    const day = dayWall(target);
    // A day outside min and max is refused.
    if (day === undefined || host.blocked(day, day + 86_399_999)) return false;
    if (options.focus) {
      host.cursor = day;
      host.pendingFocus = true;
      host.requestUpdate();
    }
  }
  if (typeof target === 'string') {
    const base_ = host.scrollBase ?? host.cursor;
    const base = wallParts(base_);
    const want = wallParts(dayWall(target) ?? base_);
    index = (want.year - base.year) * 12 + want.month - base.month;
  }
  // A month the list does not reach yet, with no limit that way, is added.
  const past = (index as number) - getScrollTotal(host) + 1;
  const early = typeof target === 'string' && (index as number) < 0 && host.min === undefined;
  if (extend && (early || (past > 0 && host.max === undefined))) {
    if (early) host.scrollBase = dayWall(target) ?? host.scrollBase;
    else host.scrollExtra += past;
    host.requestUpdate();
    void host.updateComplete.then(() => handleScrollToMonth(host, target));
    return true;
  }
  index = Math.min(Math.max(index as number, 0), getScrollTotal(host) - 1);
  const heights = Array.from(
    { length: getScrollTotal(host) },
    () => host.monthPx,
  );
  el.scrollTo?.({
    top: offsetOfMonth(index, heights),
    behavior: host.noAnimation ? 'auto' : (host.scrollBehavior ?? 'auto'),
  });
  return true;
}

/** Computes panelCount for WarDateTimePicker. */
export function getPanelCount(host: DateTimePickerHost): number {
  const [wanted, most] =
    host.numberOfMonths === undefined
      ? [host.rangeMonths, 3]
      : [host.numberOfMonths, 4];
  return Math.min(Math.max(Math.trunc(wanted || 1), 1), most);
}

/** Executes monthStep for WarDateTimePicker. */
export function handleMonthStep(host: DateTimePickerHost, value: number | undefined, fallback: number): number {
  if (value === undefined) return fallback;
  if (Number.isInteger(value) && value > 0) return value;
  handleWarnOnce(host, 'navigationStep', 'war-date-time-picker: navigation steps must be positive integers');
  return fallback;
}

/** Executes movePanels for WarDateTimePicker. */
export function handleMovePanels(host: DateTimePickerHost, sign: 1 | -1, months: number): void {
  const count = host.view === 'day' ? getPanelCount(host) : 1;
  const first = wallParts(handleFirstMonth(host));
  for (let step = months; step > 0; step--) {
    const left = Date.UTC(first.year, first.month - 1 + sign * step, 1);
    const open = Array.from({ length: count }, (_, i) => {
      const p = wallParts(left);
      return Date.UTC(p.year, p.month - 1 + i, 1);
    }).filter((month) => {
      const p = wallParts(month);
      return !handleMonthBlocked(host, p.year, p.month);
    });
    if (!open.length) continue;
    const moved = addUnits(host.cursor, sign * step, 'month');
    const p = wallParts(moved);
    host.leftMonth = left;
    host.cursor = handleClampWall(host, handleMonthBlocked(host, p.year, p.month) ? (open[0] as number) : moved);
    return;
  }
}

/** Executes syncPanels for WarDateTimePicker. */
export function syncPanels(host: DateTimePickerHost): void {
  const target = host.parentElement;
  const wanted =
    host.responsiveBreakpoint !== undefined &&
    getPanelCount(host) > 1 &&
    !!target &&
    typeof ResizeObserver !== 'undefined';
  if (!wanted) {
    host.panelObserver?.disconnect();
    host.panelObserver = undefined;
    return;
  }
  if (host.panelObserver) return;
  host.panelObserver = new ResizeObserver(([entry]) => {
    const width = entry?.contentRect.width ?? 0;
    // 16px of hysteresis keeps a resize at the edge from flickering.
    const limit = (host.responsiveBreakpoint ?? 0) + (host.narrow ? 16 : 0);
    if (width < limit === host.narrow) return;
    host.narrow = !host.narrow;
    host.requestUpdate();
  });
  host.panelObserver.observe(target);
}

/** Executes firstMonth for WarDateTimePicker. */
export function handleFirstMonth(host: DateTimePickerHost): number {
  const count = getPanelCount(host);
  const p = wallParts(host.cursor);
  const month = Date.UTC(p.year, p.month - 1, 1);
  if (count === 1 || host.view !== 'day') return host.cursor;
  const left = host.leftMonth;
  const from = left === undefined ? undefined : wallParts(left);
  const gap = from ? (p.year - from.year) * 12 + p.month - from.month : -1;
  if (gap < 0 || gap >= count)
    host.leftMonth =
      gap >= count ? Date.UTC(p.year, p.month - count, 1) : month;
  return host.leftMonth as number;
}

/** Computes scrollTotal for WarDateTimePicker. */
export function getScrollTotal(host: DateTimePickerHost): number {
  const wanted = Math.trunc(host.scrollMonths || 12);
  return Math.min(Math.max(wanted, 1), 1200) + host.scrollExtra;
}

/** Handles onMonthsScroll callback for WarDateTimePicker. */
export function handleMonthsScroll(host: DateTimePickerHost, event: Event): void {
  const el = event.currentTarget as HTMLElement;
  host.scrollPx = el.scrollTop;
  host.scrollViewport = el.clientHeight;
  const first = el.querySelector<HTMLElement>('.month');
  if (first && first.offsetHeight > 0) host.monthPx = first.offsetHeight;
  const heights = Array.from(
    { length: getScrollTotal(host) },
    () => host.monthPx,
  );
  const top = topMonthAt(host.scrollPx, heights);
  if (top !== host.scrollTopMonth) {
    host.scrollTopMonth = top;
    const p = wallParts(host.scrollBase ?? host.cursor);
    host.emit('visible-month-change', {
      index: top,
      month: isoDay(Date.UTC(p.year, p.month - 1 + top, 1)),
    });
  }
  const visible = Math.ceil(host.scrollViewport / host.monthPx) || 1;
  if (
    host.infiniteScroll &&
    top + visible + 2 >= getScrollTotal(host) &&
    // Mode "date" may already be longer than that: its list can start at `min`.
    getScrollTotal(host) < (host.mode === 'date' ? 12_000 : 1200)
  )
    host.scrollExtra += 12;
  host.requestUpdate();
}

/** Executes monthBlocked for WarDateTimePicker. */
export function handleMonthBlocked(host: DateTimePickerHost, year: number, month: number): boolean {
  const wall = partsToWall({ year, month, day: 1 }) ?? 0;
  const bounds = periodBounds('month', wall, getPeriodOptions(host));
  return host.blocked(bounds.start, bounds.end);
}
