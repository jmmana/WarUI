/** Scroll sync between the panes of the split view, loaded with the other views. */
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import { getLineHeight } from './markdown-editor-layout.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import { applyAnchor, getScrollAnchor } from './markdown-editor-scroll.js';
import { mdClamp } from './md-commands.js';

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

/** Scrolls the other pane of the split view to follow the origin. */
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
