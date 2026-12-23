import { type MarkdownEditorHost } from './markdown-editor-host.js';
import { type WarMarkdownEditorSelection } from './markdown-editor-types.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import { emitViewStateChange } from './markdown-editor-value.js';

/** Sync selection for the markdown editor. */
export function syncSelection(editor: MarkdownEditorHost): void {
  const ta = editor.sourceElement;
  if (ta) syncSelectionFrom(editor, ta);
}

/** Sync selection from for the markdown editor. */
export function syncSelectionFrom(
  editor: MarkdownEditorHost,
  ta: HTMLTextAreaElement,
): void {
  const sel: WarMarkdownEditorSelection = {
    start: ta.selectionStart,
    end: ta.selectionEnd,
    direction:
      ta.selectionDirection === 'backward'
        ? 'backward'
        : ta.selectionStart === ta.selectionEnd
          ? 'none'
          : 'forward',
  };
  setSourceSelection(editor, sel);
}

/** Set sel for the markdown editor. */
export function setSourceSelection(
  editor: MarkdownEditorHost,
  sel: WarMarkdownEditorSelection,
  silent: boolean = false,
): void {
  const internals = getMarkdownEditorInternals(editor);
  internals.sel = sel;
  const key = `${sel.start}:${sel.end}:${sel.direction}`;
  if (key !== internals.lastSelectionKey) {
    internals.lastSelectionKey = key;
    if (!silent) {
      editor.emit('selectionchange', { ...sel });
      emitViewStateChange(editor);
    }
  }
}

/** Unit for the markdown editor. */
export function getEditUnit(editor: MarkdownEditorHost): string {
  return editor.insertSpaces ? ' '.repeat(Math.max(1, editor.tabSize)) : '\t';
}

/** Never splits a surrogate pair or a combining sequence. */
export function getSnapOffset(
  editor: MarkdownEditorHost,
  text: string,
  offset: number,
): number {
  if (offset <= 0 || offset >= text.length) return offset;
  const SegmenterCtor = (
    Intl as unknown as {
      Segmenter?: new (
        l?: string,
        o?: object,
      ) => { segment(s: string): Iterable<{ index: number }> };
    }
  ).Segmenter;
  if (SegmenterCtor) {
    const from = Math.max(0, offset - 32);
    const slice = text.slice(from, offset + 32);
    let best = from;
    for (const seg of new SegmenterCtor(undefined, {
      granularity: 'grapheme',
    }).segment(slice)) {
      if (from + seg.index <= offset) best = from + seg.index;
      else break;
    }
    return best;
  }
  const c = text.charCodeAt(offset);
  return c >= 0xdc00 && c <= 0xdfff ? offset - 1 : offset;
}
