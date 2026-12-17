import type { WarSliderNotation } from './slider-option-types.js';
import type { FormatValueOptions } from './slider-value-format-parts.js';

/** Destructures the formatting options and applies their defaults. */
function resolveFormatDefaults(options: FormatValueOptions) {
  const {
    rawValue,
    min,
    max,
    type,
    displayAs,
    relativeBase,
    precision,
    precisionExplicit = false,
    locale,
    timeZone,
    format,
    numberFormat = null,
    dateFormat = null,
    calendar = '',
    numberingSystem = '',
    unit = '',
    unitSystem = 'auto',
    abbreviate = false,
    currency = '',
    notation = 'standard',
    axis = 'none',
    stops,
    spoken = false,
    durationUnit,
    nowMs,
  } = options;
  return {
    rawValue, min, max, type, displayAs, relativeBase, precision, precisionExplicit, locale,
    timeZone, format, numberFormat, dateFormat, calendar, numberingSystem, unit, unitSystem, abbreviate,
    currency, notation, axis, stops, spoken, durationUnit, nowMs,
  };
}

/** Derives the number format object, numbering system, calendar and notation. */
function resolveDerivedFormat(base: ReturnType<typeof resolveFormatDefaults>) {
  const { numberFormat, numberingSystem, calendar, abbreviate, spoken, format, notation } = base;
  const numFormatObj: Intl.NumberFormatOptions =
    numberFormat && typeof numberFormat === 'object' ? numberFormat : {};
  const numFormatPreset =
    typeof numberFormat === 'string' ? numberFormat.trim() : '';
  const ns = numberingSystem.trim();
  const cal = calendar.trim();
  const isAbbr = Boolean(abbreviate) && !spoken;

  const formatStr = typeof format === 'string' ? format.trim() : '';
  const effectiveNotation: WarSliderNotation =
    formatStr === 'compact'
      ? 'compact'
      : numFormatPreset === 'compact' ||
          numFormatPreset === 'scientific' ||
          numFormatPreset === 'engineering' ||
          numFormatPreset === 'standard'
        ? numFormatPreset
        : numFormatObj.notation ?? notation;
  return { numFormatObj, numFormatPreset, ns, cal, isAbbr, formatStr, effectiveNotation };
}

/** Resolves the destructured options and the derived values every value formatter shares. */
export function resolveFormatContext(options: FormatValueOptions) {
  const base = resolveFormatDefaults(options);
  return { ...base, ...resolveDerivedFormat(base) };
}

export type FormatContext = ReturnType<typeof resolveFormatContext>;
