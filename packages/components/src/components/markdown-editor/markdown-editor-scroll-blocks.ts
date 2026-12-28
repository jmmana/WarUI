/** The scroll anchor of a rendered pane (preview or rich), read from its source-mapped blocks. */
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import type { WarMarkdownEditorMode } from './markdown-editor-types.js';
import { mdClamp } from './md-commands.js';

/** The blocks of the pane that know which source line they come from. */
function getMappedBlocks(editor: MarkdownEditorHost, mode: WarMarkdownEditorMode): HTMLElement[] {
  const host = mode === 'wysiwyg' ? editor.richElement : editor.previewElement;
  return [...(host?.children ?? [])].filter((c) => c.hasAttribute('data-line')) as HTMLElement[];
}

/** The source line at the top of a scrolled pane, and how far into its block. */
export function getBlockAnchor(
  editor: MarkdownEditorHost,
  mode: WarMarkdownEditorMode,
  top: number,
): { line: number; offset: number } {
  for (const b of getMappedBlocks(editor, mode)) {
    if (b.offsetTop + b.offsetHeight > top) {
      const h = Math.max(1, b.offsetHeight);
      return { line: Number(b.dataset['line']), offset: mdClamp((top - b.offsetTop) / h, 0, 1) };
    }
  }
  return { line: 0, offset: 0 };
}

/** Scrolls a pane so that the anchor's source line is at its top. */
export function applyBlockAnchor(
  editor: MarkdownEditorHost,
  anchor: { line: number; offset: number },
  mode: WarMarkdownEditorMode,
  pane: HTMLElement,
): void {
  let target: HTMLElement | undefined;
  for (const b of getMappedBlocks(editor, mode))
    if (Number(b.dataset['line']) <= anchor.line) target = b;
  if (!target) {
    pane.scrollTop = 0;
    return;
  }
  const span = Math.max(1, Number(target.dataset['end']) - Number(target.dataset['line']));
  const within = (anchor.line - Number(target.dataset['line']) + anchor.offset) / span;
  pane.scrollTop = target.offsetTop + within * target.offsetHeight;
}
