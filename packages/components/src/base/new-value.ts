/** What `hasNewValue` last read, per host and list of names. */
const seen = new WeakMap<object, Map<string, unknown[]>>();

/**
 * True when one of the named properties really changed. A feature that arrives
 * late marks its properties as changed with no old value; a mark like that is
 * ignored when the value is the one read in an earlier update. Call it on every
 * update, so put it first in a condition.
 */
export function hasNewValue(
  host: object,
  changed: ReadonlyMap<PropertyKey, unknown>,
  ...names: string[]
): boolean {
  let lists = seen.get(host);
  if (!lists) seen.set(host, (lists = new Map<string, unknown[]>()));
  const key = names.join();
  const before = lists.get(key);
  const now = names.map((name) => (host as Record<string, unknown>)[name]);
  lists.set(key, now);
  return names.some(
    (name, at) =>
      changed.has(name) &&
      (changed.get(name) !== undefined ||
        !before ||
        !Object.is(before[at], now[at])),
  );
}
