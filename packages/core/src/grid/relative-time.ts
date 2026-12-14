const UNITS: readonly [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 31536000],
  ['month', 2592000],
  ['week', 604800],
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
  ['second', 1],
];

/** Formats a date relative to a reference time using Intl.RelativeTimeFormat. */
export function formatGridRelativeTime(
  date: Date | number,
  referenceTime: Date | number = Date.now(),
  locale = 'en',
  numeric: 'always' | 'auto' = 'auto',
): string {
  const diff =
    (new Date(date).getTime() - new Date(referenceTime).getTime()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric });
  for (const [unit, secs] of UNITS)
    if (Math.abs(diff) >= secs || unit === 'second')
      return rtf.format(Math.round(diff / secs), unit);
  return '';
}
