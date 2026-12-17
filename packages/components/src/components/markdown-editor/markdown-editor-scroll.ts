import type { MarkdownEditorHost } from './markdown-editor-host.js';
import type { MdBlock } from './md-parse.js';
import { type MdPosition, mdToAst } from './md-ast.js';
import type {
  WarMarkdownEditorMode,
  WarMarkdownEditorSourceRange,
} from './markdown-editor-types.js';
import { applySavedSelection } from './markdown-editor-source.js';
import { syncSelectionFrom } from './markdown-editor-selection.js';
import { getLineHeight, getPaneElement } from './markdown-editor-layout.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import { mdClamp } from './md-commands.js';

/** Reads the top-of-viewport anchor of the active pane as a source line. */
export function getScrollAnchor(
  editor: MarkdownEditorHost,
  mode: WarMarkdownEditorMode = editor.currentMode,
): { line: number; offset: number } | undefined {
  const pane = getPaneElement(editor, mode);
  if (!pane) return undefined;
  if (mode === 'source' || mode === 'split') {
    const lh = getLineHeight(editor);
    return {
      line: Math.floor(pane.scrollTop / lh),
      offset: (pane.scrollTop % lh) / lh,
    };
  }
  const host = mode === 'wysiwyg' ? editor.richElement : editor.previewElement;
  const blocks = [...(host?.children ?? [])].filter((c) =>
    c.hasAttribute('data-line'),
  ) as HTMLElement[];
  const top = pane.scrollTop;
  for (const b of blocks) {
    if (b.offsetTop + b.offsetHeight > top) {
      const h = Math.max(1, b.offsetHeight);
      return {
        line: Number(b.dataset['line']),
        offset: mdClamp((top - b.offsetTop) / h, 0, 1),
      };
    }
  }
  return { line: 0, offset: 0 };
}

/** Apply anchor for the markdown editor. */
export function applyAnchor(
  editor: MarkdownEditorHost,
  anchor: { line: number; offset: number },
  mode: WarMarkdownEditorMode = editor.currentMode,
): void {
  const pane = getPaneElement(editor, mode);
  if (!pane) return;
  if (mode === 'source' || mode === 'split') {
    pane.scrollTop = (anchor.line + anchor.offset) * getLineHeight(editor);
    return;
  }
  const host = mode === 'wysiwyg' ? editor.richElement : editor.previewElement;
  const blocks = [...(host?.children ?? [])].filter((c) =>
    c.hasAttribute('data-line'),
  ) as HTMLElement[];
  let target: HTMLElement | undefined;
  for (const b of blocks)
    if (Number(b.dataset['line']) <= anchor.line) target = b;
  if (target) {
    const span = Math.max(
      1,
      Number(target.dataset['end']) - Number(target.dataset['line']),
    );
    const within =
      (anchor.line - Number(target.dataset['line']) + anchor.offset) / span;
    pane.scrollTop = target.offsetTop + within * target.offsetHeight;
  } else pane.scrollTop = 0;
}

/** Capture for the markdown editor. */
export function getViewCapture(
  editor: MarkdownEditorHost,
  mode: WarMarkdownEditorMode = editor.currentMode,
): void {
  const internals = getMarkdownEditorInternals(editor);
  const ta = editor.sourceElement;
  if (ta) syncSelectionFrom(editor, ta);
  const pane = getPaneElement(editor, mode);
  // Without layout (nothing scrolled yet) the stored anchor is still the truth.
  if (pane && pane.scrollHeight === 0 && internals.scroll) return;
  const anchor = getScrollAnchor(editor, mode);
  if (anchor) internals.scroll = anchor;
}

/** Restore view for the markdown editor. */
export function applyViewRestore(editor: MarkdownEditorHost): void {
  const internals = getMarkdownEditorInternals(editor);
  internals.selectionDirty = true;
  const ta = editor.sourceElement;
  if (ta) applySavedSelection(editor, ta);
  const caretAnchor =
    editor.scrollAnchorStrategy === 'caret' && internals.sel.start >= 0
      ? {
          line:
            editor.text.slice(0, internals.sel.start).split('\n').length - 1,
          offset: 0,
        }
      : undefined;
  const anchor = caretAnchor ?? internals.scroll;
  if (anchor) applyAnchor(editor, anchor);
  if (internals.focused && ta) ta.focus({ preventScroll: true });
}

/** Handle source scroll for the markdown editor. */
export function handleSourceScroll(editor: MarkdownEditorHost): void {
  if (editor.sourceHighlighting) {
    const ta = editor.sourceElement;
    const hl = editor.renderRoot.querySelector<HTMLElement>('.hl');
    if (ta && hl) {
      hl.scrollTop = ta.scrollTop;
      hl.scrollLeft = ta.scrollLeft;
    }
  }
  if (editor.currentMode === 'split') syncFrom(editor, 'source');
}

/** Handle preview scroll for the markdown editor. */
export function handlePreviewScroll(editor: MarkdownEditorHost): void {
  if (editor.currentMode === 'split') syncFrom(editor, 'preview');
}

/** Scrolls the source to the preview block under the top edge of the preview. */
function applyPreviewToSourceScroll(
  editor: MarkdownEditorHost,
  preview: HTMLElement,
  source: HTMLElement,
): void {
  const a = getScrollAnchor(editor);
  void a;
  const blocks = [...(editor.previewElement?.children ?? [])].filter((c) =>
    c.hasAttribute('data-line'),
  ) as HTMLElement[];
  let hit: HTMLElement | undefined;
  for (const b of blocks)
    if (b.offsetTop + b.offsetHeight > preview.scrollTop) {
      hit = b;
      break;
    }
  if (hit) {
    const lh = getLineHeight(editor);
    const line = Number(hit.dataset['line']);
    const frac = mdClamp(
      (preview.scrollTop - hit.offsetTop) / Math.max(1, hit.offsetHeight),
      0,
      1,
    );
    source.scrollTop = (line + frac * (Number(hit.dataset['end']) - line)) * lh;
  }
}

/** True when scroll sync is on and its direction allows the origin to drive the other pane. */
function isScrollSyncAllowed(
  editor: MarkdownEditorHost,
  origin: 'source' | 'preview',
): boolean {
  if (!editor.syncScroll) return false;
  if (editor.syncScrollDirection === 'source-to-preview')
    return origin === 'source';
  if (editor.syncScrollDirection === 'preview-to-source')
    return origin === 'preview';
  return true;
}

/** Sync from for the markdown editor. */
export function syncFrom(
  editor: MarkdownEditorHost,
  origin: 'source' | 'preview',
): void {
  const internals = getMarkdownEditorInternals(editor);
  if (internals.syncing || !isScrollSyncAllowed(editor, origin)) return;
  const preview = editor.previewElement?.parentElement;
  const source = editor.sourceElement;
  if (!preview || !source) return;
  internals.syncing = true;
  try {
    if (editor.syncScrollMode === 'proportional') {
      const from = origin === 'source' ? source : preview;
      const to = origin === 'source' ? preview : source;
      const range = Math.max(1, from.scrollHeight - from.clientHeight);
      to.scrollTop =
        (from.scrollTop / range) *
        Math.max(0, to.scrollHeight - to.clientHeight);
    } else if (origin === 'source') {
      const lh = getLineHeight(editor);
      applyAnchor(
        editor,
        {
          line: Math.floor(source.scrollTop / lh),
          offset: (source.scrollTop % lh) / lh,
        },
        'preview',
      );
    } else {
      applyPreviewToSourceScroll(editor, preview, source);
    }
  } finally {
    // Release on the next frame so the echoed scroll event is ignored.
    queueMicrotask(() => {
      internals.syncing = false;
    });
    const later =
      typeof requestAnimationFrame === 'function'
        ? requestAnimationFrame
        : (cb: () => void) => setTimeout(cb, 0);
    internals.syncing = true;
    later(() => {
      internals.syncing = false;
    });
  }
}

/** Spans for the markdown editor. */
export function getSourceSpans(
  editor: MarkdownEditorHost,
): Map<MdBlock, MdPosition> {
  const internals = getMarkdownEditorInternals(editor);
  const doc = editor.parsed;
  if (internals.spanCache?.doc !== doc) {
    const map = new Map<MdBlock, MdPosition>();
    mdToAst(doc, editor.text, map);
    internals.spanCache = { doc, map };
  }
  return internals.spanCache!.map;
}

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
