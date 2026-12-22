import { monthNames } from '@warlockcode/warui-core/datetime/format';
import { partsToWall, wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { typeToJumpTarget } from './keymap.js';
import { getFormatLocale } from './date-time-picker-locale.js';
import { handleClampWall } from './date-time-picker-time-limits.js';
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

/** Executes jumpTo for WarDateTimePicker. */
export function handleJumpTo(host: DateTimePickerHost, character: string): void {
  clearTimeout(host.jumpTimer);
  host.jumpTimer = setTimeout(() => (host.jumpBuffer = ''), 900);
  host.jumpBuffer += character;
  const target = typeToJumpTarget(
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
  if ('year' in target) host.jumpBuffer = '';
  host.cursor = handleClampWall(host, wall);
  host.pendingFocus = true;
}
