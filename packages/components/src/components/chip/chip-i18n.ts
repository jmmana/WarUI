import { pseudoLocaleText, sortByLocaleLabel } from '../../base/i18n-kit.js';
/** Writing modes supported by `war-chip` for horizontal and vertical scripts. */
export const CHIP_WRITING_MODES = [
  'horizontal-tb',
  'vertical-rl',
  'vertical-lr',
] as const;

export type WarChipWritingMode = (typeof CHIP_WRITING_MODES)[number];

/** Unit systems for metric/imperial display conversion. */
export const CHIP_UNIT_SYSTEMS = ['metric', 'imperial'] as const;

export type WarChipUnitSystem = (typeof CHIP_UNIT_SYSTEMS)[number];

/** Options for formatting a chip date value (CHIP-A07-F04). */
export interface WarChipDateOptions {
  locale: string;
  dateFormat?: Intl.DateTimeFormatOptions;
  calendar?: string;
  timeZone?: string;
}

/** Options for currency or unit formatting on a chip (CHIP-A07-F09). */
export interface WarChipQuantityOptions {
  locale: string;
  currency?: string;
  unit?: string;
  unitSystem?: WarChipUnitSystem;
  numberingSystem?: string;
}

/** A lengthened accented pseudo-locale rendering (`[... !!!]`) to test truncation, overflow and hardcoded text. */
export function toPseudoLocale(text: string): string {
  return pseudoLocaleText(text);
}

/**
 * Formats a `Date`, timestamp, or ISO string using `Intl.DateTimeFormat` with
 * optional `calendar` and `timeZone`. Invalid dates return `undefined`;
 * invalid calendar/timeZone values fall back safely.
 */
export function formatChipDate(
  value: Date | number | string | undefined,
  options: WarChipDateOptions,
): string | undefined {
  if (value === undefined || value === '') return undefined;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  const base: Intl.DateTimeFormatOptions = {
    dateStyle: 'medium',
    ...options.dateFormat,
  };
  if (options.calendar) base.calendar = options.calendar;
  if (options.timeZone) base.timeZone = options.timeZone;
  try {
    return new Intl.DateTimeFormat(options.locale, base).format(date);
  } catch {
    try {
      return new Intl.DateTimeFormat(options.locale, {
        dateStyle: 'medium',
      }).format(date);
    } catch {
      return date.toISOString().slice(0, 10);
    }
  }
}

const IMPERIAL_CONVERSIONS: Readonly<
  Record<string, { unit: string; factor: number }>
> = {
  kilometer: { unit: 'mile', factor: 0.621371 },
  meter: { unit: 'foot', factor: 3.28084 },
  kilogram: { unit: 'pound', factor: 2.20462 },
  celsius: { unit: 'fahrenheit', factor: 1 },
};

/** Converts a metric amount to its imperial equivalent when the unit system asks for it. */
function computeChipUnit(
  amount: number,
  unit: string,
  unitSystem: WarChipQuantityOptions['unitSystem'],
): { converted: number; targetUnit: string } {
  const targetUnit = unit.trim().toLowerCase();
  if (unitSystem !== 'imperial' || !(targetUnit in IMPERIAL_CONVERSIONS)) {
    return { converted: amount, targetUnit };
  }
  if (targetUnit === 'celsius') {
    return { converted: (amount * 9) / 5 + 32, targetUnit: 'fahrenheit' };
  }
  const conv = IMPERIAL_CONVERSIONS[targetUnit]!;
  return {
    converted: Math.round(amount * conv.factor * 10) / 10,
    targetUnit: conv.unit,
  };
}

/**
 * Formats a numeric count/amount as a localised currency or measurement unit.
 * Invalid currency or unit codes fall back to plain locale number formatting.
 */
export function formatChipQuantity(
  amount: number,
  options: WarChipQuantityOptions,
): string {
  if (!Number.isFinite(amount)) return '';
  const { locale, currency, unit, unitSystem, numberingSystem } = options;
  const extra: Intl.NumberFormatOptions = {};
  if (numberingSystem) extra.numberingSystem = numberingSystem;

  if (currency) {
    try {
      return new Intl.NumberFormat(locale, {
        ...extra,
        style: 'currency',
        currency: currency.trim().toUpperCase(),
      }).format(amount);
    } catch {
      /* fall back below */
    }
  }

  if (unit) {
    const { converted, targetUnit } = computeChipUnit(amount, unit, unitSystem);
    try {
      return new Intl.NumberFormat(locale, {
        ...extra,
        style: 'unit',
        unit: targetUnit,
        unitDisplay: 'short',
      }).format(converted);
    } catch {
      /* fall back below */
    }
  }

  try {
    return new Intl.NumberFormat(locale, extra).format(amount);
  } catch {
    return String(amount);
  }
}

/** Sorts strings or labelled entries using `Intl.Collator` for the given locale. Never mutates the input. */
export function sortByLocale<T>(
  items: readonly T[],
  getLabel: (item: T) => string,
  locale = 'en',
  options?: Intl.CollatorOptions,
): T[] {
  return sortByLocaleLabel(items, getLabel, locale, options);
}

/**
 * Grapheme-safe label abbreviation that never splits surrogate pairs or
 * combining marks. Returns the original label when within `maxLength`.
 */
export function abbreviateChipLabel(
  label: string,
  maxLength: number,
  locale = 'en',
): string {
  const limit = Math.floor(maxLength);
  if (!label || !Number.isFinite(limit) || limit <= 0) return label;
  let graphemes: string[];
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    try {
      const seg = new Intl.Segmenter(locale, { granularity: 'grapheme' });
      graphemes = [...seg.segment(label)].map((part) => part.segment);
    } catch {
      graphemes = [...label];
    }
  } else {
    graphemes = [...label];
  }
  if (graphemes.length <= limit) return label;
  return `${graphemes.slice(0, Math.max(1, limit - 1)).join('')}…`;
}
