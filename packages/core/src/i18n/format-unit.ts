import { formatNumber } from './formatters.js';

/** Formats a measure with the locale's short unit symbol: "5 km", "5,5 l". */
export function formatUnit(
  value: number | bigint,
  unit: string,
  locale: string,
  options: Intl.NumberFormatOptions = {},
): string {
  return formatNumber(value, locale, { ...options, style: 'unit', unit });
}
