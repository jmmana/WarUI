import { pseudoLocaleText } from '../../base/i18n-kit.js';
import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';
import { formatNumber, formatCount } from '@warlockcode/warui-core/i18n/formatters';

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


/** A lengthened accented pseudo-locale rendering (`[... !!!]`) to test truncation, overflow and hardcoded text. */
export function getToCopyPseudoLocale(text: string): string {
  return pseudoLocaleText(text);
}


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
export function getLocaleWithNumberingSystem(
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
export function getNormalizeCopyDigits(text: string): string {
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
  const locale = getLocaleWithNumberingSystem(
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
  const locale = getLocaleWithNumberingSystem(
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
