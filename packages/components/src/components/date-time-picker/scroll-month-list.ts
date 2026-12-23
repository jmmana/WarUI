/**
 * The month list of scroll mode in mode "date": it starts at the `min` month,
 * ends at the `max` month, and follows the focused day. Loaded with the panel.
 */
import { wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { isoDay } from './day-rules.js';

/** The cursor and the `min` and `max` each picker was last drawn with. */
const drawn = new WeakMap<DateTimePickerHost, { cursor: number; limits: string }>();

/** Counts months from year zero, to take differences. */
function getMonthNumber(wall: number) {
  const p = wallParts(wall);
  return p.year * 12 + p.month - 1;
}

/** Pickers that already forget their place when the popup opens or closes. */
const watched = new WeakSet<DateTimePickerHost>();

/** Makes the popup open on the selected month every time: a hidden list loses its place. */
function handlePopupWatch(host: DateTimePickerHost) {
  if (watched.has(host)) return;
  watched.add(host);
  host.addEventListener('war-open-change', (event) => {
    if (event.target !== host) return;
    drawn.delete(host);
    host.scrollBase = undefined;
    host.requestUpdate();
  });
}

/** Scrolls the list to one of its months, once it is on screen. */
function handleScrollToIndex(host: DateTimePickerHost, index: number) {
  host.scrollTopMonth = index;
  // A busy page may not have laid the list out yet: it cannot scroll until then.
  const place = (frames: number) =>
    requestAnimationFrame(() => {
      const list = host.renderRoot.querySelector<HTMLElement>('.months[data-scroll]');
      if (!list) return;
      const height = list.querySelector<HTMLElement>('.month')?.offsetHeight;
      list.scrollTop = index * (height || host.monthPx);
      if (frames && index && list.scrollHeight <= list.clientHeight) place(frames - 1);
    });
  void host.updateComplete.then(() => place(60));
}

/** The pending report of each list, and what was last reported. */
const reports = new WeakMap<DateTimePickerHost, { timer?: number; sent?: string }>();

/**
 * The first and last months on screen, from the scroll position: the month
 * elements may still be those of the previous window.
 */
function getShownRange(host: DateTimePickerHost, list: Element) {
  const base = wallParts(host.scrollBase ?? host.cursor);
  const month = (pixel: number) =>
    isoDay(Date.UTC(base.year, base.month - 1 + Math.floor(pixel / host.monthPx), 1));
  const top = list.scrollTop;
  return { first: month(top + 1), last: month(Math.max(top + 1, top + list.clientHeight - 1)) };
}

/** Reports the months on screen once scrolling has stopped. */
export function handleListScroll(host: DateTimePickerHost, list: Element) {
  const report = reports.get(host) ?? {};
  reports.set(host, report);
  clearTimeout(report.timer);
  report.timer = window.setTimeout(() => {
    // A removed picker reports nothing.
    if (!host.isConnected) return;
    const range = getShownRange(host, list);
    const key = `${range.first} ${range.last}`;
    if (key === report.sent) return;
    report.sent = key;
    host.emit('visible-range-change', range);
  }, 150);
}

/**
 * Back to paged months: the month the reader scrolled to stays on screen, unless
 * the cursor's month is still among those in view.
 */
export function handleListLeave(host: DateTimePickerHost) {
  const top = getMonthNumber(host.scrollBase!) + host.scrollTopMonth;
  const inView = Math.ceil(host.scrollViewport / host.monthPx) || 1;
  const ahead = getMonthNumber(host.cursor) - top;
  if (ahead >= 0 && ahead < inView) return;
  host.cursor = Date.UTC(Math.floor(top / 12), top % 12, 1);
  // The header is already drawn with the old month.
  void host.updateComplete.then(() => host.requestUpdate());
}

/**
 * Sets where the list starts and how long it is, and brings the month of a moved
 * cursor on screen when it is not among the drawn ones.
 */
export function syncMonthList(host: DateTimePickerHost, shown: (index: number) => boolean) {
  handlePopupWatch(host);
  const { min, max } = host.model?.limits ?? {};
  const cursor = getMonthNumber(host.cursor);
  const limits = `${String(min)} ${String(max)}`;
  const before = drawn.get(host);
  const moved = before?.cursor !== host.cursor;
  // New limits start the list over.
  const fresh = host.scrollBase === undefined || (!!before && before.limits !== limits);
  drawn.set(host, { cursor: host.cursor, limits });
  if (fresh) host.scrollBase = min === undefined ? host.cursor : host.model!.toWall(min);
  // Without a `min`, going back past the first month moves the start.
  const back = !fresh && min === undefined && cursor < getMonthNumber(host.scrollBase!);
  if (back) host.scrollBase = host.cursor;
  const first = getMonthNumber(host.scrollBase!);
  const index = Math.max(cursor - first, 0);
  const wanted = Math.min(Math.max(Math.trunc(host.scrollMonths || 12), 1), 1200);
  if (max !== undefined) {
    const total = getMonthNumber(host.model!.toWall(max)) - first + 1;
    // A thousand years: far inside what a browser lays out in one element.
    host.scrollExtra = Math.min(Math.max(total, 1), 12_000) - wanted;
  } else if (fresh) host.scrollExtra = index;
  else if (index >= wanted + host.scrollExtra) host.scrollExtra = index - wanted + 1;
  if (fresh || back || (moved && !shown(index)))
    handleScrollToIndex(host, index);
}
