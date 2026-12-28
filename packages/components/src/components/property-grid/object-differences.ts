/** What differs with several edited objects: each against its own clean copy. */
import {
  computeDifferences,
  createDirtyPaths,
  createMergePatch,
  type Difference,
} from './diff.js';
import { hasComparers, isDifferent } from './compare.js';
import { getState } from './grid-state.js';
import {
  getPath,
  isBlockedKey,
  isEditableObject,
  isObjectLike,
} from './object-path.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** One difference, and the object it was found in. */
export interface ObjectDifference extends Difference {
  readonly object: number;
}

/** A key that came or went counts; else its values decide. */
function isCountedPath(
  host: WarPropertyGrid,
  pair: readonly [object, object],
  path: readonly string[],
): boolean {
  const [had, has] = pair.map((object) => {
    const parent = getPath(object, path.slice(0, -1));
    return isObjectLike(parent) && Object.hasOwn(parent, path.at(-1)!);
  });
  return had !== has || isDifferent(host, pair, path);
}

/** What differs from the clean copy of one object and counts as a change. */
function getCountedOfObject(
  host: WarPropertyGrid,
  index: number,
): Difference[] {
  const { targets, baselines } = getState(host);
  const pair = [baselines[index]!, targets[index]!] as const;
  const found = computeDifferences(...pair);
  return hasComparers(host)
    ? found.filter(({ path }) => isCountedPath(host, pair, path))
    : found;
}

/** A list is given whole, so it is taken from one object only. */
function getUnit(root: unknown, path: readonly string[]): readonly string[] {
  const at = path.findIndex((_, end) =>
    Array.isArray(getPath(root, path.slice(0, end))),
  );
  return at < 0 ? path : path.slice(0, at);
}

/**
 * The differences of all objects: at each path those of the first object that
 * differs there. An unchanged object costs one comparison.
 */
export function getJoinedDifferences(
  host: WarPropertyGrid,
  find: (index: number) => readonly Difference[],
): ObjectDifference[] {
  const { targets } = getState(host);
  const taken = new Set<string>();
  return targets.flatMap((target, object) => {
    const found = find(object).map((one) => ({ ...one, object }));
    if (targets.length < 2) return found;
    const units = found.map((one) => getUnit(target, one.path));
    // Looked up before adding: one object may name a path twice.
    const free = found.filter(
      (_, i) =>
        !units[i]!.some((__, end) =>
          taken.has(JSON.stringify(units[i]!.slice(0, end + 1))),
        ),
    );
    for (const unit of units) taken.add(JSON.stringify(unit));
    return free;
  });
}

/** What differs from the clean copies and counts as a change. */
export const getCountedDifferences = (
  host: WarPropertyGrid,
): ObjectDifference[] =>
  getJoinedDifferences(host, (index) => getCountedOfObject(host, index));

/** The paths that count as changed in one object. */
export const getObjectPaths = (host: WarPropertyGrid, index: number) =>
  createDirtyPaths(getCountedOfObject(host, index));

/** The paths that count as changed in any object, each once. */
export function getCountedPaths(host: WarPropertyGrid): (string | symbol)[][] {
  const { targets } = getState(host);
  if (targets.length === 1) return getObjectPaths(host, 0);
  const found = new Map<string, (string | symbol)[]>();
  targets.forEach((_, i) => {
    for (const path of getObjectPaths(host, i))
      found.set(path.map(String).join('\n'), path);
  });
  return [...found.values()];
}

/** Adds what `from` says and `into` does not. */
function setMissing(
  into: Record<string, unknown>,
  from: Record<string, unknown>,
): void {
  for (const [key, value] of Object.entries(from)) {
    // Keys come from data: these would reach a prototype.
    if (isBlockedKey(key)) continue;
    const held = into[key];
    if (!Object.hasOwn(into, key)) into[key] = value;
    else if (isEditableObject(held) && isEditableObject(value))
      setMissing(
        held as Record<string, unknown>,
        value as Record<string, unknown>,
      );
  }
}

/** One merge patch for all objects; the first to change a key names it. */
export function createJoinedPatch(host: WarPropertyGrid): unknown {
  const { targets, baselines } = getState(host);
  const [first, ...others] = targets.map((target, i) =>
    createMergePatch(baselines[i], target),
  );
  for (const patch of others)
    setMissing(
      first as Record<string, unknown>,
      patch as Record<string, unknown>,
    );
  return first;
}
