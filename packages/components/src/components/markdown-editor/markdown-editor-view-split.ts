/** How the two panes of the split view share the room. */
import { css } from 'lit';
import type { MarkdownEditorHost } from './markdown-editor-host.js';

/** `splitRatio` is the share of the pane at the start. */
export const markdownSplitStyles = css`
  [data-pane='source'] {
    flex-grow: var(--_source-grow, 1);
  }
  [data-pane='preview'] {
    flex-grow: var(--_preview-grow, 1);
  }
  .panes[data-preview-position='start'] > [data-pane='preview'] {
    order: -2;
  }
  .panes[data-preview-position='start'] > .divider {
    order: -1;
  }
`;

/** Writes the split ratio on the panes; outside split view there is none. */
export function applySplitRatio(editor: MarkdownEditorHost): void {
  const panes = editor.renderRoot.querySelector<HTMLElement>('.panes');
  if (!panes) return;
  const isSplit = editor.currentMode === 'split' && editor.layout !== 'tabs';
  const ratio = editor.currentSplitRatio;
  const isPreviewFirst = editor.previewPosition === 'start';
  const grow = (share: number) => (isSplit ? String(share * 2) : '');
  panes.style.setProperty(
    '--_source-grow',
    grow(isPreviewFirst ? 1 - ratio : ratio),
  );
  panes.style.setProperty(
    '--_preview-grow',
    grow(isPreviewFirst ? ratio : 1 - ratio),
  );
}
