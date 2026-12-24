/**
 * Changes made outside the grid: when rows read again, and what happens to the
 * text being typed when its value changes underneath.
 */
import { getRegion } from './binding.js';
import { handleExternal } from './external.js';
import { createPublicPath, parsePath } from './object-path.js';
import type { PropertyRow } from './property-row.js';
import { formatScalar } from './property-infer.js';
import { getRowId, getState } from './grid-state.js';
import type { WarPropertyConflict } from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** True when rows keep what they read until `refresh()` or the interval. */
export const isHeld = (host: WarPropertyGrid): boolean =>
  host.autoRefresh !== 'reference' || host.proxyMode === 'snapshot';

/** Reads again everything, or the subtree of one path. */
export function updateFromSource(
  host: WarPropertyGrid,
  path?: string | readonly (string | number)[],
): void {
  const state = getState(host);
  const keys = path === undefined ? [] : parsePath(path, host.pathSyntax);
  if (!keys) return;
  const prefix = keys.length ? getRowId(keys).slice(0, -1) : '';
  for (const id of state.sent.keys())
    if (id.startsWith(prefix)) state.sent.delete(id);
  state.nodes.clear();
  state.computed.clear();
  handleExternal(host, keys);
  host.requestUpdate();
}

/** Calls `refresh()` every `refreshIntervalMs` while `autoRefresh` is `interval`. */
export function createRefreshTimer(host: WarPropertyGrid) {
  let timer: ReturnType<typeof setInterval> | undefined;
  let every = 0;
  const stop = () => {
    clearInterval(timer);
    every = 0;
  };
  const sync = () => {
    const wanted =
      host.autoRefresh === 'interval' && host.isConnected
        ? Math.max(50, host.refreshIntervalMs)
        : 0;
    if (wanted === every) return;
    stop();
    every = wanted;
    if (wanted) timer = setInterval(() => updateFromSource(host), wanted);
  };
  return { sync, stop };
}

/**
 * Called for the row being typed in, when the value it was opened with is no
 * longer the stored one.
 */
export function resolveOutsideEdit(
  host: WarPropertyGrid,
  row: PropertyRow,
  news: (value: string) => string,
): WarPropertyConflict | undefined {
  const state = getState(host);
  const { editing, typing } = state;
  const { id, path, value: theirs } = row;
  if (editing?.id !== id) return undefined;
  if (!typing) {
    const last = state.seen?.id === id ? state.seen.value : editing.value;
    state.seen = { id, value: theirs };
    if (!Object.is(theirs, last) && typeof theirs !== 'object')
      getRegion(host).announce(news(formatScalar(theirs)));
    return undefined;
  }
  if (Object.is(theirs, editing.value)) return undefined;
  const mine = (typing as HTMLInputElement).value;
  const conflict = {
    path: createPublicPath(state.targets[0], path),
    mine,
    theirs,
  };
  // One report per outside value.
  if (!Object.is(state.conflict?.theirs, theirs)) {
    state.conflict = { id, theirs };
    queueMicrotask(() => host.onConflict?.(conflict));
    getRegion(host).announce(news(formatScalar(theirs)));
  }
  if (host.conflictPolicy === 'takeExternal') {
    state.typing = undefined;
    state.editing = { id, value: theirs };
    return undefined;
  }
  return host.conflictPolicy === 'prompt' ? conflict : undefined;
}

/** The answer to a prompt: keep the typed text, or take the outside value. */
export function resolveConflict(
  host: WarPropertyGrid,
  takeTheirs: boolean,
): void {
  const state = getState(host);
  if (!state.conflict) return;
  const { id, theirs } = state.conflict;
  if (takeTheirs) state.typing = undefined;
  state.editing = { id, value: theirs };
  state.conflict = undefined;
  host.requestUpdate();
}
