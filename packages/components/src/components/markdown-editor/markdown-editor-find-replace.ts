/** Replacing the current match or all of them, each as one undo step. */
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import {
  formatReplacement,
  formatReplacedText,
} from './markdown-editor-find-matches.js';
import { getFindMessage } from './markdown-editor-find-messages.js';
import {
  emitFindChange,
  getFindSession,
  syncFindMatches,
} from './markdown-editor-find-session.js';
import { applyState } from './markdown-editor-source.js';

let replaceSequence = 0;

/** Writes the new text as its own undo step, then reports it. */
async function applyReplacement(
  editor: MarkdownEditorHost,
  text: string,
  caret: number,
  count: number,
  replacement: string,
): Promise<void> {
  const session = getFindSession(editor);
  session.anchor = caret;
  applyState(
    editor,
    { text, start: caret, end: caret },
    'api',
    `find-replace-${++replaceSequence}`,
  );
  await editor.updateComplete;
  syncFindMatches(editor);
  session.announcement =
    count === 1
      ? getFindMessage(editor, 'findReplacedOne')
      : getFindMessage(editor, 'findReplaced', { count });
  session.isRevealPending = true;
  editor.emit('replace', { count, query: session.query, replacement });
  emitFindChange(editor);
  editor.requestUpdate();
}

/** Replaces the current match and moves to the one after the new text. */
export async function applyCurrentReplacement(
  editor: MarkdownEditorHost,
  replacement?: string,
): Promise<number> {
  const session = getFindSession(editor);
  syncFindMatches(editor);
  const match = session.matches[session.current];
  if (!match || editor.readOnly || editor.disabled) return 0;
  const value = String(replacement ?? session.replacement);
  const inserted = formatReplacement(value, match, session.options);
  const text =
    editor.text.slice(0, match.start) + inserted + editor.text.slice(match.end);
  await applyReplacement(editor, text, match.start + inserted.length, 1, value);
  return 1;
}

/** Replaces every match at once; resolves with how many there were. */
export async function applyAllReplacements(
  editor: MarkdownEditorHost,
  replacement?: string,
): Promise<number> {
  const session = getFindSession(editor);
  syncFindMatches(editor);
  const count = session.matches.length;
  if (!count || editor.readOnly || editor.disabled) return 0;
  const value = String(replacement ?? session.replacement);
  const text = formatReplacedText(
    editor.text,
    session.matches,
    value,
    session.options,
  );
  await applyReplacement(editor, text, session.matches[0]!.start, count, value);
  return count;
}
