import type { WarSliderNumberFormat, WarSliderDateFormat, WarSliderUnitSystem } from './slider-i18n.js';
import { getSharedNumberFormatter } from './slider-reliability.js';
import type { WarSliderValueType, WarSliderDisplayAs, WarSliderNotation, WarSliderAxis, NormalizedSliderStop } from './slider-option-types.js';

export interface FormatValueOptions {
  rawValue: number;
  min: number;
  max: number;
  type: WarSliderValueType;
  displayAs: WarSliderDisplayAs;
  relativeBase: number;
  precision: number;
  precisionExplicit?: boolean;
  locale: string;
  timeZone: string;
  format: string | ((value: number | Date, locale: string) => string) | null;
  numberFormat?: WarSliderNumberFormat;
  dateFormat?: WarSliderDateFormat;
  calendar?: string;
  numberingSystem?: string;
  unit?: string;
  unitSystem?: WarSliderUnitSystem;
  abbreviate?: boolean | number | null;
  currency?: string;
  notation?: WarSliderNotation;
  axis?: WarSliderAxis;
  stops: readonly NormalizedSliderStop[];
  spoken?: boolean;
  durationUnit?: (unit: 'hour' | 'minute' | 'second', count: number) => string;
  nowMs?: number;
}


export function appendUnitSymbol(formattedNumber: string, unit: string): string {
  if (!unit) return formattedNumber;
  if (unit.startsWith('%') || unit.startsWith('°')) {
    return `${formattedNumber}${unit}`;
  }
  return `${formattedNumber} ${unit}`;
}


export function formatNumSafe(
  value: number,
  locale: string,
  options: Intl.NumberFormatOptions,
  numberingSystem?: string,
): string {
  const withNs: Intl.NumberFormatOptions = numberingSystem
    ? { ...options, numberingSystem }
    : options;
  try {
    return getSharedNumberFormatter(locale, withNs).format(value);
  } catch {
    if (numberingSystem) {
      try {
        return getSharedNumberFormatter(locale, options).format(value);
      } catch {
        // Fall through to plain fallback.
      }
    }
    const maxFrac =
      typeof options.maximumFractionDigits === 'number'
        ? options.maximumFractionDigits
        : 0;
    return value.toFixed(Math.min(20, Math.max(0, maxFrac)));
  }
}


export function formatRelativeDateMs(
  targetMs: number,
  baseMs: number,
  locale: string,
  spoken: boolean,
  numberingSystem?: string,
): string {
  const diffSec = Math.round((targetMs - baseMs) / 1000);
  const abs = Math.abs(diffSec);
  let unit: Intl.RelativeTimeFormatUnit = 'second';
  let value = diffSec;
  if (abs >= 31536000) {
    unit = 'year';
    value = Math.round(diffSec / 31536000);
  } else if (abs >= 2592000) {
    unit = 'month';
    value = Math.round(diffSec / 2592000);
  } else if (abs >= 604800) {
    unit = 'week';
    value = Math.round(diffSec / 604800);
  } else if (abs >= 86400) {
    unit = 'day';
    value = Math.round(diffSec / 86400);
  } else if (abs >= 3600) {
    unit = 'hour';
    value = Math.round(diffSec / 3600);
  } else if (abs >= 60) {
    unit = 'minute';
    value = Math.round(diffSec / 60);
  }
  const loc = numberingSystem ? `${locale}-u-nu-${numberingSystem}` : locale;
  try {
    return new Intl.RelativeTimeFormat(loc, {
      numeric: 'auto',
      style: spoken ? 'long' : 'short',
    }).format(value, unit);
  } catch {
    try {
      return new Intl.RelativeTimeFormat(locale, {
        numeric: 'auto',
        style: spoken ? 'long' : 'short',
      }).format(value, unit);
    } catch {
      return `${value} ${unit}`;
    }
  }
}
