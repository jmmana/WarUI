/** Safe reading, writing, copying and comparing of the edited objects. */
import type { WarPropertyPath } from './property-grid-types.js';

const blocked = new Set(['', '__proto__', 'constructor', 'prototype']);

/** False for `__proto__`, `constructor`, `prototype` and the empty key. */
export const isSafeKey = (key: string | number): boolean =>
  !blocked.has(String(key));

/** A path from dot notation or from a list of keys; undefined when unsafe. */
export function parsePath(
  path: string | WarPropertyPath,
): string[] | undefined {
  const keys = (typeof path === 'string' ? path.split('.') : path).map(String);
  return keys.length && keys.every(isSafeKey) ? keys : undefined;
}

/** True for anything with properties. */
export const isObjectLike = (value: unknown): value is object =>
  typeof value === 'object' && value !== null;

/** True for objects the grid can open: not dates, maps, sets or DOM nodes. */
export function isEditableObject(value: unknown): value is object {
  if (!isObjectLike(value) || Array.isArray(value)) return false;
  const tag = Object.prototype.toString.call(value);
  return tag === '[object Object]';
}

/** The value of one key; a getter that throws reads as undefined. */
export function getKey(target: unknown, key: string): unknown {
  if (!isObjectLike(target) || !isSafeKey(key)) return undefined;
  try {
    return (target as Record<string, unknown>)[key];
  } catch {
    return undefined;
  }
}

/** The value at a path, or undefined. */
export const getPath = (root: unknown, path: readonly string[]): unknown =>
  path.reduce(getKey, root);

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
 * shares the untouched branches; `mutate` writes into the given objects.
 */
export function setPath(
  root: object,
  path: readonly string[],
  value: unknown,
  mutate: boolean,
): object {
  const [key, ...rest] = path;
  if (key === undefined || !isSafeKey(key)) return root;
  const target = (mutate ? root : createCopy(root)) as Record<string, unknown>;
  if (!rest.length) target[key] = value;
  else {
    const child = getKey(target, key);
    const next = isObjectLike(child) ? child : {};
    const written = setPath(next, rest, value, mutate);
    if (written !== child) target[key] = written;
  }
  return target;
}

/** A deep copy of plain data, arrays and dates; safe with circular objects. */
export function createSnapshot<T>(
  value: T,
  seen = new Map<object, object>(),
): T {
  if (!isObjectLike(value)) return value;
  const known = seen.get(value);
  if (known) return known as T;
  if (!Array.isArray(value) && !(value instanceof Date)) {
    if (!isEditableObject(value)) return value;
  }
  const copy = createCopy(value as object) as Record<string, unknown>;
  seen.set(value, copy);
  if (!(value instanceof Date))
    for (const key of Object.keys(copy))
      if (isSafeKey(key)) {
        const field = Object.getOwnPropertyDescriptor(copy, key);
        if (field && 'value' in field)
          copy[key] = createSnapshot(field.value as unknown, seen);
      }
  return copy as T;
}

/** Equality by content for plain data, arrays and dates. */
export function isEqual(
  a: unknown,
  b: unknown,
  seen = new Set<object>(),
): boolean {
  if (Object.is(a, b)) return true;
  if (a instanceof Date && b instanceof Date)
    return Object.is(a.getTime(), b.getTime());
  const same =
    (Array.isArray(a) && Array.isArray(b) && a.length === b.length) ||
    (isEditableObject(a) && isEditableObject(b));
  if (!same) return false;
  if (seen.has(a as object)) return true;
  seen.add(a as object);
  const keys = Object.keys(a as object);
  const equal =
    keys.length === Object.keys(b as object).length &&
    keys.every(
      (key) =>
        Object.hasOwn(b as object, key) &&
        isEqual(getKey(a, key), getKey(b, key), seen),
    );
  seen.delete(a as object);
  return equal;
}
