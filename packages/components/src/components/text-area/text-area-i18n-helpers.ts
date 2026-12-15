import { formatNumber } from '@warlockcode/warui-core/i18n/formatters';
import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';
import { validateMessage, type Message, type MessageValues } from '@warlockcode/warui-core';

export const TEXT_AREA_BIDI_MODES = ['isolate', 'plaintext', 'none'] as const;
export type WarTextAreaBidi = (typeof TEXT_AREA_BIDI_MODES)[number];

export const TEXT_AREA_UNIT_SYSTEMS = ['metric', 'imperial'] as const;
export type WarTextAreaUnitSystem = (typeof TEXT_AREA_UNIT_SYSTEMS)[number];

export const TEXT_AREA_WRITING_MODES = [
  'horizontal-tb',
  'vertical-rl',
  'vertical-lr',
] as const;
export type WarTextAreaWritingMode = (typeof TEXT_AREA_WRITING_MODES)[number];

export interface WarTextAreaLocaleChangeDetail {
  locale: string;
  previous: string;
  direction: 'ltr' | 'rtl';
}

export interface WarTextAreaNumberOptions {
  locale: string;
  numberingSystem?: string;
  numberFormat?: Intl.NumberFormatOptions;
}

export interface WarTextAreaDateOptions {
  locale: string;
  dateFormat?: Intl.DateTimeFormatOptions;
  calendar?: string;
  timeZone?: string;
  numberingSystem?: string;
}

export interface WarTextAreaQuantityOptions {
  locale: string;
  currency?: string;
  unit?: string;
  unitSystem?: WarTextAreaUnitSystem;
  numberingSystem?: string;
  numberFormat?: Intl.NumberFormatOptions;
  unitDisplay?: 'short' | 'narrow' | 'long';
  currencyDisplay?: 'symbol' | 'narrowSymbol' | 'code' | 'name';
}

const BIDI_SET = new Set<string>(TEXT_AREA_BIDI_MODES);
const UNIT_SYSTEM_SET = new Set<string>(TEXT_AREA_UNIT_SYSTEMS);
const WRITING_MODE_SET = new Set<string>(TEXT_AREA_WRITING_MODES);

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

const IMPERIAL_CONVERSIONS: Readonly<
  Record<string, { unit: string; factor: number }>
> = {
  kilometer: { unit: 'mile', factor: 0.621371 },
  meter: { unit: 'foot', factor: 3.28084 },
  centimeter: { unit: 'inch', factor: 0.393701 },
  millimeter: { unit: 'inch', factor: 0.0393701 },
  kilogram: { unit: 'pound', factor: 2.20462 },
  gram: { unit: 'ounce', factor: 0.035274 },
  liter: { unit: 'gallon', factor: 0.264172 },
  celsius: { unit: 'fahrenheit', factor: 1 },
};

const TALL_SCRIPT_PATTERN =
  /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\u0900-\u0D7F\u0E00-\u0FFF\u1000-\u109F]/u;

export function normalizeBidi(value: unknown): WarTextAreaBidi {
  if (typeof value !== 'string') return 'isolate';
  const norm = value.trim().toLowerCase();
  return BIDI_SET.has(norm) ? (norm as WarTextAreaBidi) : 'isolate';
}

export function normalizeUnitSystem(
  value: unknown,
): WarTextAreaUnitSystem | undefined {
  if (typeof value !== 'string') return undefined;
  const norm = value.trim().toLowerCase();
  return UNIT_SYSTEM_SET.has(norm)
    ? (norm as WarTextAreaUnitSystem)
    : undefined;
}

export function normalizeWritingMode(value: unknown): WarTextAreaWritingMode {
  if (typeof value !== 'string') return 'horizontal-tb';
  const norm = value.trim().toLowerCase();
  return WRITING_MODE_SET.has(norm)
    ? (norm as WarTextAreaWritingMode)
    : 'horizontal-tb';
}

export function validBcp47Locale(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  try {
    return Intl.getCanonicalLocales(trimmed)[0];
  } catch {
    return undefined;
  }
}

/** Validates and applies an optional `numberingSystem` to a locale string. */
export function withNumberingSystem(
  locale: string,
  numberingSystem?: string,
): string {
  const base = validBcp47Locale(locale) ?? 'en';
  const nu = numberingSystem?.trim().toLowerCase();
  if (!nu || !/^[a-z0-9]{3,8}$/.test(nu)) return base;
  try {
    const candidate = `${base.split('-u-')[0]}-u-nu-${nu}`;
    const resolved = new Intl.NumberFormat(candidate).resolvedOptions();
    return resolved.numberingSystem === nu ? candidate : base;
  } catch {
    return base;
  }
}

/** Parses native or mixed decimal digits (e.g. Arabic-Indic, Devanagari) to a plain finite number. */
export function parseLocalizedNumber(value: unknown): number | undefined {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : undefined;
  }
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const normalized = normalizeDigits(trimmed);
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : undefined;
}

/** Formats a number safely using locale, optional numberingSystem, and numberFormat options. */
export function formatTextAreaNumber(
  value: number,
  options: WarTextAreaNumberOptions,
): string {
  if (!Number.isFinite(value)) return '';
  const locale = withNumberingSystem(options.locale, options.numberingSystem);
  const nf = options.numberFormat;
  if (nf) {
    try {
      return formatNumber(value, locale, nf);
    } catch {
      const safe: Intl.NumberFormatOptions = { ...nf };
      delete safe.style;
      delete safe.currency;
      delete safe.unit;
      try {
        return formatNumber(value, locale, safe);
      } catch {
        // Fall through to default formatter.
      }
    }
  }
  try {
    return formatNumber(value, locale);
  } catch {
    return String(value);
  }
}

/** Formats a currency, measurement unit, or plain localized quantity with safe fallbacks. */
export function formatTextAreaQuantity(
  amount: number,
  options: WarTextAreaQuantityOptions,
): string {
  if (!Number.isFinite(amount)) return '';
  const locale = withNumberingSystem(options.locale, options.numberingSystem);
  const baseOpts: Intl.NumberFormatOptions = { ...options.numberFormat };
  delete baseOpts.style;
  delete baseOpts.currency;
  delete baseOpts.unit;

  const currency = options.currency?.trim().toUpperCase();
  if (currency) {
    try {
      return new Intl.NumberFormat(locale, {
        ...baseOpts,
        style: 'currency',
        currency,
        ...(options.currencyDisplay
          ? { currencyDisplay: options.currencyDisplay }
          : {}),
      }).format(amount);
    } catch {
      // Unknown currency falls back to plain localized number.
    }
  }

  const rawUnit = options.unit?.trim().toLowerCase();
  if (rawUnit) {
    let targetUnit = rawUnit;
    let converted = amount;
    if (
      options.unitSystem === 'imperial' &&
      targetUnit in IMPERIAL_CONVERSIONS
    ) {
      if (targetUnit === 'celsius') {
        converted = (amount * 9) / 5 + 32;
        targetUnit = 'fahrenheit';
      } else {
        const conv = IMPERIAL_CONVERSIONS[targetUnit]!;
        converted = Math.round(amount * conv.factor * 10) / 10;
        targetUnit = conv.unit;
      }
    }
    try {
      return new Intl.NumberFormat(locale, {
        ...baseOpts,
        style: 'unit',
        unit: targetUnit,
        unitDisplay: options.unitDisplay ?? 'short',
      }).format(converted);
    } catch {
      // Unknown unit falls back to plain localized number.
    }
  }

  return formatTextAreaNumber(amount, {
    locale,
    numberFormat: options.numberFormat,
  });
}

/** Formats a Date, timestamp, or ISO string using locale, dateFormat, calendar, timeZone, and numberingSystem. */
export function formatTextAreaDate(
  value: Date | number | string | undefined,
  options: WarTextAreaDateOptions,
): string | undefined {
  if (value === undefined || value === '') return undefined;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  const locale = withNumberingSystem(options.locale, options.numberingSystem);
  const base: Intl.DateTimeFormatOptions = {
    dateStyle: options.dateFormat ? undefined : 'medium',
    ...options.dateFormat,
  };
  if (options.calendar?.trim()) base.calendar = options.calendar.trim();
  if (options.timeZone?.trim()) base.timeZone = options.timeZone.trim();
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

/** Returns the first day of the week (1 = Monday .. 7 = Sunday) for a locale. */
export function getLocaleWeekStart(locale: string): number {
  const valid = validBcp47Locale(locale) ?? 'en';
  try {
    const loc = new Intl.Locale(valid) as Intl.Locale & {
      getWeekInfo?: () => { firstDay?: number };
      weekInfo?: { firstDay?: number };
    };
    const info = loc.getWeekInfo?.() ?? loc.weekInfo;
    if (info?.firstDay && info.firstDay >= 1 && info.firstDay <= 7) {
      return info.firstDay;
    }
  } catch {
    // Fallback below.
  }
  const region = new Intl.Locale(valid).maximize().region ?? 'US';
  if (region === 'SA' || region === 'US' || region === 'CA' || region === 'JP') {
    return 7;
  }
  if (region === 'AE' || region === 'EG' || region === 'IL') {
    return 6;
  }
  return 1;
}

function ownValue<T>(
  record: Readonly<Record<string, T>>,
  key: string,
): T | undefined {
  return Object.hasOwn(record, key) ? record[key] : undefined;
}

/**
 * Formats a validated plain, plural, or select message template using locale
 * plural rules and localized numeric placeholders.
 */
export function formatTextAreaMessage(
  message: Message,
  locale: string,
  values: MessageValues = {},
  options: {
    numberingSystem?: string;
    numberFormat?: Intl.NumberFormatOptions;
    pluralRules?: Intl.PluralRulesOptions;
  } = {},
): string {
  if (validateMessage(message).length > 0) return '';
  const effectiveLocale = withNumberingSystem(locale, options.numberingSystem);

  const renderNode = (node: Message, pluralCount?: number): string => {
    if (typeof node === 'string') {
      return node.replace(
        /\{([\w-]+)\}|#/g,
        (match, key: string | undefined) => {
          if (key) {
            const val = ownValue(values, key);
            if (val === undefined) return match;
            if (typeof val === 'number') {
              return formatTextAreaNumber(val, {
                locale: effectiveLocale,
                numberFormat: options.numberFormat,
              });
            }
            return String(val);
          }
          return pluralCount === undefined
            ? match
            : formatTextAreaNumber(pluralCount, {
                locale: effectiveLocale,
                numberFormat: options.numberFormat,
              });
        },
      );
    }

    const arg = ownValue(values, node.argument);
    if (node.type === 'select') {
      const selected =
        ownValue(node.variants, String(arg)) ?? node.variants.other;
      return renderNode(selected, pluralCount);
    }

    const rawCount = typeof arg === 'number' && Number.isFinite(arg) ? arg : 0;
    let category: Intl.LDMLPluralRule = 'other';
    try {
      category = new Intl.PluralRules(
        effectiveLocale,
        options.pluralRules ?? {},
      ).select(rawCount);
    } catch {
      category = new Intl.PluralRules('en').select(rawCount);
    }
    const selected =
      ownValue(node.variants, `=${rawCount}`) ??
      ownValue(node.variants, category) ??
      node.variants.other;
    return renderNode(selected, rawCount);
  };

  return renderNode(message);
}

function segmentGraphemes(text: string, locale = 'en'): string[] {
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
export function truncateBidiMiddle(
  text: string,
  maxLength: number,
  locale = 'en',
): string {
  const limit = Math.floor(maxLength);
  if (!text || !Number.isFinite(limit) || limit <= 0) return text;
  const graphemes = segmentGraphemes(text, locale);
  if (graphemes.length <= limit) return text;
  if (limit === 1) return '…';
  const headCount = Math.ceil((limit - 1) / 2);
  const tailCount = Math.floor((limit - 1) / 2);
  const head = graphemes.slice(0, headCount).join('');
  const tail = tailCount > 0 ? graphemes.slice(-tailCount).join('') : '';
  return `${head}…${tail}`;
}

/** Grapheme-safe end abbreviation; keeps original text when within `maxLength`. */
export function abbreviateTextAreaLabel(
  text: string,
  maxLength: number,
  locale = 'en',
): string {
  const limit = Math.floor(maxLength);
  if (!text || !Number.isFinite(limit) || limit <= 0) return text;
  const graphemes = segmentGraphemes(text, locale);
  if (graphemes.length <= limit) return text;
  if (limit === 1) return '…';
  return `${graphemes.slice(0, limit - 1).join('')}…`;
}

/** Sorts string labels using `Intl.Collator` for the active locale without mutating the input. */
export function sortTextAreaLabels(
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

/** Sorts arbitrary items by a label accessor using `Intl.Collator` without mutating the input. */
export function sortTextAreaItemsByLocale<T>(
  items: readonly T[],
  getLabel: (item: T) => string,
  locale = 'en',
  options?: Intl.CollatorOptions,
): T[] {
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
  return [...items].sort((a, b) => collator.compare(getLabel(a), getLabel(b)));
}

/**
 * Expands and accents text into a pseudo-locale marker string (`[... !!!]`)
 * for overflow and untranslated-string detection during QA.
 */
export function toPseudoLocaleText(
  text: string,
  untranslated = false,
): string {
  if (!text) return text;
  const mapped = [...text].map((ch) => PSEUDO_MAP[ch] ?? ch).join('');
  const padCount = Math.max(1, Math.ceil(text.length * 0.3));
  const prefix = untranslated ? '[!UNTRANSLATED: ' : '[';
  return `${prefix}${mapped} ${'!'.repeat(padCount)}]`;
}

/** Returns true when `text` contains scripts with tall ascenders/descenders or joined glyphs. */
export function hasTallScript(text: string): boolean {
  return Boolean(text && TALL_SCRIPT_PATTERN.test(text));
}
