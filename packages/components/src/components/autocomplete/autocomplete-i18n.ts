/** Locale helpers: strings, collation, case folding, segmentation, display names. */

export interface AutoCompleteStrings {
  noResults: string;
  loading: string;
  error: string;
  retry: string;
  clear: string;
  results: (count: string, plural: Intl.LDMLPluralRule) => string;
}

const STRINGS: Record<string, AutoCompleteStrings> = {
  en: {
    noResults: 'No results',
    loading: 'Loading…',
    error: 'Could not load results',
    retry: 'Retry',
    clear: 'Clear',
    results: (n, p) =>
      p === 'one' ? `${n} result available` : `${n} results available`,
  },
  es: {
    noResults: 'Sin resultados',
    loading: 'Cargando…',
    error: 'No se pudieron cargar los resultados',
    retry: 'Reintentar',
    clear: 'Borrar',
    results: (n, p) =>
      p === 'one' ? `${n} resultado disponible` : `${n} resultados disponibles`,
  },
  fr: {
    noResults: 'Aucun résultat',
    loading: 'Chargement…',
    error: 'Impossible de charger les résultats',
    retry: 'Réessayer',
    clear: 'Effacer',
    results: (n, p) =>
      p === 'one' || p === 'many'
        ? `${n} résultat disponible`
        : `${n} résultats disponibles`,
  },
  de: {
    noResults: 'Keine Ergebnisse',
    loading: 'Wird geladen…',
    error: 'Ergebnisse konnten nicht geladen werden',
    retry: 'Erneut versuchen',
    clear: 'Löschen',
    results: (n, p) =>
      p === 'one' ? `${n} Ergebnis verfügbar` : `${n} Ergebnisse verfügbar`,
  },
  ar: {
    noResults: 'لا توجد نتائج',
    loading: 'جارٍ التحميل…',
    error: 'تعذر تحميل النتائج',
    retry: 'إعادة المحاولة',
    clear: 'مسح',
    results: (n) => `${n} نتائج متاحة`,
  },
};

/** Registers (or replaces) the strings of a locale, for example from a lazily imported bundle. */
export function autoCompleteRegisterStrings(
  locale: string,
  strings: AutoCompleteStrings,
): void {
  STRINGS[locale.toLowerCase().split('-')[0] ?? locale] = strings;
}

/** Whether a string table is known for the locale. */
export function autoCompleteHasStrings(locale: string | undefined): boolean {
  return (locale ?? 'en').toLowerCase().split('-')[0]! in STRINGS;
}

/** Loads a locale through `loader` once and registers it; resolves `true` when the strings are available. */
export async function autoCompleteLoadLocale(
  locale: string | undefined,
  loader: (locale: string) => Promise<AutoCompleteStrings>,
): Promise<boolean> {
  if (!locale || autoCompleteHasStrings(locale)) return true;
  try {
    autoCompleteRegisterStrings(locale, await loader(locale));
    return true;
  } catch {
    return false;
  }
}

/** The string table of a locale (language subtag), English when unknown. */
export function autoCompleteStrings(
  locale: string | undefined,
): AutoCompleteStrings {
  const lang = (locale ?? 'en').toLowerCase().split('-')[0] ?? 'en';
  return STRINGS[lang] ?? STRINGS.en!;
}

/** `locale` when the runtime knows it, else English. */
export function autoCompleteSafeLocale(locale: string | undefined): string {
  if (!locale) return 'en';
  try {
    return Intl.getCanonicalLocales(locale)[0] ?? 'en';
  } catch {
    return 'en';
  }
}

/** Count message with locale plural rules and number formatting. */
export function autoCompleteCountMessage(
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
export function autoCompleteCollate(
  items: readonly string[],
  locale?: string,
  options?: Intl.CollatorOptions,
): string[] {
  const collator = new Intl.Collator(autoCompleteSafeLocale(locale), options);
  return [...items].sort(collator.compare);
}

export type AutoCompleteNormalizeForm = 'NFC' | 'NFD' | 'NFKC' | 'NFKD';

/** Locale-aware lowercasing plus optional Unicode normalisation, for matching. */
export function autoCompleteFold(
  text: string,
  locale?: string,
  form: AutoCompleteNormalizeForm = 'NFC',
): string {
  return text.toLocaleLowerCase(autoCompleteSafeLocale(locale)).normalize(form);
}

/** Start offsets of the words of `text` (Intl.Segmenter, word granularity). */
export function autoCompleteWordStarts(
  text: string,
  locale?: string,
): number[] {
  const seg = new Intl.Segmenter(autoCompleteSafeLocale(locale), {
    granularity: 'word',
  });
  const out: number[] = [];
  for (const s of seg.segment(text)) if (s.isWordLike) out.push(s.index);
  return out;
}

/** Whether the query matches the start of any word of `text`. */
export function autoCompleteMatchesWordStart(
  text: string,
  query: string,
  locale?: string,
): boolean {
  const t = autoCompleteFold(text, locale);
  const q = autoCompleteFold(query.trim(), locale);
  if (!q) return true;
  return autoCompleteWordStarts(t, locale).some((i) => t.startsWith(q, i));
}

/** Snaps `[start, end)` outward to grapheme-cluster boundaries. */
export function autoCompleteSnapRange(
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

/** Localised name of a code (`region`, `language`, `currency`, `script`). */
export function autoCompleteDisplayName(
  code: string,
  type: 'region' | 'language' | 'currency' | 'script',
  locale?: string,
): string {
  try {
    return (
      new Intl.DisplayNames([autoCompleteSafeLocale(locale)], { type }).of(
        code,
      ) ?? code
    );
  } catch {
    return code;
  }
}

/** Intl formatting helpers for option templates. */
export function autoCompleteFormatters(locale?: string) {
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
export function autoCompleteDetectDir(text: string): 'ltr' | 'rtl' {
  for (const ch of text) {
    if (/[֐-ࣿיִ-﷿ﹰ-﻿]/.test(ch)) return 'rtl';
    if (/\p{L}/u.test(ch)) return 'ltr';
  }
  return 'ltr';
}
