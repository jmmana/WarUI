/**
 * Breakpoints (DASH-A05-F01 to F03, F20). Pure and DOM-free.
 * A breakpoint applies from its `minWidth` upward; the widest matching one wins.
 */

export interface Breakpoint {
  name: string;
  minWidth: number;
  columns: number;
}

export const defaultBreakpoints: readonly Breakpoint[] = [
  { name: 'xs', minWidth: 0, columns: 2 },
  { name: 'sm', minWidth: 480, columns: 4 },
  { name: 'md', minWidth: 768, columns: 8 },
  { name: 'lg', minWidth: 1024, columns: 12 },
  { name: 'xl', minWidth: 1440, columns: 16 },
];

/** Sorts ascending and validates: unique names, a 0 base, positive integer columns. */
export function defineBreakpoints(input: readonly Breakpoint[]): Breakpoint[] {
  const sorted = [...input].sort((a, b) => a.minWidth - b.minWidth);
  if (sorted.length === 0 || sorted[0]?.minWidth !== 0)
    throw new RangeError('The first breakpoint must start at minWidth 0');
  if (new Set(sorted.map((b) => b.name)).size !== sorted.length)
    throw new RangeError('Breakpoint names must be unique');
  if (new Set(sorted.map((b) => b.minWidth)).size !== sorted.length)
    throw new RangeError('Breakpoint minWidth values must be unique');
  for (const b of sorted)
    if (!Number.isInteger(b.columns) || b.columns < 1)
      throw new RangeError(`Invalid columns for ${b.name}`);
  return sorted;
}

export function resolveBreakpoint(width: number, breakpoints: readonly Breakpoint[] = defaultBreakpoints): Breakpoint {
  const list = defineBreakpoints(breakpoints);
  let found = list[0] as Breakpoint;
  for (const b of list) if (width >= b.minWidth) found = b;
  return found;
}

/**
 * Tracker with hysteresis (F20): the breakpoint only changes once the width
 * moves `hysteresis` pixels past the boundary, which stops flicker near it.
 * `onChange` fires on transitions only.
 */
export function createBreakpointTracker(
  breakpoints: readonly Breakpoint[] = defaultBreakpoints,
  options: { hysteresis?: number; onChange?: (next: Breakpoint, previous: Breakpoint) => void } = {},
) {
  const list = defineBreakpoints(breakpoints);
  const margin = Math.max(0, options.hysteresis ?? 0);
  let current: Breakpoint | undefined;
  return {
    update(width: number): Breakpoint {
      const raw = resolveBreakpoint(width, list);
      if (!current) return (current = raw);
      if (raw.name === current.name) return current;
      const goingUp = raw.minWidth > current.minWidth;
      const boundary = goingUp ? raw.minWidth : current.minWidth;
      const passed = goingUp ? width >= boundary + margin : width < boundary - margin;
      if (passed) {
        const previous = current;
        current = raw;
        options.onChange?.(raw, previous);
      }
      return current;
    },
    current: () => current,
  };
}
