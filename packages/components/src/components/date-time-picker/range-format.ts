import type { DateTimeConfig } from '@warlockcode/warui-core/datetime/model';
import { valueFormatHooks } from './entry.js';
import type { RangeShapeOptions } from './range-shape.js';

const DAY = 86_400_000;
const formatIsoDay = (ms: number): string =>
  new Date(ms).toISOString().slice(0, 10);

/** Gets the range day adapter that reads and writes `value-format` text. */
export function getFormatAdapter(
  pattern: string,
): RangeShapeOptions['adapter'] {
  const hooks = valueFormatHooks(pattern);
  return {
    parse: (value) =>
      typeof value === 'string'
        ? String(hooks.parseValue!(value)).slice(0, 10)
        : null,
    format: (day) => hooks.serializeValue!(day),
  };
}

/** Parses `YYYY-Www` (or an object holding it) to the Monday of that ISO week. */
export function parseWeekValue(raw: unknown): unknown {
  const text =
    typeof raw === 'object' && raw ? (raw as { week?: unknown }).week : raw;
  const match =
    typeof text === 'string' ? /^(\d{4})-W(\d{2})$/.exec(text) : null;
  if (!match) return raw;
  const fourth = Date.UTC(Number(match[1]), 0, 4);
  const monday = fourth - ((new Date(fourth).getUTCDay() + 6) % 7) * DAY;
  return formatIsoDay(monday + (Number(match[2]) - 1) * 7 * DAY);
}

/** Formats a day of the week as `{ week, start, end }` with the ISO week-year. */
export function formatWeekValue(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  const day = Date.parse(value.slice(0, 10));
  if (Number.isNaN(day)) return value;
  // A locale week may start on Sunday; its fourth day is inside the ISO week it mostly covers.
  const middle = day + 3 * DAY;
  const monday = middle - ((new Date(middle).getUTCDay() + 6) % 7) * DAY;
  const year = new Date(monday + 3 * DAY).getUTCFullYear();
  const week =
    Math.floor((monday + 3 * DAY - Date.UTC(year, 0, 1)) / (7 * DAY)) + 1;
  return {
    week: `${year}-W${String(week).padStart(2, '0')}`,
    start: formatIsoDay(monday),
    end: formatIsoDay(monday + 6 * DAY),
  };
}

/** Gets the model settings of `value-format="week"` in week mode. */
export function getWeekFormatConfig(): Partial<DateTimeConfig> {
  return {
    valueType: 'iso',
    isoFormat: 'date',
    parseValue: parseWeekValue,
    serializeValue: formatWeekValue,
  };
}
