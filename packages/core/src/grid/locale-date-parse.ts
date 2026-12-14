/** Field order and separator a locale uses for short numeric dates. */
export function describeDatePattern(locale: string): {
  order: ('day' | 'month' | 'year')[];
  separator: string;
} {
  const parts = new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'UTC',
  }).formatToParts(Date.UTC(2031, 10, 22));
  const order: ('day' | 'month' | 'year')[] = [];
  let separator = '/';
  for (const part of parts) {
    if (part.type === 'day' || part.type === 'month' || part.type === 'year')
      order.push(part.type);
    else if (part.type === 'literal' && part.value.trim() !== '')
      separator = part.value.trim();
  }
  return { order, separator };
}

/**
 * Parses text typed in a locale's numeric date order (22/11/2031 in en-GB, 11/22/2031 in en-US).
 * Returns a UTC midnight Date, or undefined when the text is not a real calendar date.
 */
export function parseLocaleDate(
  text: string,
  locale: string,
): Date | undefined {
  const { order } = describeDatePattern(locale);
  const bits = text
    .trim()
    .split(/[^\d]+/)
    .filter(Boolean);
  if (bits.length !== 3 || bits.some((b) => !/^\d+$/.test(b))) return undefined;
  const map: Record<string, number> = {};
  order.forEach((field, i) => (map[field] = Number(bits[i])));
  let year = map.year!;
  if (bits[order.indexOf('year')]!.length <= 2) year += year < 70 ? 2000 : 1900;
  const date = new Date(Date.UTC(year, map.month! - 1, map.day));
  const real =
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === map.month! - 1 &&
    date.getUTCDate() === map.day!;
  return real ? date : undefined;
}
