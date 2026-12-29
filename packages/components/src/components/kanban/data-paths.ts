/** Reads and writes dot paths such as `meta.status` or `tags.0.name`. */
type Fields = Record<string, unknown>;

/** Returns the value at a dot path, or undefined when a step is missing. */
export function getPathValue(record: unknown, path: string): unknown {
  return path
    .split('.')
    .reduce<unknown>((value, key) => (value as Fields | null)?.[key], record);
}

/** Returns a copy with the value at a dot path replaced; other branches keep their reference. */
export function setPathValue<T>(record: T, path: string, value: unknown): T {
  const [key, ...rest] = path.split('.') as [string, ...string[]];
  const current = (record ?? {}) as Fields;
  const next = rest.length
    ? setPathValue(current[key], rest.join('.'), value)
    : value;
  const copy = Array.isArray(record)
    ? ([...record] as unknown as Fields)
    : { ...current };
  copy[key] = next;
  return copy as T;
}
