/** Locale helpers for WarCountdown: direction, numbers, dates, plurals, pseudo-locale. */

const RTL = new Set(['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'yi', 'dv']);

/** Text direction of a BCP 47 tag. */
export function directionOf(locale: string): 'ltr' | 'rtl' {
  const lang = locale.toLowerCase().split('-')[0] ?? '';
  return RTL.has(lang) ? 'rtl' : 'ltr';
}

/** Arrow-key meaning flips with direction: returns +1 for "forward". */
export function arrowStep(key: string, dir: 'ltr' | 'rtl'): number {
  if (key === 'ArrowRight') return dir === 'rtl' ? -1 : 1;
  if (key === 'ArrowLeft') return dir === 'rtl' ? 1 : -1;
  return 0;
}

function safeLocale(locale: string): string {
  try {
    return Intl.NumberFormat.supportedLocalesOf(locale)[0] ?? 'en';
  } catch {
    return 'en';
  }
}

/** Number formatting by locale; unknown locales fall back to English. */
export function formatNumber(
  value: number,
  locale: string,
  options: Intl.NumberFormatOptions = {},
): string {
  return new Intl.NumberFormat(safeLocale(locale), options).format(value);
}

export function formatCompact(value: number, locale: string): string {
  return formatNumber(value, locale, { notation: 'compact' });
}

/** Date and time in a locale, optional calendar and time zone. */
export function formatDate(
  ms: number,
  locale: string,
  opts: { calendar?: string; timeZone?: string } = {},
): string {
  try {
    return new Intl.DateTimeFormat(safeLocale(locale), {
      dateStyle: 'medium',
      timeStyle: 'short',
      calendar: opts.calendar,
      timeZone: opts.timeZone,
    }).format(ms);
  } catch {
    return new Intl.DateTimeFormat('en', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'UTC',
    }).format(ms);
  }
}

/** Wraps a label so its direction cannot leak into the surrounding text. */
export function isolateBidi(text: string): string {
  const rtl = /[֐-ࣿ]/.test(text);
  return `${rtl ? '⁧' : '⁦'}${text}⁩`;
}

/** Digits in a numbering system (for example `arab`, `deva`); data stays unchanged. */
export function nativeDigits(value: number, numberingSystem: string): string {
  try {
    return new Intl.NumberFormat('en', { numberingSystem }).format(value);
  } catch {
    return String(value);
  }
}

/** Converts native digits back to ASCII so inputs always normalise. */
export function normaliseDigits(text: string): string {
  return text.replace(/\p{Nd}/gu, (d) =>
    String(Number(d.codePointAt(0)! - zeroOf(d))),
  );
}
function zeroOf(d: string): number {
  const cp = d.codePointAt(0)!;
  let zero = cp;
  while (/\p{Nd}/u.test(String.fromCodePoint(zero - 1)) && cp - zero < 9)
    zero -= 1;
  return zero;
}

export type PluralTemplates = Partial<Record<Intl.LDMLPluralRule, string>> & {
  other: string;
};

/** Picks the plural form; missing categories fall back to `other`. */
export function pluralMessage(
  templates: PluralTemplates,
  count: number,
  locale: string,
): string {
  const rule = new Intl.PluralRules(safeLocale(locale)).select(count);
  return (templates[rule] ?? templates.other).replace('{count}', String(count));
}

/** Lists the problems of a plural template set (empty means valid). */
export function validatePlural(templates: Partial<PluralTemplates>): string[] {
  const problems: string[] = [];
  if (!templates.other) problems.push('missing "other"');
  for (const [k, v] of Object.entries(templates))
    if (!v?.includes('{count}')) problems.push(`"${k}" lacks {count}`);
  return problems;
}

/** Looks a key up in the locale, then the language, then English. */
export function translate(
  catalog: Record<string, Record<string, string>>,
  locale: string,
  key: string,
): string {
  const lang = locale.split('-')[0] ?? '';
  return (
    catalog[locale]?.[key] ?? catalog[lang]?.[key] ?? catalog.en?.[key] ?? key
  );
}

/** Currency and unit text for a value. */
export function formatCurrency(
  value: number,
  locale: string,
  currency: string,
): string {
  return formatNumber(value, locale, { style: 'currency', currency });
}
export function formatUnit(
  value: number,
  locale: string,
  unit: string,
  unitDisplay: 'long' | 'short' | 'narrow' = 'long',
): string {
  return formatNumber(value, locale, { style: 'unit', unit, unitDisplay });
}

/** Locale-aware sorting of labels. */
export function sortLabels(
  labels: readonly string[],
  locale: string,
): string[] {
  return [...labels].sort(new Intl.Collator(safeLocale(locale)).compare);
}

/** Pseudo-locale: accents and expands text so truncation shows up in layout. */
export function pseudoLocalise(text: string, expand = 0.4): string {
  const map: Record<string, string> = {
    a: 'á',
    e: 'é',
    i: 'í',
    o: 'ó',
    u: 'ú',
    A: 'Á',
    E: 'É',
    I: 'Í',
    O: 'Ó',
    U: 'Ú',
  };
  const body = text.replace(/[aeiouAEIOU]/g, (c) => map[c] ?? c);
  const pad = '~'.repeat(Math.ceil(text.length * expand));
  return `[${body}${pad}]`;
}

/** Whether a string is missing from a catalog, marked so it stands out. */
export function markUntranslated(text: string): string {
  return `⚠ ${text}`;
}

export type WritingMode = 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';

/** CSS needed for a vertical writing mode: tall scripts get room, digits stay upright. */
export function verticalStyle(mode: WritingMode): Record<string, string> {
  if (mode === 'horizontal-tb') return { 'writing-mode': mode };
  return {
    'writing-mode': mode,
    'text-orientation': 'mixed',
    'min-block-size': 'max-content',
    'line-height': '1.4',
  };
}
