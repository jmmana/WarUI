/** What was changed outside, as `refresh()` finds it. */
import { computeDifferences } from './diff.js';
import { applyConflictPolicy } from './history-conflict.js';
import {
  createNodeCopy,
  createPublicPath,
  createSnapshot,
  getPath,
  isCopyable,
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
}

const known = new WeakMap<WarPropertyGrid, Known>();

function getKnown(host: WarPropertyGrid): Known {
  const { baselines } = getState(host);
  let found = known.get(host);
  // Other objects, or `markClean`, start again from the clean copies.
  if (found?.from !== baselines)
    known.set(host, (found = { from: baselines, values: baselines }));
  return found;
}

const createCopy = <T>(value: T): T =>
  createSnapshot(value, isCopyable, createNodeCopy);

/** What the grid writes is no news. */
export function updateKnown(
  host: WarPropertyGrid,
  edits: readonly Edit[],
): void {
  const found = getKnown(host);
  const copies = edits.map((edit) => ({
    ...edit,
    after: edit.after.map((value) => createCopy(value)),
  }));
  try {
    found.values = found.values.map((value, i) =>
      createWritten(value, copies, i, false, false),
    );
  } catch {
    // A copy that cannot take the write is taken again.
    found.values = getState(host).targets.map((one) => createCopy(one));
  }
}

/** The paths below `keys` that hold something else now, by object. */
function computeChanged(
  host: WarPropertyGrid,
  keys: readonly string[],
): { path: readonly string[]; index: number; prev: unknown }[] {
  const found = getKnown(host);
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
