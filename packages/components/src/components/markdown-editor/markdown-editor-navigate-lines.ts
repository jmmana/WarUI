/** Jumping to a line or a heading, and telling which heading the reader is under. */
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import type { WarMarkdownEditorOutlineEntry } from './markdown-editor-types.js';
import { applyCaret } from './markdown-editor-locate.js';
import { getNavigateState } from './markdown-editor-navigate-state.js';
import { getScrollAnchor } from './markdown-editor-scroll.js';
import { getSelection } from './markdown-editor-value.js';

/** The outline as one list in document order. */
export function getFlatOutline(
  editor: MarkdownEditorHost,
): WarMarkdownEditorOutlineEntry[] {
  const flat: WarMarkdownEditorOutlineEntry[] = [];
  const walk = (entries: WarMarkdownEditorOutlineEntry[]): void => {
    for (const entry of entries) {
      flat.push(entry);
      walk(entry.children);
    }
  };
  walk(editor.getOutline());
  return flat;
}

/** The last heading at or above the reader's line. */
export function getActiveEntry(
  editor: MarkdownEditorHost,
): WarMarkdownEditorOutlineEntry | undefined {
  const { line } = getNavigateState(editor);
  return getFlatOutline(editor)
    .filter((entry) => entry.line <= line)
    .pop();
}

/** The `slug` of the heading the reader is under, or an empty string above the first one. */
export function getActiveHeadingId(editor: MarkdownEditorHost): string {
  return getActiveEntry(editor)?.slug ?? '';
}

/** Records where the reader is, from the caret or from the top of the scrolled pane. */
export function syncReaderLine(
  editor: MarkdownEditorHost,
  from: 'caret' | 'scroll',
): void {
  const state = getNavigateState(editor);
  // A jump centres the caret, so the top line is above the place that was asked for.
  if (from === 'scroll' && Date.now() < state.quietUntil) return;
  const line =
    from === 'caret'
      ? editor.text.slice(0, getSelection(editor).start).split('\n').length
      : (getScrollAnchor(editor)?.line ?? 0) + 1;
  if (line === state.line) return;
  state.line = line;
  if (editor.showOutline) editor.requestUpdate();
}

/** Scrolls the preview so that the block of a source line is at its top. */
function applyPreviewLine(editor: MarkdownEditorHost, line: number): void {
  const preview = editor.previewElement;
  const pane = preview?.parentElement;
  if (!preview || !pane) return;
  const block = [...preview.querySelectorAll<HTMLElement>('[data-line]')]
    .filter((element) => Number(element.dataset['line']) <= line - 1)
    .pop();
  if (block)
    pane.scrollTop +=
      block.getBoundingClientRect().top - pane.getBoundingClientRect().top;
}

/** Puts the caret at a line and column, both from 1 and kept inside the document, in both panes. */
export async function applyGoToLine(
  editor: MarkdownEditorHost,
  line: number,
  column = 1,
): Promise<void> {
  const lines = editor.text.split('\n');
  const row = Math.min(
    lines.length,
    Math.max(1, Math.trunc(Number(line)) || 1),
  );
  const at = Math.min(
    lines[row - 1]!.length + 1,
    Math.max(1, Math.trunc(Number(column)) || 1),
  );
  const offset =
    lines.slice(0, row - 1).reduce((sum, text) => sum + text.length + 1, 0) +
    at -
    1;
  const state = getNavigateState(editor);
  state.quietUntil = Date.now() + 500;
  applyCaret(editor, offset);
  state.line = row;
  editor.requestUpdate();
  await editor.updateComplete;
  applyPreviewLine(editor, row);
}

/** Jumps both panes to a heading; resolves with whether it exists. */
export async function applyHeadingScroll(
  editor: MarkdownEditorHost,
  id: string,
): Promise<boolean> {
  const entry = getFlatOutline(editor).find((heading) => heading.slug === id);
  if (!entry) return false;
  await applyGoToLine(editor, entry.line);
  return true;
}
