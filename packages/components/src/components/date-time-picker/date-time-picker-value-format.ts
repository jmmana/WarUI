import type { DateTimeConfig } from '@warlockcode/warui-core/datetime/model';
import { valueFormatHooks } from './entry.js';
import { dayWall } from './day-rules.js';
import { getMultiple } from './date-time-picker-multi-select.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';

/** The values of `valueFormat` that name a kind of value and are no pattern. */
const NAMED: Record<string, Partial<DateTimeConfig>> = {
  iso: { valueType: 'iso', isoFormat: 'date' },
  date: { valueType: 'date' },
  timestamp: { valueType: 'epoch', epochUnit: 'ms' },
};

/** `valueFormat` when it is a token pattern. */
export const getValuePattern = (
  host: DateTimePickerHost,
): string | undefined =>
  host.valueFormat && !Object.hasOwn(NAMED, host.valueFormat)
    ? host.valueFormat
    : undefined;

/** What `valueFormat` sets for a date: a named kind, or text in a pattern. */
export function getDateFormatConfig(format: string): Partial<DateTimeConfig> {
  return (
    NAMED[format] ?? {
      ...valueFormatHooks(format),
      valueType: 'iso',
      isoFormat: 'date',
    }
  );
}

/** One selected day as `valueFormat` or `valueType` writes it. */
function formatDay(host: DateTimePickerHost, day: string): unknown {
  const format = host.valueFormat;
  const pattern = getValuePattern(host);
  if (pattern) return valueFormatHooks(pattern).serializeValue!(day);
  const [year, month, date] = day.split('-').map(Number);
  const local = new Date(2000, 0, 1);
  local.setFullYear(year!, month! - 1, date);
  if (format === 'date') return local;
  if (format === 'timestamp') return local.getTime();
  if (format === 'iso') return day;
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
