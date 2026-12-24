/** The text a cell shows. Display only: formulas always read the stored value. */
import {
  formatPlainDigits as formatSheetNumber,
  formatScalarText as toText,
} from '../grid/scalar-text.js';
import { createSerialDate as fromSerial } from '../grid/serial-day.js';
import type { Scalar } from '../grid/sheet-functions.js';
import { dateTimeFormatter, numberFormatter } from '../i18n/formatters.js';
import { usesDecimalComma } from './locale-formula.js';
import type { WarCellStyle } from './model.js';

export interface DisplayOptions {
  readonly locale: string;
  /** ISO 4217 code used when a cell names no currency. */
  readonly currency: string;
}

/** A number as typed in the locale, without grouping or rounding noise. */
export function plainNumber(n: number, locale: string): string {
  const text = formatSheetNumber(n);
  return usesDecimalComma(locale) ? text.replace('.', ',') : text;
}

function numberText(
  n: number,
  style: WarCellStyle,
  { locale, currency }: DisplayOptions,
): string {
  const format = style.format ?? 'general';
  if (format === 'general' && style.decimals === undefined)
    return plainNumber(n, locale);
  if (format === 'date')
    return Math.abs(n) > 2_958_465
      ? '########'
      : dateTimeFormatter(locale, {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          timeZone: 'UTC',
        }).format(fromSerial(n));
  if (format === 'text') return plainNumber(n, locale);
  const digits = style.decimals ?? (format === 'percent' ? 0 : 2);
  const options: Intl.NumberFormatOptions = {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    ...(format === 'percent' && { style: 'percent' }),
    ...(format === 'currency' && {
      style: 'currency',
      currency: style.currency ?? currency,
    }),
  };
  try {
    return numberFormatter(locale, options).format(n);
  } catch {
    return plainNumber(n, locale);
  }
}

export function displayText(
  value: Scalar,
  style: WarCellStyle | undefined,
  options: DisplayOptions,
): string {
  return typeof value === 'number'
    ? numberText(value, style ?? {}, options)
    : toText(value);
}
