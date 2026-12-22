import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { abbreviateGraphemes } from '../../base/i18n-kit.js';
import { type Message, validateMessage, formatMessage } from '@warlockcode/warui-core/i18n/catalog';
import { computeWithNumberingSystem } from './button-group-i18n-formatting.js';

/** Formats a ratio (such as `0.25`) as a localised percentage. */
export function formatButtonGroupPercent(
  ratio: number,
  options: {
    locale: string;
    numberingSystem?: string;
    numberFormat?: Intl.NumberFormatOptions;
  },
): string {
  if (!Number.isFinite(ratio)) return '';
  const targetLocale = computeWithNumberingSystem(
    options.locale,
    options.numberingSystem,
  );
  try {
    return new Intl.NumberFormat(targetLocale, {
      ...options.numberFormat,
      style: 'percent',
    }).format(ratio);
  } catch {
    return `${Math.round(ratio * 100)}%`;
  }
}


/**
 * Sorts items using `Intl.Collator` for the given locale without mutating input.
 */
export function computeSortByLocale<T>(
  items: readonly T[],
  getLabel: (item: T) => string,
  locale = 'en',
  options?: Intl.CollatorOptions,
): T[] {
  let collator: Intl.Collator;
  try {
    collator = new Intl.Collator(resolveLocale(locale), {
      sensitivity: 'base',
      numeric: true,
      ...options,
    });
  } catch {
    collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true });
  }
  return [...items].sort((a, b) => collator.compare(getLabel(a), getLabel(b)));
}


function computeSplitGraphemes(text: string, locale = 'en'): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    try {
      const seg = new Intl.Segmenter(resolveLocale(locale), {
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
export function computeAbbreviateButtonLabel(
  label: string,
  maxLength: number,
  locale = 'en',
): string {
  return abbreviateGraphemes(label, maxLength, (text) =>
    computeSplitGraphemes(text, locale),
  );
}


/**
 * Grapheme-safe middle truncation that keeps leading and trailing characters
 * intact without splitting surrogate pairs or combining marks.
 */
export function computeTruncateMiddleGraphemes(
  text: string,
  maxLength: number,
  locale = 'en',
): string {
  const limit = Math.floor(maxLength);
  if (!text || !Number.isFinite(limit) || limit <= 0) return text;
  const graphemes = computeSplitGraphemes(text, locale);
  if (graphemes.length <= limit) return text;
  if (limit <= 2) return `${graphemes[0]}…`;
  const keep = limit - 1;
  const head = Math.ceil(keep / 2);
  const tail = Math.floor(keep / 2);
  return `${graphemes.slice(0, head).join('')}…${tail > 0 ? graphemes.slice(-tail).join('') : ''}`;
}


/** Returns the CLDR plural category for `count` in `locale`. */
export function getPluralCategoryFor(
  count: number,
  locale = 'en',
  options?: Intl.PluralRulesOptions,
): Intl.LDMLPluralRule {
  const safeCount = Number.isFinite(count) ? count : 0;
  try {
    return new Intl.PluralRules(resolveLocale(locale), options).select(
      safeCount,
    );
  } catch {
    return new Intl.PluralRules('en').select(safeCount);
  }
}


/** Validates and formats a message template, falling back cleanly on errors. */
export function formatValidatedMessage(
  template: unknown,
  locale: string,
  values: Record<string, string | number> = {},
  fallback?: Message,
): string {
  const safeLocale = resolveLocale(locale);
  if (validateMessage(template).length === 0) {
    return formatMessage(template as Message, safeLocale, values);
  }
  if (fallback !== undefined && validateMessage(fallback).length === 0) {
    return formatMessage(fallback, safeLocale, values);
  }
  return '';
}
