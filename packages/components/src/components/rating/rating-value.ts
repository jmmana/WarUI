import { clamp } from '../../base/variants.js';

export const DEFAULT_MAX = 5;
const MAX_LIMIT = 100;

/** Normalizes the scale size to an integer in `1..100`; anything invalid becomes 5. @exception default-path */
export function normalizeMax(max: unknown): number {
  const raw = typeof max === 'string' && max.trim() !== '' ? Number(max) : max;
  const count = typeof raw === 'number' ? Math.floor(raw) : Number.NaN;
  return Number.isFinite(count) && count >= 1
    ? Math.min(count, MAX_LIMIT)
    : DEFAULT_MAX;
}

/** Step size of the scale: `0.5` with half steps, `1` otherwise. @exception default-path */
export function stepOf(allowHalf: boolean): number {
  return allowHalf ? 0.5 : 1;
}

/**
 * Coerces any input into a rating: snaps to the step (halves round up) and
 * clamps into `0..max`. `null`, `undefined` and non-numeric input become `0`.
 * @exception default-path
 */
export function normalizeValue(
  value: unknown,
  max: number,
  allowHalf: boolean,
): number {
  const number =
    typeof value === 'number'
      ? value
      : typeof value === 'string' && value.trim() !== ''
        ? Number(value)
        : Number.NaN;
  if (!Number.isFinite(number)) return 0;
  const step = stepOf(allowHalf);
  return clamp(Math.round(number / step) * step, 0, max);
}

/** Returns the string entries of `tooltips`; non-strings become empty strings. @exception default-path */
export function normalizeTooltips(tooltips: unknown): readonly string[] {
  return Array.isArray(tooltips)
    ? tooltips.map((entry: unknown) => (typeof entry === 'string' ? entry : ''))
    : [];
}

/** Label of the step a value falls in (`3.5` uses the 4th label), or `''`. @exception default-path */
export function tooltipFor(tooltips: readonly string[], value: number): string {
  return value > 0 ? (tooltips[Math.ceil(value) - 1] ?? '') : '';
}

/**
 * Formats the visible readout. `format` is a template with `{value}` and `{max}`
 * placeholders or a function; an empty result or a throwing function gives `''`.
 * @exception sync-public-contract: exported function formatReadout is read synchronously by render and callers.
 */
export function formatReadout(
  format: unknown,
  value: number,
  max: number,
): string {
  try {
    const text =
      typeof format === 'function'
        ? (format as (value: number, max: number) => unknown)(value, max)
        : typeof format === 'string'
          ? format
              .replaceAll('{value}', String(value))
              .replaceAll('{max}', String(max))
          : '';
    return typeof text === 'string' ? text.trim() : '';
  } catch {
    return '';
  }
}

/**
 * Parses attributes where only a missing attribute or `"false"` means off.
 * @exception sync-public-contract: attribute converter Lit calls synchronously when the attribute is set.
 */
export const booleanAttribute = (value: string | null): boolean =>
  value !== null && value !== 'false';

/**
 * Same as `booleanAttribute` but a missing attribute means on.
 * @exception sync-public-contract: attribute converter Lit calls synchronously when the attribute is set.
 */
export const defaultOnAttribute = (value: string | null): boolean =>
  value !== 'false';
