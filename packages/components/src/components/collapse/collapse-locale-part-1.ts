import { detectDirection } from '@warlockcode/warui-core/i18n/locale';
import { formatNumber } from '@warlockcode/warui-core/i18n/formatters';
import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';


export type WarCollapsePseudo = 'off' | 'expand' | 'mirror' | 'full';

export type WarCollapseArrowMove = 'previous' | 'next';

export type Options = Readonly<Record<string, string | number | boolean>>;


/** Keys whose numbers are plural arguments and must stay numbers. */
export const PLURAL_KEYS = new Set(['collapseMoreWords', 'collapseFewerWords']);


/** Returns a canonical locale, or undefined when the tag is not valid. */
export function validLocale(locale: unknown): string | undefined {
  if (typeof locale !== 'string' || !locale.trim()) return undefined;
  try {
    return Intl.getCanonicalLocales(locale.trim())[0];
  } catch {
    return undefined;
  }
}


/** Locale with a numbering system extension, falling back to the plain locale. */
export function withNumbering(locale: string, system: string): string {
  if (!system) return locale;
  try {
    return new Intl.Locale(locale, { numberingSystem: system }).toString();
  } catch {
    return locale;
  }
}


/** Moves for an arrow key: horizontal arrows mirror in right-to-left text. */
export function arrowMove(
  key: string,
  direction: 'ltr' | 'rtl',
): WarCollapseArrowMove | undefined {
  if (key === 'ArrowDown') return 'next';
  if (key === 'ArrowUp') return 'previous';
  if (key !== 'ArrowRight' && key !== 'ArrowLeft') return undefined;
  const forward = (key === 'ArrowRight') === (direction === 'ltr');
  return forward ? 'next' : 'previous';
}


/** Direction of a label, as dir="auto" would detect it. */
export function labelDirection(text: string): 'ltr' | 'rtl' | undefined {
  return detectDirection(text);
}


export function graphemes(text: string): string[] {
  const Segmenter = (Intl as { Segmenter?: typeof Intl.Segmenter }).Segmenter;
  return Segmenter
    ? Array.from(
        new Segmenter(undefined, { granularity: 'grapheme' }).segment(text),
        (part) => part.segment,
      )
    : Array.from(text);
}


/** Shortens a label in the middle by whole characters; short labels are untouched. */
export function truncateMiddle(text: string, max: number): string {
  const chars = graphemes(text);
  if (!(max >= 2) || chars.length <= max) return text;
  const keep = max - 1;
  const head = Math.ceil(keep / 2);
  return `${chars.slice(0, head).join('')}…${chars.slice(chars.length - (keep - head)).join('')}`;
}


/** Initials of the words in the locale's letter case; one word is truncated instead. */
export function abbreviateLabel(
  text: string,
  max: number,
  locale: string,
): string {
  if (!(max >= 2) || graphemes(text).length <= max) return text;
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length < 2) return truncateMiddle(text, max);
  return words
    .map((word) => graphemes(word)[0] ?? '')
    .join('')
    .toLocaleUpperCase(locale);
}


/** Parses a number typed with any decimal digits and Arabic separators. */
export function parseNumber(input: unknown): number | undefined {
  if (typeof input === 'number')
    return Number.isFinite(input) ? input : undefined;
  if (typeof input !== 'string' || !input.trim()) return undefined;
  const text = normalizeDigits(input.trim())
    .replace(/[٬  ,\s]/g, '')
    .replace('٫', '.');
  const value = Number(text);
  return Number.isFinite(value) ? value : undefined;
}


/** Parses a date given as a timestamp or as text; invalid values are undefined. */
export function parseDate(input: unknown): Date | undefined {
  if (input === undefined || input === null || input === '') return undefined;
  const text =
    typeof input === 'string' ? normalizeDigits(input.trim()) : input;
  const date = new Date(
    typeof text === 'string' && /^-?\d+$/.test(text)
      ? Number(text)
      : (text as string | number),
  );
  return Number.isNaN(date.getTime()) ? undefined : date;
}


export const UNITS: Readonly<
  Record<
    string,
    { to: string; system: 'metric' | 'imperial'; by: (v: number) => number }
  >
> = {
  kilometer: { to: 'mile', system: 'metric', by: (v) => v * 0.621371 },
  mile: { to: 'kilometer', system: 'imperial', by: (v) => v * 1.609344 },
  meter: { to: 'foot', system: 'metric', by: (v) => v * 3.28084 },
  foot: { to: 'meter', system: 'imperial', by: (v) => v * 0.3048 },
  centimeter: { to: 'inch', system: 'metric', by: (v) => v * 0.393701 },
  inch: { to: 'centimeter', system: 'imperial', by: (v) => v * 2.54 },
  kilogram: { to: 'pound', system: 'metric', by: (v) => v * 2.204623 },
  pound: { to: 'kilogram', system: 'imperial', by: (v) => v * 0.453592 },
  celsius: { to: 'fahrenheit', system: 'metric', by: (v) => (v * 9) / 5 + 32 },
  fahrenheit: {
    to: 'celsius',
    system: 'imperial',
    by: (v) => ((v - 32) * 5) / 9,
  },
};


/** Converts a value to the requested unit system when the unit has a counterpart. */
export function convertUnit(
  value: number,
  unit: string,
  system: string,
): { value: number; unit: string } {
  const entry = Object.hasOwn(UNITS, unit) ? UNITS[unit] : undefined;
  if (
    !entry ||
    (system !== 'metric' && system !== 'imperial') ||
    entry.system === system
  )
    return { value, unit };
  return { value: entry.by(value), unit: entry.to };
}


export interface MeasureOptions {
  locale: string;
  numberFormat: Options;
  numberingSystem: string;
  currency: string;
  unit: string;
  unitSystem: string;
  /** Spoken form: full currency and unit names. */
  long: boolean;
}


/** Formats an amount as a number, percentage, currency or unit; never throws. */
export function formatMeasure(raw: unknown, o: MeasureOptions): string {
  let value = parseNumber(raw);
  if (value === undefined) return '';
  let unit = o.unit;
  if (unit) ({ value, unit } = convertUnit(value, unit, o.unitSystem));
  const base: Intl.NumberFormatOptions = { ...o.numberFormat };
  const attempts: Intl.NumberFormatOptions[] = [];
  if (o.currency)
    attempts.push({
      ...base,
      style: 'currency',
      currency: o.currency,
      currencyDisplay: o.long ? 'name' : 'symbol',
    });
  if (unit)
    attempts.push({
      ...base,
      style: 'unit',
      unit,
      unitDisplay: o.long ? 'long' : 'short',
    });
  attempts.push(base, {});
  for (const options of attempts) {
    for (const numberingSystem of o.numberingSystem
      ? [o.numberingSystem, '']
      : ['']) {
      try {
        return formatNumber(
          value,
          o.locale,
          numberingSystem ? { ...options, numberingSystem } : options,
        );
      } catch {
        // Try the next, simpler form.
      }
    }
  }
  return String(value);
}


export interface WhenOptions {
  locale: string;
  dateFormat: Options;
  calendar: string;
  timeZone: string;
  numberingSystem: string;
  relative: boolean;
  now: Date;
}
