/**
 * The month list of scroll mode in mode "date": it starts at the `min` month,
 * ends at the `max` month, and follows the focused day. Loaded with the panel.
 */
import { wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { DateTimePickerHost } from './date-time-picker-host.js';

/** The cursor each picker was last drawn with. */
const drawn = new WeakMap<DateTimePickerHost, number>();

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
  void host.updateComplete.then(() =>
    requestAnimationFrame(() => {
      const list = host.renderRoot.querySelector<HTMLElement>('.months[data-scroll]');
      const height = list?.querySelector<HTMLElement>('.month')?.offsetHeight;
      if (list) list.scrollTop = index * (height || host.monthPx);
    }),
  );
}

/**
 * Sets where the list starts and how long it is, and brings the month of a moved
 * cursor on screen when it is not among the drawn ones.
 */
export function syncMonthList(host: DateTimePickerHost, shown: (index: number) => boolean) {
  handlePopupWatch(host);
  const { min, max } = host.model?.limits ?? {};
  const cursor = getMonthNumber(host.cursor);
  const moved = drawn.get(host) !== host.cursor;
  const fresh = host.scrollBase === undefined;
  drawn.set(host, host.cursor);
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
