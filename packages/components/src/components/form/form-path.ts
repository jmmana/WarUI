/** Field paths (`a.b`, `items[0].price`, `file\.name`): parsing, reading and safe writing. */
import {
  getOwnKey,
  getPath,
  parseKeys,
  setPath,
} from '../../base/object-path.js';
import { devWarn } from '../../base/dev-warn.js';

/** Above this a number is an object key, so `a[999999999]` cannot make a huge array. */
const MAXIMUM_INDEX = 10_000;

/** Quoted `['b c']`, plain `[0]`, or a dot with the key before it. */
const PART =
  /\[(["'])((?:\\.|(?!\1)[^\\])*)\1\]|\[([^[\]]*)\]|\.|((?:\\.|[^.[\]\\]|\\$)+)/gy;
/** A bracket that looks like a number but is no index: `-1`, `1.5`, `01`. */
const BAD_INDEX = /^(-|\d+\.|0\d)/;

const parseEscapedKey = (text: string): string =>
  text.replace(/\\([.[\]\\'"])/g, '$1');

/** The segments of a path, or undefined when it is empty, malformed or unsafe. */
export function parseFormPath(
  path: string | readonly (string | number)[],
): string[] | undefined {
  // Keys given one by one need no escaping.
  if (typeof path !== 'string') return parseKeys(path);
  // `tags[]` is the HTML habit for a list: the empty last part adds nothing.
  const text = path.length > 2 ? path.replace(/\[\]$/, '') : path;
  const segments: string[] = [];
  let key: string | undefined;
  let end = 0;
  PART.lastIndex = 0;
  for (const match of text.matchAll(PART)) {
    const [part, , quoted, index, plain] = match;
    end = match.index + part.length;
    if (part === '.') {
      if (key === undefined) return undefined;
      segments.push(key);
      key = undefined;
    } else if (plain !== undefined) {
      if (key !== undefined) return undefined;
      key = parseEscapedKey(plain);
    } else {
      if (index !== undefined && BAD_INDEX.test(index)) return undefined;
      if (key !== undefined) segments.push(key);
      key = quoted === undefined ? index : parseEscapedKey(quoted);
    }
  }
  if (end !== text.length || key === undefined) return undefined;
  return parseKeys([...segments, key]);
}

/** One key as a path spells it: its dots, brackets and backslashes escaped. */
export const formatPathSegment = (key: string): string =>
  key.replace(/[.[\]\\]/g, '\\$&');

const isIndex = (segment: string): boolean =>
  /^(0|[1-9]\d*)$/.test(segment) && Number(segment) < MAXIMUM_INDEX;

/** The canonical spelling of segments: `items[0].price`. */
export function formatFormPath(segments: readonly unknown[]): string {
  let path = '';
  for (const segment of segments) {
    const text = String(segment);
    if (isIndex(text) && path) path += `[${text}]`;
    else {
      const key = formatPathSegment(text);
      path += path ? `.${key}` : key;
    }
  }
  return path;
}

/** The canonical spelling of a path, or undefined when it is not usable. */
export function parseCanonicalPath(
  path: string | readonly (string | number)[],
): string | undefined {
  const segments = parseFormPath(path);
  return segments && formatFormPath(segments);
}

/** The one spelling of a path (or of its keys), or undefined when unusable. */
export const normalizePath = parseCanonicalPath;

/** The value at a path; undefined when missing or unsafe. */
export function getFormPathValue(source: unknown, path: string): unknown {
  const segments = parseFormPath(path);
  return segments && getPath(source, segments, getOwnKey);
}

/**
 * Writes a value at a path, creating the objects and arrays on the way; without
 * `isList` a numeric segment makes an object. False, with a warning, when
 * something on the way holds a value that is not an object.
 */
export function setFormPathValue(
  target: Record<string, unknown>,
  path: string,
  value: unknown,
  isList = true,
): boolean {
  const segments = parseFormPath(path);
  if (!segments) return false;
  for (let end = 1; end < segments.length; end++) {
    const held = getPath(target, segments.slice(0, end), getOwnKey);
    if (held !== undefined && held !== null && held !== '')
      if (typeof held !== 'object') {
        devWarn('war-form', `"${path}" was not written: a parent is a value.`);
        return false;
      }
  }
  setPath(target, segments, value, true, getOwnKey, (next) =>
    isList && isIndex(next) ? [] : {},
  );
  return true;
}

/** Takes a path out of an object; an item of a list leaves a hole. */
export function applyPathRemoval(
  source: Record<string, unknown>,
  path: string,
): void {
  const segments = parseFormPath(path);
  const key = segments?.pop();
  if (key === undefined) return;
  const parent = getPath(source, segments!, getOwnKey);
  if (typeof parent !== 'object' || parent === null) return;
  if (!Object.hasOwn(parent, key)) return;
  if (Array.isArray(parent)) parent[Number(key)] = undefined;
  else delete (parent as Record<string, unknown>)[key];
}

export { formatPathSegment as escapePathSegment };
