/** Undo and redo: the steps taken and how to take them back. */
import { applyHistoryLimit } from './history-limit.js';
import { getHistoryOptions, hasHistory } from './history-options.js';
import { devWarn } from '../../base/dev-warn.js';
import { getPath, isEqual } from './object-path.js';
import { applyAway } from './history-away.js';
import { emitDiscarded, emitHistory } from './history-events.js';
import { setLabel, setStepTime } from './history-labels.js';
import {
  canApplyAdapter,
  createRecord,
  handleRecord,
  getAdapter,
} from './history-adapter.js';
import { emitAnnouncement } from './history-announce.js';
import {
  createExpanded,
  createInverse,
  createStored,
} from './history-collections.js';
import { getTrackedEdits } from './history-filter.js';
import { getAwayOwner } from './history-owners.js';
import { closeMerge, getMerged, openMerge } from './history-merge.js';
import { applyChanges, createBatchId } from './property-write.js';
import { hasQueuedStep, isBusy } from './async-queue.js';
import { getRowId, getState, type Edit } from './grid-state.js';
import type { GridContext } from './features/grid.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** The name an editor gave to its next commit. */
const next = new WeakMap<WarPropertyGrid, string>();

/** Names the step of the next commit. */
export function setStepLabel(host: WarPropertyGrid, label: string): void {
  const { group } = getState(host);
  if (!group) return void next.set(host, label);
  group.label = label;
  if (group.step) setLabel(group.step, label);
}

/** From here on, commits make one step. Groups inside a group join it. */
export function openGroup(
  host: WarPropertyGrid,
  rowId: string,
  label?: string,
): void {
  if (getHistoryOptions(host).autoGroupCompound === false) return;
  const state = getState(host);
  const node = state.nodes.get(rowId)?.node;
  const batchId = createBatchId();
  state.group ??= { open: 0, rowId, node, label, batchId };
  state.group.open += 1;
}

/** Ends the group that `openGroup` started. */
export function closeGroup(host: WarPropertyGrid): void {
  const state = getState(host);
  if (state.group && --state.group.open <= 0) handleGroupEnd(host);
}

/** Drops the group and records what an adapter has not been given. */
function handleGroupEnd(host: WarPropertyGrid): void {
  const state = getState(host);
  const { pending, label } = state.group!;
  state.group = undefined;
  if (pending && getAdapter(host)) createRecord(host, pending, label);
}

/** Ends a group whose editor was removed or replaced before ending it. */
export function closeStaleGroup(host: WarPropertyGrid): void {
  const state = getState(host);
  if (!state.group) return;
  const { node, rowId } = state.group;
  const rows = host.shadowRoot?.querySelectorAll<HTMLElement>('[data-row]');
  const kept =
    node instanceof Node
      ? node.isConnected
      : host.isConnected &&
        [...(rows ?? [])].some((row) => row.dataset.row === rowId);
  if (!kept) handleGroupEnd(host);
}

/** The step that is last after adding these edits. */
function createStep(host: WarPropertyGrid, edits: Edit[]): Edit[] {
  closeStaleGroup(host);
  const { past, group } = getState(host);
  const joins = group?.step !== undefined && past.at(-1) === group.step;
  const step = joins ? [...past.pop()!, ...edits] : edits;
  const label = group ? group.label : next.get(host);
  if (label) setLabel(step, label);
  setStepTime(step);
  if (group) group.step = step;
  next.delete(host);
  return step;
}

/** Puts a later answer of a bulk reset into the step it already has. */
function applyJoined(host: WarPropertyGrid, edits: Edit[]): boolean {
  const state = getState(host);
  const [{ join }] = edits as [Edit];
  const at = state.past.findIndex((step) => step.some((e) => e.join === join));
  if (at < 0) return false;
  const step = [...state.past[at]!, ...edits];
  const label = join!.label;
  if (label) setLabel(step, label);
  setStepTime(step);
  const past = [...state.past];
  past[at] = step;
  state.past = past;
  closeMerge(host);
  return true;
}

/**
 * The step of the edits, joined to the last one when they are one gesture.
 * Nothing when the property is back where the gesture began.
 */
function applyNewStep(
  host: WarPropertyGrid,
  edits: Edit[],
  isAlone: boolean,
): void {
  const state = getState(host);
  const [edit] = edits;
  if (edit!.join && applyJoined(host, edits)) return;
  const isSingle = isAlone && edits.length === 1 && !state.group && !edit!.join;
  const merged = isSingle && getMerged(host, state.past.at(-1), edit!);
  const step = createStep(host, merged ? [merged] : edits);
  if (merged) state.past = state.past.slice(0, -1);
  if (merged && isEqual(merged.before, merged.after)) return closeMerge(host);
  state.past = [...state.past, step];
  if (isSingle) openMerge(host, step);
  else closeMerge(host);
}

/**
 * Adds one step and drops what could be redone, and the oldest ones. While a
 * transaction is open the edits wait for its commit.
 */
export function updateHistory(
  host: WarPropertyGrid,
  edits: Edit[],
  label?: string,
  isAlone = true,
): void {
  const state = getState(host);
  if (state.transaction) return void state.transaction.edits.push(...edits);
  const tracked = getTrackedEdits(host, edits);
  if (!tracked.length) {
    closeMerge(host);
    return void next.delete(host);
  }
  if (getAdapter(host)) {
    handleRecord(host, tracked, label ?? next.get(host));
    return void next.delete(host);
  }
  const dropped = state.future;
  state.future = [];
  const name = label ?? tracked[0]!.join?.label;
  if (name) next.set(host, name);
  const stored = tracked.map((edit) => createStored(host, edit));
  applyNewStep(host, stored, isAlone && !next.has(host));
  applyHistoryLimit(host);
  if (!hasHistory(host)) return;
  emitDiscarded(host, dropped);
  emitHistory(host, 'record');
}

/** True when there is a step to take and nothing holds it back. */
export function canStep(
  host: WarPropertyGrid,
  direction: 'undo' | 'redo',
): boolean {
  const { past, future, batch, transaction } = getState(host);
  if (batch || transaction || !hasHistory(host) || host.readOnly) return false;
  const busy = isBusy(host);
  if (busy && getHistoryOptions(host).asyncMode === 'block') return false;
  if (getAdapter(host)) return canApplyAdapter(host, direction);
  // What is pending will be there to take back.
  if (busy && direction === 'undo' && hasQueuedStep(host)) return true;
  return (direction === 'undo' ? past : future).length > 0 || busy;
}

/** Empties the steps to undo and to redo. */
export function applyClear(host: WarPropertyGrid): void {
  const state = getState(host);
  if (!state.past.length && !state.future.length) return;
  // Cleared where it was saved, that place is the new start.
  if (state.saved)
    state.saved =
      state.saved.step === state.past.at(-1) ? {} : { isLost: true };
  state.past = [];
  state.future = [];
  closeMerge(host);
  emitHistory(host, 'clear');
  host.requestUpdate();
}

/** True when the data no longer holds what the step left there. */
export function isOutdated(
  target: object | undefined,
  edits: readonly Edit[],
  undo: boolean,
): boolean {
  // Only the last write of a path is still visible. A list operation is
  // checked where it is expanded.
  const written = edits.filter((edit) => !edit.list || edit.before.length);
  const seen = new Map(
    (undo ? written : [...written].reverse()).map((edit) => [
      getRowId(edit.path),
      edit,
    ]),
  );
  return [...seen.values()].some(
    (edit) =>
      !isEqual(
        getPath(target, edit.path),
        (undo ? edit.after : edit.before)[0],
      ),
  );
}

/** The edits that take one step back, last write first. */
export const createReverseStep = (edits: readonly Edit[]): Edit[] =>
  [...edits].reverse().map((edit) => ({
    ...edit,
    before: edit.after,
    after: edit.before,
    isBack: true,
    // A removal taken back writes; a new key taken back goes away.
    removed: false,
    gone: edit.added,
    added: edit.gone,
    ...(edit.list && { list: createInverse(edit.list) }),
  }));

/**
 * The step without the objects that can no longer take it: gone from the
 * list, or without the object the property was in.
 */
export function getPresentStep(
  host: WarPropertyGrid,
  targets: readonly object[],
  edits: readonly Edit[],
): Edit[] {
  return edits.map((edit) => {
    const parent = edit.path.slice(0, -1);
    const gone = edit.before.map((_, i) => {
      const holder = getPath(targets[i], parent);
      return typeof holder !== 'object' || holder === null;
    });
    if (!gone.includes(true)) return edit;
    devWarn(host.localName, `"${edit.path.join('.')}": an object is gone.`);
    return { ...edit, skip: gone.map((one, i) => one || !!edit.skip?.[i]) };
  });
}

/**
 * Writes a step back or again. Undefined when the data no longer fits it,
 * false when the write was canceled.
 */
export function applyWrite(
  context: GridContext,
  edits: readonly Edit[],
  owner: ReturnType<typeof getAwayOwner>,
  direction: 'undo' | 'redo',
): boolean | undefined {
  const { host } = context;
  const undo = direction === 'undo';
  const targets = (owner ?? getState(host)).targets;
  const ordered = undo ? createReverseStep(edits) : edits;
  const expanded = isOutdated(targets[0], edits, undo)
    ? undefined
    : createExpanded(targets, ordered);
  if (!expanded) {
    emitAnnouncement(context, 'skipped', direction);
    devWarn(host.localName, `${direction} skipped: the data changed outside.`);
    return undefined;
  }
  const step = getPresentStep(host, targets, expanded);
  // Rows of items are known by position: their editors move.
  if (edits.some((edit) => edit.list)) getState(host).nodes.clear();
  return owner
    ? applyAway(context, step, owner, direction)
    : applyChanges(context, step, direction);
}
