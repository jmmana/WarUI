/** Declared defaults and per-property dirty state: what differs, and from what. */
import { getDefault } from './constraints.js';
import { getRowId, getState } from './grid-state.js';
import {
  createNodeCopy,
  createSnapshot,
  formatPath,
  isCopyable,
  isEqual,
  parsePath,
} from './object-path.js';
import { getHostDescriptors, getPathDescriptor } from './host-descriptors.js';
import { isFiltering } from './modified-filter.js';
import { getAllRows } from './features/grid.js';
import type { PropertyRow } from './property-rows.js';
import type { WarPropertyDescriptor } from './property-descriptor-types.js';
import type { WarPropertyPath } from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/**
 * True when the descriptor declares a default: it has the `defaultValue` key,
 * even set to `undefined`. `hasDefault` says it either way.
 */
export const hasDeclaredDefault = (
  descriptor: WarPropertyDescriptor,
): boolean => descriptor.hasDefault ?? 'defaultValue' in descriptor;

/** True when `value` is not the declared default; false without one. */
export function isNonDefaultValue(
  descriptor: WarPropertyDescriptor,
  value: unknown,
): boolean {
  if (!hasDeclaredDefault(descriptor)) return false;
  const given = getDefault(descriptor);
  if (descriptor.isDefault) return !descriptor.isDefault(value, given);
  return !isEqual(value, given);
}

/** True when `markDirty` marked the row or one below it. */
export const isMarked = (host: WarPropertyGrid, id: string): boolean => {
  const { marked } = getState(host);
  // Asked once per row: with no marks, build nothing.
  if (!marked.size) return false;
  const below = `${id.slice(0, -1)},`;
  return [...marked].some((mark) => mark === id || mark.startsWith(below));
};

/** The row at a path, as the grid would draw it; undefined before that. */
function getPathRow(
  host: WarPropertyGrid,
  path: string | WarPropertyPath,
): PropertyRow | undefined {
  const { context } = getState(host);
  const keys = parsePath(path, host.pathSyntax);
  if (!context || !keys) return undefined;
  const id = getRowId(keys);
  return getAllRows(context).find((row) => row.id === id);
}

/** The descriptor of a path, also of one that has no row. */
function getDeclared(
  host: WarPropertyGrid,
  path: string | WarPropertyPath,
): WarPropertyDescriptor | undefined {
  const keys = parsePath(path, host.pathSyntax);
  if (!keys || !getState(host).context) return undefined;
  return getPathRow(host, path)?.descriptor ?? getPathDescriptor(host, keys);
}

/** True when the property declares a default. */
export function hasDefault(
  host: WarPropertyGrid,
  path: string | WarPropertyPath,
): boolean {
  const descriptor = getDeclared(host, path);
  return descriptor !== undefined && hasDeclaredDefault(descriptor);
}

/** A copy of the declared default; undefined without one. */
export function getDefaultValue(
  host: WarPropertyGrid,
  path: string | WarPropertyPath,
): unknown {
  const descriptor = getDeclared(host, path);
  if (!descriptor || !hasDeclaredDefault(descriptor)) return undefined;
  return createSnapshot(getDefault(descriptor), isCopyable, createNodeCopy);
}

/**
 * True when the value is not the declared default: on any of several objects,
 * or with `mode: 'all'` on every one.
 */
export function isNonDefault(
  host: WarPropertyGrid,
  path: string | WarPropertyPath,
  options?: { readonly mode?: 'any' | 'all' },
): boolean {
  const row = getPathRow(host, path);
  if (!row?.nonDefault) return false;
  if (options?.mode !== 'all' || row.modifiedOn === undefined) return true;
  return row.modifiedOn === getState(host).targets.length;
}

/** The rows of the last draw, when nothing was closed or searched out. */
export function getDrawnRows(host: WarPropertyGrid) {
  const { drawn } = getState(host);
  const isAll =
    !host.search.trim() &&
    !isFiltering(host) &&
    drawn?.every((row) =>
      row.kind === 'category' ? row.expanded : !row.expandable || row.expanded,
    );
  return isAll ? drawn : undefined;
}

/**
 * The paths of the rows that are not at their default, sorted. `drawn` saves
 * working the rows out again, and is only current right after a draw.
 */
export function getNonDefaultKeys(
  host: WarPropertyGrid,
  drawn?: ReturnType<typeof getDrawnRows>,
): string[][] {
  const { context } = getState(host);
  if (!context) return [];
  return (drawn ?? getAllRows(context))
    .filter((row) => row.kind === 'property' && row.nonDefault && !row.hidden)
    .map((row) => [...(row as PropertyRow).path])
    .sort(getKeyOrder);
}

/** Orders paths by their dot text, the same in every locale. */
export function getKeyOrder(
  first: readonly (string | symbol)[],
  second: readonly (string | symbol)[],
): number {
  const a = first.map(String).join('.');
  const b = second.map(String).join('.');
  return a < b ? -1 : Number(a > b);
}

/** Paths as dot text, `[0]` for list places. */
export const formatDotPaths = (
  paths: readonly (readonly (string | symbol)[])[],
): string[] => paths.map((path) => formatPath(path.map(String), 'dot'));

/** True when the descriptor, or one below it, declares a default. */
function hasDefaultBelow(descriptor: WarPropertyDescriptor): boolean {
  if (hasDeclaredDefault(descriptor)) return true;
  // Read on every render, for every property: build nothing for a leaf.
  const { properties, items, itemDescriptor } = descriptor;
  return (
    (!!properties && Object.values(properties).some(hasDefaultBelow)) ||
    (!!items && hasDefaultBelow(items)) ||
    (!!itemDescriptor && hasDefaultBelow(itemDescriptor))
  );
}

/** True when a descriptor of the element may declare a default. */
export function hasAnyDefault(host: WarPropertyGrid): boolean {
  try {
    const { map } = getHostDescriptors(host);
    return Object.values(map ?? {}).some(hasDefaultBelow);
  } catch {
    // A revoked proxy: nothing can be read, and the grid already says so.
    return false;
  }
}
