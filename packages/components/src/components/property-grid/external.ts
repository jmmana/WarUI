/** What was changed outside, as `refresh()` finds it. */
import { isControlled } from './binding.js';
import { computeDifferences } from './diff.js';
import { applyConflictPolicy } from './history-conflict.js';
import {
  createNodeCopy,
  createPublicPath,
  createSnapshot,
  getPath,
  isCopyable,
  isEqual,
} from './object-path.js';
import { getState, type Edit } from './grid-state.js';
import { createWritten } from './property-write.js';
import type { ChangeRecord } from './property-grid-types.js';
import type { GridContext } from './features/grid.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** The objects as the grid last knew them, and the copies they come from. */
interface Known {
  readonly from: readonly object[];
  values: readonly object[];
  /** Writes a controlled host or a store has yet to give back, by path. */
  readonly proposed: Map<string, Edit>;
}

const known = new WeakMap<WarPropertyGrid, Known>();

function getKnown(host: WarPropertyGrid): Known {
  const { baselines } = getState(host);
  let found = known.get(host);
  // Other objects, or `markClean`, start again from the clean copies.
  if (found?.from !== baselines)
    known.set(
      host,
      (found = { from: baselines, values: baselines, proposed: new Map() }),
    );
  return found;
}

const createCopy = <T>(value: T): T =>
  createSnapshot(value, isCopyable, createNodeCopy);

/** The known copies with the edits written. */
function updateValues(
  host: WarPropertyGrid,
  found: Known,
  edits: readonly Edit[],
): void {
  try {
    found.values = found.values.map((value, i) =>
      createWritten(value, edits, i, false, false),
    );
  } catch {
    // A copy that cannot take the write is taken again.
    found.values = getState(host).targets.map((one) => createCopy(one));
  }
}

/**
 * What the grid writes is no news. A host that owns the values may refuse it,
 * so there it is known only once the object holds it.
 */
export function updateKnown(
  host: WarPropertyGrid,
  edits: readonly Edit[],
): void {
  const found = getKnown(host);
  const copies = edits.map((edit) => ({
    ...edit,
    after: edit.after.map((value) => createCopy(value)),
  }));
  if (host.store || isControlled(host))
    for (const edit of copies)
      found.proposed.set(JSON.stringify(edit.path), edit);
  else updateValues(host, found, copies);
}

/** Takes into the known copies the writes the host has given back. */
function updateProposed(host: WarPropertyGrid, found: Known): void {
  const { targets } = getState(host);
  for (const [id, edit] of found.proposed) {
    const isTaken = targets.every(
      (target, i) =>
        edit.skip?.[i] || isEqual(getPath(target, edit.path), edit.after[i]),
    );
    if (!isTaken) continue;
    updateValues(host, found, [edit]);
    found.proposed.delete(id);
  }
}

/** After the clean copies moved: what is there now is already known. */
export function updateRebased(host: WarPropertyGrid): void {
  getKnown(host).values = getState(host).targets.map((one) => createCopy(one));
}

/** The paths below `keys` that hold something else now, by object. */
function computeChanged(
  host: WarPropertyGrid,
  keys: readonly string[],
): { path: readonly string[]; index: number; prev: unknown }[] {
  const found = getKnown(host);
  updateProposed(host, found);
  return getState(host).targets.flatMap((target, index) =>
    computeDifferences(found.values[index], target)
      .filter(({ path }) => keys.every((key, i) => path[i] === key))
      .map(({ path }) => ({
        path,
        index,
        prev: getPath(found.values[index], path),
      })),
  );
}

/** Says each change and applies `history.onExternalConflict`. */
export function handleExternal(
  host: WarPropertyGrid,
  keys: readonly string[],
): void {
  const changed = computeChanged(host, keys);
  if (!changed.length) return;
  const state = getState(host);
  const { targets } = state;
  getKnown(host).values = targets.map((one) => createCopy(one));
  const context = (
    host as unknown as { createContext(): GridContext }
  ).createContext();
  for (const { path, index, prev } of changed) {
    const object = targets[index]!;
    const record: ChangeRecord = {
      path: createPublicPath(object, path),
      prev,
      next: getPath(object, path),
      source: 'external',
      root: object,
      changeOrigin: 'external',
      ...(targets.length > 1 && { target: index }),
    };
    host.onPropertyChange?.(record);
    context.emit('value-change', {
      value: targets.length > 1 ? targets : object,
      path: record.path,
      key: path.join('.'),
      source: 'external',
      targets: [...targets],
      oldValue: prev,
      newValue: record.next,
      records: [record],
    });
  }
  applyConflictPolicy(
    host,
    changed.map(({ path }) => path),
  );
}
