/** RFC 6902 operations on a copy of the edited object. */
import { parsePath, isEqual, isObjectLike } from './object-path.js';
import { createNodeCopy, createSnapshot, isCopyable } from './object-path.js';
import { isEditableObject } from '../../base/object-path.js';

interface Operation {
  readonly op?: unknown;
  readonly path?: unknown;
  readonly from?: unknown;
  readonly value?: unknown;
}

/** A node of the draft and the key in it that a pointer names. */
interface Place {
  readonly node: Record<string, unknown>;
  readonly key: string;
}

const createCopyOf = (value: unknown) =>
  createSnapshot(value, isCopyable, createNodeCopy);

/** JSON has no dates, maps or sets: they come back as what was there. */
function createRevived(current: unknown, value: unknown): unknown {
  if (current instanceof Date && typeof value === 'string')
    return new Date(value);
  if (current instanceof Set && Array.isArray(value)) return new Set(value);
  if (current instanceof Map && isEditableObject(value))
    return new Map(Object.entries(value));
  return createCopyOf(value);
}

function getPlace(root: object, pointer: unknown): Place | undefined {
  if (typeof pointer !== 'string') return undefined;
  const keys = parsePath(pointer, 'jsonPointer');
  if (!keys) return undefined;
  let node: unknown = root;
  for (const key of keys.slice(0, -1))
    node =
      isObjectLike(node) && Object.hasOwn(node, key)
        ? (node as Record<string, unknown>)[key]
        : undefined;
  return isObjectLike(node)
    ? { node: node as Record<string, unknown>, key: keys.at(-1)! }
    : undefined;
}

/** A list place is a whole number up to its length, or `-` to add. */
function getIndex(list: unknown[], key: string, isAdded: boolean): number {
  if (isAdded && key === '-') return list.length;
  const at = /^(0|[1-9]\d*)$/.test(key) ? Number(key) : -1;
  return at < list.length + Number(isAdded) ? at : -1;
}

const hasPlace = ({ node, key }: Place): boolean =>
  Array.isArray(node)
    ? getIndex(node, key, false) >= 0
    : Object.hasOwn(node, key);

function applyRemove({ node, key }: Place): void {
  if (Array.isArray(node)) node.splice(Number(key), 1);
  else Reflect.deleteProperty(node, key);
}

/** Adds a key, or inserts into a list; false for a place that is not there. */
function applyAdd({ node, key }: Place, value: unknown): boolean {
  if (!Array.isArray(node)) {
    node[key] = value;
    return true;
  }
  const at = getIndex(node, key, true);
  if (at >= 0) node.splice(at, 0, value);
  return at >= 0;
}

/** `move` and `copy`: what is at `from` also ends up at `path`. */
function applyFrom(root: object, { op, path, from }: Operation): boolean {
  const source = getPlace(root, from);
  if (!source || !hasPlace(source)) return false;
  const value = createCopyOf(source.node[source.key]);
  if (op === 'move') applyRemove(source);
  const place = getPlace(root, path);
  return !!place && applyAdd(place, value);
}

const isBroken = (value: unknown) =>
  value instanceof Date && Number.isNaN(value.getTime());

/** One operation; false when it does not fit the draft. */
function applyOperation(root: object, operation: Operation): boolean {
  const { op, path, value } = operation;
  if (op === 'move' || op === 'copy') return applyFrom(root, operation);
  const place = getPlace(root, path);
  if (!place) return false;
  const there = hasPlace(place);
  const current = there ? place.node[place.key] : undefined;
  const given = createRevived(current, value);
  // Text that is not a date is refused, not kept as an invalid one.
  if (op !== 'remove' && isBroken(given)) return false;
  if (op === 'add') return applyAdd(place, given);
  if (!there) return false;
  if (op === 'test') return isEqual(current, given);
  if (op !== 'remove' && op !== 'replace') return false;
  if (op === 'remove') applyRemove(place);
  else place.node[place.key] = given;
  return true;
}

/**
 * Applies the operations to the draft, in order. Answers the path of the
 * first one that does not fit, or nothing.
 */
export function createDraft(
  draft: object,
  operations: readonly unknown[],
): string | undefined {
  for (const operation of operations) {
    const given = (operation ?? {}) as Operation;
    if (!applyOperation(draft, given)) return String(given.path);
  }
  return undefined;
}

/** A sparse object as operations; `null` takes a key away. */
export function getMergeOperations(
  current: unknown,
  patch: unknown,
  pointer = '',
): Operation[] {
  if (!isEditableObject(patch)) return [{ op: 'replace', path: pointer }];
  return Object.entries(patch).flatMap(([key, value]) => {
    const path = `${pointer}/${key.replaceAll('~', '~0').replaceAll('/', '~1')}`;
    const there = isObjectLike(current) && Object.hasOwn(current, key);
    const old = there ? (current as Record<string, unknown>)[key] : undefined;
    if (value === null) return there ? [{ op: 'remove', path }] : [];
    if (isEditableObject(value) && isEditableObject(old))
      return getMergeOperations(old, value, path);
    // In a list `add` inserts: an item that is there is replaced.
    const op = there && Array.isArray(current) ? 'replace' : 'add';
    return [{ op, path, value }];
  });
}
