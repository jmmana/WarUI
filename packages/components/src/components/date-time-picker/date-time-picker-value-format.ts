import type { DateTimeConfig } from '@warlockcode/warui-core/datetime/model';
import { valueFormatHooks } from './entry.js';
import { dayWall } from './day-rules.js';
import { getMultiple } from './date-time-picker-multi-select.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';

/** The values of `valueFormat` that name a kind of value and are no pattern. */
const NAMED = ['iso', 'date', 'timestamp'];

/** A `YYYY-MM-DD` day at midnight on this machine, whatever `timeZone` says. */
function getLocalMidnight(day: string): Date {
  const [year, month, date] = day.slice(0, 10).split('-').map(Number);
  const local = new Date(2000, 0, 1);
  // Not the constructor: it reads the years 0 to 99 as 19xx.
  local.setFullYear(year!, month! - 1, date);
  return local;
}

/** The day, on this machine, of a `Date` or a timestamp; other values as given. */
function getLocalDay(raw: unknown): unknown {
  const at = typeof raw === 'number' ? new Date(raw) : raw;
  if (!(at instanceof Date) || Number.isNaN(at.getTime())) return raw;
  const two = (n: number): string => String(n).padStart(2, '0');
  const year = String(at.getFullYear()).padStart(4, '0');
  return `${year}-${two(at.getMonth() + 1)}-${two(at.getDate())}`;
}

/** A day as the named format writes it. */
function formatNamed(format: string, day: string): unknown {
  if (format === 'date') return getLocalMidnight(day);
  if (format === 'timestamp') return getLocalMidnight(day).getTime();
  return day;
}

/** `valueFormat` when it is a token pattern. */
export const getValuePattern = (
  host: DateTimePickerHost,
): string | undefined =>
  host.valueFormat && !NAMED.includes(host.valueFormat)
    ? host.valueFormat
    : undefined;

/** What `valueFormat` sets for a date: a named kind, or text in a pattern. */
export function getDateFormatConfig(format: string): Partial<DateTimeConfig> {
  const hooks = !NAMED.includes(format)
    ? valueFormatHooks(format)
    : {
        parseValue: getLocalDay,
        serializeValue: (day: unknown): unknown =>
          typeof day === 'string' ? formatNamed(format, day) : day,
      };
  return { ...hooks, valueType: 'iso', isoFormat: 'date' };
}

/** One selected day as `valueFormat` or `valueType` writes it. */
function formatDay(host: DateTimePickerHost, day: string): unknown {
  const format = host.valueFormat;
  const pattern = getValuePattern(host);
  if (pattern) return valueFormatHooks(pattern).serializeValue!(day);
  if (format) return formatNamed(format, day);
  if (host.valueType === 'date') return new Date(dayWall(day)!);
  if (host.valueType !== 'epoch') return day;
  return dayWall(day)! / (host.epochUnit === 's' ? 1000 : 1);
}

/** The value of several dates or periods: a list, empty when there is none. */
export function getMultipleValue(
  host: DateTimePickerHost,
): unknown[] | undefined {
  if (!getMultiple(host)) return undefined;
  if (host.mode !== 'date') return host.getSelectedValues();
  return host.getSelectedDates().map((day) => formatDay(host, day));
}
