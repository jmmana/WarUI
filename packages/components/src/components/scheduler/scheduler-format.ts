const cache = new Map<string, Intl.DateTimeFormat>();

/** A formatter for wall-clock milliseconds (kept as UTC), cached. */
function getFormatter(
  locale: string,
  options: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat {
  const key = `${locale}|${JSON.stringify(options)}`;
  let found = cache.get(key);
  if (!found) {
    found = new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });
    cache.set(key, found);
  }
  return found;
}

/** Formats a wall-clock time. */
export const formatWall = (
  locale: string,
  wall: number,
  options: Intl.DateTimeFormatOptions,
): string => getFormatter(locale, options).format(wall);

/** Hour and minutes in the locale's clock. */
export const formatTime = (locale: string, wall: number): string =>
  formatWall(locale, wall, { hour: 'numeric', minute: '2-digit' });

/** Weekday, day and month, in full. */
export const formatLongDay = (locale: string, wall: number): string =>
  formatWall(locale, wall, { weekday: 'long', day: 'numeric', month: 'long' });

/** The heading of the shown period; `last` is its last day. */
export function formatPeriod(
  locale: string,
  view: string,
  first: number,
  last: number,
): string {
  if (view === 'month')
    return formatWall(locale, first, { month: 'long', year: 'numeric' });
  if (view === 'day')
    return formatWall(locale, first, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  return getFormatter(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).formatRange(first, last);
}
