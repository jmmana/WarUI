/** What the history keeps: nothing when off, else up to `history.limit`. */
import { devWarn } from '../../base/dev-warn.js';
import { getState } from './grid-state.js';
import { emitHistory } from './history-events.js';
import { applyStackRemoval } from './history-owners.js';
import { getHistoryOptions, hasHistory } from './history-options.js';
import type { WarPropertyGrid } from './war-property-grid.js';

const LIMIT = 100;

const warned = new WeakMap<WarPropertyGrid, number>();

/** The steps to keep; 0 means all of them. */
function getHistoryLimit(host: WarPropertyGrid): number {
  const { limit } = getHistoryOptions(host);
  if (limit === undefined) return LIMIT;
  if (limit === Infinity || limit === 0) return Infinity;
  if (Number.isInteger(limit) && limit > 0) return limit;
  if (!Object.is(warned.get(host), limit)) {
    warned.set(host, limit);
    devWarn(host.localName, `history.limit ${limit} is not a count of steps.`);
  }
  return LIMIT;
}

/**
 * Clears the steps of a history that is off. Else drops those over the limit,
 * the oldest first and then the furthest redo, and says how many.
 */
export function applyHistoryLimit(host: WarPropertyGrid): boolean {
  const state = getState(host);
  if (!hasHistory(host)) {
    state.past = [];
    state.future = [];
    state.saved = undefined;
    applyStackRemoval(host);
    return false;
  }
  const count = state.past.length + state.future.length - getHistoryLimit(host);
  if (!(count > 0)) return false;
  const older = Math.min(count, state.past.length);
  // Saved before the first step: that place is gone with it.
  if (older && state.saved && !state.saved.step) state.saved = { isLost: true };
  state.past = state.past.slice(older);
  state.future = state.future.slice(count - older);
  host.dispatchEvent(
    new CustomEvent('war-history-evicted', {
      detail: { count, past: state.past.length, future: state.future.length },
      bubbles: true,
      composed: true,
    }),
  );
  return true;
}

/** The steps held, to undo and to redo. */
export function getHistoryLength(host: WarPropertyGrid): number {
  if (applyHistoryLimit(host)) emitHistory(host, 'evict');
  const { past, future } = getState(host);
  return past.length + future.length;
}
