/** Field paths (`a.b`, `items[0].price`, `file\.name`): parsing, reading and safe writing. */
import {
  getOwnKey,
  getPath,
  parseKeys,
  setPath,
} from '../../base/object-path.js';

/** Above this a number is an object key, so `a[999999999]` cannot make a huge array. */
const MAXIMUM_INDEX = 10_000;

/** The segments of a path, or undefined when it is empty, malformed or unsafe. */
export function parseFormPath(path: string): string[] | undefined {
  // `a\.b` is one key that contains a dot.
  const segments = path
    .replace(/\[([^[\]]*)\]/g, '.$1')
    .split(/(?<!\\)\./)
    .map((segment) => segment.replaceAll('\\.', '.'));
  // `tags[]` is the HTML habit for a list: the empty last part adds nothing.
  if (segments.length > 1 && path.endsWith('[]')) segments.pop();
  return segments.some((segment) => /[[\]]/.test(segment))
    ? undefined
    : parseKeys(segments);
}

const isIndex = (segment: string): boolean =>
  /^(0|[1-9]\d*)$/.test(segment) && Number(segment) < MAXIMUM_INDEX;

/** The canonical spelling of segments: `items[0].price`. */
export function formatFormPath(segments: readonly unknown[]): string {
  let path = '';
  for (const segment of segments) {
    const text = String(segment);
    if (isIndex(text) && path) path += `[${text}]`;
    else {
      const key = text.replaceAll('.', '\\.');
      path += path ? `.${key}` : key;
    }
  }
  return path;
}

/** The canonical spelling of a path, or undefined when it is not usable. */
export function parseCanonicalPath(path: string): string | undefined {
  const segments = parseFormPath(path);
  return segments && formatFormPath(segments);
}

/** The value at a path; undefined when missing or unsafe. */
export function getFormPathValue(source: unknown, path: string): unknown {
  const segments = parseFormPath(path);
  return segments && getPath(source, segments, getOwnKey);
}

/** Writes a value at a path, creating the objects and arrays on the way. */
export function setFormPathValue(
  target: Record<string, unknown>,
  path: string,
  value: unknown,
): boolean {
  const segments = parseFormPath(path);
  if (!segments) return false;
  setPath(target, segments, value, true, getOwnKey, (next) =>
    isIndex(next) ? [] : {},
  );
  return true;
}
