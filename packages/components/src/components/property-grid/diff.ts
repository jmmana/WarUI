/** What differs from the clean copy, as paths, JSON Patch or a merge patch. */
import {
  getKey,
  isBlockedKey,
  isEditableObject,
  isEqual,
  resolveKey,
} from './object-path.js';
import type { WarPropertyPatchOperation } from './property-grid-types.js';

/** One difference, by keys from the root. */
export interface Difference {
  readonly op: 'add' | 'remove' | 'replace' | 'move';
  readonly path: readonly string[];
  readonly from?: readonly string[];
  readonly value?: unknown;
}

const isSameList = (a: unknown, b: unknown) => isEqual(a, b);

/** Removes, adds and moves that turn one list into the other, in order. */
function computeListDifferences(
  before: readonly unknown[],
  after: readonly unknown[],
  path: readonly string[],
  found: Difference[],
): void {
  const work = before.slice();
  after.forEach((value, i) => {
    const at = [...path, String(i)];
    if (i < work.length && isSameList(work[i], value)) return;
    const from = work.findIndex((item, j) => j > i && isSameList(item, value));
    if (from >= 0) {
      found.push({ op: 'move', from: [...path, String(from)], path: at });
      work.splice(i, 0, ...work.splice(from, 1));
    } else if (i >= work.length || after.some((v) => isSameList(v, work[i]))) {
      found.push({ op: 'add', path: at, value });
      work.splice(i, 0, value);
    } else {
      computeDifferences(work[i], value, at, found);
      work[i] = value;
    }
  });
  for (let i = work.length - 1; i >= after.length; i--)
    found.push({ op: 'remove', path: [...path, String(i)] });
}

/** Every difference between two values; equal ones give nothing. */
export function computeDifferences(
  before: unknown,
  after: unknown,
  path: readonly string[] = [],
  found: Difference[] = [],
  seen = new Set<unknown>(),
): Difference[] {
  // A cycle was already compared on the way down.
  if (isEqual(before, after) || seen.has(after)) return found;
  const isList = Array.isArray(before) && Array.isArray(after);
  // Only what is walked into is remembered: two numbers may well be the same.
  if (!isList && (!isEditableObject(before) || !isEditableObject(after))) {
    found.push({ op: 'replace', path, value: after });
    return found;
  }
  seen.add(after);
  if (Array.isArray(before) && Array.isArray(after)) {
    computeListDifferences(before, after, path, found);
    seen.delete(after);
    return found;
  }
  // Runs after each edit: an unchanged key costs no path.
  for (const key of Object.keys(before)) {
    if (!Object.hasOwn(after, key)) {
      found.push({ op: 'remove', path: [...path, key] });
      continue;
    }
    const old = getKey(before, key);
    const now = getKey(after, key);
    if (!Object.is(old, now))
      computeDifferences(old, now, [...path, key], found, seen);
  }
  for (const key of Object.keys(after))
    if (!Object.hasOwn(before, key))
      found.push({
        op: 'add',
        path: [...path, key],
        value: getKey(after, key),
      });
  seen.delete(after);
  return found;
}

/** A value as JSON has it: dates as text, maps as objects, sets as lists. */
function formatJson(value: unknown, seen = new Set<unknown>()): unknown {
  if (value === undefined) return null;
  if (value instanceof Date)
    return Number.isNaN(value.getTime()) ? null : value.toISOString();
  if (typeof value !== 'object' || value === null) return value;
  // JSON has no cycles: the repeat says where it stops.
  if (seen.has(value)) return '[circular]';
  seen.add(value);
  const next = (item: unknown) => formatJson(item, seen);
  let result: unknown = value;
  if (value instanceof Set || Array.isArray(value))
    result = [...(value as Iterable<unknown>)].map(next);
  else if (value instanceof Map || isEditableObject(value))
    result = Object.fromEntries(
      (value instanceof Map
        ? [...(value as Map<unknown, unknown>)]
        : Object.entries(value)
      ).map(([key, item]) => [String(key), next(item)]),
    );
  seen.delete(value);
  return result;
}

const formatPointer = (path: readonly string[]) =>
  path
    .map((key) => `/${key.replaceAll('~', '~0').replaceAll('/', '~1')}`)
    .join('');

/** The differences as an RFC 6902 document. */
export const createJsonPatch = (
  differences: readonly Difference[],
): WarPropertyPatchOperation[] =>
  differences.map(({ op, path, from, value }) => ({
    op,
    path: formatPointer(path),
    ...(from && { from: formatPointer(from) }),
    ...((op === 'add' || op === 'replace') && { value: formatJson(value) }),
  }));

/** The differences as an RFC 7386 merge patch; lists are sent whole. */
export function createMergePatch(
  before: unknown,
  after: unknown,
  seen = new Set<unknown>(),
): unknown {
  if (seen.has(after)) return '[circular]';
  if (!isEditableObject(before) || !isEditableObject(after))
    return formatJson(after);
  const patch: Record<string, unknown> = {};
  seen.add(after);
  for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
    if (isBlockedKey(key)) continue;
    const next = getKey(after, key);
    if (!Object.hasOwn(after, key)) patch[key] = null;
    else if (!isEqual(getKey(before, key), next))
      patch[key] = createMergePatch(getKey(before, key), next, seen);
  }
  seen.delete(after);
  return patch;
}

/** The changed paths, with real keys and numbers for array positions. */
export const createDirtyPaths = (
  differences: readonly Difference[],
): (string | symbol)[][] => differences.map(({ path }) => path.map(resolveKey));
