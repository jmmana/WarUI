/** Pure breakpoint helpers for WarCalendar (CALE-A01-F09..F11). */

export interface Breakpoint {
  readonly name: string;
  readonly min: number;
}

/** A name-to-min-width record, or an ordered list that may be validated for duplicates. */
export type BreakpointInput =
  | Readonly<Record<string, number>>
  | readonly { readonly name: string; readonly min: number }[];

export const DEFAULT_BREAKPOINTS: Readonly<Record<string, number>> = Object.freeze({
  xs: 0,
  sm: 480,
  md: 768,
  lg: 1024,
  xl: 1280,
});

/**
 * Normalizes to ascending min width. An empty definition yields a single
 * implicit `default` breakpoint. Duplicate names and invalid widths throw.
 */
export function normalizeBreakpoints(input: BreakpointInput): Breakpoint[] {
  const entries = Array.isArray(input)
    ? (input as readonly Breakpoint[]).map((b) => [b.name, b.min] as const)
    : Object.entries(input as Record<string, number>);
  const seen = new Set<string>();
  const list: Breakpoint[] = [];
  for (const [name, min] of entries) {
    if (seen.has(name)) {
      throw new Error(`WarCalendar: duplicate breakpoint name "${name}".`);
    }
    seen.add(name);
    if (typeof min !== 'number' || !Number.isFinite(min) || min < 0) {
      throw new RangeError(
        `WarCalendar: breakpoint "${name}" needs a finite min width of 0 or more.`,
      );
    }
    list.push({ name, min });
  }
  if (list.length === 0) return [{ name: 'default', min: 0 }];
  return list.sort((a, b) => a.min - b.min);
}

/** Min-width semantics, inclusive: the largest entry whose min is at most `width`. */
export function pickBreakpoint(list: readonly Breakpoint[], width: number): string {
  let active = list[0]?.name ?? 'default';
  for (const bp of list) if (width >= bp.min) active = bp.name;
  return active;
}
