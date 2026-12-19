import { convertSliderUnit } from './slider-i18n.js';
import { formatNumSafe, appendUnitSymbol } from './slider-value-format-parts.js';
import type { FormatContext } from './slider-value-format-context.js';

/** Formats the value as a share of the range. */
export function formatPercentageDisplay(ctx: FormatContext): string {
  const { rawValue, min, max, precision, locale, ns, numFormatObj } = ctx;
  const span = max - min;
  const ratio = span <= 0 ? 0 : (rawValue - min) / span;
  return formatNumSafe(
    ratio,
    locale,
    {
      style: 'percent',
      maximumFractionDigits: Math.min(precision, 2),
      ...numFormatObj,
    },
    ns,
  );
}

/** Formats the value as a signed offset from the base. */
export function formatRelativeDisplay(ctx: FormatContext): string {
  const { rawValue, relativeBase, precision, locale, unit, ns, numFormatObj } = ctx;
  const delta = Number((rawValue - relativeBase).toFixed(precision));
  const normalized = Object.is(delta, -0) ? 0 : delta;
  const formattedDelta = formatNumSafe(
    normalized,
    locale,
    {
      signDisplay: normalized === 0 ? 'auto' : 'always',
      minimumFractionDigits: precision,
      maximumFractionDigits: precision,
      ...numFormatObj,
    },
    ns,
  );
  return unit ? appendUnitSymbol(formattedDelta, unit) : formattedDelta;
}

/** Tells whether the configured format asks for currency. */
export function isCurrencyFormat(ctx: FormatContext): boolean {
  const { currency, formatStr } = ctx;
  const trimmedCurrency = currency.trim().toUpperCase();
  return Boolean(
    formatStr === 'currency' ||
      formatStr.startsWith('currency:') ||
      (trimmedCurrency && formatStr !== 'percent'),
  );
}

/** Formats the value as currency. */
export function formatCurrencyValue(ctx: FormatContext): string {
  const { rawValue, precision, precisionExplicit, locale, currency, notation, spoken, ns, isAbbr, formatStr, effectiveNotation, numFormatObj } = ctx;
  const trimmedCurrency = currency.trim().toUpperCase();
  const currCode = formatStr.includes(':')
    ? formatStr.split(':')[1]?.trim().toUpperCase() || trimmedCurrency || 'USD'
    : trimmedCurrency || 'USD';
  let minFrac = effectiveNotation === 'compact' ? 0 : precision;
  let maxFrac =
    effectiveNotation === 'compact' ? Math.max(precision, 1) : precision;
  if (!precisionExplicit && effectiveNotation === 'standard') {
    try {
      const currDefaults = new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: currCode,
      }).resolvedOptions();
      if (currDefaults.maximumFractionDigits === 0) {
        minFrac = 0;
        maxFrac = 0;
      }
    } catch {
      // Keep precision fallback.
    }
  }
  const currOpts: Intl.NumberFormatOptions = {
    style: 'currency',
    currency: currCode,
    currencyDisplay: spoken ? 'name' : isAbbr ? 'narrowSymbol' : 'symbol',
    notation: effectiveNotation,
    minimumFractionDigits: minFrac,
    maximumFractionDigits: maxFrac,
    ...numFormatObj,
  };
  try {
    return formatNumSafe(rawValue, locale, currOpts, ns);
  } catch {
    return `${currCode} ${rawValue.toFixed(precision)}`;
  }
}

/** Formats the value as a percent. */
export function formatPercentValue(ctx: FormatContext): string {
  const { rawValue, min, max, precision, locale, notation, ns, effectiveNotation, numFormatObj } = ctx;
  const ratio = max > 1 || min < 0 ? rawValue / 100 : rawValue;
  return formatNumSafe(
    ratio,
    locale,
    {
      style: 'percent',
      notation: effectiveNotation,
      minimumFractionDigits: effectiveNotation === 'compact' ? 0 : precision,
      maximumFractionDigits:
        effectiveNotation === 'compact' ? Math.max(precision, 1) : precision,
      ...numFormatObj,
    },
    ns,
  );
}

/** Formats the value with its unit, converting between unit systems. */
export function formatUnitValue(ctx: FormatContext): string {
  const { rawValue, precision, locale, numberingSystem, unit, unitSystem, notation, spoken, ns, isAbbr, effectiveNotation, numFormatObj } = ctx;
  const trimmedUnit = ctx.unit.trim();
  const converted = convertSliderUnit(rawValue, trimmedUnit, unitSystem);
  const displayVal = converted.value;
  const displayUnit = converted.unit;
  const unitPrecision = converted.converted ? Math.max(precision, 1) : precision;
  const unitOpts: Intl.NumberFormatOptions = {
    style: 'unit',
    unit: displayUnit,
    unitDisplay: spoken ? 'long' : isAbbr ? 'narrow' : 'short',
    notation: effectiveNotation,
    minimumFractionDigits: effectiveNotation === 'compact' ? 0 : unitPrecision,
    maximumFractionDigits:
      effectiveNotation === 'compact' ? Math.max(unitPrecision, 1) : unitPrecision,
    ...numFormatObj,
    ...(ns ? { numberingSystem: ns } : {}),
  };
  try {
    return new Intl.NumberFormat(locale, unitOpts).format(displayVal);
  } catch {
    if (ns) {
      try {
        const withoutNs = { ...unitOpts };
        delete withoutNs.numberingSystem;
        return new Intl.NumberFormat(locale, withoutNs).format(displayVal);
      } catch {
        // Fall through to custom unit symbol.
      }
    }
    // Custom unit symbol not in Intl unit list (e.g. "dB", "Hz", "px").
    const numText = formatNumSafe(
      displayVal,
      locale,
      {
        notation: effectiveNotation,
        minimumFractionDigits: effectiveNotation === 'compact' ? 0 : unitPrecision,
        maximumFractionDigits:
          effectiveNotation === 'compact' ? Math.max(unitPrecision, 1) : unitPrecision,
        ...numFormatObj,
      },
      ns,
    );
    return appendUnitSymbol(numText, displayUnit);
  }
}

/** Formats the value with a non-standard notation or custom number format. */
export function formatNotatedNumber(ctx: FormatContext): string {
  const { rawValue, precision, locale, notation, ns, effectiveNotation, numFormatObj } = ctx;
  return formatNumSafe(
    rawValue,
    locale,
    {
      notation: effectiveNotation,
      minimumFractionDigits: effectiveNotation === 'compact' ? 0 : precision,
      maximumFractionDigits:
        effectiveNotation === 'compact' ? Math.max(precision, 1) : precision,
      ...numFormatObj,
    },
    ns,
  );
}

/** Formats the value as a plain decimal number. */
export function formatPlainNumber(ctx: FormatContext): string {
  const { rawValue, precision, locale, ns, numFormatObj } = ctx;
  return formatNumSafe(
    rawValue,
    locale,
    {
      minimumFractionDigits: precision,
      maximumFractionDigits: precision,
    },
    ns,
  );
}
