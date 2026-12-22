/** Formats used by the expiry clock and by apps; not part of the first load. */
/** Clock time at which a code expires, in the locale, calendar and time zone. */
export function formatPinInputTime(
  date: Date,
  locale: string,
  options: { calendar?: string; timeZone?: string } = {},
): string {
  const { calendar, timeZone } = options;
  try {
    return new Intl.DateTimeFormat(locale, {
      timeStyle: 'short',
      ...(calendar ? { calendar, dateStyle: 'short' as const } : {}),
      ...(timeZone ? { timeZone } : {}),
    }).format(date);
  } catch {
    return date.toISOString().slice(11, 16);
  }
}

/** Sorts labels (for example delivery channels) with locale rules. */
export function getSortedPinInputLabels(
  labels: readonly string[],
  locale?: string,
): string[] {
  const collator = new Intl.Collator(locale);
  return [...labels].sort((a, b) => collator.compare(a, b));
}
