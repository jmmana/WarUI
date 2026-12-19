/** Locale helpers for WarBackdrop: numbers, dates, quantities, plural templates, bidi and pseudo-locale. */

export type WarBackdropUnitSystem = 'metric' | 'imperial';

export interface WarBackdropNumberOptions {
  locale: string;
  numberingSystem?: string;
  compact?: boolean;
  percent?: boolean;
}

/** Formats a number for the locale (grouping, compact notation, numbering system). Bad input falls back to plain text. */
export function formatBackdropNumber(
  value: number,
  options: WarBackdropNumberOptions,
): string {
  if (!Number.isFinite(value)) return '';
  const config: Intl.NumberFormatOptions = {};
  if (options.numberingSystem) config.numberingSystem = options.numberingSystem;
  if (options.compact) config.notation = 'compact';
  if (options.percent) {
    config.style = 'percent';
    config.maximumFractionDigits = 0;
  }
  try {
    return new Intl.NumberFormat(options.locale, config).format(
      options.percent ? value / 100 : value,
    );
  } catch {
    return String(value);
  }
}

export interface WarBackdropDateOptions {
  locale: string;
  calendar?: string;
  timeZone?: string;
  relative?: boolean;
  now?: number;
}

/** Absolute (with calendar and zone) or relative date text. Invalid dates give `undefined`. */
export function formatBackdropDate(
  value: Date | number | string | undefined,
  options: WarBackdropDateOptions,
): string | undefined {
  if (value === undefined || value === '') return undefined;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  if (options.relative) {
    const seconds = Math.round(
      (date.getTime() - (options.now ?? Date.now())) / 1000,
    );
    const steps: [Intl.RelativeTimeFormatUnit, number][] = [
      ['day', 86400],
      ['hour', 3600],
      ['minute', 60],
      ['second', 1],
    ];
    const [unit, size] =
      steps.find(([, s]) => Math.abs(seconds) >= s) ?? steps[3]!;
    try {
      return new Intl.RelativeTimeFormat(options.locale, {
        numeric: 'auto',
      }).format(Math.round(seconds / size), unit);
    } catch {
      return date.toISOString();
    }
  }
  const config: Intl.DateTimeFormatOptions = {
    dateStyle: 'medium',
    timeStyle: 'short',
  };
  if (options.calendar) config.calendar = options.calendar;
  if (options.timeZone) config.timeZone = options.timeZone;
  try {
    return new Intl.DateTimeFormat(options.locale, config).format(date);
  } catch {
    try {
      return new Intl.DateTimeFormat(
        options.locale,
        config.dateStyle ? { dateStyle: 'medium' } : {},
      ).format(date);
    } catch {
      return date.toISOString();
    }
  }
}

export const IMPERIAL: Readonly<Record<string, { unit: string; factor: number }>> = {
  kilometer: { unit: 'mile', factor: 0.621371 },
  meter: { unit: 'foot', factor: 3.28084 },
  kilogram: { unit: 'pound', factor: 2.20462 },
};

export interface WarBackdropQuantityOptions {
  locale: string;
  currency?: string;
  unit?: string;
  unitSystem?: WarBackdropUnitSystem;
  numberingSystem?: string;
}

/** A currency or unit amount in the locale's form, with optional metric to imperial conversion. */
export function formatBackdropQuantity(
  amount: number,
  options: WarBackdropQuantityOptions,
): string {
  if (!Number.isFinite(amount)) return '';
  const extra: Intl.NumberFormatOptions = {};
  if (options.numberingSystem) extra.numberingSystem = options.numberingSystem;
  if (options.currency) {
    try {
      return new Intl.NumberFormat(options.locale, {
        ...extra,
        style: 'currency',
        currency: options.currency.trim().toUpperCase(),
      }).format(amount);
    } catch {
      /* fall back below */
    }
  }
  if (options.unit) {
    let unit = options.unit.trim().toLowerCase();
    let shown = amount;
    if (options.unitSystem === 'imperial' && unit in IMPERIAL) {
      const c = IMPERIAL[unit]!;
      shown = Math.round(amount * c.factor * 10) / 10;
      unit = c.unit;
    }
    try {
      return new Intl.NumberFormat(options.locale, {
        ...extra,
        style: 'unit',
        unit,
        unitDisplay: 'short',
      }).format(shown);
    } catch {
      /* fall back below */
    }
  }
  try {
    return new Intl.NumberFormat(options.locale, extra).format(amount);
  } catch {
    return String(amount);
  }
}

/** Sorts by the locale's rules (accents, alphabets, numeric runs). Never mutates the input. */
export function computeBackdropLabels<T>(
  items: readonly T[],
  label: (item: T) => string,
  locale = 'en',
): T[] {
  let collator: Intl.Collator;
  try {
    collator = new Intl.Collator(locale, {
      sensitivity: 'base',
      numeric: true,
    });
  } catch {
    collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true });
  }
  return [...items].sort((a, b) => collator.compare(label(a), label(b)));
}

/** Gets graphemes. */
export function getGraphemes(text: string, locale: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    try {
      return [
        ...new Intl.Segmenter(locale, { granularity: 'grapheme' }).segment(
          text,
        ),
      ].map((p) => p.segment);
    } catch {
      /* fall through */
    }
  }
  return [...text];
}

/** Shortens from the end without splitting letters or combining marks. */
export function getAbbreviateBackdropLabel(
  label: string,
  max: number,
  locale = 'en',
): string {
  const limit = Math.floor(max);
  if (!label || !Number.isFinite(limit) || limit <= 1) return label;
  const parts = getGraphemes(label, locale);
  return parts.length <= limit
    ? label
    : `${parts.slice(0, limit - 1).join('')}…`;
}

/** Shortens in the middle, keeping both ends; the original text is never altered elsewhere. */
export function getTruncateBackdropMiddle(
  label: string,
  max: number,
  locale = 'en',
): string {
  const limit = Math.floor(max);
  if (!label || !Number.isFinite(limit) || limit <= 2) return label;
  const parts = getGraphemes(label, locale);
  if (parts.length <= limit) return label;
  const head = Math.ceil((limit - 1) / 2);
  const tail = limit - 1 - head;
  return `${parts.slice(0, head).join('')}…${tail ? parts.slice(-tail).join('') : ''}`;
}
