import type { PickerMode } from './period.js';
import type { HourCycle } from './format-options.js';

export interface DefaultFormatOptions {
  locale?: string;
  hourCycle?: HourCycle;
  showSeconds?: boolean;
}


function patternFromParts(parts: Intl.DateTimeFormatPart[]): string {
  return parts
    .map((part) => {
      const v = part.value.replace(/[\u00a0\u202f]/g, ' ');
      switch (part.type) {
        case 'year':
          return v.length === 2 ? 'yy' : 'yyyy';
        case 'month':
          return /\d/.test(v)
            ? v.length === 2
              ? 'MM'
              : 'M'
            : v.length > 4
              ? 'MMMM'
              : 'MMM';
        case 'day':
          return v.length === 2 ? 'dd' : 'd';
        case 'hour':
          return v.length === 2 ? 'hh' : 'h';
        case 'minute':
          return 'mm';
        case 'second':
          return 'ss';
        case 'dayPeriod':
          return 'a';
        default:
          return /[A-Za-z{}']/.test(v) ? `'${v.replace(/'/g, "''")}'` : v;
      }
    })
    .join('');
}


/** The locale short time pattern, with the hour token adjusted for the hour cycle. */
export function defaultTimePattern(options: DefaultFormatOptions = {}): string {
  const hourCycle = options.hourCycle;
  const f = new Intl.DateTimeFormat(options.locale, {
    hour: 'numeric',
    minute: '2-digit',
    ...(options.showSeconds ? { second: '2-digit' as const } : {}),
    ...(hourCycle ? { hourCycle } : {}),
    timeZone: 'UTC',
  });
  const sample = f.formatToParts(new Date(Date.UTC(2024, 0, 1, 9, 5, 7)));
  let pattern = patternFromParts(sample);
  const is12 =
    f.resolvedOptions().hour12 === true ||
    sample.some((s) => s.type === 'dayPeriod');
  const twoDigit =
    sample.find((s) => s.type === 'hour')?.value.length === 2 ||
    (!is12 && hourCycle === 'h23');
  pattern = pattern.replace(
    /hh?/,
    is12 ? (twoDigit ? 'hh' : 'h') : twoDigit ? 'HH' : 'H',
  );
  return pattern;
}


/** The locale short date pattern (numeric month and day, parseable). */
export function defaultDatePattern(locale?: string): string {
  const sample = new Intl.DateTimeFormat(locale, {
    dateStyle: 'short',
    timeZone: 'UTC',
  }).formatToParts(new Date(Date.UTC(2024, 2, 5)));
  return patternFromParts(sample);
}


/** The default display pattern of each mode. */
export function defaultPattern(
  mode: PickerMode,
  options: DefaultFormatOptions = {},
): string {
  switch (mode) {
    case 'date':
      return defaultDatePattern(options.locale);
    case 'time':
      return defaultTimePattern(options);
    case 'datetime':
      return `${defaultDatePattern(options.locale)} ${defaultTimePattern(options)}`;
    case 'month': {
      const parts = new Intl.DateTimeFormat(options.locale, {
        year: 'numeric',
        month: '2-digit',
        timeZone: 'UTC',
      }).formatToParts(new Date(Date.UTC(2024, 2, 5)));
      return patternFromParts(parts);
    }
    case 'quarter':
      return 'Q{q} yyyy';
    case 'year':
      return 'yyyy';
    case 'decade':
      return "yyyy's'";
    case 'week':
      return "YYYY-'W'ww";
  }
}
