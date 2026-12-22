import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';
import { formatNumber } from '@warlockcode/warui-core/i18n/formatters';
import {
  BIDI_SET,
  UNIT_SYSTEM_SET,
  WRITING_MODE_SET,
  type WarTextAreaBidi,
  type WarTextAreaNumberOptions,
  type WarTextAreaUnitSystem,
  type WarTextAreaWritingMode,
} from './text-area-i18n-types.js';

/** Normalize bidi for the text area. @exception default-path */
export function getNormalizedBidi(value: unknown): WarTextAreaBidi {
  if (typeof value !== 'string') return 'isolate';
  const norm = value.trim().toLowerCase();
  return BIDI_SET.has(norm) ? (norm as WarTextAreaBidi) : 'isolate';
}

/** Normalize unit system for the text area. */
export function getNormalizedUnitSystem(
  value: unknown,
): WarTextAreaUnitSystem | undefined {
  if (typeof value !== 'string') return undefined;
  const norm = value.trim().toLowerCase();
  return UNIT_SYSTEM_SET.has(norm)
    ? (norm as WarTextAreaUnitSystem)
    : undefined;
}

/** Normalize writing mode for the text area. @exception default-path */
export function getNormalizedWritingMode(value: unknown): WarTextAreaWritingMode {
  if (typeof value !== 'string') return 'horizontal-tb';
  const norm = value.trim().toLowerCase();
  return WRITING_MODE_SET.has(norm)
    ? (norm as WarTextAreaWritingMode)
    : 'horizontal-tb';
}

/** Valid bcp47 locale for the text area. @exception default-path */
export function getValidBcp47Locale(value: unknown): string | undefined {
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
export function applyNumberingSystem(
  locale: string,
  numberingSystem?: string,
): string {
  const base = getValidBcp47Locale(locale) ?? 'en';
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
  const locale = applyNumberingSystem(options.locale, options.numberingSystem);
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

export { getNormalizedBidi as normalizeBidi };

export { getNormalizedUnitSystem as normalizeUnitSystem };

export { getNormalizedWritingMode as normalizeWritingMode };

export { getValidBcp47Locale as validBcp47Locale };

export { applyNumberingSystem as withNumberingSystem };
