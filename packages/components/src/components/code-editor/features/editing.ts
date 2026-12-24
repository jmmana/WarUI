/** Editing: undo, indent, pairs, comments, line moves and bracket matching. */
import { getBridge } from '../code-editor-shared.js';
import type { WarFeatureController } from '../../../base/features.js';
import type { CodeEditorHost } from '../code-editor-bridge.js';
import { computeBracketMarks } from '../code-editor-brackets.js';
import {
  applyNewLine,
  applyPair,
  applyPairDelete,
} from '../code-editor-edit-commands.js';
import {
  getIndentUnit,
  handleEditKey,
  type EditKeyState,
} from '../code-editor-edit-keys.js';
import {
  createHistory,
  getEditGroup,
  type EditorHistory,
} from '../code-editor-history.js';

const HISTORIES = new WeakMap<CodeEditorHost, EditorHistory>();

/** Undoes (-1) or redoes (1). */
export function applyHistory(host: CodeEditorHost, step: number): void {
  HISTORIES.get(host)?.apply(step);
}

/** Writes text over the selection as one undo step. */
export function applyInsertion(host: CodeEditorHost, text: string): void {
  const state = getBridge(host).state();
  const end = state.start + text.length;
  HISTORIES.get(host)?.record();
  getBridge(host).applyEdit({
    text: state.text.slice(0, state.start) + text + state.text.slice(state.end),
    start: end,
    end,
  });
}

/** The state that replaces what the browser was about to do, if any. */
function getReplacement(
  host: CodeEditorHost,
  event: InputEvent,
): ReturnType<typeof applyPair> {
  const state = getBridge(host).state();
  if (event.inputType === 'insertLineBreak')
    return applyNewLine(state, getIndentUnit(host), host.language);
  if (host.language === 'text') return undefined;
  if (event.inputType === 'deleteContentBackward')
    return applyPairDelete(state);
  if (event.inputType !== 'insertText' || event.data?.length !== 1)
    return undefined;
  return applyPair(state, event.data);
}

/** Keeps the selection for undo, and handles new lines and pairs. */
function handleBeforeInput(
  host: CodeEditorHost,
  history: EditorHistory,
  event: InputEvent,
): void {
  if (host.readOnly || event.isComposing) return;
  if (/^history(?:Undo|Redo)$/.test(event.inputType)) {
    event.preventDefault();
    history.apply(event.inputType === 'historyUndo' ? -1 : 1);
    return;
  }
  history.record();
  const next = getReplacement(host, event);
  if (!next) return;
  event.preventDefault();
  history.breakGroup();
  getBridge(host).applyEdit(next);
}

/** Marks the matching brackets and repaints when the marks change. */
function syncBrackets(host: CodeEditorHost): void {
  const marks = computeBracketMarks(host);
  const previous = getBridge(host).marks.get('bracket') ?? [];
  if (JSON.stringify(marks) === JSON.stringify(previous)) return;
  getBridge(host).marks.set('bracket', marks);
  getBridge(host).paint();
}

/** Listens to the text area once it exists. */
function syncListeners(host: CodeEditorHost, history: EditorHistory): () => void {
  const input = getBridge(host).input()!;
  const before = (event: InputEvent): void =>
    handleBeforeInput(host, history, event);
  const moved = (): void => syncBrackets(host);
  const clicked = (): void => history.breakGroup();
  input.addEventListener('beforeinput', before);
  input.addEventListener('pointerdown', clicked);
  for (const type of ['keyup', 'pointerup', 'selectionchange'])
    input.addEventListener(type, moved);
  return () => {
    input.removeEventListener('beforeinput', before);
    input.removeEventListener('pointerdown', clicked);
    for (const type of ['keyup', 'pointerup', 'selectionchange'])
      input.removeEventListener(type, moved);
  };
}

/** Wires history, keys and pairs into the editor. */
export function createController(host: CodeEditorHost): WarFeatureController {
  const state: EditKeyState = { isLeaving: false };
  let history: EditorHistory | undefined;
  const start = (): void => {
    if (history || !getBridge(host).input()) return;
    history = createHistory(host);
    HISTORIES.set(host, history);
    syncListeners(host, history);
    // Keys typed before this code arrived become one step.
    history.record();
  };
  getBridge(host).keys.set(
    'editing',
    (event) => !!history && handleEditKey(host, history, state, event),
  );
  getBridge(host).editListeners.add((type, data) => {
    history?.record(getEditGroup(type, data));
    syncBrackets(host);
  });
  return {
    hostUpdated: () => {
      start();
      history?.record();
    },
    hostConnected: () => host.requestUpdate(),
  };
}
