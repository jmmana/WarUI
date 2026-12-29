/** The status bar: line, column, counts, dialect and the page's own slots. */
import { html, nothing } from 'lit';
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import { getFramePart } from './markdown-editor-frame-state.js';
import { getMessage } from './markdown-editor-messages.js';

const WORDS = /[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu;

/** The 1-based line and column of an offset; a column counts what a reader sees as one character. */
export function getLineColumn(text: string, offset: number): [number, number] {
  const lines = text.slice(0, offset).split('\n');
  const last = lines[lines.length - 1]!;
  const column =
    typeof Intl.Segmenter === 'function'
      ? [...new Intl.Segmenter().segment(last)].length
      : [...last].length;
  return [lines.length, column + 1];
}

const getText = (
  editor: MarkdownEditorHost,
  key: string,
  english: string,
  values: Record<string, number>,
): string =>
  Object.entries(values).reduce(
    (text, [name, value]) => text.replace(`{${name}}`, String(value)),
    getMessage(editor, key, english),
  );

/** Writes the live figures; the template leaves their places empty. */
export function applyStatus(editor: MarkdownEditorHost): void {
  const position = getFramePart(editor, '[data-role="position"]');
  const counts = getFramePart(editor, '[data-role="counts"]');
  const source = editor.sourceElement;
  const { text } = editor;
  if (position) {
    const offset = source?.selectionStart ?? editor.getSelection().start;
    const [line, column] = getLineColumn(source?.value ?? text, offset);
    position.textContent = getText(
      editor,
      'statusPosition',
      'Ln {line}, Col {column}',
      { line, column },
    );
  }
  if (!counts) return;
  const words = text.match(WORDS)?.length ?? 0;
  counts.textContent = [
    getText(editor, 'statusWords', '{count} words', { count: words }),
    getText(editor, 'statusCharacters', '{count} characters', {
      count: text.length,
    }),
    getText(editor, 'statusMinutes', '{count} min read', {
      count: Math.ceil(words / 200),
    }),
  ].join(' · ');
}

/** The bar, or nothing when the page did not ask for it. */
export function renderStatusBar(editor: MarkdownEditorHost) {
  if (!editor.showStatusBar) return nothing;
  return html`<div
    class="statusbar"
    part="status-bar"
    role="status"
    aria-live="off"
  >
    <slot name="status-start"></slot>
    ${
      editor.showCursorPosition === false
        ? nothing
        : html`<span data-role="position"></span>`
    }
    <span data-role="counts"></span>
    <span class="statusbar-dialect" part="dialect-badge"
      >${String(editor.dialect).toUpperCase()}</span
    >
    <slot name="status-end"></slot>
  </div>`;
}
