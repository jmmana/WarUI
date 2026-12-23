/** Undo and redo: the steps taken and how to take them back. */
import { getRegion } from './binding.js';
import { devWarn } from '../../base/dev-warn.js';
import { getPath, isEqual } from './object-path.js';
import { formatName } from './property-infer.js';
import { applyChanges } from './property-write.js';
import { getRowId, getState, type Edit } from './grid-state.js';
import type { GridContext } from './features/grid.js';
import type { WarPropertyGrid } from './war-property-grid.js';

const LIMIT = 100;

/** True unless `history.enabled` is false. */
export const hasHistory = (host: WarPropertyGrid): boolean =>
  host.history?.enabled !== false;

/** Adds one step and drops what could be redone, and the oldest ones. */
export function updateHistory(host: WarPropertyGrid, edits: Edit[]): void {
  const state = getState(host);
  state.future = [];
  const limit = Math.max(0, host.history?.limit ?? LIMIT);
  state.past =
    hasHistory(host) && limit ? [...state.past, edits].slice(-limit) : [];
}

/** True when the data no longer holds what the step left there. */
function isOutdated(
  host: WarPropertyGrid,
  edits: readonly Edit[],
  undo: boolean,
): boolean {
  const [target] = getState(host).targets;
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
const createReverseStep = (edits: readonly Edit[]): Edit[] =>
  [...edits]
    .reverse()
    .map((edit) => ({ ...edit, before: edit.after, after: edit.before }));

/** Takes back or repeats one step; a canceled one stays where it was. */
export function applyHistory(
  context: GridContext,
  direction: 'undo' | 'redo',
): boolean {
  const { host, text } = context;
  const state = getState(host);
  const undo = direction === 'undo';
  const edits = (undo ? state.past : state.future).at(-1);
  if (!edits || !hasHistory(host)) return false;
  state.drafts.clear();
  if (isOutdated(host, edits, undo)) {
    (undo ? state.past : state.future).pop();
    getRegion(host).announce(text('propertyGridStepSkipped'));
    devWarn(host.localName, `${direction} skipped: the data changed outside.`);
    host.requestUpdate();
    return false;
  }
  if (
    !applyChanges(context, undo ? createReverseStep(edits) : edits, direction)
  )
    return false;
  (undo ? state.past : state.future).pop();
  (undo ? state.future : state.past).push(edits);
  getRegion(host).announce(
    text(undo ? 'propertyGridUndone' : 'propertyGridRedone', {
      name: edits.map((edit) => formatName(edit.path.at(-1)!)).join(', '),
    }),
  );
  return true;
}
