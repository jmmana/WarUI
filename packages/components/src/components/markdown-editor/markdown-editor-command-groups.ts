/** Undo groups: several edits that undo as one step. */
import { devWarn } from '../../base/dev-warn.js';
import { applyCommit } from './markdown-editor-source.js';
import { setSelection } from './markdown-editor-value.js';
import { getMarkdownEditorHost } from './markdown-editor-host.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import type { WarMarkdownEditor } from './war-markdown-editor.js';

const depths = new WeakMap<WarMarkdownEditor, number>();
let groups = 0;

/** Opens an undo group; one left open closes itself at the end of the task. */
export function openGroup(editor: WarMarkdownEditor): void {
  const depth = depths.get(editor) ?? 0;
  depths.set(editor, depth + 1);
  if (depth > 0) return;
  const internals = getMarkdownEditorInternals(editor);
  internals.history.breakGroup();
  const group = `group:${++groups}`;
  internals.commandGroup = group;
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

/** Runs `fn` as one undo step; if it throws, the text and selection come back. */
export async function handleTransaction(
  editor: WarMarkdownEditor,
  fn: () => unknown,
): Promise<void> {
  const host = getMarkdownEditorHost(editor);
  const internals = getMarkdownEditorInternals(editor);
  const before = { text: editor.text, ...internals.sel };
  const saved = internals.history.save();
  openGroup(editor);
  try {
    await fn();
  } catch (error) {
    applyCommit(host, before.text, 'api', internals.commandGroup);
    setSelection(host, before.start, before.end);
    internals.history.load(saved);
    internals.lastText = editor.text;
    internals.meta = undefined;
    throw error;
  } finally {
    closeGroup(editor);
  }
}
