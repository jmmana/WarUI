import { getSelectionMode } from './date-time-picker-multi-select.js';
import type { ViewName } from '@warlockcode/warui-core/datetime/period';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { setLive } from './announcement.js';
import { formatDay } from './date-time-picker-formatting.js';
import { dayWall, isoDay } from './day-rules.js';
import { getRangeLimits } from './range-limits.js';
import { startOfDay } from '@warlockcode/warui-core/datetime/period';

/** Executes previewLengthText for WarDateTimePicker. */
export function handlePreviewLengthText(host: DateTimePickerHost, iso: string): string {
  const start = host.rangeValue?.start;
  if (getSelectionMode(host) !== 'range' || !start || host.rangeValue?.end) return '';
  const days = Math.abs(Date.parse(iso) - Date.parse(start)) / 86400000;
  return (host.previewDescriptionTemplate ?? '').replace('{n}', String(days));
}

/** Says the end a half-picked range would have at the focused day; nothing is picked. */
export function handleSayPreview(host: DateTimePickerHost, wall: number): void {
  const start = host.rangeValue?.start;
  if (!host.announce && !host.rangeAnnouncements) return;
  if (getSelectionMode(host) !== 'range' || !start || host.rangeValue?.end) return;
  const from = dayWall(start);
  if (from === null || from === undefined || startOfDay(wall) === from) return;
  const gap = Math.abs(Math.round((startOfDay(wall) - from) / 86400000));
  const end = formatDay(host, isoDay(wall));
  const nights = getRangeLimits(host).unit === 'nights';
  const n = nights ? gap : gap + 1;
  const values = { end, n };
  const message = nights
    ? host.getUi('rangePreviewNights', `Range end preview ${end}, ${n} nights selected`, values)
    : host.getUi('rangePreviewDays', `Range end preview ${end}, ${n} days selected`, values);
  setLive(host, 'range', message);
  host.requestUpdate();
}

/** Executes previewRange for WarDateTimePicker. */
export function handlePreviewRange(host: DateTimePickerHost, view: ViewName, wall: number): void {
  const range = host.rangeValue;
  if (host.showRangePreview === false) return;
  if (view !== 'day' || getSelectionMode(host) !== 'range') return;
  if (!range?.start || range.end) return;
  host.hoverWall = wall;
  host.requestUpdate();
}
