/**
 * Pure internationalisation helpers for WarDataList (area A09): message catalogs with a
 * fallback chain, ICU-style plural/select formatting, Intl formatters, bidi isolation and
 * pseudo-localisation. No DOM access.
 */
import { toText } from './text.js';

export type WarDataListCatalog = Record<string, string>;

export const defaultMessages: WarDataListCatalog = {
  'empty.noData': 'No items',
  'empty.noResults': 'No results for "{term}"',
  'empty.filtered':
    '{count, plural, one {# filter is hiding all items} other {# filters are hiding all items}}',
  'empty.error': 'Unable to load items',
  loading: 'Loading',
  loaded: 'Loaded',
  error: 'Unable to load items',
  retry: 'Retry',
  'selection.count':
    '{count, plural, =0 {No items selected} one {# item selected} other {# items selected}}',
  'selection.cleared': 'Selection cleared',
  'summary.range': '{from}-{to} of {total}',
  'summary.items': '{count, plural, one {# item} other {# items}}',
  'filter.results':
    '{count, plural, =0 {No results} one {# result} other {# results}}',
  'a11y.grabbed': 'Grabbed {label}, position {position} of {total}',
  'a11y.moved': 'Moved {label} to position {position} of {total}',
  'a11y.dropped': 'Dropped {label} at position {position}',
  'a11y.cancelled': 'Move cancelled',
  'pager.previous': 'Previous',
  'pager.next': 'Next',
};

/** Stable list of every key in the built-in catalog. */
export function getMessageKeys(
  catalog: WarDataListCatalog = defaultMessages,
): string[] {
  return Object.keys(catalog).sort();
}

export function localeChain(locale: string, fallback?: string): string[] {
  const chain: string[] = [];
  const parts = locale.split('-');
  for (let i = parts.length; i > 0; i--)
    chain.push(parts.slice(0, i).join('-'));
  if (fallback) chain.push(fallback);
  if (!chain.includes('en')) chain.push('en');
  return [...new Set(chain)];
}

export interface WarDataListResolved {
  text: string;
  locale: string | undefined;
  missing: boolean;
}

export class WarDataListMessages {
  private catalogs = new Map<string, WarDataListCatalog>([
    ['en', defaultMessages],
  ]);
  readonly missing = new Set<string>();
  register(locale: string, catalog: WarDataListCatalog): void {
    this.catalogs.set(locale, {
      ...(this.catalogs.get(locale) ?? {}),
      ...catalog,
    });
  }
  has(locale: string): boolean {
    return this.catalogs.has(locale);
  }
  resolve(
    key: string,
    locale: string,
    options: { fallbackLocale?: string; overrides?: WarDataListCatalog } = {},
  ): WarDataListResolved {
    const override = options.overrides?.[key];
    if (override !== undefined)
      return { text: override, locale: undefined, missing: false };
    for (const candidate of localeChain(locale, options.fallbackLocale)) {
      const text = this.catalogs.get(candidate)?.[key];
      if (text !== undefined)
        return {
          text,
          locale: candidate,
          missing: candidate !== locale && !locale.startsWith(candidate),
        };
    }
    this.missing.add(`${locale}:${key}`);
    return { text: key, locale: undefined, missing: true };
  }
}

// ----------------------------------------------------------------- formatting

function splitTop(text: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '{') depth++;
    else if (text[i] === '}') depth--;
    else if (text[i] === ',' && depth === 0 && out.length < 2) {
      out.push(text.slice(start, i).trim());
      start = i + 1;
    }
  }
  out.push(text.slice(start).trim());
  return out;
}

function parseBranches(body: string): Map<string, string> {
  const map = new Map<string, string>();
  let i = 0;
  while (i < body.length) {
    while (i < body.length && /\s/.test(body[i]!)) i++;
    let selector = '';
    while (i < body.length && body[i] !== '{' && !/\s/.test(body[i]!))
      selector += body[i++];
    while (i < body.length && /\s/.test(body[i]!)) i++;
    if (body[i] !== '{') break;
    let depth = 0;
    const start = ++i;
    depth = 1;
    while (i < body.length && depth > 0) {
      if (body[i] === '{') depth++;
      else if (body[i] === '}') depth--;
      i++;
    }
    map.set(selector, body.slice(start, i - 1));
  }
  return map;
}

/** Formats `{name}`, `{n, plural, one {#} other {#}}` and `{x, select, a {..} other {..}}`. */
export function formatMessage(
  template: string,
  params: Record<string, unknown> = {},
  locale = 'en',
): string {
  let out = '';
  let i = 0;
  while (i < template.length) {
    const ch = template[i]!;
    if (ch !== '{') {
      out += ch;
      i++;
      continue;
    }
    let depth = 1;
    let j = i + 1;
    while (j < template.length && depth > 0) {
      if (template[j] === '{') depth++;
      else if (template[j] === '}') depth--;
      j++;
    }
    const inner = template.slice(i + 1, j - 1);
    const [name = '', kind, rest] = splitTop(inner);
    if (kind === 'plural' || kind === 'select') {
      const branches = parseBranches(rest ?? '');
      const value = params[name];
      let chosen: string | undefined;
      if (kind === 'plural') {
        const count = Number(value);
        chosen =
          branches.get(`=${count}`) ??
          branches.get(new Intl.PluralRules(locale).select(count)) ??
          branches.get('other');
        out += formatMessage(
          (chosen ?? '').replace(
            /#/g,
            new Intl.NumberFormat(locale).format(count),
          ),
          params,
          locale,
        );
      } else {
        chosen = branches.get(toText(value)) ?? branches.get('other');
        out += formatMessage(chosen ?? '', params, locale);
      }
    } else out += name in params ? toText(params[name]) : `{${name}}`;
    i = j;
  }
  return out;
}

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

export function createFormatters(
  locale: string,
  options: WarDataListFormatOptions = {},
): WarDataListFormatters {
  const tag = options.numberingSystem
    ? `${locale}-u-nu-${options.numberingSystem}`
    : locale;
  const cache = new Map<string, Intl.NumberFormat | Intl.DateTimeFormat>();
  const memo = <T extends Intl.NumberFormat | Intl.DateTimeFormat>(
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

// ---------------------------------------------------------------- pseudo-locale

const ACCENTS: Record<string, string> = {
  a: 'à',
  e: 'é',
  i: 'î',
  o: 'ö',
  u: 'û',
  c: 'ç',
  n: 'ñ',
  y: 'ý',
  A: 'À',
  E: 'É',
  I: 'Î',
  O: 'Ö',
  U: 'Û',
  C: 'Ç',
  N: 'Ñ',
  Y: 'Ý',
};

/** Accents letters and pads the text while leaving `{placeholders}` and ICU syntax untouched. */
export function pseudoLocalize(
  text: string,
  options: { expansion?: number; forceRtl?: boolean } = {},
): string {
  let depth = 0;
  let out = '';
  for (const ch of text) {
    if (ch === '{') depth++;
    const inPlaceholder = depth > 0 && /[,{}#=]/.test(ch);
    out += depth > 0 || inPlaceholder ? ch : (ACCENTS[ch] ?? ch);
    if (ch === '}') depth = Math.max(0, depth - 1);
  }
  const pad = '~'.repeat(
    Math.round(text.length * Math.max(0, options.expansion ?? 0.3)),
  );
  const padded = `[${out}${pad}]`;
  return options.forceRtl ? `‮${padded}‬` : padded;
}
