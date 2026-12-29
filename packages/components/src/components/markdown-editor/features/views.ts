/** Every view but the plain source one: preview, split divider and rich mode. */
import { mdRenderedStyles } from '../md-styles-rendered.js';
import type { MarkdownEditorHost } from '../markdown-editor-host.js';
import { applyScrollSync } from '../markdown-editor-scroll-sync.js';
import { applyPaneTabs, renderPaneTabs } from '../markdown-editor-pane-tabs.js';
import { renderDivider, renderPreviewPane } from '../markdown-editor-view-preview-pane.js';
import { renderRichPane } from '../markdown-editor-view-rich-pane.js';
import { renderPreview as updatePreview } from '../markdown-editor-view-preview-update.js';

export {
  renderPreviewNow,
  isRendering,
} from '../markdown-editor-view-preview-update.js';
export { getBlockAnchor, applyBlockAnchor } from '../markdown-editor-scroll-blocks.js';
export { syncFrom } from '../markdown-editor-scroll-sync.js';
export { applyLocate } from '../markdown-editor-locate.js';
export { renderRich } from '../markdown-editor-view-rich.js';
export {
  resolveSourceToPreview,
  resolvePreviewToSource,
} from '../markdown-editor-source-map.js';

export const styles = mdRenderedStyles;

/** Brings the preview and the split panes up to date after an update. */
export function renderPreview(
  editor: MarkdownEditorHost,
  changed: Map<PropertyKey, unknown>,
): void {
  applyPaneTabs(editor);
  applyScrollSync(editor, changed);
  updatePreview(editor, changed);
}

/** Renders one of the panes of these views. */
export function render(
  editor: MarkdownEditorHost,
  pane: 'preview' | 'rich' | 'divider' | 'tabs',
  empty: boolean,
) {
  if (pane === 'tabs') return renderPaneTabs(editor);
  if (pane === 'rich') return renderRichPane(editor, empty);
  return pane === 'preview'
    ? renderPreviewPane(editor, empty)
    : renderDivider(editor, editor.currentSplitRatio);
}
