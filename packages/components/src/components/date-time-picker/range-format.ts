import type { DateTimeConfig } from '@warlockcode/warui-core/datetime/model';
import { getDateFormatConfig } from './date-time-picker-value-format.js';
import { valueFormatHooks } from './entry.js';
import type { RangeShapeOptions } from './range-shape.js';

const DAY = 86_400_000;
const formatIsoDay = (ms: number): string =>
  new Date(ms).toISOString().slice(0, 10);

/** Parses `value-format` text (or ISO) to an ISO day; anything else is null. */
function parseFormattedDay(pattern: string, value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const day = String(valueFormatHooks(pattern).parseValue!(value)).slice(0, 10);
  const ms = /^\d{4}-\d{2}-\d{2}$/.test(day) ? Date.parse(day) : Number.NaN;
  return Number.isNaN(ms) || formatIsoDay(ms) !== day ? null : day;
}

/** Gets the range day adapter that reads and writes `value-format` text. */
export function getFormatAdapter(
  pattern: string,
): RangeShapeOptions['adapter'] {
  return {
    parse: (value) => parseFormattedDay(pattern, value),
    format: (day) => valueFormatHooks(pattern).serializeValue!(day),
  };
}

/** Formats a day of the week value: ISO, or in the `value-format` pattern. */
function formatWeekDay(ms: number, pattern: string): unknown {
  const day = formatIsoDay(ms);
  return pattern ? getDateFormatConfig(pattern).serializeValue!(day) : day;
}

/** Gets the Monday of ISO week 1, which is the week of January 4. */
function getFirstIsoMonday(year: number): number {
  const fourth = Date.UTC(year, 0, 4);
  return fourth - ((new Date(fourth).getUTCDay() + 6) % 7) * DAY;
}

/**
 * Parses `YYYY-Www` (or an object holding it) to the Thursday of that ISO week,
 * which lies in the same ISO week's row whatever day the picker's week starts on.
 * A week the year does not have stays text, so the value is invalid. Without the
 * week text, a `start` or `end` day written in `pattern` is read instead.
 */
export function parseWeekValue(raw: unknown, pattern = ''): unknown {
  const parts =
    typeof raw === 'object' && raw && !(raw instanceof Date)
      ? (raw as { week?: unknown; start?: unknown; end?: unknown })
      : undefined;
  const text = parts ? (parts.week ?? parts.start ?? parts.end) : raw;
  const match =
    typeof text === 'string' ? /^(\d{4})-W(\d{2})$/.exec(text) : null;
  if (!match) {
    // A `Date` or a timestamp too, after `week:date` or `week:timestamp`.
    const day = pattern
      ? getDateFormatConfig(pattern).parseValue!(text ?? raw)
      : undefined;
    return day ?? text ?? raw;
  }
  const year = Number(match[1]);
  const week = Number(match[2]);
  const monday = getFirstIsoMonday(year);
  const weeks = (getFirstIsoMonday(year + 1) - monday) / (7 * DAY);
  if (week < 1 || week > weeks) return text;
  return formatIsoDay(monday + ((week - 1) * 7 + 3) * DAY);
}

/**
 * Formats a day as `{ week, start, end }`: the ISO week of the fourth day of the
 * picker's week that holds it, with the ISO week's Monday and Sunday, as ISO days
 * or in `pattern`.
 */
export function formatWeekValue(
  value: unknown,
  weekStartsOn = 1,
  pattern = '',
): unknown {
  if (typeof value !== 'string') return value;
  const day = Date.parse(value.slice(0, 10));
  if (Number.isNaN(day)) return value;
  const first =
    day - ((new Date(day).getUTCDay() - weekStartsOn + 7) % 7) * DAY;
  const fourth = first + 3 * DAY;
  const monday = fourth - ((new Date(fourth).getUTCDay() + 6) % 7) * DAY;
  const year = new Date(monday + 3 * DAY).getUTCFullYear();
  const week = Math.round((monday - getFirstIsoMonday(year)) / (7 * DAY)) + 1;
  return {
    week: `${year}-W${String(week).padStart(2, '0')}`,
    start: formatWeekDay(monday, pattern),
    end: formatWeekDay(monday + 6 * DAY, pattern),
  };
}

/** Gets the model settings of `value-format="week[:pattern]"` in week mode. */
export function getWeekFormatConfig(
  valueFormat: string,
  getWeekStart: () => number,
): Partial<DateTimeConfig> {
  const pattern = valueFormat.slice('week:'.length);
  return {
    valueType: 'iso',
    isoFormat: 'date',
    parseValue: (raw) => parseWeekValue(raw, pattern),
    serializeValue: (value) => formatWeekValue(value, getWeekStart(), pattern),
  };
}
