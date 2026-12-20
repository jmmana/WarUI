import { pseudoLocaleText } from '../../base/i18n-kit.js';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';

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


/** A lengthened accented pseudo-locale rendering (`[... !!!]`) to test truncation, overflow and hardcoded text. */
export function computeToPseudoLocale(text: string): string {
  return pseudoLocaleText(text);
}


export const IMPERIAL_CONVERSIONS: Readonly<
  Record<string, { unit: string; factor: number }>
> = {
  kilometer: { unit: 'mile', factor: 0.621371 },
  meter: { unit: 'foot', factor: 3.28084 },
  kilogram: { unit: 'pound', factor: 2.20462 },
  gram: { unit: 'ounce', factor: 0.035274 },
  liter: { unit: 'gallon', factor: 0.264172 },
  celsius: { unit: 'fahrenheit', factor: 1 },
};


export const SUNDAY_REGIONS = new Set([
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


export const SATURDAY_REGIONS = new Set(['EG', 'QA', 'KW', 'BH', 'OM', 'IR']);


/** Returns a canonical BCP 47 tag when valid, or `undefined`. */
export function getValidBcp47(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined;
  try {
    return Intl.getCanonicalLocales(value.trim())[0];
  } catch {
    return undefined;
  }
}


/** Applies a numbering system extension (such as `arab` or `deva`) when supported. */
export function computeWithNumberingSystem(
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
export function computeNormalizeNumericInput(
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
  const targetLocale = computeWithNumberingSystem(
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
