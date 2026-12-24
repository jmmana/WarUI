/** Dirty state, diffs, and telling the host when states flip. */
import { closeStaleGroup } from './history.js';
import { emitHistory } from './history-events.js';
import { applyHistoryLimit } from './history-limit.js';
import { getState } from './grid-state.js';
import {
  createSnapshot,
  createNodeCopy,
  isCopyable,
  isEqual,
} from './object-path.js';
import {
  createDirtyPaths,
  createJsonPatch,
  createMergePatch,
  computeDifferences,
} from './diff.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** True when an edited object differs from its clean copy. */
export function isDirty(host: WarPropertyGrid): boolean {
  const { targets, baselines } = getState(host);
  return targets.some((target, i) => !isEqual(target, baselines[i]));
}

/** How many edits wait for `apply()`. */
export const getPendingCount = (host: WarPropertyGrid): number =>
  getState(host).pending.size;

/** What differs in the (first) edited object. */
const computeDirty = (host: WarPropertyGrid) => {
  const { targets, baselines } = getState(host);
  return computeDifferences(baselines[0], targets[0]);
};

/** The paths that differ from the clean copy. */
export const getDirtyPaths = (host: WarPropertyGrid) =>
  createDirtyPaths(computeDirty(host));

/** The differences in the asked format. */
export function getDiff(
  host: WarPropertyGrid,
  format: 'paths' | 'jsonPatch' | 'mergePatch' = 'paths',
): unknown {
  if (format === 'paths') return getDirtyPaths(host);
  if (format === 'jsonPatch') return createJsonPatch(computeDirty(host));
  const { targets, baselines } = getState(host);
  return createMergePatch(baselines[0], targets[0]);
}

/** Takes the objects as they are now as the clean ones. */
export function updateBaseline(host: WarPropertyGrid): void {
  const state = getState(host);
  state.baselines = state.targets.map((target) =>
    createSnapshot(target, isCopyable, createNodeCopy),
  );
  host.requestUpdate();
}

/** Calls the `on…Change` of what flipped since the last render. */
export function emitReports(host: WarPropertyGrid): void {
  closeStaleGroup(host);
  const state = getState(host);
  const { told } = state;
  const pending = state.pending.size > 0;
  if (told.pending !== pending) {
    told.pending = pending;
    host.onPendingChange?.(pending);
  }
  const dirty = host.onDirtyChange ? isDirty(host) : told.dirty;
  if (told.dirty !== dirty) {
    told.dirty = dirty;
    host.onDirtyChange?.(dirty);
  }
  // A runtime limit trims here; other objects or `history: false` empty them.
  const trimmed = applyHistoryLimit(host);
  const counts = `${state.past.length},${state.future.length}`;
  if (trimmed) emitHistory(host, 'evict');
  else if (told.history !== counts) emitHistory(host, 'clear');
}
