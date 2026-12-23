import type { WarButtonBreakpointKey, WarButtonBreakpointMap } from '../../components/button/button-layout.js';
import { isPlainObject } from './is-plain-object.js';
import { isCustomSizeObject } from './is-custom-size-object.js';

/** Resolves the breakpoint series. */
export function resolveBreakpointSeries<T>(
  input: T | WarButtonBreakpointMap<T> | undefined,
  fallbackBase: T,
  normalizeValue: (val: unknown) => T | undefined,
): Record<WarButtonBreakpointKey, T> {
  if (!isPlainObject(input) || isCustomSizeObject(input)) {
    const resolved = normalizeValue(input) ?? fallbackBase;
    return {
      base: resolved,
      sm: resolved,
      md: resolved,
      lg: resolved,
      xl: resolved,
    };
  }
  const map = input as Partial<Record<WarButtonBreakpointKey, unknown>>;
  const baseVal =
    map.base !== undefined ? (normalizeValue(map.base) ?? fallbackBase) : fallbackBase;
  const smVal = map.sm !== undefined ? (normalizeValue(map.sm) ?? baseVal) : baseVal;
  const mdVal = map.md !== undefined ? (normalizeValue(map.md) ?? smVal) : smVal;
  const lgVal = map.lg !== undefined ? (normalizeValue(map.lg) ?? mdVal) : mdVal;
  const xlVal = map.xl !== undefined ? (normalizeValue(map.xl) ?? lgVal) : lgVal;
  return {
    base: baseVal,
    sm: smVal,
    md: mdVal,
    lg: lgVal,
    xl: xlVal,
  };
}
