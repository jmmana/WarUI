import type { MarkdownEditorHost } from './markdown-editor-host.js';
import type { MdSnapshot } from './md-history.js';
import type { WarMarkdownEditorChangeOrigin } from './markdown-editor-types.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import { mdClamp } from './md-commands.js';
import { setSourceSelection } from './markdown-editor-selection.js';

/** Undo for the markdown editor. */
export function applyUndo(editor: MarkdownEditorHost): boolean {
  const snap = getMarkdownEditorInternals(editor).history.undo();
  if (snap) applyHistoryReplay(editor, snap, 'undo');
  return !!snap;
}

/** Redo for the markdown editor. */
export function applyRedo(editor: MarkdownEditorHost): boolean {
  const snap = getMarkdownEditorInternals(editor).history.redo();
  if (snap) applyHistoryReplay(editor, snap, 'redo');
  return !!snap;
}

/** Replay for the markdown editor. */
export function applyHistoryReplay(
  editor: MarkdownEditorHost,
  snap: MdSnapshot,
  origin: WarMarkdownEditorChangeOrigin,
): void {
  const internals = getMarkdownEditorInternals(editor);
  internals.replaying = true;
  const len = snap.text.length;
  setSourceSelection(editor, {
    start: mdClamp(snap.start, 0, len),
    end: mdClamp(snap.end, 0, len),
    direction: 'none',
  });
  internals.selectionDirty = true;
  const previous = editor.text;
  if (!editor.isControlled) internals.internalText = snap.text;
  editor.requestUpdate();
  if (snap.text !== previous)
    editor.emit('change', {
      value: snap.text,
      previousValue: previous,
      origin,
    });
  emitHistory(editor);
}

/** Can undo for the markdown editor. */
export function canUndo(editor: MarkdownEditorHost): boolean {
  return getMarkdownEditorInternals(editor).history.canUndo();
}

/** Can redo for the markdown editor. */
export function canRedo(editor: MarkdownEditorHost): boolean {
  return getMarkdownEditorInternals(editor).history.canRedo();
}

/** Emit history for the markdown editor. */
export function emitHistory(editor: MarkdownEditorHost): void {
  editor.emit('historychange', {
    canUndo: canUndo(editor),
    canRedo: canRedo(editor),
    depth: editor.historyDepth,
  });
}
