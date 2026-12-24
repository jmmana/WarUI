/**
 * Paths of the edited objects; reading and writing live in `base/object-path`.
 * Rows and history hold text keys: a symbol key travels as a token.
 */
import {
  createCopy,
  getKey,
  getPath as resolvePath,
  isBlockedKey,
  isEditableObject,
  isEqual as isSameContent,
  setPath as writePath,
} from '../../base/object-path.js';
import {
  createCollectionCopy,
  createMapToken,
  isMapToken,
  getEntry,
  resolveMapKey,
  setEntry,
} from './builtins.js';
import type { WarPropertyKey, WarPropertyPath } from './property-grid-types.js';

export {
  createCopy,
  createSnapshot,
  getKey,
  isBlockedKey,
  isEditableObject,
  isObjectLike,
} from '../../base/object-path.js';

const SYMBOL = '\u0000symbol:';
const symbols: symbol[] = [];

/** The text that stands for a symbol key, always the same for one symbol. */
export function createToken(key: symbol): string {
  let index = symbols.indexOf(key);
  if (index < 0) index = symbols.push(key) - 1;
  return `${SYMBOL}${index}`;
}

/**
 * The real key behind a text key: the symbol or Map key of a token, else the
 * text.
 */
export function resolveKey(key: string): string | symbol {
  if (key.startsWith(SYMBOL)) return symbols[Number(key.slice(SYMBOL.length))]!;
  return (isMapToken(key) ? resolveMapKey(key) : key) as string;
}

// Symbols and Map keys work at run time in the shared reader and writer.
const parseSegments = (path: readonly string[]) =>
  path.map(resolveKey) as string[];

// The empty key is an ordinary property here; only prototype names are not.
const isWritableKey = (key: string): boolean => !isBlockedKey(key);

const getEntryKey = (target: unknown, key: string): unknown => {
  const entry = getEntry(target, key);
  return entry ? entry.value : getKey(target, key);
};

/** The value at a path, or undefined. */
export const getPath = (root: unknown, path: readonly string[]): unknown =>
  resolvePath(root, parseSegments(path), getEntryKey);

/** A shallow copy of one node; a class with a `clone()` method makes its own. */
export function createNodeCopy<T extends object>(node: T): T {
  const collection = createCollectionCopy(node);
  if (collection) return collection as T;
  const clone = (node as { clone?: unknown }).clone;
  return typeof clone === 'function' && !Object.hasOwn(node, 'clone')
    ? (clone.call(node) as T)
    : createCopy(node);
}

/** Writes through `defineProperty`; an accessor still goes through its setter. */
function setDefinedValue(
  target: Record<string, unknown>,
  key: string,
  value: unknown,
): void {
  const field = Object.getOwnPropertyDescriptor(target, key);
  if (field && !('value' in field)) target[key] = value;
  else
    Object.defineProperty(target, key, {
      value,
      writable: true,
      enumerable: field?.enumerable ?? true,
      configurable: field?.configurable ?? true,
    });
}

/** Writes `value` at `path` and returns the root: a new one unless `mutate`. */
export const setPath = (
  root: object,
  path: readonly string[],
  value: unknown,
  mutate: boolean,
  define = false,
): object =>
  writePath(root, parseSegments(path), value, mutate, getEntryKey, undefined, {
    copy: createNodeCopy,
    allows: isWritableKey,
    write: (target, key, next) => {
      if (setEntry(target, key, next)) return;
      if (define) setDefinedValue(target, key, next);
      else target[key] = next;
    },
  });

const DOT_PART = /\[\s*(?:'([^']*)'|"([^"]*)"|([^\]]*?))\s*\]|([^.[\]]+)/g;

/** The keys of `a.b[0]['c.d']`. */
const parseDots = (path: string): string[] =>
  [...path.matchAll(DOT_PART)].map(
    (part) => part[1] ?? part[2] ?? part[3] ?? part[4]!,
  );

/** The keys of the JSON Pointer `/a/b~1c`; `~1` is a slash, `~0` a tilde. */
const parsePointer = (path: string): string[] =>
  path.startsWith('/')
    ? path
        .slice(1)
        .split('/')
        .map((part) => part.replaceAll('~1', '/').replaceAll('~0', '~'))
    : [];

const formatTextKey = (key: WarPropertyKey): string => {
  if (typeof key === 'symbol') return createToken(key);
  return typeof key === 'object' ? createMapToken(key.mapKey) : String(key);
};

/** A path from text in either syntax or from a list of keys; undefined when unsafe. */
export function parsePath(
  path: string | WarPropertyPath | readonly WarPropertyKey[],
  syntax: 'dot' | 'jsonPointer' = 'dot',
): string[] | undefined {
  let keys: string[];
  if (typeof path !== 'string') keys = path.map(formatTextKey);
  else keys = syntax === 'dot' ? parseDots(path) : parsePointer(path);
  return keys.length && keys.every(isWritableKey) ? keys : undefined;
}

/** The text of a path that `parsePath` reads back, dots in keys included. */
export function formatPath(
  path: readonly string[],
  syntax: 'dot' | 'jsonPointer' = 'dot',
): string {
  if (syntax === 'jsonPointer')
    return path
      .map((key) => `/${key.replaceAll('~', '~0').replaceAll('/', '~1')}`)
      .join('');
  return path.reduce((text, key) => {
    if (/[.[\]]/.test(key)) {
      const quote = key.includes("'") ? '"' : "'";
      return `${text}[${quote}${key}${quote}]`;
    }
    return text ? `${text}.${key}` : key;
  }, '');
}

/** The keys of a path as hosts know them: array positions are numbers. */
export function createPublicPath(
  root: unknown,
  path: readonly string[],
): WarPropertyKey[] {
  let node = root;
  return path.map((key) => {
    const real = resolveKey(key);
    const listed = Array.isArray(node) || node instanceof Set;
    const inMap = node instanceof Map;
    node = getPath(node, [key]);
    if (inMap) return { mapKey: real };
    return listed ? Number(key) : real;
  });
}

/** True when a write at `path` cannot change the given object in place. */
export function isLockedPath(root: unknown, path: readonly string[]): boolean {
  let node = root;
  return path.some((key) => {
    if (typeof node !== 'object' || node === null) return false;
    const real = resolveKey(key);
    const field = Object.getOwnPropertyDescriptor(node, real);
    const locked =
      Object.isFrozen(node) ||
      (field
        ? field.writable === false
        : !(real in node) && !Object.isExtensible(node));
    node = resolvePath(node, [real as string]);
    return locked;
  });
}

/** True for objects the clean copy has to copy: plain ones, Maps and Sets. */
export const isCopyable = (value: unknown): boolean =>
  isEditableObject(value) || value instanceof Map || value instanceof Set;

/** Maps and Sets as lists, so that the shared comparison can read them. */
function createPlain(
  value: unknown,
  seen = new Map<object, unknown>(),
): unknown {
  if (typeof value !== 'object' || value === null) return value;
  if (seen.has(value)) return seen.get(value);
  if (!Array.isArray(value) && !isCopyable(value)) return value;
  const listed = !isEditableObject(value);
  const plain = (listed ? [] : {}) as Record<string, unknown>;
  seen.set(value, plain);
  const entries =
    value instanceof Set
      ? [...(value as Set<unknown>)].entries()
      : value instanceof Map
        ? [...(value as Map<unknown, unknown>)].entries()
        : Object.entries(value);
  for (const [key, item] of entries)
    plain[String(key)] = createPlain(item, seen);
  return plain;
}

/** Equality by content, also of Maps and Sets. */
export const isEqual = (a: unknown, b: unknown): boolean =>
  isSameContent(a, b) || isSameContent(createPlain(a), createPlain(b));
