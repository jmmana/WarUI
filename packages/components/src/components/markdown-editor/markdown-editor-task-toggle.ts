import type { MarkdownEditorHost } from './markdown-editor-host.js';
import { setValue } from './markdown-editor-value.js';

/**
 * Flips the task checkbox on a 1-based source line by editing exactly one character.
 * Returns the new state, or undefined when the line holds no task item or the editor is read-only.
 */
export function toggleTask(
  editor: MarkdownEditorHost,
  line: number,
): boolean | undefined {
  const lines = editor.text.split('\n');
  const src = lines[line - 1];
  if (src === undefined) return undefined;
  const m =
    /^((?:[ \t]*>)*[ \t]*(?:[-*+]|\d{1,9}[.)])[ \t]+\[)([ xX])\](.*)$/.exec(
      src,
    );
  if (!m || !editor.parsed.dialect.taskLists) return undefined;
  if (editor.readOnly || editor.disabled) {
    editor.emit('editattempt', { type: 'tasktoggle' });
    return undefined;
  }
  const checked = m[2] === ' ';
  const col = m[1]!.length;
  lines[line - 1] =
    `${src.slice(0, col)}${checked ? 'x' : ' '}${src.slice(col + 1)}`;
  setValue(editor, lines.join('\n'), 'api');
  editor.emit('tasktoggle', { line, checked, text: m[3]!.trim() });
  return checked;
}
