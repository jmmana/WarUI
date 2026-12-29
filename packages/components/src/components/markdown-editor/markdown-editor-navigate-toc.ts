/** A table of contents written into the markdown from the outline. */
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import { getFlatOutline } from './markdown-editor-navigate-lines.js';
import { applySelection, getSelection } from './markdown-editor-value.js';

/** The list of links to every heading, indented by level. */
export function formatTableOfContents(editor: MarkdownEditorHost): string {
  const entries = getFlatOutline(editor);
  const top = Math.min(...entries.map((entry) => entry.level));
  return entries
    .map((entry) => {
      const text = entry.text.replace(/[\\[\]]/g, '\\$&');
      return `${'  '.repeat(entry.level - top)}- [${text}](#${entry.slug})`;
    })
    .join('\n');
}

/** Writes the table of contents at the caret, on lines of its own, as one edit. */
export function applyTableOfContents(editor: MarkdownEditorHost): boolean {
  const list = formatTableOfContents(editor);
  if (!list || editor.readOnly || editor.disabled) return false;
  const { start, end } = getSelection(editor);
  const before = editor.text.slice(0, start);
  const after = editor.text.slice(end);
  const lead =
    !before || before.endsWith('\n\n')
      ? ''
      : before.endsWith('\n')
        ? '\n'
        : '\n\n';
  const tail = after.startsWith('\n\n')
    ? ''
    : after.startsWith('\n')
      ? '\n'
      : '\n\n';
  applySelection(editor, lead + list + tail);
  return true;
}
