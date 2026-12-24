/** `undo` and `redo`: in their turn, and after the app accepted the write. */
import { applySend, hasSetter } from './async-write.js';
import { createTurn, isBusy, isQueueing } from './async-queue.js';
import { getState, type Edit } from './grid-state.js';
import {
  applyWrite,
  canStep,
  createReverseStep,
  isOutdated,
} from './history.js';
import { applyAdapter, getAdapter } from './history-adapter.js';
import {
  applyRevalidation,
  emitAnnouncement,
  getMessages,
} from './history-announce.js';
import { createExpanded } from './history-collections.js';
import { isAllowed } from './history-conflict.js';
import { emitHistory } from './history-events.js';
import { closeMerge } from './history-merge.js';
import { getHistoryOptions, hasHistory } from './history-options.js';
import { getAwayOwner } from './history-owners.js';
import { getRevealPath, handleReveal } from './history-reveal.js';
import type { GridContext } from './features/grid.js';

type Direction = 'undo' | 'redo';

/** Writes the next step here and moves it to the other list. */
function applyNext(context: GridContext, direction: Direction): boolean {
  const { host } = context;
  const state = getState(host);
  const undo = direction === 'undo';
  const edits = (undo ? state.past : state.future).at(-1)!;
  const owner = getAwayOwner(host, edits);
  closeMerge(host);
  state.drafts.clear();
  const before = getMessages(context);
  const done = applyWrite(context, edits, owner, direction);
  if (done === false) return false;
  (undo ? state.past : state.future).pop();
  host.requestUpdate();
  if (done) (undo ? state.future : state.past).push(edits);
  emitHistory(host, direction);
  if (!done) return false;
  const errors = owner ? [] : applyRevalidation(context, [edits], before);
  emitAnnouncement(context, direction, direction, [edits], errors);
  if (!owner) void handleReveal(context, getRevealPath(edits, undo));
  return true;
}

/**
 * Sends what a step writes to the app; true when there is nothing to send or
 * it was all accepted. A step the data no longer fits is not sent.
 */
export async function applyRemote(
  context: GridContext,
  edits: readonly Edit[],
  direction: Direction,
): Promise<boolean> {
  const { host } = context;
  const state = getState(host);
  const undo = direction === 'undo';
  const { targets } = getAwayOwner(host, edits) ?? state;
  if (isOutdated(targets[0], edits, undo)) return true;
  const ordered = undo ? createReverseStep(edits) : edits;
  const expanded = createExpanded(targets, ordered);
  if (!expanded) return true;
  return applySend(context, state, targets, expanded, direction);
}

/** Takes the next step: at once, or once the app accepted it. */
export function applyStepNow(
  context: GridContext,
  direction: Direction,
): boolean | Promise<boolean> {
  const { host } = context;
  const state = getState(host);
  if (!canStep(host, direction)) {
    if (hasHistory(host) && !state.batch && !state.transaction)
      emitAnnouncement(context, 'empty', direction);
    return false;
  }
  if (getAdapter(host)) return applyAdapter(host, direction);
  const list = direction === 'undo' ? state.past : state.future;
  const edits = list.at(-1)!;
  if (!isAllowed(context, [edits], direction)) return false;
  if (!hasSetter(host, edits)) return applyNext(context, direction);
  return applyRemote(context, edits, direction).then((isAccepted) => {
    const top = (direction === 'undo' ? state.past : state.future).at(-1);
    return isAccepted && top === edits && applyNext(context, direction);
  });
}

/**
 * Takes back or repeats one step. While something is pending it waits its
 * turn, or with `asyncMode: 'block'` does nothing.
 */
export function applyHistory(
  context: GridContext,
  direction: Direction,
): boolean | Promise<boolean> {
  const { host } = context;
  if (host.readOnly) return false;
  if (!hasHistory(host)) return applyStepNow(context, direction);
  if (isQueueing(host)) {
    if (getHistoryOptions(host).asyncMode === 'block') return false;
  } else {
    // A step to be sent takes a turn, so that the next one waits for it.
    const { past, future } = getState(host);
    const step = (direction === 'undo' ? past : future).at(-1);
    if (!step || !hasSetter(host, step))
      return applyStepNow(context, direction);
  }
  return createTurn(host, () => applyStepNow(context, direction), true);
}

/** True while `asyncMode: 'block'` holds undo and redo back. */
export const isBlocked = (host: GridContext['host']): boolean =>
  getHistoryOptions(host).asyncMode === 'block' && isBusy(host);
