/** What differs from the clean copy, as paths, JSON Patch or a merge patch. */
import { getKey, isEditableObject, isEqual, resolveKey } from './object-path.js';
import type { WarPropertyPatchOperation } from './property-grid-types.js';

/** One difference, by keys from the root. */
export interface Difference {
  readonly op: 'add' | 'remove' | 'replace' | 'move';
  readonly path: readonly string[];
  readonly from?: readonly string[];
  readonly value?: unknown;
}

const sameList = (a: unknown, b: unknown) => isEqual(a, b);

/** Removes, adds and moves that turn one list into the other, in order. */
function findListDifferences(
  before: readonly unknown[],
  after: readonly unknown[],
  path: readonly string[],
  found: Difference[],
): void {
  const work = before.slice();
  after.forEach((value, i) => {
    const at = [...path, String(i)];
    if (i < work.length && sameList(work[i], value)) return;
    const from = work.findIndex((item, j) => j > i && sameList(item, value));
    if (from >= 0) {
      found.push({ op: 'move', from: [...path, String(from)], path: at });
      work.splice(i, 0, ...work.splice(from, 1));
    } else if (i >= work.length || after.some((v) => sameList(v, work[i]))) {
      found.push({ op: 'add', path: at, value });
      work.splice(i, 0, value);
    } else {
      findDifferences(work[i], value, at, found);
      work[i] = value;
    }
  });
  for (let i = work.length - 1; i >= after.length; i--)
    found.push({ op: 'remove', path: [...path, String(i)] });
}

/** Every difference between two values; equal ones give nothing. */
export function findDifferences(
  before: unknown,
  after: unknown,
  path: readonly string[] = [],
  found: Difference[] = [],
): Difference[] {
  if (isEqual(before, after)) return found;
  if (Array.isArray(before) && Array.isArray(after)) {
    findListDifferences(before, after, path, found);
    return found;
  }
  if (!isEditableObject(before) || !isEditableObject(after)) {
    found.push({ op: 'replace', path, value: after });
    return found;
  }
  for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
    const next = [...path, key];
    if (!Object.hasOwn(after, key)) found.push({ op: 'remove', path: next });
    else if (!Object.hasOwn(before, key))
      found.push({ op: 'add', path: next, value: getKey(after, key) });
    else findDifferences(getKey(before, key), getKey(after, key), next, found);
  }
  return found;
}

/** A value as JSON has it: dates as text, maps as objects, sets as lists. */
function formatJson(value: unknown): unknown {
  if (value === undefined) return null;
  if (value instanceof Date)
    return Number.isNaN(value.getTime()) ? null : value.toISOString();
  if (value instanceof Map)
    return formatJson(Object.fromEntries(value as Map<string, unknown>));
  if (value instanceof Set) return [...value].map(formatJson);
  if (Array.isArray(value)) return value.map(formatJson);
  if (!isEditableObject(value)) return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [key, formatJson(item)]),
  );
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
export function createMergePatch(before: unknown, after: unknown): unknown {
  if (!isEditableObject(before) || !isEditableObject(after))
    return formatJson(after);
  const patch: Record<string, unknown> = {};
  for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
    const next = getKey(after, key);
    if (!Object.hasOwn(after, key)) patch[key] = null;
    else if (!isEqual(getKey(before, key), next))
      patch[key] = createMergePatch(getKey(before, key), next);
  }
  return patch;
}

/** The changed paths, with real keys and numbers for array positions. */
export const createDirtyPaths = (
  differences: readonly Difference[],
): (string | symbol)[][] =>
  differences.map(({ path }) => path.map(resolveKey));
