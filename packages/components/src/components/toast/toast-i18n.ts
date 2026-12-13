/** Locale-aware helpers: formatting, relative time, reading time, icon mirroring. */

export interface WarToastFormatters {
  number(value: number, options?: Intl.NumberFormatOptions): string;
  currency(
    value: number,
    currency: string,
    options?: Intl.NumberFormatOptions,
  ): string;
  date(value: Date | number, options?: Intl.DateTimeFormatOptions): string;
  list(items: readonly string[], options?: Intl.ListFormatOptions): string;
  unit(value: number, unit: string, options?: Intl.NumberFormatOptions): string;
  relativeTime(
    value: Date | number,
    options?: {
      now?: number;
      style?: 'long' | 'short' | 'narrow';
      justNow?: string;
    },
  ): string;
}

/** Formatters bound to a locale. Override any of them to use your i18n library. */
export function createToastFormatters(
  locale: string,
  override: Partial<WarToastFormatters> = {},
): WarToastFormatters {
  const base: WarToastFormatters = {
    number: (value, options) =>
      new Intl.NumberFormat(locale, options).format(value),
    currency: (value, currency, options) =>
      new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        ...options,
      }).format(value),
    date: (value, options = { dateStyle: 'medium' }) =>
      new Intl.DateTimeFormat(locale, options).format(value),
    list: (items, options) =>
      new Intl.ListFormat(locale, options).format(items),
    unit: (value, unit, options) =>
      new Intl.NumberFormat(locale, { style: 'unit', unit, ...options }).format(
        value,
      ),
    relativeTime: (value, options = {}) =>
      relativeTimeLabel(
        value,
        options.now ?? Date.now(),
        locale,
        options.style,
        options.justNow,
      ),
  };
  return { ...base, ...override };
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 31536000],
  ['month', 2592000],
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
  ['second', 1],
];

/** "just now", "5 minutes ago": localized with Intl.RelativeTimeFormat. */
export function relativeTimeLabel(
  value: Date | number,
  now: number,
  locale: string,
  style: 'long' | 'short' | 'narrow' = 'long',
  justNow = 'just now',
): string {
  const seconds = Math.round((Number(value) - now) / 1000);
  if (Math.abs(seconds) < 5) return justNow;
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto', style });
  for (const [unit, size] of UNITS)
    if (Math.abs(seconds) >= size || unit === 'second')
      return rtf.format(Math.trunc(seconds / size), unit);
  return justNow;
}

// Han, Hiragana, Katakana and Hangul are read per character, not per word.
const CJK = /[぀-ヿ㐀-䶿一-鿿가-힯]/gu;

export interface WarToastReadingRates {
  /** Words per minute for space-separated scripts. */
  wpm: number;
  /** Characters per second for CJK scripts. */
  cps: number;
}

export const defaultReadingRates: WarToastReadingRates = { wpm: 200, cps: 7 };

/** Milliseconds a reader needs for the text, counted per script. */
export function readingTime(
  text: string,
  rates: Partial<WarToastReadingRates> = {},
): number {
  const { wpm, cps } = { ...defaultReadingRates, ...rates };
  const cjk = text.match(CJK)?.length ?? 0;
  const words = text.replace(CJK, ' ').split(/\s+/).filter(Boolean).length;
  return Math.round((words / wpm) * 60000 + (cjk / cps) * 1000);
}

const DIRECTIONAL = /^[\s←→↩↪↶↷➜➔➡⬅»«›‹▶◀⇒⇐]+$/u;

/** Whether an icon should flip in right-to-left text. */
export function shouldMirrorIcon(
  mirror: 'auto' | 'always' | 'never' | undefined,
  icon: unknown,
  directional: boolean | undefined,
  rtl: boolean,
): boolean {
  if (!rtl || mirror === 'never') return false;
  if (mirror === 'always') return true;
  if (directional !== undefined) return directional;
  return typeof icon === 'string' && DIRECTIONAL.test(icon);
}
