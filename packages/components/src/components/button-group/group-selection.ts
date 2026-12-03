/** Pure helpers for the selection state of `war-button-group`. */

export const MODES = ['action', 'single', 'multiple'] as const;
export const INDICATORS = ['fill', 'check', 'slider', 'none'] as const;

export type GroupMode = (typeof MODES)[number];

/** Two button values are the same when `Object.is` says so. */
export function sameValue(a: unknown, b: unknown): boolean {
  return Object.is(a, b);
}

export function sameList(
  a: readonly unknown[],
  b: readonly unknown[],
): boolean {
  return (
    a.length === b.length && a.every((item, index) => sameValue(item, b[index]))
  );
}

/** The value a form submits for one selected value. */
export function serialize(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'object') {
    try {
      return JSON.stringify(value);
    } catch {
      return '';
    }
  }
  return typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean' ||
    typeof value === 'bigint'
    ? String(value)
    : '';
}

/** Splits a comma separated attribute into trimmed, non-empty strings. */
export function parseList(text: string | null): string[] | undefined {
  if (text === null) return undefined;
  return text
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
}

/** Non-negative integer or `fallback` for anything else. */
export function count(value: unknown, fallback: number): number {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? Math.floor(number) : fallback;
}

export interface Limits {
  min: number;
  /** 0 means no upper limit. */
  max: number;
}

/** Effective limits: `required` means at least one; `min` never exceeds `max`. */
export function limitsFor(
  mode: GroupMode,
  min: unknown,
  max: unknown,
  required: boolean,
): Limits {
  if (mode === 'action') return { min: 0, max: 0 };
  if (mode === 'single') return { min: required ? 1 : 0, max: 1 };
  const upper = count(max, 0);
  let lower = Math.max(count(min, 0), required ? 1 : 0);
  if (upper > 0) lower = Math.min(lower, upper);
  return { min: lower, max: upper };
}

/**
 * Values that match a button, in button order, without duplicates and cut to
 * the upper limit. `raw` may hold values that no button has; they are ignored.
 */
export function effective(
  raw: readonly unknown[],
  buttonValues: readonly unknown[],
  max: number,
): unknown[] {
  const result: unknown[] = [];
  const seen: unknown[] = [];
  for (const value of buttonValues) {
    if (seen.some((item) => sameValue(item, value))) continue;
    seen.push(value);
    if (raw.some((item) => sameValue(item, value))) result.push(value);
  }
  return max > 0 ? result.slice(0, max) : result;
}

export type LimitKind = 'min' | 'max';

/** Why a toggle is refused, or `undefined` when it is allowed. */
export function refusal(
  current: readonly unknown[],
  selecting: boolean,
  limits: Limits,
  mode: GroupMode,
): LimitKind | undefined {
  if (selecting) {
    if (mode === 'single') return undefined;
    return limits.max > 0 && current.length >= limits.max ? 'max' : undefined;
  }
  return current.length <= limits.min && limits.min > 0 ? 'min' : undefined;
}
