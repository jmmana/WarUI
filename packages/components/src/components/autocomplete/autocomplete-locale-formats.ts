/** Locale formatting helpers for apps. */
import { autoCompleteStrings, autoCompleteSafeLocale } from './autocomplete-i18n.js';

/** Count message with locale plural rules and number formatting. */
export function formatCountMessage(
  count: number,
  locale?: string,
): string {
  const loc = autoCompleteSafeLocale(locale);
  return autoCompleteStrings(loc).results(
    new Intl.NumberFormat(loc).format(count),
    new Intl.PluralRules(loc).select(count),
  );
}

/** Sorts strings with `Intl.Collator` (Swedish puts å after z, German treats ä as a). */
export function createAutocompleteCollator(
  items: readonly string[],
  locale?: string,
  options?: Intl.CollatorOptions,
): string[] {
  const collator = new Intl.Collator(autoCompleteSafeLocale(locale), options);
  return [...items].sort(collator.compare);
}

/** Snaps `[start, end)` outward to grapheme-cluster boundaries. */
export function computeSnappedRange(
  text: string,
  start: number,
  end: number,
  locale?: string,
): [number, number] {
  const seg = new Intl.Segmenter(autoCompleteSafeLocale(locale), {
    granularity: 'grapheme',
  });
  let s = start;
  let e = end;
  for (const part of seg.segment(text)) {
    const from = part.index;
    const to = from + part.segment.length;
    if (from < start && start < to) s = from;
    if (from < end && end < to) e = to;
  }
  return [s, e];
}

/** Intl formatting helpers for option templates. */
export function createAutocompleteFormatters(locale?: string) {
  const loc = autoCompleteSafeLocale(locale);
  return {
    number: (n: number, o?: Intl.NumberFormatOptions) =>
      new Intl.NumberFormat(loc, o).format(n),
    currency: (n: number, currency: string) =>
      new Intl.NumberFormat(loc, { style: 'currency', currency }).format(n),
    date: (d: Date | number, o?: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat(loc, o).format(d),
    relative: (value: number, unit: Intl.RelativeTimeFormatUnit) =>
      new Intl.RelativeTimeFormat(loc, { numeric: 'auto' }).format(value, unit),
  };
}

/** First strong direction of the text: `rtl` for Hebrew/Arabic letters, else `ltr`. */
export function resolveTextDirection(text: string): 'ltr' | 'rtl' {
  for (const ch of text) {
    if (/[֐-ࣿיִ-﷿ﹰ-﻿]/.test(ch)) return 'rtl';
    if (/\p{L}/u.test(ch)) return 'ltr';
  }
  return 'ltr';
}
