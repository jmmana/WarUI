/** Undo and redo: the steps taken and how to take them back. */
import { getRegion } from './binding.js';
import { applyHistoryLimit } from './history-limit.js';
import { getHistoryOptions, hasHistory } from './history-options.js';
import { devWarn } from '../../base/dev-warn.js';
import { getPath, isEqual } from './object-path.js';
import { applyAway } from './history-away.js';
import { emitDiscarded, emitHistory } from './history-events.js';
import { formatStep, setLabel, setStepTime } from './history-labels.js';
import { getAwayOwner } from './history-owners.js';
import { closeMerge, getMerged, openMerge } from './history-merge.js';
import { handleReveal } from './history-reveal.js';
import { applyChanges, createBatchId } from './property-write.js';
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
  if (state.group && --state.group.open <= 0) state.group = undefined;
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
  if (!kept) state.group = undefined;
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
  const isSingle = isAlone && edits.length === 1 && !state.group;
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
  const dropped = state.future;
  state.future = [];
  if (label) next.set(host, label);
  applyNewStep(host, edits, isAlone && !next.has(host));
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
  const steps = direction === 'undo' ? past : future;
  return !batch && !transaction && hasHistory(host) && steps.length > 0;
}

/** Empties the steps to undo and to redo. */
export function applyClear(host: WarPropertyGrid): void {
  const state = getState(host);
  if (!state.past.length && !state.future.length) return;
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
  // Only the last write of a path is still visible.
  const seen = new Map(
    (undo ? edits : [...edits].reverse()).map((edit) => [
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
  [...edits]
    .reverse()
    .map((edit) => ({ ...edit, before: edit.after, after: edit.before }));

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

/** Writes the step; false when it was canceled. */
function applyStepEdits(
  context: GridContext,
  edits: readonly Edit[],
  owner: ReturnType<typeof getAwayOwner>,
  direction: 'undo' | 'redo',
): boolean {
  const ordered = direction === 'undo' ? createReverseStep(edits) : edits;
  const targets = (owner ?? getState(context.host)).targets;
  const step = getPresentStep(context.host, targets, ordered);
  return owner
    ? applyAway(context, step, owner, direction)
    : applyChanges(context, step, direction);
}

/** Takes back or repeats one step; a canceled one stays where it was. */
export function applyHistory(
  context: GridContext,
  direction: 'undo' | 'redo',
): boolean {
  const { host, text } = context;
  if (!canStep(host, direction)) return false;
  const state = getState(host);
  const undo = direction === 'undo';
  const edits = (undo ? state.past : state.future).at(-1)!;
  const owner = getAwayOwner(host, edits);
  closeMerge(host);
  state.drafts.clear();
  if (isOutdated((owner ?? state).targets[0], edits, undo)) {
    (undo ? state.past : state.future).pop();
    getRegion(host).announce(text('propertyGridStepSkipped'));
    devWarn(host.localName, `${direction} skipped: the data changed outside.`);
    host.requestUpdate();
    emitHistory(host, direction);
    return false;
  }
  if (!applyStepEdits(context, edits, owner, direction)) return false;
  (undo ? state.past : state.future).pop();
  (undo ? state.future : state.past).push(edits);
  emitHistory(host, direction);
  getRegion(host).announce(
    text(undo ? 'propertyGridUndone' : 'propertyGridRedone', {
      name: formatStep(host, edits),
    }),
  );
  host.requestUpdate();
  if (!owner) void handleReveal(context, edits[0]!.path);
  return true;
}
