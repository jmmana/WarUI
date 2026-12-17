import { resolveFormatContext } from './slider-value-format-context.js';
import { formatDateValue, formatDurationValue, formatTimeValue } from './slider-value-format-time.js';
import {
  formatCurrencyValue,
  formatNotatedNumber,
  formatPercentValue,
  formatPercentageDisplay,
  formatPlainNumber,
  formatRelativeDisplay,
  formatUnitValue,
  isCurrencyFormat,
} from './slider-value-format-number.js';
import type { FormatValueOptions } from './slider-value-format-parts.js';

/** Formats the slider's current value for visual display or screen-reader announcement. */
export function formatSliderValue(options: FormatValueOptions): string {
  const ctx = resolveFormatContext(options);
  const { rawValue, type, displayAs, format, locale, stops } = ctx;

  if (stops.length > 0) {
    const idx = Math.min(stops.length - 1, Math.max(0, Math.round(rawValue)));
    return stops[idx]?.label ?? String(rawValue);
  }
  if (displayAs === 'percentage') return formatPercentageDisplay(ctx);
  if (displayAs === 'relative') return formatRelativeDisplay(ctx);

  if (typeof format === 'function') {
    try {
      const arg = type === 'date' ? new Date(rawValue) : rawValue;
      const result = format(arg, locale);
      if (typeof result === 'string' && result.length > 0) return result;
    } catch {
      // Fall back to built-in formatting.
    }
  }

  if (type === 'date') return formatDateValue(ctx);
  if (type === 'time') return formatTimeValue(ctx);
  if (type === 'duration') return formatDurationValue(ctx);

  // Numeric formatting: currency, percent, compact, unit, or decimal.
  if (isCurrencyFormat(ctx)) return formatCurrencyValue(ctx);
  if (ctx.formatStr === 'percent') return formatPercentValue(ctx);
  if (ctx.unit.trim()) return formatUnitValue(ctx);
  if (ctx.effectiveNotation !== 'standard' || Object.keys(ctx.numFormatObj).length > 0) {
    return formatNotatedNumber(ctx);
  }
  return formatPlainNumber(ctx);
}
