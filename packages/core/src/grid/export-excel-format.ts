/** Turns a column `format` into the Excel number format code of a workbook cell. */
import type { WarGridColumnFormat } from './element-format.js';

const DEFAULT_DATE_CODE = 'yyyy-mm-dd';
const TIME_KEYS = ['timeStyle', 'hour', 'minute', 'second'] as const;

/** Excel code for the fixed and optional decimals of a number. */
function formatDecimals(minimum: number, maximum: number): string {
  if (maximum === 0) return '';
  return `.${'0'.repeat(minimum)}${'#'.repeat(maximum - minimum)}`;
}

/** Writes the number code around the currency symbol, on the side the locale uses. */
function formatCurrencyCode(
  number: string,
  parts: readonly Intl.NumberFormatPart[],
): string {
  const symbol = parts.find((part) => part.type === 'currency')?.value ?? '';
  const literal = `"${symbol.replaceAll('"', '')}"`;
  const at = parts.findIndex((part) => part.type === 'currency');
  const digits = parts.findIndex((part) => part.type === 'integer');
  return at < digits ? `${literal}${number}` : `${number} ${literal}`;
}

/**
 * The Excel number format code that matches how the grid shows a column, or
 * undefined when Excel's General format is the closest one.
 */
export function formatExcelNumberCode(
  format: WarGridColumnFormat,
  locale: string,
  currency: string | undefined,
): string | undefined {
  if (format.type === 'date') {
    const options = (format.options ?? {}) as Record<string, unknown>;
    return TIME_KEYS.some((key) => options[key] !== undefined)
      ? `${DEFAULT_DATE_CODE} hh:mm:ss`
      : DEFAULT_DATE_CODE;
  }
  const code = format.type === 'currency' ? currency : undefined;
  try {
    const formatter = new Intl.NumberFormat(locale, {
      ...(code && { style: 'currency', currency: code }),
      ...(format.options as Intl.NumberFormatOptions),
    });
    const resolved = formatter.resolvedOptions();
    const minimum = resolved.minimumFractionDigits ?? 0;
    const maximum = resolved.maximumFractionDigits ?? minimum;
    const isPercent = resolved.style === 'percent';
    // "#,##0.###" would show a lone decimal point on whole numbers.
    if (!isPercent && minimum === 0 && maximum > 0) return undefined;
    const group = String(resolved.useGrouping) === 'false' ? '0' : '#,##0';
    const number = `${group}${formatDecimals(minimum, maximum)}`;
    if (isPercent) return `${number}%`;
    return resolved.style === 'currency'
      ? formatCurrencyCode(number, formatter.formatToParts(1))
      : number;
  } catch {
    // A malformed locale or currency code must not stop the export.
    return undefined;
  }
}
