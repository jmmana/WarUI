/** Taking a key away, and knowing when a write adds one. */
import type { Edit } from './grid-state.js';
import { getPath } from './object-path.js';
import type { GridContext } from './features/grid.js';

/** Why `key` cannot be taken away from its holders; empty when it can. */
export function getRefusal(
  { host }: GridContext,
  holders: readonly object[],
  key: string,
): string {
  if (host.store) return 'A store cannot remove a property.';
  const fixed = holders.some(
    (holder) =>
      Object.getOwnPropertyDescriptor(holder, key)?.configurable === false,
  );
  return fixed ? `"${key}" cannot be deleted.` : '';
}

/** The edit that takes the key away from the objects that have it. */
export function createRemovalEdit(
  targets: readonly object[],
  path: readonly string[],
): Edit {
  const at = path.slice(0, -1);
  return {
    path,
    before: targets.map((target) => getPath(target, path)),
    after: targets.map(() => undefined),
    skip: targets.map((target) => {
      const holder = (at.length ? getPath(target, at) : target) as object;
      return !Object.hasOwn(holder ?? {}, path.at(-1)!);
    }),
    removed: true,
  };
}

/** True when writing the path gives a plain object a key it did not have. */
export function isNewKey(target: object, path: readonly string[]): boolean {
  const parent = getPath(target, path.slice(0, -1));
  if (typeof parent !== 'object' || parent === null) return false;
  if (Array.isArray(parent)) return false;
  if (parent instanceof Map || parent instanceof Set) return false;
  return !(path.at(-1)! in parent);
}
