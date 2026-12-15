import { detectDirection } from '@warlockcode/warui-core/i18n/locale';
import {
  formatCount,
  formatNumber,
  formatRelativeTime,
} from '@warlockcode/warui-core/i18n/formatters';
import {
  formatMessage,
  validateMessage,
  type Message,
  type MessageValues,
} from '@warlockcode/warui-core';
import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';

/** Writing modes supported by `war-copy-button` for horizontal and vertical scripts. */
export const COPY_WRITING_MODES = [
  'horizontal-tb',
  'vertical-rl',
  'vertical-lr',
] as const;

export type WarCopyWritingMode = (typeof COPY_WRITING_MODES)[number];

/** Unit systems for metric/imperial display conversion. */
export const COPY_UNIT_SYSTEMS = ['metric', 'imperial'] as const;

export type WarCopyUnitSystem = (typeof COPY_UNIT_SYSTEMS)[number];

/** Bidirectional isolation modes for copy button labels and previews. */
export const COPY_BIDI_MODES = ['isolate', 'plaintext', 'none'] as const;

export type WarCopyBidi = (typeof COPY_BIDI_MODES)[number];

/** Detail of the `war-copy-button-locale-change` event. */
export interface WarCopyLocaleChangeDetail {
  locale: string;
  direction: 'ltr' | 'rtl';
}

/** Options for formatting a copy button number (COPY-A07-F03 / F06). */
export interface WarCopyNumberOptions {
  locale: string;
  numberingSystem?: string;
  numberFormat?: Intl.NumberFormatOptions;
}

/** Options for formatting a copy button date value (COPY-A07-F04). */
export interface WarCopyDateOptions {
  locale: string;
  dateFormat?: Intl.DateTimeFormatOptions;
  calendar?: string;
  timeZone?: string;
  numberingSystem?: string;
}

/** Options for currency or unit formatting on a copy button (COPY-A07-F09). */
export interface WarCopyQuantityOptions {
  locale: string;
  currency?: string;
  unit?: string;
  unitSystem?: WarCopyUnitSystem;
  numberingSystem?: string;
  numberFormat?: Intl.NumberFormatOptions;
  unitDisplay?: 'narrow' | 'short' | 'long';
}

const PSEUDO_MAP: Readonly<Record<string, string>> = {
  a: 'ȧ',
  b: 'ƀ',
  c: 'ƈ',
  d: 'ḓ',
  e: 'ḗ',
  f: 'ƒ',
  g: 'ɠ',
  h: 'ħ',
  i: 'ī',
  j: 'ĵ',
  k: 'ķ',
  l: 'ŀ',
  m: 'ḿ',
  n: 'ƞ',
  o: 'ǿ',
  p: 'ƥ',
  q: 'ɋ',
  r: 'ř',
  s: 'ş',
  t: 'ŧ',
  u: 'ŭ',
  v: 'ṽ',
  w: 'ẇ',
  x: 'ẋ',
  y: 'ẏ',
  z: 'ẑ',
  A: 'Ȧ',
  B: 'Ɓ',
  C: 'Ƈ',
  D: 'Ḓ',
  E: 'Ḗ',
  F: 'Ƒ',
  G: 'Ɠ',
  H: 'Ħ',
  I: 'Ī',
  J: 'Ĵ',
  K: 'Ķ',
  L: 'Ŀ',
  M: 'Ḿ',
  N: 'Ƞ',
  O: 'Ǿ',
  P: 'Ƥ',
  Q: 'Ɋ',
  R: 'Ř',
  S: 'Ş',
  T: 'Ŧ',
  U: 'Ŭ',
  V: 'Ṽ',
  W: 'Ẇ',
  X: 'Ẋ',
  Y: 'Ẏ',
  Z: 'Ẑ',
};

/** Validates and canonicalizes a BCP 47 locale tag, returning `undefined` if invalid. */
export function resolveCopyLocale(locale?: string | null): string | undefined {
  if (typeof locale !== 'string' || !locale.trim()) return undefined;
  try {
    return Intl.getCanonicalLocales(locale.trim())[0];
  } catch {
    return undefined;
  }
}

/** Applies an optional `numberingSystem` to a locale string, falling back safely if unsupported. */
export function localeWithNumberingSystem(
  locale: string,
  numberingSystem?: string,
): string {
  const base = resolveCopyLocale(locale) ?? 'en';
  const system = numberingSystem?.trim();
  if (!system) return base;
  try {
    return new Intl.Locale(base, { numberingSystem: system }).toString();
  } catch {
    return base;
  }
}

/** Normalizes non-ASCII decimal digits (Arabic-Indic, Devanagari, fullwidth) to ASCII digits. */
export function normalizeCopyDigits(text: string): string {
  return normalizeDigits(text);
}

/** Parses a string or number (supporting native/mixed digits) into a finite number. */
export function parseNormalizedNumber(input: unknown): number | undefined {
  if (typeof input === 'number') {
    return Number.isFinite(input) ? input : undefined;
  }
  if (typeof input !== 'string') return undefined;
  const trimmed = normalizeDigits(input.trim()).replace(/[\s,_]/g, '');
  if (!trimmed) return undefined;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : undefined;
}

/** Formats a number using the given locale, numberingSystem, and Intl.NumberFormatOptions. */
export function formatCopyNumber(
  value: number,
  options: WarCopyNumberOptions,
): string {
  if (!Number.isFinite(value)) return '';
  const locale = localeWithNumberingSystem(
    options.locale,
    options.numberingSystem,
  );
  try {
    return formatNumber(value, locale, options.numberFormat ?? {});
  } catch {
    try {
      return formatNumber(value, locale);
    } catch {
      return String(value);
    }
  }
}

/** Formats a copy count with optional max cap (e.g. `999+`) and locale number options. */
export function formatCopyCount(
  count: number,
  max: number | undefined,
  options: WarCopyNumberOptions,
): string {
  const locale = localeWithNumberingSystem(
    options.locale,
    options.numberingSystem,
  );
  if (options.numberFormat && Object.keys(options.numberFormat).length > 0) {
    if (max !== undefined && count > max && !options.numberFormat.notation) {
      return `${formatCopyNumber(max, options)}+`;
    }
    return formatCopyNumber(count, options);
  }
  try {
    return formatCount(count, max, locale);
  } catch {
    return max !== undefined && count > max ? `${max}+` : String(count);
  }
}

/**
 * Formats a `Date`, timestamp, or ISO string using `Intl.DateTimeFormat` with
 * optional `calendar`, `timeZone`, and `numberingSystem`. Invalid dates return
 * `undefined`; invalid calendar/timeZone values fall back safely.
 */
export function formatCopyDate(
  value: Date | number | string | undefined,
  options: WarCopyDateOptions,
): string | undefined {
  if (value === undefined || value === '') return undefined;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  const locale = localeWithNumberingSystem(
    options.locale,
    options.numberingSystem,
  );
  const base: Intl.DateTimeFormatOptions = {
    dateStyle: 'medium',
    ...options.dateFormat,
  };
  if (options.calendar) base.calendar = options.calendar;
  if (options.timeZone) base.timeZone = options.timeZone;
  try {
    return new Intl.DateTimeFormat(locale, base).format(date);
  } catch {
    try {
      return new Intl.DateTimeFormat(locale, {
        dateStyle: 'medium',
      }).format(date);
    } catch {
      return date.toISOString().slice(0, 10);
    }
  }
}

/** Formats a relative date/time offset (e.g. `-2`, `'day'`) for the active locale. */
export function formatCopyRelativeDate(
  value: number,
  unit: Intl.RelativeTimeFormatUnit,
  locale = 'en',
  options: Intl.RelativeTimeFormatOptions = { numeric: 'auto' },
): string {
  if (!Number.isFinite(value)) return '';
  const resolved = resolveCopyLocale(locale) ?? 'en';
  try {
    return formatRelativeTime(value, unit, resolved, options);
  } catch {
    return formatRelativeTime(value, unit, 'en', { numeric: 'auto' });
  }
}

const SUNDAY_FIRST_REGIONS = new Set([
  'US',
  'CA',
  'JP',
  'BR',
  'MX',
  'IL',
  'PH',
  'TW',
  'KR',
  'HK',
  'MO',
]);
const SATURDAY_FIRST_REGIONS = new Set([
  'SA',
  'AE',
  'BH',
  'DJ',
  'DZ',
  'EG',
  'IQ',
  'JO',
  'KW',
  'LY',
  'OM',
  'QA',
  'SD',
  'SY',
  'YE',
  'AF',
  'IR',
]);

/** Returns ISO weekday (`1` = Monday .. `7` = Sunday) for the start of the week in `locale`. */
export function getLocaleWeekStart(locale = 'en'): number {
  const resolved = resolveCopyLocale(locale) ?? 'en';
  try {
    const loc = new Intl.Locale(resolved) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const info = loc.getWeekInfo?.() ?? loc.weekInfo;
    if (info && typeof info.firstDay === 'number') return info.firstDay;
    const region = loc.maximize().region?.toUpperCase();
    if (region && SATURDAY_FIRST_REGIONS.has(region)) return 6;
    if (region && SUNDAY_FIRST_REGIONS.has(region)) return 7;
  } catch {
    /* default Monday */
  }
  return 1;
}

const IMPERIAL_CONVERSIONS: Readonly<
  Record<string, { unit: string; factor: number }>
> = {
  kilometer: { unit: 'mile', factor: 0.621371 },
  meter: { unit: 'foot', factor: 3.28084 },
  kilogram: { unit: 'pound', factor: 2.20462 },
  liter: { unit: 'gallon', factor: 0.264172 },
  celsius: { unit: 'fahrenheit', factor: 1 },
};

/**
 * Formats a numeric value as a localized currency or measurement unit.
 * Invalid currency or unit codes fall back to plain locale number formatting.
 */
export function formatCopyQuantity(
  amount: number,
  options: WarCopyQuantityOptions,
): string {
  if (!Number.isFinite(amount)) return '';
  const {
    locale,
    currency,
    unit,
    unitSystem,
    numberingSystem,
    numberFormat,
    unitDisplay = 'short',
  } = options;
  const resolvedLocale = localeWithNumberingSystem(locale, numberingSystem);
  const extra: Intl.NumberFormatOptions = { ...numberFormat };

  if (currency) {
    try {
      return new Intl.NumberFormat(resolvedLocale, {
        ...extra,
        style: 'currency',
        currency: currency.trim().toUpperCase(),
      }).format(amount);
    } catch {
      /* fall back below */
    }
  }

  if (unit) {
    let targetUnit = unit.trim().toLowerCase();
    let converted = amount;
    if (unitSystem === 'imperial' && targetUnit in IMPERIAL_CONVERSIONS) {
      if (targetUnit === 'celsius') {
        converted = Math.round(((amount * 9) / 5 + 32) * 10) / 10;
        targetUnit = 'fahrenheit';
      } else {
        const conv = IMPERIAL_CONVERSIONS[targetUnit]!;
        converted = Math.round(amount * conv.factor * 10) / 10;
        targetUnit = conv.unit;
      }
    }
    try {
      return new Intl.NumberFormat(resolvedLocale, {
        ...extra,
        style: 'unit',
        unit: targetUnit,
        unitDisplay,
      }).format(converted);
    } catch {
      /* fall back below */
    }
  }

  return formatCopyNumber(amount, {
    locale,
    numberingSystem,
    numberFormat,
  });
}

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
export function sortCopyItemsByLocale<T>(
  items: readonly T[],
  getText: (item: T) => string,
  locale = 'en',
  options?: Intl.CollatorOptions,
): T[] {
  const collator = createCopyCollator(locale, options);
  return [...items].sort((a, b) => collator.compare(getText(a), getText(b)));
}

function splitGraphemes(text: string, locale = 'en'): string[] {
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

/**
 * Grapheme-safe label abbreviation that never splits surrogate pairs or
 * combining marks. Returns the original label when within `maxLength`.
 */
export function abbreviateCopyLabel(
  label: string,
  maxLength: number,
  locale = 'en',
): string {
  const limit = Math.floor(maxLength);
  if (!label || !Number.isFinite(limit) || limit <= 0) return label;
  const graphemes = splitGraphemes(label, locale);
  if (graphemes.length <= limit) return label;
  return `${graphemes.slice(0, Math.max(1, limit - 1)).join('')}…`;
}

/**
 * Grapheme-safe middle truncation for mixed-direction strings so start/end
 * context remains visible without altering the underlying text.
 */
export function truncateBidiMiddle(
  text: string,
  maxLength: number,
  locale = 'en',
): string {
  const limit = Math.floor(maxLength);
  if (!text || !Number.isFinite(limit) || limit <= 0) return text;
  const graphemes = splitGraphemes(text, locale);
  if (graphemes.length <= limit) return text;
  if (limit <= 2) return `${graphemes[0] ?? ''}…`;
  const keep = limit - 1;
  const head = Math.ceil(keep / 2);
  const tail = Math.floor(keep / 2);
  return `${graphemes.slice(0, head).join('')}…${tail > 0 ? graphemes.slice(-tail).join('') : ''}`;
}

/** Detects the dominant direction (`'ltr' | 'rtl' | undefined`) of a string from its first strong letter. */
export function detectCopyDirection(text: string): 'ltr' | 'rtl' | undefined {
  return detectDirection(text);
}

/**
 * Wraps a mixed-direction string with Unicode directional isolate characters
 * (`\u2068...\u2069` for auto or `\u2066/\u2067...\u2069`) without altering
 * the underlying characters inside.
 */
export function isolateBidiText(
  text: string,
  direction?: 'ltr' | 'rtl' | 'auto',
): string {
  if (!text) return text;
  const start =
    direction === 'ltr' ? '\u2066' : direction === 'rtl' ? '\u2067' : '\u2068';
  return `${start}${text}\u2069`;
}

/**
 * Transforms a string into a lengthened accented pseudo-locale representation
 * (`[... !!!]`) to test truncation, overflow, and hardcoded text.
 */
export function toCopyPseudoLocale(text: string): string {
  if (!text) return text;
  const mapped = [...text].map((ch) => PSEUDO_MAP[ch] ?? ch).join('');
  const padCount = Math.max(1, Math.ceil(text.length * 0.3));
  return `[${mapped} ${'!'.repeat(padCount)}]`;
}

/** Validates a message template (string, plural, or select), returning any issues found. */
export function validateCopyMessage(template: unknown): string[] {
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
export function pluralRuleCategory(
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
export function directionStep(
  key: string,
  direction: 'ltr' | 'rtl',
): -1 | 1 | 0 {
  if (key !== 'ArrowLeft' && key !== 'ArrowRight') return 0;
  const isNext = (key === 'ArrowRight') === (direction === 'ltr');
  return isNext ? 1 : -1;
}

/** Validates a CSS `line-height` string or number, returning `undefined` if unsafe/invalid. */
export function safeLineHeight(
  value: string | number | undefined,
): string | undefined {
  if (value === undefined) return undefined;
  const text = String(value).trim();
  if (!text) return undefined;
  return /^(?:normal|\d+(?:\.\d+)?(?:px|rem|em|%)?)$/.test(text)
    ? text
    : undefined;
}
