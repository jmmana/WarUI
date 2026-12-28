import { setLive } from './announcement.js';
import { monthNames } from '@warlockcode/warui-core/datetime/format';
import { partsToWall, wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { getTypeToJumpTarget } from './date-time-picker-type-to-jump.js';
import { getFormatLocale } from './date-time-picker-locale.js';
import { handleClampWall } from './date-time-picker-time-limits.js';
import { handleWallBounds } from './date-time-picker-segment-editor.js';
import { handleMonthBlocked } from './date-time-picker-month-panels.js';

/** Executes jumpToMonth for WarDateTimePicker. */
export function handleJumpToMonth(host: DateTimePickerHost, year: number, month: number): void {
  for (let off = 0; off < 12; off++)
    for (const m of [month - off, month + off])
      if (m >= 1 && m <= 12 && !handleMonthBlocked(host, year, m)) {
        host.leftMonth = undefined;
        host.goToMonth(year, m);
        return;
      }
}

/** Whether `min` or `max` leaves no day of the year. */
function isYearOutside(host: DateTimePickerHost, year: number): boolean {
  const { min, max } = handleWallBounds(host);
  return (
    (min !== undefined && year < wallParts(min).year) ||
    (max !== undefined && year > wallParts(max).year)
  );
}

/** Escape drops the typed letters and does nothing else; true when it did. */
export function handleJumpEscape(host: DateTimePickerHost, event: KeyboardEvent): boolean {
  if (event.key !== 'Escape' || !host.typeToJump || !host.jumpBuffer) return false;
  event.preventDefault();
  event.stopPropagation();
  clearTimeout(host.jumpTimer);
  host.jumpBuffer = '';
  return true;
}

/** Executes jumpTo for WarDateTimePicker. */
export function handleJumpTo(host: DateTimePickerHost, character: string): void {
  clearTimeout(host.jumpTimer);
  host.jumpTimer = setTimeout(() => (host.jumpBuffer = ''), host.typeAheadTimeout ?? 900);
  host.jumpBuffer += character;
  const target = getTypeToJumpTarget(
    host.jumpBuffer,
    monthNames(getFormatLocale(host), 'long'),
  );
  if (!target) return;
  const p = wallParts(host.cursor);
  const wall = partsToWall({
    year: 'year' in target ? target.year : p.year,
    month: 'month' in target ? target.month : p.month,
    day: 1,
  });
  if (wall === undefined) return;
  if ('year' in target) {
    host.jumpBuffer = '';
    if (isYearOutside(host, target.year)) {
      setLive(host, 'navigation', host.getUi('jumpMiss', `${target.year} is not available`, { year: target.year }));
      return;
    }
  }
  host.cursor = handleClampWall(host, wall);
  host.pendingFocus = true;
}
