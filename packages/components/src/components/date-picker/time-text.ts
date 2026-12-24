import { getMillis, getPrecision } from './time-millis.js';
import {
  localeHourCycle,
  parseTypedTime,
} from '@warlockcode/warui-core/datetime/plain-time';
import {
  dayPeriods,
  formatTokens,
} from '@warlockcode/warui-core/datetime/format';
import {
  formatJoinedValue,
  formatTwoDigits,
  getShownHour,
  getValueDay,
  getValueSeconds,
  isTwelveHour,
} from './time-clock.js';
import { formatDigits, parseDigits } from './time-digits.js';
import type { WarDatePicker } from './war-date-picker.js';
import type { WarHourCycle } from './time-types.js';

/** The hour cycle in use: the property, or the locale's. */
export const getHourCycle = (host: WarDatePicker): WarHourCycle =>
  host.hourCycle ?? localeHourCycle(host.locale);

/** The words for AM and PM. */
export const getPeriodLabels = (
  host: WarDatePicker,
): { am: string; pm: string } => host.meridiemLabels ?? dayPeriods(host.locale);

/** A time as the input shows it. */
export function formatClock(host: WarDatePicker, seconds: number): string {
  return formatDigits(host, formatLatinClock(host, seconds));
}

function formatLatinClock(host: WarDatePicker, seconds: number): string {
  if (host.timeFormat)
    return formatTokens(seconds * 1000, host.timeFormat, {
      locale: host.locale,
      meridiemLabels: getPeriodLabels(host),
    });
  const cycle = getHourCycle(host);
  const hour = Math.floor(seconds / 3600);
  const shown = getShownHour(hour, cycle);
  const head = isTwelveHour(cycle) ? String(shown) : formatTwoDigits(shown);
  let text = `${head}:${formatTwoDigits(Math.floor(seconds / 60) % 60)}`;
  if (host.showSeconds) text += `:${formatTwoDigits(Math.floor(seconds % 60))}`;
  if (host.showMilliseconds)
    text += `.${String(getMillis(seconds)).padStart(3, '0')}`;
  if (!isTwelveHour(cycle)) return text;
  const labels = getPeriodLabels(host);
  return `${text} ${hour >= 12 ? labels.pm : labels.am}`;
}

/** A value as the input shows it; other text stays as it is. */
export function formatShownValue(host: WarDatePicker, value: string): string {
  const seconds = getValueSeconds(value);
  const day = host.mode === 'datetime' ? getValueDay(value) : '';
  if (seconds === undefined) return day ? host['formatDate'](day) : value;
  const clock = formatClock(host, seconds);
  return day ? `${host['formatDate'](day)} ${clock}` : clock;
}

/** The day period a text names: custom labels, then `a` or `p`. */
function getTypedPeriod(
  host: WarDatePicker,
  text: string,
): 'am' | 'pm' | undefined {
  const labels = getPeriodLabels(host);
  const lower = text.toLowerCase();
  if (lower.endsWith(labels.am.toLowerCase())) return 'am';
  if (lower.endsWith(labels.pm.toLowerCase())) return 'pm';
  const letter = /([ap])\.?\s?(?:m\.?)?$/.exec(lower)?.[1];
  return letter ? (`${letter}m` as 'am' | 'pm') : undefined;
}

/** Typed time as seconds since midnight; on a 12-hour clock a bare hour keeps the period in use. */
export function parseClock(
  host: WarDatePicker,
  text: string,
): number | undefined {
  text = parseDigits(text);
  if (host.parseTime) return getValueSeconds(host.parseTime(text) ?? '');
  const fraction = /(:\d\d)[.,](\d{1,3})(?!\d)/.exec(text);
  if (fraction) text = text.replace(fraction[0], fraction[1]!);
  const period = getTypedPeriod(host, text);
  const digits = period ? text.replace(/[^\d:.h]+$/i, '') : text;
  let seconds = parseTypedTime(digits, host.locale);
  if (seconds === undefined) return undefined;
  const hour = Math.floor(seconds / 3600);
  const before = getValueSeconds(host.value);
  const kept = before !== undefined && before >= 43_200 ? 'pm' : 'am';
  const used =
    period ??
    (isTwelveHour(getHourCycle(host)) && hour >= 1 && hour <= 12
      ? kept
      : undefined);
  if (fraction) seconds += Number(fraction[2]!.padEnd(3, '0')) / 1000;
  if (!used) return seconds;
  if (hour > 12) return undefined;
  return (seconds % 43_200) + (used === 'pm' ? 43_200 : 0);
}

/** Typed text as a value of the mode: pasted ISO text, or a day and a time. */
export function parseTypedValue(
  host: WarDatePicker,
  text: string,
): string | undefined {
  text = parseDigits(text);
  const iso = /^(\d{4}-\d\d-\d\d)[T ](\d\d:\d\d(?::\d\d(?:\.\d{1,3})?)?)/.exec(
    text.trim(),
  );
  const split = /^(.*\S)[\s,T]+(\d[\d:.h]*\s*\D{0,5})$/i.exec(text.trim());
  const datetime = host.mode === 'datetime';
  const dayText = iso?.[1] ?? (datetime ? split?.[1] : '');
  const clockText = iso?.[2] ?? (datetime ? split?.[2] : text.trim());
  const day = datetime ? host['parseDate'](dayText ?? '') : '';
  const seconds = parseClock(host, clockText ?? '');
  if (seconds === undefined || (datetime && !day)) return undefined;
  return formatJoinedValue(day, seconds, getPrecision(host));
}
