/** Field paths (`a.b`, `items[0].price`): parsing, reading and safe writing. */
import { resolveFieldPath } from '@warlockcode/warui-core/grid/field-path';

const BLOCKED_SEGMENTS = new Set(['__proto__', 'constructor', 'prototype']);
/** Above this a number is an object key, so `a[999999999]` cannot make a huge array. */
const MAXIMUM_INDEX = 10_000;

/** The segments of a path, or undefined when it is empty, malformed or unsafe. */
export function parseFormPath(path: string): string[] | undefined {
  const segments = path.replace(/\[([^[\]]*)\]/g, '.$1').split('.');
  // `tags[]` is the HTML habit for a list: the empty last part adds nothing.
  if (segments.length > 1 && path.endsWith('[]')) segments.pop();
  const isValid = segments.every(
    (segment) => segment && !/[[\]]/.test(segment) && !BLOCKED_SEGMENTS.has(segment),
  );
  return isValid ? segments : undefined;
}

const isIndex = (segment: string): boolean =>
  /^(0|[1-9]\d*)$/.test(segment) && Number(segment) < MAXIMUM_INDEX;

/** The canonical spelling of segments: `items[0].price`. */
export function formatFormPath(segments: readonly unknown[]): string {
  let path = '';
  for (const segment of segments) {
    const text = String(segment);
    if (isIndex(text) && path) path += `[${text}]`;
    else path += path ? `.${text}` : text;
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
  if (!segments) return undefined;
  let current = source;
  for (const segment of segments) {
    if (current === null || typeof current !== 'object') return undefined;
    if (!Object.hasOwn(current, segment)) return undefined;
    current = resolveFieldPath(current, segment, true);
  }
  return current;
}

/** Writes a value at a path, creating the objects and arrays on the way. */
export function setFormPathValue(
  target: Record<string, unknown>,
  path: string,
  value: unknown,
): boolean {
  const segments = parseFormPath(path);
  if (!segments) return false;
  let current = target;
  segments.slice(0, -1).forEach((segment, position) => {
    let next = Object.hasOwn(current, segment) ? current[segment] : undefined;
    if (next === null || typeof next !== 'object') {
      next = isIndex(segments[position + 1]!) ? [] : {};
      current[segment] = next;
    }
    current = next as Record<string, unknown>;
  });
  current[segments[segments.length - 1]!] = value;
  return true;
}
