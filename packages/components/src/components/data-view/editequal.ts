/** How two field values are compared: as they are, or by value when asked to. */
const isPlain = (value: unknown): value is object =>
  Array.isArray(value) || (!!value && Object.getPrototypeOf(value) === Object.prototype);

/** Equal dates, arrays and plain objects, field by field. */
function isDeepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (a instanceof Date && b instanceof Date) return Object.is(a.getTime(), b.getTime());
  if (!isPlain(a) || !isPlain(b) || Array.isArray(a) !== Array.isArray(b)) return false;
  const names = Object.keys(a);
  return (
    names.length === Object.keys(b).length &&
    names.every((name) => name in b && isDeepEqual((a as Record<string, unknown>)[name], (b as Record<string, unknown>)[name]))
  );
}

/** `Object.is`, unless `compareByValue` asks for dates and objects by value. */
export const isSameValue = (options: { compareByValue?: boolean } | undefined, a: unknown, b: unknown): boolean =>
  options?.compareByValue ? isDeepEqual(a, b) : Object.is(a, b);
