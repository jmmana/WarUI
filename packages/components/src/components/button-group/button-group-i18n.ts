import { formatMessage, validateMessage, type Message } from '@warlockcode/warui-core';
import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';

/** Writing modes supported by `war-button-group` for horizontal and vertical scripts. */
export const BUTTON_GROUP_WRITING_MODES = [
  'horizontal-tb',
  'vertical-rl',
  'vertical-lr',
] as const;

export type WarButtonGroupWritingMode =
  (typeof BUTTON_GROUP_WRITING_MODES)[number];

/** Bidirectional isolation modes for `war-button-group` labels. */
export const BUTTON_GROUP_BIDI = ['isolate', 'plaintext', 'none'] as const;

export type WarButtonGroupBidi = (typeof BUTTON_GROUP_BIDI)[number];

/** Unit systems for metric/imperial display conversion. */
export const BUTTON_GROUP_UNIT_SYSTEMS = ['metric', 'imperial'] as const;

export type WarButtonGroupUnitSystem =
  (typeof BUTTON_GROUP_UNIT_SYSTEMS)[number];

/** Options for formatting a button-group date or relative time value (BUTTO-A07-F04). */
export interface WarButtonGroupDateOptions {
  locale: string;
  dateFormat?: Intl.DateTimeFormatOptions;
  calendar?: string;
  timeZone?: string;
  numberingSystem?: string;
  relative?: boolean;
  relativeTo?: Date | number;
  relativeUnit?: Intl.RelativeTimeFormatUnit;
}

/** Options for currency, unit or percentage formatting on a button group (BUTTO-A07-F09). */
export interface WarButtonGroupQuantityOptions {
  locale: string;
  currency?: string;
  unit?: string;
  unitSystem?: WarButtonGroupUnitSystem;
  unitDisplay?: 'short' | 'long' | 'narrow';
  numberingSystem?: string;
  numberFormat?: Intl.NumberFormatOptions;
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

const IMPERIAL_CONVERSIONS: Readonly<
  Record<string, { unit: string; factor: number }>
> = {
  kilometer: { unit: 'mile', factor: 0.621371 },
  meter: { unit: 'foot', factor: 3.28084 },
  kilogram: { unit: 'pound', factor: 2.20462 },
  gram: { unit: 'ounce', factor: 0.035274 },
  liter: { unit: 'gallon', factor: 0.264172 },
  celsius: { unit: 'fahrenheit', factor: 1 },
};

const SUNDAY_REGIONS = new Set([
  'US',
  'CA',
  'JP',
  'IL',
  'BR',
  'MX',
  'KR',
  'TW',
  'PH',
  'ZA',
  'IN',
  'SA',
]);

const SATURDAY_REGIONS = new Set(['EG', 'QA', 'KW', 'BH', 'OM', 'IR']);

/** Returns a canonical BCP 47 tag when valid, or `undefined`. */
export function validBcp47(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined;
  try {
    return Intl.getCanonicalLocales(value.trim())[0];
  } catch {
    return undefined;
  }
}

/** Applies a numbering system extension (such as `arab` or `deva`) when supported. */
export function withNumberingSystem(
  locale: string,
  numberingSystem?: string,
): string {
  const base = resolveLocale(locale);
  const system = numberingSystem?.trim().toLowerCase();
  if (!system || !/^[a-z0-9]{3,8}$/.test(system)) return base;
  try {
    const candidate = new Intl.Locale(base, {
      numberingSystem: system,
    }).toString();
    const resolved = new Intl.NumberFormat(candidate).resolvedOptions();
    return resolved.numberingSystem === system ? candidate : base;
  } catch {
    return base;
  }
}

/** Normalises native/mixed decimal digits in numeric inputs into a finite number. */
export function normalizeNumericInput(
  raw: string | number | null | undefined,
): number | undefined {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : undefined;
  if (typeof raw !== 'string') return undefined;
  const trimmed = normalizeDigits(raw.trim());
  if (!trimmed || !/^-?\d+(\.\d+)?$/.test(trimmed)) return undefined;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : undefined;
}

/** Formats a numeric value using `locale`, `numberFormat`, and `numberingSystem`. */
export function formatButtonGroupNumber(
  value: number,
  options: {
    locale: string;
    numberFormat?: Intl.NumberFormatOptions;
    numberingSystem?: string;
  },
): string {
  if (!Number.isFinite(value)) return '';
  const targetLocale = withNumberingSystem(
    options.locale,
    options.numberingSystem,
  );
  try {
    return new Intl.NumberFormat(targetLocale, options.numberFormat ?? {}).format(
      value,
    );
  } catch {
    try {
      return new Intl.NumberFormat(targetLocale).format(value);
    } catch {
      return String(value);
    }
  }
}

/**
 * Formats a button badge string in the active locale and numbering system.
 * Normalises native digits on numeric badges, caps at `max+`, ignores negatives
 * and empty strings, and truncates plain text badges at 12 characters.
 */
export function formatButtonGroupBadge(
  raw: string | null | undefined,
  max: number,
  options: {
    locale: string;
    numberFormat?: Intl.NumberFormatOptions;
    numberingSystem?: string;
  },
): string | undefined {
  const text = (raw ?? '').trim();
  if (text === '') return undefined;
  const normalized = normalizeDigits(text);
  if (/^-?\d+(\.\d+)?$/.test(normalized)) {
    const count = Math.floor(Number(normalized));
    if (count < 0) return undefined;
    const limit = Number.isFinite(max) && max > 0 ? Math.floor(max) : 99;
    if (count > limit) {
      return `${formatButtonGroupNumber(limit, options)}+`;
    }
    return formatButtonGroupNumber(count, options);
  }
  const chars = [...text];
  return chars.length > 12 ? `${chars.slice(0, 11).join('')}…` : text;
}

function resolveRelativeOffset(
  date: Date,
  reference: Date,
  preferredUnit?: Intl.RelativeTimeFormatUnit,
): { value: number; unit: Intl.RelativeTimeFormatUnit } {
  const diffSeconds = Math.round((date.getTime() - reference.getTime()) / 1000);
  if (preferredUnit) {
    const divisors: Readonly<Record<string, number>> = {
      second: 1,
      seconds: 1,
      minute: 60,
      minutes: 60,
      hour: 3600,
      hours: 3600,
      day: 86400,
      days: 86400,
      week: 604800,
      weeks: 604800,
      month: 2592000,
      months: 2592000,
      quarter: 7776000,
      quarters: 7776000,
      year: 31536000,
      years: 31536000,
    };
    const divisor = divisors[preferredUnit] ?? 86400;
    return {
      value: Math.round(diffSeconds / divisor),
      unit: preferredUnit,
    };
  }
  const abs = Math.abs(diffSeconds);
  if (abs < 60) return { value: diffSeconds, unit: 'second' };
  if (abs < 3600) return { value: Math.round(diffSeconds / 60), unit: 'minute' };
  if (abs < 86400) return { value: Math.round(diffSeconds / 3600), unit: 'hour' };
  if (abs < 2592000) return { value: Math.round(diffSeconds / 86400), unit: 'day' };
  if (abs < 31536000) {
    return { value: Math.round(diffSeconds / 2592000), unit: 'month' };
  }
  return { value: Math.round(diffSeconds / 31536000), unit: 'year' };
}

/**
 * Formats a `Date`, timestamp, or ISO string using `Intl.DateTimeFormat`
 * (or `Intl.RelativeTimeFormat` when `relative` is enabled) with optional
 * `calendar`, `timeZone`, and `numberingSystem`. Invalid dates return `undefined`.
 */
export function formatButtonGroupDate(
  value: Date | number | string | undefined,
  options: WarButtonGroupDateOptions,
): string | undefined {
  if (value === undefined || value === '') return undefined;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  const locale = withNumberingSystem(options.locale, options.numberingSystem);

  if (options.relative) {
    const reference =
      options.relativeTo instanceof Date
        ? options.relativeTo
        : new Date(options.relativeTo ?? Date.now());
    if (!Number.isNaN(reference.getTime())) {
      const { value: offset, unit } = resolveRelativeOffset(
        date,
        reference,
        options.relativeUnit,
      );
      try {
        return new Intl.RelativeTimeFormat(locale, {
          numeric: 'auto',
        }).format(offset, unit);
      } catch {
        /* fall back to absolute formatting below */
      }
    }
  }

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

/**
 * Returns the first day of the week (`0` = Sunday, `1` = Monday, `6` = Saturday)
 * for the given BCP 47 locale using platform week info with a regional fallback.
 */
export function weekStartForLocale(locale: string): number {
  const normalized = resolveLocale(locale);
  try {
    const loc = new Intl.Locale(normalized) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const info =
      typeof loc.getWeekInfo === 'function' ? loc.getWeekInfo() : loc.weekInfo;
    if (info && typeof info.firstDay === 'number') {
      return info.firstDay === 7 ? 0 : info.firstDay;
    }
  } catch {
    /* fall back below */
  }
  try {
    const region = new Intl.Locale(normalized).maximize().region ?? '';
    if (SUNDAY_REGIONS.has(region)) return 0;
    if (SATURDAY_REGIONS.has(region)) return 6;
  } catch {
    /* ignore */
  }
  return 1;
}

/**
 * Formats a numeric value as a localised currency, measurement unit (with
 * optional metric-to-imperial conversion), or plain number.
 */
export function formatButtonGroupQuantity(
  amount: number,
  options: WarButtonGroupQuantityOptions,
): string {
  if (!Number.isFinite(amount)) return '';
  const targetLocale = withNumberingSystem(
    options.locale,
    options.numberingSystem,
  );
  const extra: Intl.NumberFormatOptions = { ...options.numberFormat };

  if (options.currency) {
    try {
      return new Intl.NumberFormat(targetLocale, {
        ...extra,
        style: 'currency',
        currency: options.currency.trim().toUpperCase(),
      }).format(amount);
    } catch {
      /* fall back below */
    }
  }

  if (options.unit) {
    let targetUnit = options.unit.trim().toLowerCase();
    let converted = amount;
    if (
      options.unitSystem === 'imperial' &&
      targetUnit in IMPERIAL_CONVERSIONS
    ) {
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
      return new Intl.NumberFormat(targetLocale, {
        ...extra,
        style: 'unit',
        unit: targetUnit,
        unitDisplay: options.unitDisplay ?? 'short',
      }).format(converted);
    } catch {
      /* fall back below */
    }
  }

  try {
    return new Intl.NumberFormat(targetLocale, extra).format(amount);
  } catch {
    return String(amount);
  }
}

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
  const targetLocale = withNumberingSystem(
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
export function sortByLocale<T>(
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

function splitGraphemes(text: string, locale = 'en'): string[] {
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

/**
 * Grapheme-safe label abbreviation that never splits surrogate pairs or
 * combining marks. Returns the original label when within `maxLength`.
 */
export function abbreviateButtonLabel(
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
 * Grapheme-safe middle truncation that keeps leading and trailing characters
 * intact without splitting surrogate pairs or combining marks.
 */
export function truncateMiddleGraphemes(
  text: string,
  maxLength: number,
  locale = 'en',
): string {
  const limit = Math.floor(maxLength);
  if (!text || !Number.isFinite(limit) || limit <= 0) return text;
  const graphemes = splitGraphemes(text, locale);
  if (graphemes.length <= limit) return text;
  if (limit <= 2) return `${graphemes[0]}…`;
  const keep = limit - 1;
  const head = Math.ceil(keep / 2);
  const tail = Math.floor(keep / 2);
  return `${graphemes.slice(0, head).join('')}…${tail > 0 ? graphemes.slice(-tail).join('') : ''}`;
}

/** Returns the CLDR plural category for `count` in `locale`. */
export function pluralCategoryFor(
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

/**
 * Transforms a string into a lengthened accented pseudo-locale representation
 * (`[... !!!]`) to test clipping, overflow and hardcoded strings.
 */
export function toPseudoLocale(text: string): string {
  if (!text) return text;
  const mapped = [...text].map((ch) => PSEUDO_MAP[ch] ?? ch).join('');
  const padCount = Math.max(1, Math.ceil(text.length * 0.3));
  return `[${mapped} ${'!'.repeat(padCount)}]`;
}
