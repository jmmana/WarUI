/** Between places in the source and in the preview, loaded with the views. */
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import type { WarMarkdownEditorSourceRange } from './markdown-editor-types.js';
import { mdClamp } from './md-commands.js';

/** Converts a 1-based line to the source offset of its start. */
export function getLineOffset(
  editor: MarkdownEditorHost,
  line: number,
): number {
  const lines = editor.text.split('\n');
  let at = 0;
  for (let i = 0; i < Math.min(line - 1, lines.length); i++)
    at += lines[i]!.length + 1;
  return at;
}

/**
 * The rendered block element nearest to a source offset: the innermost block containing it,
 * or the closest block before it. Returns null when nothing is rendered.
 */
export function resolveSourceToPreview(
  editor: MarkdownEditorHost,
  offset: number,
): HTMLElement | null {
  const host = editor.previewElement;
  if (!host) return null;
  const text = editor.text;
  const at = mdClamp(Math.trunc(Number(offset) || 0), 0, text.length);
  const line = text.slice(0, at).split('\n').length - 1;
  let best: HTMLElement | null = null;
  let bestSpan = Infinity;
  let before: HTMLElement | null = null;
  let beforeLine = -1;
  for (const el of host.querySelectorAll<HTMLElement>('[data-line]')) {
    const s = Number(el.dataset['line']);
    const e = Number(el.dataset['end']);
    if (line >= s && line < Math.max(e, s + 1)) {
      if (e - s <= bestSpan) {
        best = el;
        bestSpan = e - s;
      }
    } else if (s <= line && s >= beforeLine) {
      before = el;
      beforeLine = s;
    }
  }
  return best ?? before ?? host.querySelector<HTMLElement>('[data-line]');
}

/** The source range of the innermost mapped block that contains an element of the preview. */
export function resolvePreviewToSource(
  editor: MarkdownEditorHost,
  element: Element | null,
): WarMarkdownEditorSourceRange | null {
  const host = editor.previewElement;
  const hit = element?.closest?.<HTMLElement>('[data-line]');
  if (!host || !hit || !host.contains(hit)) return null;
  const pos = hit.dataset['sourcepos'];
  const m = pos ? /^(\d+):(\d+)-(\d+):(\d+)$/.exec(pos) : null;
  const lines = editor.text.split('\n');
  const sl = m ? Number(m[1]) : Number(hit.dataset['line']) + 1;
  const sc = m ? Number(m[2]) : 1;
  const el = m ? Number(m[3]) : Math.max(Number(hit.dataset['end']), sl);
  const ec = m ? Number(m[4]) : (lines[el - 1]?.length ?? 0) + 1;
  const startOffset = getLineOffset(editor, sl) + sc - 1;
  return {
    start: { line: sl, column: sc, offset: startOffset },
    end: { line: el, column: ec, offset: getLineOffset(editor, el) + ec - 1 },
  };
}
