import { featureModule } from '../../base/features.js';
import type * as ViewsFeature from './features/views.js';
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import type { MdBlock } from './md-parse.js';
import { type MdPosition, mdToAst } from './md-ast.js';
import type {
  WarMarkdownEditorMode,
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

/** Follows a scroll in the other pane; the code comes with the other views. */
function syncPaneScroll(
  editor: MarkdownEditorHost,
  origin: 'source' | 'preview',
): void {
  featureModule<typeof ViewsFeature>(editor, 'views')?.syncFrom(editor, origin);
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
  if (editor.currentMode === 'split') syncPaneScroll(editor, 'source');
}

/** Handle preview scroll for the markdown editor. */
export function handlePreviewScroll(editor: MarkdownEditorHost): void {
  if (editor.currentMode === 'split') syncPaneScroll(editor, 'preview');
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
  return internals.spanCache.map;
}

// Mapping a place in the preview comes with the views that draw it.
export {
  getLineOffset,
  resolveSourceToPreview,
  resolvePreviewToSource,
} from './markdown-editor-source-map.js';
