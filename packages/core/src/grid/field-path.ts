const blocked = new Set(['__proto__', 'constructor', 'prototype']);

const segmentsOf = (field: string, suppress: boolean): string[] =>
  suppress ? [field] : field.split('.');

/**
 * Returns a problem description for an invalid field path, or undefined.
 * Empty segments and the segments __proto__, constructor and prototype are rejected.
 * @internal
 */
export function checkFieldPath(
  field: string,
  suppress: boolean,
): string | undefined {
  for (const segment of segmentsOf(field, suppress)) {
    if (!segment) return 'expected non-empty path segments';
    if (blocked.has(segment))
      return `segment "${segment}" is not allowed in a field path`;
  }
  return undefined;
}

/**
 * Reads a nested value. `a.b.c` resolves to `source.a.b.c`. A null, undefined
 * or primitive intermediate yields undefined. Numeric segments index arrays.
 * With `suppress` the whole string is one key. The source is never mutated.
 */
export function resolveFieldPath(
  source: unknown,
  field: string,
  suppress = false,
): unknown {
  let current: unknown = source;
  for (const segment of segmentsOf(field, suppress)) {
    if (blocked.has(segment)) return undefined;
    if (
      current === null ||
      current === undefined ||
      (typeof current !== 'object' && typeof current !== 'function')
    )
      return undefined;
    current = (current as Record<string, unknown>)[segment];
  }
  return current;
}
