export interface WarDataListFormatters {
  number(value: number, options?: Intl.NumberFormatOptions): string;
  date(
    value: Date | number | string,
    options?: Intl.DateTimeFormatOptions,
  ): string;
  relative(
    value: Date | number | string,
    options?: { now?: number; numeric?: 'auto' | 'always' },
  ): string;
  currency(
    value: number,
    currency: string,
    options?: Intl.NumberFormatOptions,
  ): string;
  isolate(text: string, dir?: 'ltr' | 'rtl' | 'auto'): string;
}


export interface WarDataListFormatOptions {
  numberingSystem?: string;
  timeZone?: string;
  calendar?: string;
  hourCycle?: 'h11' | 'h12' | 'h23' | 'h24';
}


export const RELATIVE_THRESHOLDS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['second', 1000],
  ['minute', 60_000],
  ['hour', 3_600_000],
  ['day', 86_400_000],
  ['week', 604_800_000],
  ['month', 2_592_000_000],
  ['year', 31_536_000_000],
];


export function relativeParts(diffMs: number): {
  value: number;
  unit: Intl.RelativeTimeFormatUnit;
} {
  const abs = Math.abs(diffMs);
  let unit: Intl.RelativeTimeFormatUnit = 'second';
  let size = 1000;
  for (const [candidate, ms] of RELATIVE_THRESHOLDS)
    if (abs >= ms) [unit, size] = [candidate, ms];
  return { value: Math.round(diffMs / size), unit };
}


export function detectDirection(text: string): 'ltr' | 'rtl' {
  for (const ch of text) {
    if (/[֐-ࣿיִ-﷿ﹰ-﻿]/.test(ch)) return 'rtl';
    if (/\p{L}/u.test(ch)) return 'ltr';
  }
  return 'ltr';
}


export function isolateText(
  text: string,
  dir: 'ltr' | 'rtl' | 'auto' = 'auto',
): string {
  const mark = dir === 'ltr' ? '⁦' : dir === 'rtl' ? '⁧' : '⁨';
  return `${mark}${text}⁩`;
}


const RTL_LANGUAGES = new Set([
  'ar',
  'he',
  'fa',
  'ur',
  'ps',
  'sd',
  'ug',
  'yi',
  'dv',
  'ckb',
]);

export function localeDirection(locale: string): 'ltr' | 'rtl' {
  try {
    const info = new Intl.Locale(locale) as unknown as {
      getTextInfo?: () => { direction: string };
      textInfo?: { direction: string };
    };
    const direction =
      info.getTextInfo?.().direction ?? info.textInfo?.direction;
    if (direction === 'rtl' || direction === 'ltr') return direction;
  } catch {
    /* fall through */
  }
  return RTL_LANGUAGES.has(locale.split('-')[0]!.toLowerCase()) ? 'rtl' : 'ltr';
}

/** Creates a memoizer that builds each Intl formatter once per key. */
function createMemo() {
  const cache = new Map<string, Intl.NumberFormat | Intl.DateTimeFormat>();
  return <T extends Intl.NumberFormat | Intl.DateTimeFormat>(
    key: string,
    make: () => T,
  ): T => {
    let found = cache.get(key) as T | undefined;
    if (!found) {
      found = make();
      cache.set(key, found);
    }
    return found;
  };
}


export function createFormatters(
  locale: string,
  options: WarDataListFormatOptions = {},
): WarDataListFormatters {
  const tag = options.numberingSystem
    ? `${locale}-u-nu-${options.numberingSystem}`
    : locale;
  const memo = createMemo();
  const toDate = (value: Date | number | string) =>
    value instanceof Date ? value : new Date(value);
  return {
    number: (value, opts) =>
      memo(
        `n${JSON.stringify(opts)}`,
        () => new Intl.NumberFormat(tag, opts),
      ).format(value),
    currency: (value, currency, opts) =>
      memo(
        `c${currency}${JSON.stringify(opts)}`,
        () =>
          new Intl.NumberFormat(tag, { style: 'currency', currency, ...opts }),
      ).format(value),
    date: (value, opts) => {
      const date = toDate(value);
      if (Number.isNaN(date.getTime())) return '';
      return memo(
        `d${JSON.stringify(opts)}`,
        () =>
          new Intl.DateTimeFormat(locale, {
            timeZone: options.timeZone,
            calendar: options.calendar,
            hourCycle: options.hourCycle,
            ...(opts ?? { dateStyle: 'medium' }),
          }),
      ).format(date);
    },
    relative: (value, opts) => {
      const date = toDate(value);
      if (Number.isNaN(date.getTime())) return '';
      const parts = relativeParts(date.getTime() - (opts?.now ?? Date.now()));
      return new Intl.RelativeTimeFormat(locale, {
        numeric: opts?.numeric ?? 'auto',
      }).format(parts.value, parts.unit);
    },
    isolate: isolateText,
  };
}
