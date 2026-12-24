/** Dirty state, diffs, and telling the host when states flip. */
import { closeStaleGroup } from './history.js';
import { emitHistory } from './history-events.js';
import { applyHistoryLimit } from './history-limit.js';
import { closeMerge } from './history-merge.js';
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

/**
 * True when an edited object differs from its clean copy, or the history is
 * not where it was at the last save.
 */
export function isDirty(host: WarPropertyGrid): boolean {
  const { targets, baselines, saved, past } = getState(host);
  if (saved && (saved.isLost || saved.step !== past.at(-1))) return true;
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
  // Comparing values from here on: a save point ends.
  state.saved = undefined;
  host.requestUpdate();
}

/** From now on `isDirty` also follows the place in the history. */
export function setSavePoint(host: WarPropertyGrid): void {
  // Later edits make steps of their own, not part of the saved one.
  closeMerge(host);
  const state = getState(host);
  state.saved = { step: state.past.at(-1) };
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
  // A runtime limit trims here; other objects or `history: false` empty them.
  const trimmed = applyHistoryLimit(host);
  // Comparing reads every property: a proxy is left alone unless one asks.
  const isAsked = !host.proxyMode || host.onDirtyChange || state.saved;
  const dirty = isAsked ? isDirty(host) : told.dirty;
  if (told.dirty !== dirty) {
    told.dirty = dirty;
    host.onDirtyChange?.(dirty);
    host.dispatchEvent(
      new CustomEvent('war-dirty-change', {
        detail: { dirty },
        bubbles: true,
        composed: true,
      }),
    );
  }
  const counts = `${state.past.length},${state.future.length}`;
  if (trimmed) emitHistory(host, 'evict');
  else if (told.history !== counts) emitHistory(host, 'clear');
}
