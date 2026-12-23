/** The text of a time: tick labels, point labels and the span the axis covers. */
import { getInstants, getWallTime, getZoneOffset } from './time-zone.js';
import type { TimeCalendar, TimeInterval } from './time-ticks.js';

export interface TimeText extends TimeCalendar {
  locale: string | undefined;
}

function getZonedText(
  instant: number,
  time: TimeText,
  options: Intl.DateTimeFormatOptions,
): string {
  // Formatting the wall time as UTC reads the same in every zone, `local` included.
  return new Intl.DateTimeFormat(time.locale, {
    ...options,
    timeZone: 'UTC',
    hourCycle: 'h23',
  }).format(getWallTime(instant, time.zone));
}

/** The offset of the zone at an instant, such as `+02` or `+05:30`. */
export function getOffsetText(instant: number, zone: string): string {
  const minutes = Math.round(getZoneOffset(instant, zone) / 60_000);
  const size = Math.abs(minutes);
  const two = (n: number) => String(n).padStart(2, '0');
  const rest = size % 60 ? `:${two(size % 60)}` : '';
  return `${minutes < 0 ? '-' : '+'}${two(Math.floor(size / 60))}${rest}`;
}

/** Which of the two readings of a repeated wall time an instant is: 1 or 2; 0 when it is not repeated. */
export function getRepeatIndex(instant: number, zone: string): number {
  const both = getInstants(getWallTime(instant, zone), zone);
  return both.length > 1 ? both.indexOf(instant) + 1 : 0;
}

/** The fiscal year, named after the calendar year it ends in, and its quarter. */
export function getFiscalPeriod(instant: number, time: TimeCalendar) {
  const date = new Date(getWallTime(instant, time.zone));
  const index = date.getUTCMonth() - (time.fiscalYearStart - 1);
  const isNext = time.fiscalYearStart > 1 && index >= 0;
  return {
    year: date.getUTCFullYear() + (isNext ? 1 : 0),
    quarter: Math.floor(((index + 12) % 12) / 3) + 1,
  };
}

/** Fills `{yyyy}`, `{MMM}`, `{d}`, `{HH}`, `{Q}`, `{FY}` and their kin. */
export function formatTemplate(
  template: string,
  instant: number,
  time: TimeText,
): string {
  const date = new Date(getWallTime(instant, time.zone));
  const fiscal = getFiscalPeriod(instant, time);
  const two = (n: number) => String(n).padStart(2, '0');
  const month = date.getUTCMonth() + 1;
  const tokens: Record<string, () => string> = {
    yyyy: () => String(date.getUTCFullYear()),
    yy: () => two(date.getUTCFullYear() % 100),
    MMMM: () => getZonedText(instant, time, { month: 'long' }),
    MMM: () => getZonedText(instant, time, { month: 'short' }),
    MM: () => two(month),
    M: () => String(month),
    EEE: () => getZonedText(instant, time, { weekday: 'short' }),
    dd: () => two(date.getUTCDate()),
    d: () => String(date.getUTCDate()),
    HH: () => two(date.getUTCHours()),
    mm: () => two(date.getUTCMinutes()),
    ss: () => two(date.getUTCSeconds()),
    SSS: () => String(date.getUTCMilliseconds()).padStart(3, '0'),
    Q: () => String(fiscal.quarter),
    FY: () => String(fiscal.year),
    fy: () => two(fiscal.year % 100),
  };
  return template.replace(
    /\{(\w+)\}/g,
    (all: string, name: string) => tokens[name]?.() ?? all,
  );
}

/** A tick label: the unit of the ticks, or the larger one where a tick starts it. */
export function formatTick(
  instant: number,
  interval: TimeInterval,
  time: TimeText,
): string {
  const date = new Date(getWallTime(instant, time.zone));
  const isNewDay = !(date.getTime() % 86_400_000);
  const isNewMonth = date.getUTCDate() === 1;
  const isNewYear = isNewMonth && !date.getUTCMonth();
  const { unit } = interval;
  if (unit === 'year') return String(date.getUTCFullYear());
  if (unit === 'quarter')
    return formatTemplate(
      time.fiscalYearStart > 1 ? 'FY{fy} Q{Q}' : 'Q{Q} {yyyy}',
      instant,
      time,
    );
  if (unit === 'month')
    return getZonedText(
      instant,
      time,
      isNewYear ? { year: 'numeric' } : { month: 'short' },
    );
  if (unit === 'day' || unit === 'week') {
    if (isNewYear) return getZonedText(instant, time, { year: 'numeric' });
    if (isNewMonth) return getZonedText(instant, time, { month: 'short' });
    return getZonedText(instant, time, { month: 'short', day: 'numeric' });
  }
  if (isNewDay)
    return getZonedText(instant, time, { month: 'short', day: 'numeric' });
  if (unit === 'millisecond')
    return formatTemplate('{ss}.{SSS}', instant, time);
  return formatTemplate(
    unit === 'second' ? '{HH}:{mm}:{ss}' : '{HH}:{mm}',
    instant,
    time,
  );
}

/** A point in the tooltip and table: the date, and the time as fine as the data needs. */
export function formatPoint(
  instant: number,
  finest: number,
  time: TimeText,
): string {
  return getZonedText(instant, time, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...(finest < 86_400_000 && { hour: '2-digit', minute: '2-digit' }),
    ...(finest < 60_000 && { second: '2-digit' }),
    ...(finest < 1000 && { fractionalSecondDigits: 3 }),
  });
}

/** A day written out, for the name of the axis. */
export function formatDay(instant: number, time: TimeText): string {
  return getZonedText(instant, time, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}
