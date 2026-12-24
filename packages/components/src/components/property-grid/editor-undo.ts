/**
 * The keys that leave an editor: Escape drops what was typed, and the undo
 * key does what `history.inEditorUndo` says.
 */
import { getText } from './editor-render.js';
import { getRowId, getState } from './grid-state.js';
import { getAdapter } from './history-adapter.js';
import { getHistoryOptions } from './history-options.js';
import { applyValue } from './property-commit.js';
import { formatScalar } from './property-infer.js';
import type { PropertyRow } from './property-row.js';
import type { GridContext } from './features/grid.js';

/** An editor of the app that can say it still has typing of its own. */
type OwnUndo = HTMLElement & { hasLocalUndo?: () => boolean };

const TYPED =
  'textarea, input:not([type=checkbox], [type=color], [type=radio], [type=range], [type=button])';

/** True for an editor that says it has an undo of its own. */
export const hasOwnUndo = (element: Element): boolean =>
  typeof (element as OwnUndo).hasLocalUndo === 'function';

/**
 * With `commitMode: 'input'` typing is written on the way: drops the steps it
 * made. False when something else was recorded in between.
 */
function applyStepRemoval(context: GridContext, row: PropertyRow): boolean {
  const state = getState(context.host);
  const { past, future } = state.editing!;
  if (!past || !future || getAdapter(context.host)) return false;
  const isOwn =
    past.every((step, i) => state.past[i] === step) &&
    state.past
      .slice(past.length)
      .every((step) => step.every((edit) => getRowId(edit.path) === row.id));
  if (!isOwn) return false;
  state.past = [...past];
  state.future = [...future];
  return true;
}

/** Takes back what was typed into the editor of the row. */
export function applyCancel(
  context: GridContext,
  row: PropertyRow,
  input: HTMLInputElement,
): void {
  const { host } = context;
  const state = getState(host);
  state.drafts.delete(row.id);
  state.typing = undefined;
  const start = state.editing;
  if (host.commitMode === 'input' && start?.id === row.id) {
    const isDropped = applyStepRemoval(context, row);
    const { value } = start;
    void applyValue(context, row.path, value, 'user', undefined, isDropped);
  }
  // Setting the value by code keeps `change` from firing on blur.
  if (
    input.matches(
      'textarea, input:not([type=checkbox], [type=color], [type=radio])',
    )
  )
    input.value = input.dataset.value ?? getText(row);
  host.requestUpdate();
}

/** True while the editor holds typing its own undo can take back. */
function hasTyping(
  context: GridContext,
  row: PropertyRow,
  element: HTMLInputElement,
): boolean {
  if (hasOwnUndo(element)) return (element as OwnUndo).hasLocalUndo!();
  const { commitMode } = context.host;
  const { editing } = getState(context.host);
  // With `input`, what was committed on the way is typing too.
  const start =
    commitMode === 'input' && editing?.id === row.id
      ? formatScalar(editing.value)
      : (element.dataset['value'] ?? getText(row));
  return element.value !== start;
}

/**
 * What an undo or redo key does in an editor where one can type: undefined
 * leaves it to the editor, `leave` goes back to the row, `step` drops the
 * typing and takes the step.
 */
export function getEditorStep(
  context: GridContext,
  row: PropertyRow,
  element: HTMLInputElement,
  step: 'undo' | 'redo',
): 'leave' | 'step' | undefined {
  if (!element.matches(TYPED) && !hasOwnUndo(element)) return undefined;
  const { inEditorUndo = 'native-first' } = getHistoryOptions(context.host);
  if (inEditorUndo === 'native-only') return undefined;
  if (inEditorUndo === 'grid-only') {
    applyCancel(context, row, element);
    return 'step';
  }
  // Redo stays with the editor: it repeats what its undo took back.
  if (step === 'redo' || hasTyping(context, row, element)) return undefined;
  getState(context.host).typing = undefined;
  return 'leave';
}
