/** How node keys are compared. `strict` keeps keys as supplied, so `7` and `'7'` are different. */
export type KeyType = 'strict' | 'string' | 'number';

export type TreeKey = string | number | bigint;

export type NormalizedKey =
  | { readonly ok: true; readonly key: TreeKey }
  | { readonly ok: false; readonly reason: string };

const NUMERIC = /^[+-]?\d+(\.\d+)?$/;

const fail = (reason: string): NormalizedKey => ({ ok: false, reason });

/**
 * Converts a key to its canonical form for the given `keyType`.
 *
 * - `strict`: the key is kept as is (only strings, numbers and bigints are valid keys).
 * - `string`: `String(key)`, so `7`, `7n` and `'7'` are the same key, but `'007'` is not.
 * - `number`: numbers must be finite, bigints must be safe integers and strings must be decimal
 *   numbers, so `'007'` and `7` are the same key. Anything else is rejected.
 */
export function normalizeKey(
  key: unknown,
  keyType: KeyType = 'strict',
): NormalizedKey {
  if (
    typeof key !== 'string' &&
    typeof key !== 'number' &&
    typeof key !== 'bigint'
  ) {
    return fail(
      `Key must be a string, number or bigint, received ${key === null ? 'null' : typeof key}.`,
    );
  }
  if (keyType === 'strict') return { ok: true, key };
  if (keyType === 'string') return { ok: true, key: String(key) };
  if (typeof key === 'number') {
    return Number.isFinite(key)
      ? { ok: true, key }
      : fail(`Key ${String(key)} is not a finite number.`);
  }
  if (typeof key === 'bigint') {
    const value = Number(key);
    return Number.isSafeInteger(value)
      ? { ok: true, key: value }
      : fail(`Key ${String(key)}n is outside the safe integer range.`);
  }
  const text = key.trim();
  return NUMERIC.test(text)
    ? { ok: true, key: Number(text) }
    : fail(`Key "${key}" cannot be parsed as a number.`);
}