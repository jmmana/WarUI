/** The keys of the editing feature. */
import { getBridge } from './code-editor-shared.js';
import { mdIndent, type MdState } from '../markdown-editor/md-commands.js';
import type { CodeEditorHost } from './code-editor-bridge.js';
import {
  applyDuplicate,
  getCommentToken,
  applyMove,
  toggleComment,
} from './code-editor-edit-commands.js';
import type { EditorHistory } from './code-editor-history.js';

/** What the key handler remembers: Escape lets the next Tab leave. */
export interface EditKeyState {
  isLeaving: boolean;
}

/** One level of indentation. */
export function getIndentUnit(host: CodeEditorHost): string {
  return ' '.repeat(Math.max(1, Math.min(8, host.tabSize || 2)));
}

/** Undo (-1) or redo (1) when the key asks for it. */
function getHistoryStep(event: KeyboardEvent): number {
  if (!(event.ctrlKey || event.metaKey) || event.altKey) return 0;
  if (event.code === 'KeyZ') return event.shiftKey ? 1 : -1;
  return event.code === 'KeyY' && event.ctrlKey ? 1 : 0;
}

/** The new state a line command makes, or null when the key is not one. */
function applyLineKey(
  host: CodeEditorHost,
  event: KeyboardEvent,
): MdState | undefined | null {
  const { code, shiftKey, altKey } = event;
  const isMod = event.ctrlKey || event.metaKey;
  if (isMod && code === 'Slash')
    return toggleComment(getBridge(host).state(), getCommentToken(host.language));
  if (!altKey || isMod || (code !== 'ArrowUp' && code !== 'ArrowDown'))
    return null;
  const step = code === 'ArrowUp' ? -1 : 1;
  return shiftKey
    ? applyDuplicate(getBridge(host).state(), step)
    : applyMove(getBridge(host).state(), step);
}

/** Tab indents unless the reader asked to leave or Tab is set to move focus. */
function handleTab(
  host: CodeEditorHost,
  event: KeyboardEvent,
  state: EditKeyState,
): boolean {
  const isLeaving = state.isLeaving || host.tabMovesFocus;
  state.isLeaving = false;
  if (isLeaving || event.ctrlKey || event.metaKey || event.altKey) return false;
  getBridge(host).applyEdit(
    mdIndent(getBridge(host).state(), getIndentUnit(host), event.shiftKey),
  );
  return true;
}

/** Handles a key of the editing feature; true when it was used. */
export function handleEditKey(
  host: CodeEditorHost,
  history: EditorHistory,
  state: EditKeyState,
  event: KeyboardEvent,
): boolean {
  const { key } = event;
  if (/^(?:Arrow|Home|End|Page)/.test(key)) history.breakGroup();
  if (event.ctrlKey && event.code === 'KeyM' && !event.altKey) {
    host.tabMovesFocus = !host.tabMovesFocus;
    getBridge(host).announce(
      getBridge(host).text(
        host.tabMovesFocus ? 'codeEditorTabMoves' : 'codeEditorTabIndents',
      ),
    );
    return true;
  }
  if (host.readOnly) return false;
  if (key === 'Escape') state.isLeaving = true;
  if (key === 'Tab') return handleTab(host, event, state);
  if (key !== 'Escape' && key !== 'Shift') state.isLeaving = false;
  const step = getHistoryStep(event);
  if (step) {
    history.apply(step);
    return true;
  }
  const next = applyLineKey(host, event);
  if (next === null) return false;
  if (next) {
    history.record();
    getBridge(host).applyEdit(next);
  }
  return true;
}
