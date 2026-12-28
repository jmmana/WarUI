import { formatNumber } from './formatters.js';

/**
 * Gives a number in compact form ("1.2K") with its exact text beside it, to
 * show the first and give assistive technology the second.
 */
export function formatCompactNumber(
  value: number | bigint,
  locale: string,
  options: Intl.NumberFormatOptions = {},
): { text: string; exact: string } {
  return {
    text: formatNumber(value, locale, { ...options, notation: 'compact' }),
    exact: formatNumber(value, locale, {
      maximumFractionDigits: 20,
      ...options,
      notation: 'standard',
    }),
  };
}
