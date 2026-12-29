/** Outline, go to line and footnote jumps: their panel, their bar and the methods behind them. */
import { css, html } from 'lit';
import type { MarkdownEditorHost } from '../markdown-editor-host.js';
import { findStyles } from '../markdown-editor-find-styles.js';
import { renderGoToBar } from '../markdown-editor-navigate-goto.js';
import { syncReaderLine } from '../markdown-editor-navigate-lines.js';
import { renderOutline } from '../markdown-editor-navigate-outline.js';
import { getNavigateState } from '../markdown-editor-navigate-state.js';
import { navigateStyles } from '../markdown-editor-navigate-styles.js';

export {
  applyFootnoteJump,
  isCaretOnFootnote,
} from '../markdown-editor-navigate-footnotes.js';
export { openGoToBar as openGoToLine } from '../markdown-editor-navigate-goto.js';
export {
  applyGoToLine,
  applyHeadingScroll,
  getActiveHeadingId,
} from '../markdown-editor-navigate-lines.js';
export { applyTableOfContents } from '../markdown-editor-navigate-toc.js';

export const styles = css`
  ${findStyles}
  ${navigateStyles}
`;

const watched = new WeakSet<object>();

/** Follows the reader: the caret when it moves, else the top of the scrolled pane. */
function syncReader(editor: MarkdownEditorHost): void {
  if (watched.has(editor)) return;
  watched.add(editor);
  editor.addEventListener('war-selectionchange', () =>
    syncReaderLine(editor, 'caret'),
  );
  // Scroll events do not bubble out of a pane, so they are caught on the way down.
  editor.renderRoot.addEventListener(
    'scroll',
    () => syncReaderLine(editor, 'scroll'),
    true,
  );
}

/** The outline and the go to line bar, with what they have to say aloud. */
export function render(editor: MarkdownEditorHost) {
  syncReader(editor);
  return html`${renderOutline(editor)}${renderGoToBar(editor)}<span
      class="sr-only"
      role="status"
      data-role="navigate-live"
      >${getNavigateState(editor).announcement}</span
    >`;
}
