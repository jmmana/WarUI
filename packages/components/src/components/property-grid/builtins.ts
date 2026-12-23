/** Maps and Sets as rows: their keys, reading, writing and copying. */
const MAP = '\u0000map:';
const mapKeys: unknown[] = [];

/** The text that stands for a Map key in paths. */
export function createMapToken(key: unknown): string {
  let index = mapKeys.indexOf(key);
  if (index < 0) index = mapKeys.push(key) - 1;
  return `${MAP}${index}`;
}

/** True for the path segment that stands for a Map key. */
export const isMapToken = (key: string): boolean => key.startsWith(MAP);

/** The real Map key behind a path segment. */
export const resolveMapKey = (key: string): unknown =>
  mapKeys[Number(key.slice(MAP.length))];

/** What a Map or a Set holds at a key; `undefined` for other objects. */
export function getEntry(
  node: unknown,
  key: unknown,
): { value: unknown } | undefined {
  if (node instanceof Map)
    return { value: (node as Map<unknown, unknown>).get(key) };
  if (node instanceof Set)
    return { value: [...(node as Set<unknown>)][Number(key)] };
  return undefined;
}

/** A Map or Set writes by its own means; a Set refuses a duplicate. */
export function setEntry(
  target: unknown,
  key: unknown,
  value: unknown,
): boolean {
  if (target instanceof Map) {
    (target as Map<unknown, unknown>).set(key, value);
    return true;
  }
  if (!(target instanceof Set)) return false;
  const set = target as Set<unknown>;
  const items = [...set];
  const index = Number(key);
  if (Object.is(items[index], value)) return true;
  if (set.has(value)) throw new RangeError('duplicate');
  items[index] = value;
  set.clear();
  for (const item of items) set.add(item);
  return true;
}

/** A new Map or Set with the same entries, else undefined. */
export function createCollectionCopy(node: object): object | undefined {
  if (node instanceof Map) return new Map(node as Map<unknown, unknown>);
  if (node instanceof Set) return new Set(node as Set<unknown>);
  return undefined;
}

/** A new Map with one key renamed, keeping the order of the entries. */
export function createRenamedMap(
  map: ReadonlyMap<unknown, unknown>,
  from: unknown,
  to: unknown,
): Map<unknown, unknown> {
  return new Map(
    [...map].map(([key, value]) => [Object.is(key, from) ? to : key, value]),
  );
}
