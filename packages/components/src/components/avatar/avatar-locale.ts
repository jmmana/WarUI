/** Formats finite numbers for a locale, falling back safely for invalid locales. */
export function formatLocaleNumber(value: unknown, locale = 'en', options: Intl.NumberFormatOptions = {}, numberingSystem?: string): string {
  const number = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(number)) return '';
  try { return new Intl.NumberFormat(locale, { ...options, numberingSystem: numberingSystem ?? options.numberingSystem }).format(number); }
  catch { return new Intl.NumberFormat('en', options).format(number); }
}

/** Formats a valid date using explicit locale/calendar/time-zone options. */
export function formatLocaleDate(value: string | number | Date, locale = 'en', options: Intl.DateTimeFormatOptions = {}): string {
  const date = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(date.getTime())) return '';
  try { return new Intl.DateTimeFormat(locale, options).format(date); }
  catch { return new Intl.DateTimeFormat('en').format(date); }
}

export function sortLocaleLabels(values: readonly string[], locale = 'en'): string[] {
  let collator: Intl.Collator;
  try { collator = new Intl.Collator(locale, { sensitivity: 'base' }); }
  catch { collator = new Intl.Collator('en', { sensitivity: 'base' }); }
  return [...values].sort(collator.compare);
}

export function abbreviateLocaleLabel(value: string, maximum = 24, locale = 'en'): string {
  const limit = Math.max(1, Math.floor(maximum));
  let chars: string[];
  try { chars = [...new Intl.Segmenter(locale, { granularity: 'grapheme' }).segment(value)].map((part) => part.segment); }
  catch { chars = Array.from(value); }
  return chars.length <= limit ? value : `${chars.slice(0, Math.max(0, limit - 1)).join('')}…`;
}

export function pseudoLocalize(value: string): string {
  return `［${value.replace(/[aeiou]/gi, (letter) => `${letter}${letter.toLowerCase()}`)}］`;
}

export function textDirection(value: string): 'ltr' | 'rtl' | undefined {
  for (const char of value) {
    if (/[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufeff]/u.test(char) && /\p{L}/u.test(char)) return 'rtl';
    if (/\p{L}/u.test(char)) return 'ltr';
  }
  return undefined;
}
