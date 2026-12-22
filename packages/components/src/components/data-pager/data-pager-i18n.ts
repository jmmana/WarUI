/** Locale helpers for WarDataPager: overrides, numbers, dates, plurals, pseudo-locale and sorting. */

const overrides = new Map<string, Record<string, string>>();
const listeners = new Set<() => void>();

/** Adds or replaces pager texts for a language, for every pager on the page. */
export function setDataPagerMessages(
  locale: string,
  catalog: Readonly<Record<string, string>>,
): void {
  const key = locale.toLowerCase();
  overrides.set(key, { ...overrides.get(key), ...catalog });
  for (const listener of listeners) listener();
}

/** Registered message for a locale, or for its base language. */
export function dataPagerMessage(
  locale: string,
  key: string,
): string | undefined {
  const tag = locale.toLowerCase();
  return (
    overrides.get(tag)?.[key] ?? overrides.get(tag.split('-')[0] ?? '')?.[key]
  );
}

/** Subscribes to message registry changes and returns the unsubscribe function. */
export function onDataPagerMessages(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export interface WarDataPagerNumberFormat {
  numberingSystem?: string | undefined;
  currency?: string | undefined;
  unit?: string | undefined;
  abbreviate?: boolean | undefined;
}

/** Locale number with optional digits, currency, unit or compact notation. */
export function formatDataPagerNumber(
  value: number,
  locale: string,
  format: WarDataPagerNumberFormat = {},
): string {
  const options: Intl.NumberFormatOptions & { numberingSystem?: string } = {};
  if (format.numberingSystem) options.numberingSystem = format.numberingSystem;
  if (format.abbreviate) options.notation = 'compact';
  if (format.currency) {
    options.style = 'currency';
    options.currency = format.currency;
  } else if (format.unit) {
    options.style = 'unit';
    options.unit = format.unit;
  }
  try {
    return new Intl.NumberFormat(locale, options).format(value);
  } catch {
    return new Intl.NumberFormat(locale).format(value);
  }
}

/** Date and time in a locale, calendar and time zone; invalid options fall back. */
export function formatDataPagerDate(
  value: Date,
  locale: string,
  format: {
    calendar?: string | undefined;
    timeZone?: string | undefined;
    dateStyle?: 'short' | 'medium' | 'long' | undefined;
  } = {},
): string {
  const options: Intl.DateTimeFormatOptions & { calendar?: string } = {
    dateStyle: format.dateStyle ?? 'medium',
    timeStyle: 'short',
  };
  if (format.calendar) options.calendar = format.calendar;
  if (format.timeZone) options.timeZone = format.timeZone;
  try {
    return new Intl.DateTimeFormat(locale, options).format(value);
  } catch {
    return new Intl.DateTimeFormat(locale).format(value);
  }
}

export function dataPagerPluralCategory(
  count: number,
  locale: string,
): Intl.LDMLPluralRule {
  return new Intl.PluralRules(locale).select(count);
}

const ACCENTS: Record<string, string> = {
  a: '\u00e1',
  e: '\u00e9',
  i: '\u00ed',
  o: '\u00f3',
  u: '\u00fa',
};

/** Accented, longer text between brackets: shows clipping and untranslated strings. */
export function pseudoLocalizeDataPager(text: string): string {
  const accented = text.replace(
    /[aeiou]/g,
    (letter) => ACCENTS[letter] ?? letter,
  );
  return `[${accented} ${'~'.repeat(Math.ceil(text.length * 0.3))}]`;
}

/** Labels in the order of a locale (numbers compare by value). */
export function sortDataPagerLabels(
  labels: readonly string[],
  locale: string,
): string[] {
  const collator = new Intl.Collator(locale, { numeric: true });
  return [...labels].sort((a, b) => collator.compare(a, b));
}
