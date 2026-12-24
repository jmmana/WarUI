/**
 * What makes two values the same one, as text, to skip or reuse a check. Plain
 * data is compared by content; a file or any other object, by being that object.
 */
const numbers = new WeakMap<object, number>();
let count = 0;

/** An object literal or one without a prototype: read whole by its keys. */
export function isPlainData(value: object): boolean {
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function getObjectNumber(value: object): number {
  let number = numbers.get(value);
  if (!number) numbers.set(value, (number = ++count));
  return number;
}

function computeIdentity(value: unknown, open: object[]): string {
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'symbol') throw new TypeError('a symbol');
  if (Object.is(value, -0)) return '-0';
  if (
    value === null ||
    (typeof value !== 'object' && typeof value !== 'function')
  )
    return `${typeof value}:${String(value)}`;
  if (value instanceof Date) return `date:${value.getTime()}`;
  const isList = Array.isArray(value) || value instanceof Set;
  const isMap = value instanceof Map;
  if (!isList && !isMap && !isPlainData(value))
    return `object:${getObjectNumber(value)}`;
  // A circle is written as how far up it goes back.
  const back = open.indexOf(value);
  if (back >= 0) return `back:${back}`;
  open.push(value);
  const parts = isList
    ? [...(value as Iterable<unknown>)].map((one) => computeIdentity(one, open))
    : (isMap ? [...value] : Object.entries(value)).map(
        ([key, one]) =>
          `${computeIdentity(key, open)}=${computeIdentity(one, open)}`,
      );
  open.pop();
  const tag = value instanceof Set ? 'set' : isMap ? 'map' : '';
  return `${tag}${isList ? '[' : '{'}${parts.join()}${isList ? ']' : '}'}`;
}

/** Never throws; undefined when it cannot tell, which matches nothing. */
export function getValueIdentity(value: unknown): string | undefined {
  try {
    return computeIdentity(value, []);
  } catch {
    return undefined;
  }
}

/** False when either value cannot be told. */
export function isSameValue(first: unknown, second: unknown): boolean {
  const identity = getValueIdentity(first);
  return identity !== undefined && identity === getValueIdentity(second);
}
