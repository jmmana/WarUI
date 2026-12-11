/** Messages of one locale; missing keys fall back along the chain. */
export type WarSelectLocalePack = Readonly<Record<string, string>>;

const packs = new Map<string, WarSelectLocalePack>();
const loaders = new Map<string, () => Promise<WarSelectLocalePack>>();

/** Registers a locale pack, or a loader that fetches it on first use. */
export function registerSelectLocale(
  tag: string,
  pack: WarSelectLocalePack | (() => Promise<WarSelectLocalePack>),
): void {
  if (typeof pack === 'function') loaders.set(tag.toLowerCase(), pack);
  else packs.set(tag.toLowerCase(), pack);
}

/** `fr-CA` becomes `['fr-ca', 'fr', 'en']`. */
export function selectLocaleChain(tag: string, fallback = 'en'): string[] {
  const parts = tag.toLowerCase().split('-');
  const chain: string[] = [];
  for (let n = parts.length; n > 0; n--)
    chain.push(parts.slice(0, n).join('-'));
  if (!chain.includes(fallback)) chain.push(fallback);
  return chain;
}

/** Loads any lazy pack on the chain. */
export async function loadSelectLocale(tag: string): Promise<void> {
  for (const key of selectLocaleChain(tag)) {
    const load = loaders.get(key);
    if (load && !packs.has(key)) packs.set(key, await load());
  }
}

/** Resolves a key through the fallback chain; reports each missing key once per locale. */
export function translateSelect(
  tag: string,
  key: string,
  defaults: WarSelectLocalePack,
  onMissing?: (key: string, locale: string) => void,
): string {
  for (const code of selectLocaleChain(tag)) {
    const value = packs.get(code)?.[key];
    if (value !== undefined) return value;
    if (code === tag.toLowerCase()) onMissing?.(key, tag);
  }
  return defaults[key] ?? key;
}

/** Pseudo-localizes a string: accented, about 40% longer, in brackets. */
export function pseudoLocalizeSelect(text: string, rtl = false): string {
  const map: Record<string, string> = {
    a: 'à',
    e: 'é',
    i: 'î',
    o: 'ö',
    u: 'ü',
    c: 'ç',
    n: 'ñ',
    y: 'ý',
    A: 'À',
    E: 'É',
    I: 'Î',
    O: 'Ö',
    U: 'Ü',
  };
  const accented = [...text].map((c) => map[c] ?? c).join('');
  const pad = '~'.repeat(Math.ceil(text.length * 0.4));
  const body = `[${accented}${pad}]`;
  return rtl ? `‮${body}‬` : body;
}

const segmenter =
  typeof Intl !== 'undefined' && 'Segmenter' in Intl
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : undefined;

/** Splits text into grapheme clusters. */
export function selectGraphemes(text: string): string[] {
  return segmenter
    ? Array.from(segmenter.segment(text), (s) => s.segment)
    : Array.from(text);
}

/** Highlight range [start, end) in UTF-16 units that never splits a grapheme. */
export function graphemeSafeRange(
  text: string,
  query: string,
): [number, number] | undefined {
  const index = text.toLowerCase().indexOf(query.toLowerCase());
  if (index < 0 || !query) return undefined;
  let start = 0;
  let from = index;
  let to = index + query.length;
  for (const g of selectGraphemes(text)) {
    const end = start + g.length;
    if (start < from && from < end) from = start;
    if (start < to && to < end) to = end;
    start = end;
  }
  return [from, to];
}

const DIRECTIONAL = new Set([
  'arrow-next',
  'arrow-prev',
  'chevron-right',
  'chevron-left',
  'back',
  'forward',
]);

/** Whether an icon implies direction and must flip in RTL. */
export const selectMirrorsInRtl = (icon: string): boolean =>
  DIRECTIONAL.has(icon);

/** Wraps user text in a first-strong isolate so it cannot reorder its surroundings. */
export const isolateSelectBidi = (text: string): string => `⁨${text}⁩`;

const RTL_RANGE = /[֐-ࣿיִ-﷿ﹰ-﻿]/;

/** Direction a search field should take for the typed text; empty text keeps `fallback`. */
export function selectSearchDirection(
  text: string,
  fallback: 'ltr' | 'rtl' = 'ltr',
): 'ltr' | 'rtl' {
  for (const c of text) {
    if (RTL_RANGE.test(c)) return 'rtl';
    if (/\p{L}/u.test(c)) return 'ltr';
  }
  return fallback;
}

/** Inline edge the popup aligns to: start in LTR, end in RTL. */
export const popupInlineAlign = (dir: 'ltr' | 'rtl'): 'left' | 'right' =>
  dir === 'rtl' ? 'right' : 'left';

/** Formats an option label with the active locale; formatters are cached. */
const cache = new Map<string, Intl.NumberFormat | Intl.DateTimeFormat>();
export function formatOptionLabel(
  value: number | Date,
  locale: string,
  options: Intl.NumberFormatOptions | Intl.DateTimeFormatOptions = {},
): string {
  const key = `${typeof value === 'number' ? 'n' : 'd'}|${locale}|${JSON.stringify(options)}`;
  let format = cache.get(key);
  if (!format) {
    format =
      typeof value === 'number'
        ? new Intl.NumberFormat(locale, options)
        : new Intl.DateTimeFormat(locale, options);
    cache.set(key, format);
  }
  return (format as Intl.NumberFormat).format(value as number);
}
