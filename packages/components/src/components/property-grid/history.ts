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

/** The name an editor gave to its next commit. */
const next = new WeakMap<WarPropertyGrid, string>();
const labels = new WeakMap<readonly Edit[], string>();

/** What a step is called: the editor's words, else the properties. */
export const formatStep = (edits: readonly Edit[]): string =>
  labels.get(edits) ??
  [...new Set(edits.map((edit) => formatName(edit.path.at(-1)!)))].join(', ');

/** Names the step of the next commit. */
export function setStepLabel(host: WarPropertyGrid, label: string): void {
  const { group } = getState(host);
  if (!group) return void next.set(host, label);
  group.label = label;
  if (group.step) labels.set(group.step, label);
}

/** From here on, commits make one step. Groups inside a group join it. */
export function openGroup(
  host: WarPropertyGrid,
  rowId: string,
  label?: string,
): void {
  const state = getState(host);
  const node = state.nodes.get(rowId)?.node;
  state.group ??= { open: 0, rowId, node, label };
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
  if (label) labels.set(step, label);
  if (group) group.step = step;
  next.delete(host);
  return step;
}

/** Adds one step and drops what could be redone, and the oldest ones. */
export function updateHistory(host: WarPropertyGrid, edits: Edit[]): void {
  const state = getState(host);
  state.future = [];
  const limit = Math.max(0, host.history?.limit ?? LIMIT);
  const step = createStep(host, edits);
  state.past =
    hasHistory(host) && limit ? [...state.past, step].slice(-limit) : [];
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
      name: formatStep(edits),
    }),
  );
  return true;
}
