import { clamp, enumOr } from '../../base/variants.js';
import { sharedNumberFormat } from './reliability.js';
import { DEFAULT_MAX, FORMATS, DEFAULT_MAX_CHARS, MAX_CHARS_LIMIT, ELLIPSIS, COMPACT_UNITS } from './badge-constants.js';
import { type GraphemeSegmenter } from './badge-types.js';

/**
 * Parses a count. Numbers and numeric strings are truncated to integers and
 * negatives clamp to 0. Anything else (null, undefined, NaN, text) is `undefined`.
 */
export function parseCount(value: unknown): number | undefined {
  let n: number;
  if (typeof value === 'number') n = value;
  else if (typeof value === 'string' && /^\s*-?\d+(?:\.\d+)?\s*$/.test(value))
    n = Number(value);
  else return undefined;
  if (Number.isNaN(n)) return undefined;
  if (n === Number.POSITIVE_INFINITY) return Number.MAX_SAFE_INTEGER;
  if (n === Number.NEGATIVE_INFINITY) return 0;
  return clamp(Math.trunc(n), 0, Number.MAX_SAFE_INTEGER);
}

export let sharedSegmenter: GraphemeSegmenter | undefined;

/** Splits text into user-perceived characters (wide glyphs and emoji stay whole). */
export function parseGraphemes(text: string): string[] {
  const Segmenter = (
    Intl as unknown as {
      Segmenter?: new (
        locale?: string,
        options?: { granularity: 'grapheme' },
      ) => GraphemeSegmenter;
    }
  ).Segmenter;
  if (Segmenter) {
    // One segmenter is shared by every badge: creating it is the costly part.
    sharedSegmenter ??= new Segmenter(undefined, { granularity: 'grapheme' });
    return Array.from(sharedSegmenter.segment(text), (part) => part.segment);
  }
  return Array.from(text);
}

/** Shortens text to `maxChars` characters, ending in an ellipsis. */
export function formatTruncatedText(text: string, maxChars: number): string {
  const limit = clamp(
    Math.trunc(maxChars),
    1,
    MAX_CHARS_LIMIT,
    DEFAULT_MAX_CHARS,
  );
  const parts = parseGraphemes(text);
  if (parts.length <= limit) return text;
  return parts.slice(0, limit - 1).join('') + ELLIPSIS;
}

/** Formats a count as `99+` (`cap`), `1.2k` (`compact`, truncates) or by locale. */
export function formatCount(
  n: number,
  options: { max?: number; format?: string; locale?: string } = {},
): string {
  const format = enumOr(options.format, FORMATS, 'cap');
  if (format === 'compact') {
    if (n < 1000) return String(n);
    const tier = Math.min(
      Math.floor(Math.log10(n) / 3),
      COMPACT_UNITS.length - 1,
    );
    const scaled = Math.floor((n / 1000 ** tier) * 10) / 10;
    return `${scaled}${COMPACT_UNITS[tier]}`;
  }
  if (format === 'locale') {
    try {
      if (options.locale) Intl.getCanonicalLocales(options.locale);
      return sharedNumberFormat(options.locale).format(n);
    } catch {
      return String(n);
    }
  }
  const max = Math.trunc(
    clamp(options.max, 1, Number.MAX_SAFE_INTEGER, DEFAULT_MAX),
  );
  return n > max ? `${max}+` : String(n);
}
