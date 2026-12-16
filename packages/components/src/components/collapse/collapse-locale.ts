import { detectDirection } from '@warlockcode/warui-core/i18n/locale';
import {
  formatDate,
  formatNumber,
  formatRelativeTime,
} from '@warlockcode/warui-core/i18n/formatters';
import { Messages, type MessageValues } from '@warlockcode/warui-core';
import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { type ControllerHost } from '../../controllers/focus-utils.js';

export type WarCollapsePseudo = 'off' | 'expand' | 'mirror' | 'full';
export type WarCollapseArrowMove = 'previous' | 'next';
type Options = Readonly<Record<string, string | number | boolean>>;

/** Keys whose numbers are plural arguments and must stay numbers. */
const PLURAL_KEYS = new Set(['collapseMoreWords', 'collapseFewerWords']);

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

function graphemes(text: string): string[] {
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

const UNITS: Readonly<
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

/** Formats a date in the locale, calendar and time zone; never throws. */
export function formatWhen(date: Date | undefined, o: WhenOptions): string {
  if (!date) return '';
  const extra: Record<string, string> = {};
  if (o.numberingSystem) extra.numberingSystem = o.numberingSystem;
  if (o.relative) {
    const days = Math.round((date.getTime() - o.now.getTime()) / 86_400_000);
    try {
      return formatRelativeTime(days, 'day', o.locale, {
        numeric: 'auto',
        ...extra,
      });
    } catch {
      return formatRelativeTime(days, 'day', o.locale, { numeric: 'auto' });
    }
  }
  const settings: Record<string, string> = { ...extra };
  if (o.calendar) settings.calendar = o.calendar;
  if (o.timeZone) settings.timeZone = o.timeZone;
  const base = Object.keys(o.dateFormat).length
    ? o.dateFormat
    : { dateStyle: 'medium' };
  const attempts: Intl.DateTimeFormatOptions[] = [
    { ...base, ...settings },
    { ...base, ...(o.timeZone ? { timeZone: o.timeZone } : {}) },
    base,
    { dateStyle: 'medium' },
  ];
  for (const options of attempts) {
    try {
      return formatDate(date, o.locale, options);
    } catch {
      // Unsupported calendar, zone or option: use the next fallback.
    }
  }
  return date.toISOString();
}

const ACCENTS: Readonly<Record<string, string>> = {
  a: 'à',
  e: 'é',
  i: 'î',
  o: 'ö',
  u: 'ü',
  c: 'ç',
  n: 'ñ',
  y: 'ý',
  A: 'Å',
  E: 'É',
  I: 'Î',
  O: 'Ö',
  U: 'Ü',
  C: 'Ç',
  N: 'Ñ',
  Y: 'Ý',
};

/** Pseudo-localises text: accents, about 40% longer, brackets; untranslated text is flagged. */
export function pseudoText(
  text: string,
  mode: WarCollapsePseudo,
  untranslated: boolean,
): string {
  if (mode === 'off') return text;
  let out = text;
  if (mode !== 'mirror') {
    const accented = text.replace(
      /[aeioucnyAEIOUCNY]/g,
      (c) => ACCENTS[c] ?? c,
    );
    out = `[${accented}${'~'.repeat(Math.ceil(text.length * 0.4))}]`;
  }
  return untranslated ? `!! ${out}` : out;
}

const tallScripts = new Set([
  'Arab',
  'Deva',
  'Beng',
  'Taml',
  'Telu',
  'Knda',
  'Mlym',
  'Thai',
  'Khmr',
  'Mymr',
  'Laoo',
  'Tibt',
  'Sinh',
  'Guru',
  'Gujr',
]);

/** Line height that fits scripts with tall or stacked glyphs, or undefined for the default. */
export function scriptLineHeight(locale: string): number | undefined {
  try {
    const script = new Intl.Locale(locale).maximize().script;
    return script && tallScripts.has(script) ? 1.7 : undefined;
  } catch {
    return undefined;
  }
}

/** Localisation of a collapse: per-element catalog, numbering system and test locale. */
export class CollapseText extends LocalizeController {
  constructor(
    host: ControllerHost,
    private readonly catalog: Messages,
    private readonly options: () => {
      numberingSystem: string;
      pseudo: WarCollapsePseudo;
    },
  ) {
    super(host, catalog);
  }

  override message(key: string, values?: MessageValues): string {
    const { numberingSystem } = this.options();
    if (!numberingSystem) return super.message(key, values);
    const locale = withNumbering(this.locale, numberingSystem);
    const shown: Record<string, string | number> = {};
    for (const [name, value] of Object.entries(values ?? {}))
      shown[name] =
        typeof value === 'number' && !PLURAL_KEYS.has(key)
          ? formatNumber(value, locale)
          : value;
    return this.catalog.format(key, locale, shown);
  }

  /** Text for the screen: pseudo-localised and flagged when the language lacks it. */
  visible(key: string, values?: MessageValues): string {
    const { pseudo } = this.options();
    return pseudoText(
      this.message(key, values),
      pseudo,
      !this.catalog.has(key, this.locale) && this.locale.split('-')[0] !== 'en',
    );
  }
}
