import { weekNumber, weekSystem, quarterOf } from './period.js';
import { type WallParts, wallParts } from './zone.js';
import type { FormatOptions } from './format-options.js';
import { pad, monthNames, weekdayNames, dayPeriods, TOKEN } from './format-names.js';

/** Week number or week year of a wall time under the configured week rules. */
function customWeek(wall: number, options: FormatOptions) {
  return weekNumber(
    wall,
    weekSystem('custom', {
      weekStartsOn: options.weekStartsOn ?? 1,
      minimalDaysInFirstWeek: options.minimalDaysInFirstWeek ?? 4,
    }),
  );
}


/** Renders a date token (year, month, day, week, quarter), or undefined when it is not one. */
function renderDateToken(
  wall: number,
  p: WallParts,
  token: string,
  options: FormatOptions,
): string | undefined {
  const locale = options.locale;
  switch (token) {
    case 'yyyy':
      return pad(p.year, 4);
    case 'yy':
      return pad(p.year % 100);
    case 'YYYY':
      return pad(customWeek(wall, options).weekYear, 4);
    case 'MMMM':
      return monthNames(locale)[p.month - 1] ?? '';
    case 'MMM':
      return monthNames(locale, 'short')[p.month - 1] ?? '';
    case 'MM':
      return pad(p.month);
    case 'M':
      return String(p.month);
    case 'dd':
      return pad(p.day);
    case 'd':
      return String(p.day);
    case 'EEEE':
      return weekdayNames(locale, 'long')[new Date(wall).getUTCDay()] ?? '';
    case 'EEE':
      return weekdayNames(locale, 'short')[new Date(wall).getUTCDay()] ?? '';
    case 'ww':
      return pad(customWeek(wall, options).week);
    case '{q}':
      return String(quarterOf(wall, options.fiscalYearStartMonth).index + 1);
    default:
      return undefined;
  }
}


/** Renders a time token (hours, minutes, seconds, day period), or undefined when it is not one. */
function renderTimeToken(
  p: WallParts,
  token: string,
  options: FormatOptions,
): string | undefined {
  const h12 = p.hour % 12 === 0 ? 12 : p.hour % 12;
  switch (token) {
    case 'HH':
      return pad(p.hour);
    case 'H':
      return String(p.hour);
    case 'hh':
      return pad(h12);
    case 'h':
      return String(h12);
    case 'mm':
      return pad(p.minute);
    case 'ss':
      return pad(p.second);
    case 'SSS':
      return pad(p.millisecond, 3);
    case 'a':
    case 'A': {
      const d = dayPeriods(options.locale, options.meridiemLabels);
      const text = p.hour < 12 ? d.am : d.pm;
      return token === 'A' ? text.toLocaleUpperCase(options.locale) : text;
    }
    default:
      return undefined;
  }
}


/** Formats wall milliseconds with a token pattern. */
export function formatTokens(
  wall: number,
  pattern: string,
  options: FormatOptions = {},
): string {
  const p = wallParts(wall);
  return pattern.replace(TOKEN, (token, literal: string | undefined) => {
    if (literal !== undefined)
      return literal === '' ? "'" : literal.replace(/''/g, "'");
    return (
      renderDateToken(wall, p, token, options) ??
      renderTimeToken(p, token, options) ??
      token
    );
  });
}
