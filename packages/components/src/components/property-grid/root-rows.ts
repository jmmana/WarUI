/** Which keys a list of descriptors turns into top rows, and where each lives. */
import { getPath, isObjectLike } from './object-path.js';
import type { WarPropertyDescriptor } from './property-grid-types.js';
import type { Parent } from './property-row.js';

export interface Child {
  readonly parent: Parent;
  readonly key: string;
}

/**
 * `style.width` is a property of that name when an object has one, or when
 * there is no `style` object; otherwise it is the path into it.
 */
function createPathChild(parent: Parent, key: string): Child {
  const parts = key.split('.');
  const last = parts.pop()!;
  const literal =
    !parts.length || parent.values.some((object) => Object.hasOwn(object, key));
  if (literal) return { parent, key };
  const values = parent.values.map((object) => getPath(object, parts));
  if (!values.every(isObjectLike)) return { parent, key };
  const descriptor: WarPropertyDescriptor = parent.descriptors![key]!;
  return {
    key: last,
    parent: {
      ...parent,
      path: [...parent.path, ...parts],
      values: values as object[],
      descriptors: { [last]: descriptor },
    },
  };
}

/** The children a list declares, then (with `inferred`) the keys it omits. */
export function getListedChildren(
  parent: Parent,
  listed: readonly string[],
  inferred: readonly string[],
): Child[] {
  const first = new Set(listed.map((key) => key.split('.')[0]));
  const others = inferred.filter(
    (key) => !first.has(key) && !listed.includes(key),
  );
  return [
    ...listed.map((key) => createPathChild(parent, key)),
    ...others.map((key) => ({ parent, key })),
  ];
}
