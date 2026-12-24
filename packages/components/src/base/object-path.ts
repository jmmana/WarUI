/**
 * Safe reading, writing, copying and comparing of edited objects by path,
 * shared by war-form and war-property-grid.
 */
const blocked = new Set(['__proto__', 'constructor', 'prototype']);

/** True for `__proto__`, `constructor` and `prototype`. */
export const isBlockedKey = (key: string | number): boolean =>
  blocked.has(String(key));

/** False for the blocked keys and the empty key. */
export const isSafeKey = (key: string | number): boolean =>
  String(key) !== '' && !isBlockedKey(key);

/** The keys as text; undefined when there are none or one is unsafe. */
export function parseKeys(
  list: readonly (string | number)[],
): string[] | undefined {
  const keys = list.map(String);
  return keys.length && keys.every(isSafeKey) ? keys : undefined;
}

/** True for anything with properties. */
export const isObjectLike = (value: unknown): value is object =>
  typeof value === 'object' && value !== null;

/** True for objects that can be opened: not dates, maps, sets or DOM nodes. */
export const isEditableObject = (value: unknown): value is object =>
  Object.prototype.toString.call(value) === '[object Object]';

/** The value of one key; a getter that throws reads as undefined. */
export function getKey(target: unknown, key: string): unknown {
  if (!isObjectLike(target) || isBlockedKey(key)) return undefined;
  try {
    return (target as Record<string, unknown>)[key];
  } catch {
    return undefined;
  }
}

/** Like `getKey`, ignoring what the object only inherits. */
export const getOwnKey = (target: unknown, key: string): unknown =>
  isObjectLike(target) && Object.hasOwn(target, key)
    ? getKey(target, key)
    : undefined;

/** The value at a path, or undefined. */
export const getPath = (
  root: unknown,
  path: readonly string[],
  read = getKey,
): unknown => path.reduce(read, root);

/** A shallow copy that keeps the prototype, so class instances stay usable. */
export function createCopy<T extends object>(node: T): T {
  if (Array.isArray(node)) return node.slice() as T;
  if (node instanceof Date) return new Date(node.getTime()) as T;
  const fields = Object.getOwnPropertyDescriptors(node);
  for (const field of Object.values(fields)) {
    field.configurable = true;
    if ('value' in field) field.writable = true;
  }
  return Object.create(Object.getPrototypeOf(node) as object, fields) as T;
}

/**
 * Writes `value` at `path` and returns the root. `copy` returns a new root that
 * shares the untouched branches; `mutate` writes into the given objects. `read`
 * finds the existing branches and `createChild` makes the missing ones.
 */
export function setPath(
  root: object,
  path: readonly string[],
  value: unknown,
  mutate: boolean,
  read = getKey,
  createChild: (nextKey: string) => object = () => ({}),
  custom: PathWriters = {},
): object {
  const [key, ...rest] = path;
  if (key === undefined || !(custom.allows ?? isSafeKey)(key)) return root;
  const copy = custom.copy ?? createCopy;
  const target = (mutate ? root : copy(root)) as Record<string, unknown>;
  if (!rest.length) {
    if (custom.write) custom.write(target, key, value);
    else target[key] = value;
  } else {
    const child = read(target, key);
    const next = isObjectLike(child) ? child : createChild(rest[0]!);
    const written = setPath(
      next,
      rest,
      value,
      mutate,
      read,
      createChild,
      custom,
    );
    if (written !== child) target[key] = written;
  }
  return target;
}

/** How `setPath` copies a node and writes the last key, when not as usual. */
export interface PathWriters {
  readonly copy?: (node: object) => object;
  readonly write?: (
    target: Record<string, unknown>,
    key: string,
    value: unknown,
  ) => void;
  /** Which keys may be written; by default the safe ones. */
  readonly allows?: (key: string) => boolean;
}

/**
 * A deep copy of arrays, dates and the objects `isOpenable` accepts, copied one
 * level at a time by `copyNode`; safe with circular objects.
 */
export function createSnapshot<T>(
  value: T,
  isOpenable: (value: unknown) => boolean = isEditableObject,
  copyNode: (node: object) => object = createCopy,
  seen = new Map<object, object>(),
): T {
  if (!isObjectLike(value)) return value;
  const known = seen.get(value);
  if (known) return known as T;
  if (!Array.isArray(value) && !(value instanceof Date) && !isOpenable(value))
    return value;
  const copy = copyNode(value) as Record<string, unknown>;
  seen.set(value, copy);
  for (const key of Object.keys(copy)) {
    const field = Object.getOwnPropertyDescriptor(copy, key);
    if (!isBlockedKey(key) && field && 'value' in field)
      copy[key] = createSnapshot(
        field.value as unknown,
        isOpenable,
        copyNode,
        seen,
      );
  }
  return copy as T;
}

/**
 * Equality by content for arrays, dates and openable objects. With `isEmpty`,
 * all empty values are equal and a missing key counts as empty.
 */
export function isEqual(
  a: unknown,
  b: unknown,
  isOpenable: (value: unknown) => boolean = isEditableObject,
  isEmpty?: (value: unknown) => boolean,
  seen = new Set<object>(),
): boolean {
  if (Object.is(a, b) || (isEmpty?.(a) && isEmpty(b))) return true;
  if (a instanceof Date && b instanceof Date)
    return Object.is(a.getTime(), b.getTime());
  const same =
    (Array.isArray(a) && Array.isArray(b) && a.length === b.length) ||
    (isOpenable(a) && isOpenable(b));
  if (!same) return false;
  if (seen.has(a as object)) return true;
  seen.add(a as object);
  const first = Object.keys(a as object);
  const second = Object.keys(b as object);
  const keys = isEmpty ? [...new Set([...first, ...second])] : first;
  const equal =
    (Boolean(isEmpty) ||
      (first.length === second.length &&
        first.every((key) => Object.hasOwn(b as object, key)))) &&
    keys.every((key) =>
      isEqual(getKey(a, key), getKey(b, key), isOpenable, isEmpty, seen),
    );
  seen.delete(a as object);
  return equal;
}
