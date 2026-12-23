/** Undo groups: several edits that undo as one step. */
import { devWarn } from '../../base/dev-warn.js';
import { applyRollback, handleWrites } from './markdown-editor-command-writes.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import type { WarMarkdownEditor } from './war-markdown-editor.js';

const depths = new WeakMap<WarMarkdownEditor, number>();
let groups = 0;

/** Opens an undo group; with `isAutoClosed` one left open closes itself. */
export function openGroup(
  editor: WarMarkdownEditor,
  isAutoClosed = false,
): void {
  const depth = depths.get(editor) ?? 0;
  depths.set(editor, depth + 1);
  if (depth > 0) return;
  const internals = getMarkdownEditorInternals(editor);
  internals.history.breakGroup();
  const group = `group:${++groups}`;
  internals.commandGroup = group;
  if (!isAutoClosed) return;
  setTimeout(() => {
    if (internals.commandGroup !== group || depths.get(editor) === 0) return;
    devWarn('war-markdown-editor', 'An undo group was never closed.');
    depths.set(editor, 1);
    closeGroup(editor);
  });
}

/** Closes the innermost undo group. */
export function closeGroup(editor: WarMarkdownEditor): void {
  const depth = depths.get(editor) ?? 0;
  if (depth === 0) return;
  depths.set(editor, depth - 1);
  if (depth > 1) return;
  const internals = getMarkdownEditorInternals(editor);
  internals.commandGroup = '';
  internals.history.breakGroup();
}

/** Runs `fn` as one undo step; if it throws, what it wrote goes back. */
export async function handleTransaction(
  editor: WarMarkdownEditor,
  fn: () => unknown,
): Promise<void> {
  const internals = getMarkdownEditorInternals(editor);
  const { start, end } = editor.getSelection();
  const from = {
    text: editor.text,
    start,
    end,
    saved: internals.history.save(),
  };
  const writes = handleWrites(editor);
  openGroup(editor);
  try {
    await fn();
    closeGroup(editor);
    writes.stop();
  } catch (error) {
    closeGroup(editor);
    writes.stop();
    applyRollback(editor, from, writes);
    throw error;
  }
}
