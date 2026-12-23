/**
 * Paths of the edited objects; reading and writing live in `base/object-path`.
 * Rows and history hold text keys: a symbol key travels as a token.
 */
import {
  createCopy,
  getPath as readPath,
  isSafeKey,
  parseKeys,
  setPath as writePath,
} from '../../base/object-path.js';
import type { WarPropertyPath } from './property-grid-types.js';

export {
  createCopy,
  createSnapshot,
  getKey,
  isEditableObject,
  isEqual,
  isObjectLike,
  isSafeKey,
} from '../../base/object-path.js';

const SYMBOL = '\u0000symbol:';
const symbols: symbol[] = [];

/** The text that stands for a symbol key, always the same for one symbol. */
export function createToken(key: symbol): string {
  let index = symbols.indexOf(key);
  if (index < 0) index = symbols.push(key) - 1;
  return `${SYMBOL}${index}`;
}

/** The real key behind a text key: the symbol of a token, else the text. */
export const resolveKey = (key: string): string | symbol =>
  key.startsWith(SYMBOL) ? symbols[Number(key.slice(SYMBOL.length))]! : key;

// Symbols work as keys at run time in the shared reader and writer.
const toKeys = (path: readonly string[]) => path.map(resolveKey) as string[];

/** The value at a path, or undefined. */
export const getPath = (root: unknown, path: readonly string[]): unknown =>
  readPath(root, toKeys(path));

/** A shallow copy of one node; a class with a `clone()` method makes its own. */
export function createNodeCopy<T extends object>(node: T): T {
  const clone = (node as { clone?: unknown }).clone;
  return typeof clone === 'function' && !Object.hasOwn(node, 'clone')
    ? (clone.call(node) as T)
    : createCopy(node);
}

/** Writes through `defineProperty`; an accessor still goes through its setter. */
function defineValue(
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
  writePath(root, toKeys(path), value, mutate, undefined, undefined, {
    copy: createNodeCopy,
    write: define ? defineValue : undefined,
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

/** A path from text in either syntax or from a list of keys; undefined when unsafe. */
export function parsePath(
  path: string | WarPropertyPath | readonly (string | number | symbol)[],
  syntax: 'dot' | 'jsonPointer' = 'dot',
): string[] | undefined {
  if (typeof path !== 'string') {
    const keys = path.map((key) =>
      typeof key === 'symbol' ? createToken(key) : String(key),
    );
    return keys.length && keys.every(isSafeKey) ? keys : undefined;
  }
  return parseKeys(syntax === 'dot' ? parseDots(path) : parsePointer(path));
}

/** The keys of a path as hosts know them: array positions are numbers. */
export function createPublicPath(
  root: unknown,
  path: readonly string[],
): (string | number | symbol)[] {
  let node = root;
  return path.map((key) => {
    const index = Array.isArray(node) ? Number(key) : Number.NaN;
    node = readPath(node, toKeys([key]));
    return Number.isNaN(index) ? resolveKey(key) : index;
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
      (field ? field.writable === false : !(real in node) && !Object.isExtensible(node));
    node = readPath(node, [real as string]);
    return locked;
  });
}
