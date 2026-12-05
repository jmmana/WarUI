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
    let targetUnit = unit.trim().toLowerCase();
    let converted = amount;
    if (unitSystem === 'imperial' && targetUnit in IMPERIAL_CONVERSIONS) {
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

/**
 * Sorts strings or labelled entries using `Intl.Collator` for the given locale.
 * Never mutates the input array.
 */
export function sortByLocale<T>(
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

/**
 * Transforms a string into a lengthened accented pseudo-locale representation
 * (`[... !!!]`) to test truncation, overflow and hardcoded text.
 */
export function toPseudoLocale(text: string): string {
  if (!text) return text;
  const mapped = [...text].map((ch) => PSEUDO_MAP[ch] ?? ch).join('');
  const padCount = Math.max(1, Math.ceil(text.length * 0.3));
  return `[${mapped} ${'!'.repeat(padCount)}]`;
}
