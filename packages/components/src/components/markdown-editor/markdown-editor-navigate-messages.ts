/** The texts of the outline, go to line and footnote jumps, downloaded with them. */
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import { getMessage } from './markdown-editor-messages.js';

const ENGLISH = {
  outline: 'Document outline',
  outlineEmpty: 'No headings',
  outlineInsert: 'Insert table of contents',
  gotoLabel: 'Go to line (1–{total})',
  gotoGo: 'Go',
  gotoInvalid: 'Type a line from 1 to {total}, or line:column',
  gotoClose: 'Close go to line',
  footnoteProblems: 'Footnote problems',
  footnoteMissing: 'No definition for footnote {label}',
  footnoteUnused: 'Footnote {label} is never referenced',
};

export type MarkdownEditorNavigateText = keyof typeof ENGLISH;

/** A navigation text in the editor's language, with its `{name}` places filled. */
export function getNavigateMessage(
  editor: MarkdownEditorHost,
  key: MarkdownEditorNavigateText,
  values: Record<string, string | number> = {},
): string {
  return getMessage(editor, key, ENGLISH[key]).replace(
    /\{(\w+)\}/g,
    (whole, name: string) => (name in values ? String(values[name]) : whole),
  );
}
