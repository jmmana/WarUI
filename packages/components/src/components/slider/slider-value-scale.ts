import type { WarSliderValueType, ResolvedBounds, SnapResult, WarSliderScale, WarSliderScaleFn } from './slider-option-types.js';
import { DEFAULT_DATE_MIN, DEFAULT_DATE_MAX, parseTypedValue, MS_PER_DAY, decimalPlaces } from './slider-value-parsing.js';

/** Resolves effective numeric bounds, handling reversed min/max safely. */
export function resolveBounds(
  minInput: number | string | Date | null | undefined,
  maxInput: number | string | Date | null | undefined,
  type: WarSliderValueType,
  stopCount: number,
): ResolvedBounds {
  if (stopCount > 0) {
    return { min: 0, max: Math.max(0, stopCount - 1), reversedBounds: false };
  }

  const defaultMin = type === 'date' ? DEFAULT_DATE_MIN : 0;
  const defaultMax =
    type === 'date'
      ? DEFAULT_DATE_MAX
      : type === 'time'
        ? 86_400
        : type === 'duration'
          ? 3600
          : 100;

  const parsedMin = parseTypedValue(minInput, type) ?? defaultMin;
  const parsedMax = parseTypedValue(maxInput, type) ?? defaultMax;

  if (parsedMin > parsedMax) {
    return { min: parsedMax, max: parsedMin, reversedBounds: true };
  }
  return { min: parsedMin, max: parsedMax, reversedBounds: false };
}


/** Resolves effective step size for the active type and stop list. */
export function resolveStep(
  stepInput: number | null | undefined,
  type: WarSliderValueType,
  stopCount: number,
): number {
  if (stopCount > 0) return 1;
  if (typeof stepInput === 'number' && Number.isFinite(stepInput) && stepInput > 0) {
    return stepInput;
  }
  if (type === 'date') return MS_PER_DAY;
  if (type === 'time') return 900;
  if (type === 'duration') return 60;
  return 1;
}


/** Resolves effective decimal precision for snapping and display. */
export function resolvePrecision(
  precision: number | null | undefined,
  step: number,
  min: number,
  type: WarSliderValueType,
): number {
  if (
    typeof precision === 'number' &&
    Number.isInteger(precision) &&
    precision >= 0
  ) {
    return Math.min(precision, 10);
  }
  if (type !== 'number') return 0;
  return Math.min(Math.max(decimalPlaces(step), decimalPlaces(min)), 10);
}


/** Clamps and snaps a raw numeric value onto the valid step grid without float noise. */
export function snapAndClamp(
  raw: number,
  min: number,
  max: number,
  step: number,
  precision: number,
): SnapResult {
  if (!Number.isFinite(raw)) {
    const safeMin = Number.isFinite(min) ? min : 0;
    return { value: safeMin, clamped: true, bound: 'min' };
  }
  const safeMin = Number.isFinite(min) ? min : 0;
  const safeMax = Number.isFinite(max) && max >= safeMin ? max : safeMin;
  const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
  let bound: 'min' | 'max' | null = null;
  let clamped = raw;
  if (clamped < safeMin) {
    clamped = safeMin;
    bound = 'min';
  } else if (clamped > safeMax) {
    clamped = safeMax;
    bound = 'max';
  }

  const steps = Math.round((clamped - safeMin) / safeStep);
  let snapped = safeMin + steps * safeStep;
  if (snapped < safeMin) snapped = safeMin;
  if (snapped > safeMax) snapped = safeMax;

  const safePrecision = Math.min(10, Math.max(0, Math.floor(precision)));
  const rounded = Number(snapped.toFixed(safePrecision));
  const value = Object.is(rounded, -0) ? 0 : rounded;

  return {
    value,
    clamped: bound !== null,
    bound,
  };
}


/** Converts a numeric value to its percentage (0..100) along `[min, max]`. */
export function valueToPercent(value: number, min: number, max: number): number {
  const span = max - min;
  if (span <= 0) return 0;
  const pct = ((value - min) / span) * 100;
  return Math.min(100, Math.max(0, pct));
}


/** Converts a numeric value to its normalized position (0..1) using linear, log, power, or custom scale. */
export function valueToRatio(
  value: number,
  min: number,
  max: number,
  scale: WarSliderScale = 'linear',
  exponent = 2,
  scaleFn?: WarSliderScaleFn | null,
): number {
  const span = max - min;
  if (span <= 0) return 0;
  const clamped = Math.min(max, Math.max(min, value));

  if (scale === 'custom' && scaleFn && typeof scaleFn.toPosition === 'function') {
    try {
      const r = scaleFn.toPosition(clamped, min, max);
      if (Number.isFinite(r)) return Math.min(1, Math.max(0, r));
    } catch {
      // Fall back to linear.
    }
  }

  if (scale === 'log') {
    if (min > 0 && max > min) {
      const ratio = Math.log(clamped / min) / Math.log(max / min);
      return Number.isFinite(ratio) ? Math.min(1, Math.max(0, ratio)) : 0;
    }
    // Safe shifted-log when min <= 0 so zero/negative ranges stay valid.
    const denom = Math.log10(1 + span);
    if (denom <= 0) return 0;
    const ratio = Math.log10(1 + (clamped - min)) / denom;
    return Number.isFinite(ratio) ? Math.min(1, Math.max(0, ratio)) : 0;
  }

  if (scale === 'power') {
    const exp = Number.isFinite(exponent) && exponent > 0 ? exponent : 2;
    const norm = (clamped - min) / span;
    const ratio = Math.pow(norm, 1 / exp);
    return Number.isFinite(ratio) ? Math.min(1, Math.max(0, ratio)) : 0;
  }

  return Math.min(1, Math.max(0, (clamped - min) / span));
}


/** Converts a normalized position (0..1) back to a numeric value using linear, log, power, or custom scale. */
export function ratioToValue(
  ratio: number,
  min: number,
  max: number,
  scale: WarSliderScale = 'linear',
  exponent = 2,
  scaleFn?: WarSliderScaleFn | null,
): number {
  const span = max - min;
  if (span <= 0) return min;
  const r = Math.min(1, Math.max(0, ratio));

  if (scale === 'custom' && scaleFn && typeof scaleFn.fromPosition === 'function') {
    try {
      const v = scaleFn.fromPosition(r, min, max);
      if (Number.isFinite(v)) return Math.min(max, Math.max(min, v));
    } catch {
      // Fall back to linear.
    }
  }

  if (scale === 'log') {
    if (min > 0 && max > min) {
      const val = min * Math.pow(max / min, r);
      return Number.isFinite(val) ? Math.min(max, Math.max(min, val)) : min;
    }
    const val = min + (Math.pow(10, r * Math.log10(1 + span)) - 1);
    return Number.isFinite(val) ? Math.min(max, Math.max(min, val)) : min;
  }

  if (scale === 'power') {
    const exp = Number.isFinite(exponent) && exponent > 0 ? exponent : 2;
    const val = min + Math.pow(r, exp) * span;
    return Number.isFinite(val) ? Math.min(max, Math.max(min, val)) : min;
  }

  return min + r * span;
}


/** Converts a numeric value to its percentage (0..100) using the active scale. */
export function scaledValueToPercent(
  value: number,
  min: number,
  max: number,
  scale: WarSliderScale = 'linear',
  exponent = 2,
  scaleFn?: WarSliderScaleFn | null,
): number {
  return valueToRatio(value, min, max, scale, exponent, scaleFn) * 100;
}
