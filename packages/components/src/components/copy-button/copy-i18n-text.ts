import { abbreviateGraphemes } from '../../base/i18n-kit.js';
import { detectDirection } from '@warlockcode/warui-core/i18n/locale';
import { validateMessage, type Message, type MessageValues, formatMessage } from '@warlockcode/warui-core/i18n/catalog';
import { resolveCopyLocale } from './copy-i18n-numbers.js';

/** Creates an `Intl.Collator` for `locale`, falling back to `'en'` if invalid. */
export function createCopyCollator(
  locale = 'en',
  options?: Intl.CollatorOptions,
): Intl.Collator {
  const resolved = resolveCopyLocale(locale) ?? 'en';
  try {
    return new Intl.Collator(resolved, {
      sensitivity: 'base',
      numeric: true,
      ...options,
    });
  } catch {
    return new Intl.Collator('en', { sensitivity: 'base', numeric: true });
  }
}


/**
 * Sorts items using `Intl.Collator` for the given locale.
 * Never mutates the input array.
 */
export function getSortCopyItemsByLocale<T>(
  items: readonly T[],
  getText: (item: T) => string,
  locale = 'en',
  options?: Intl.CollatorOptions,
): T[] {
  const collator = createCopyCollator(locale, options);
  return [...items].sort((a, b) => collator.compare(getText(a), getText(b)));
}


function getSplitGraphemes(text: string, locale = 'en'): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    try {
      const seg = new Intl.Segmenter(resolveCopyLocale(locale) ?? 'en', {
        granularity: 'grapheme',
      });
      return [...seg.segment(text)].map((part) => part.segment);
    } catch {
      return [...text];
    }
  }
  return [...text];
}


/** Grapheme-safe label abbreviation: never splits surrogate pairs or combining marks. */
export function getAbbreviateCopyLabel(
  label: string,
  maxLength: number,
  locale = 'en',
): string {
  return abbreviateGraphemes(label, maxLength, (text) =>
    getSplitGraphemes(text, locale),
  );
}


/**
 * Grapheme-safe middle truncation for mixed-direction strings so start/end
 * context remains visible without altering the underlying text.
 */
export function getTruncateBidiMiddle(
  text: string,
  maxLength: number,
  locale = 'en',
): string {
  const limit = Math.floor(maxLength);
  if (!text || !Number.isFinite(limit) || limit <= 0) return text;
  const graphemes = getSplitGraphemes(text, locale);
  if (graphemes.length <= limit) return text;
  if (limit <= 2) return `${graphemes[0] ?? ''}…`;
  const keep = limit - 1;
  const head = Math.ceil(keep / 2);
  const tail = Math.floor(keep / 2);
  return `${graphemes.slice(0, head).join('')}…${tail > 0 ? graphemes.slice(-tail).join('') : ''}`;
}


/** Detects the dominant direction (`'ltr' | 'rtl' | undefined`) of a string from its first strong letter. */
export function getDetectCopyDirection(text: string): 'ltr' | 'rtl' | undefined {
  return detectDirection(text);
}


/**
 * Wraps a mixed-direction string with Unicode directional isolate characters
 * (`\u2068...\u2069` for auto or `\u2066/\u2067...\u2069`) without altering
 * the underlying characters inside.
 */
export function getIsolateBidiText(
  text: string,
  direction?: 'ltr' | 'rtl' | 'auto',
): string {
  if (!text) return text;
  const start =
    direction === 'ltr' ? '\u2066' : direction === 'rtl' ? '\u2067' : '\u2068';
  return `${start}${text}\u2069`;
}


/** Validates a message template (string, plural, or select), returning any issues found. */
export function getValidateCopyMessage(template: unknown): string[] {
  return validateMessage(template);
}


/** Formats a message template (string, plural, or select) for a locale and values. */
export function formatCopyMessage(
  template: Message,
  locale: string,
  values: MessageValues = {},
): string {
  return formatMessage(template, resolveCopyLocale(locale) ?? 'en', values);
}


/** Returns the CLDR plural rule category (`zero|one|two|few|many|other`) for a count and locale. */
export function getPluralRuleCategory(
  count: number,
  locale = 'en',
): Intl.LDMLPluralRule {
  const resolved = resolveCopyLocale(locale) ?? 'en';
  try {
    return new Intl.PluralRules(resolved).select(count);
  } catch {
    return new Intl.PluralRules('en').select(count);
  }
}


/** Returns the navigation step (`1`, `-1`, or `0`) for `ArrowLeft`/`ArrowRight` in `direction`. */
export function getDirectionStep(
  key: string,
  direction: 'ltr' | 'rtl',
): -1 | 1 | 0 {
  if (key !== 'ArrowLeft' && key !== 'ArrowRight') return 0;
  const isNext = (key === 'ArrowRight') === (direction === 'ltr');
  return isNext ? 1 : -1;
}


/** Validates a CSS `line-height` string or number, returning `undefined` if unsafe/invalid. */
export function getSafeLineHeight(
  value: string | number | undefined,
): string | undefined {
  if (value === undefined) return undefined;
  const text = String(value).trim();
  if (!text) return undefined;
  return /^(?:normal|\d+(?:\.\d+)?(?:px|rem|em|%)?)$/.test(text)
    ? text
    : undefined;
}
