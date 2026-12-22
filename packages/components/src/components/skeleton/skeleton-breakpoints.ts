/** Width to breakpoint rules of `responsive-lines`; only the responsive feature needs them. */
import {
  BREAKPOINT_KEYS,
  type Breakpoint,
  type ResponsiveLines,
} from './skeleton-loading.js';

/** Minimum container width in pixels of each breakpoint. */
export const BREAKPOINT_MIN: Readonly<Record<Breakpoint, number>> = {
  base: 0,
  sm: 480,
  md: 768,
  lg: 1024,
  xl: 1280,
};

/** The largest breakpoint whose minimum width fits `width`. */
export function getBreakpoint(width: number): Breakpoint {
  let found: Breakpoint = 'base';
  for (const key of BREAKPOINT_KEYS)
    if (Number.isFinite(width) && width >= BREAKPOINT_MIN[key]) found = key;
  return found;
}

/** Line count for `width`: the nearest defined breakpoint at or below it, else `fallback`. */
export function resolveResponsiveLines(
  map: ResponsiveLines,
  width: number,
  fallback: number,
): number {
  const index = BREAKPOINT_KEYS.indexOf(getBreakpoint(width));
  for (let i = index; i >= 0; i -= 1) {
    const value = map[BREAKPOINT_KEYS[i] as Breakpoint];
    if (value !== undefined) return value;
  }
  return fallback;
}
