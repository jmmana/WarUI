import { PSEUDO_MAP } from '../../base/i18n-kit.js';
import { TALL_SCRIPT_PATTERN } from './text-area-i18n-types.js';

function getSegmentGraphemesValue(text: string, locale = 'en'): string[] {
  if (!text) return [];
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    try {
      const seg = new Intl.Segmenter(locale, { granularity: 'grapheme' });
      return [...seg.segment(text)].map((part) => part.segment);
    } catch {
      return [...text];
    }
  }
  return [...text];
}

/**
 * Grapheme-safe middle truncation that keeps both prefix and suffix intact
 * without splitting surrogate pairs, combining marks, or reordering bidi runs.
 */
export function getTruncatedBidiMiddle(
  text: string,
  maxLength: number,
  locale = 'en',
): string {
  const limit = Math.floor(maxLength);
  if (!text || !Number.isFinite(limit) || limit <= 0) return text;
  const graphemes = getSegmentGraphemesValue(text, locale);
  if (graphemes.length <= limit) return text;
  if (limit === 1) return '…';
  const headCount = Math.ceil((limit - 1) / 2);
  const tailCount = Math.floor((limit - 1) / 2);
  const head = graphemes.slice(0, headCount).join('');
  const tail = tailCount > 0 ? graphemes.slice(-tailCount).join('') : '';
  return `${head}…${tail}`;
}

/** Grapheme-safe end abbreviation; keeps original text when within `maxLength`. */
export function getAbbreviatedTextAreaLabel(
  text: string,
  maxLength: number,
  locale = 'en',
): string {
  const limit = Math.floor(maxLength);
  if (!text || !Number.isFinite(limit) || limit <= 0) return text;
  const graphemes = getSegmentGraphemesValue(text, locale);
  if (graphemes.length <= limit) return text;
  if (limit === 1) return '…';
  return `${graphemes.slice(0, limit - 1).join('')}…`;
}

/** Sorts string labels using `Intl.Collator` for the active locale without mutating the input. */
export function getSortedTextAreaLabels(
  labels: readonly (string | null | undefined)[],
  locale = 'en',
  options?: Intl.CollatorOptions,
): string[] {
  let collator: Intl.Collator;
  try {
    collator = new Intl.Collator(locale, {
      sensitivity: 'base',
      numeric: true,
      ...options,
    });
  } catch {
    collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true });
  }
  return labels
    .map((label) => (typeof label === 'string' ? label : ''))
    .sort((a, b) =>
      a && b ? collator.compare(a, b) : Number(!a) - Number(!b),
    );
}

/**
 * Expands and accents text into a pseudo-locale marker string (`[... !!!]`)
 * for overflow and untranslated-string detection during QA.
 */
export function getPseudoLocaleText(text: string, untranslated = false): string {
  if (!text) return text;
  const mapped = [...text].map((ch) => PSEUDO_MAP[ch] ?? ch).join('');
  const padCount = Math.max(1, Math.ceil(text.length * 0.3));
  const prefix = untranslated ? '[!UNTRANSLATED: ' : '[';
  return `${prefix}${mapped} ${'!'.repeat(padCount)}]`;
}

/** Returns true when `text` contains scripts with tall ascenders/descenders or joined glyphs. @exception default-path */
export function hasTallScript(text: string): boolean {
  return Boolean(text && TALL_SCRIPT_PATTERN.test(text));
}

export { getTruncatedBidiMiddle as truncateBidiMiddle };

export { getAbbreviatedTextAreaLabel as abbreviateTextAreaLabel };

export { getSortedTextAreaLabels as sortTextAreaLabels };

export { getPseudoLocaleText as toPseudoLocaleText };
