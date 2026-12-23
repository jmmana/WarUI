import type { MarkdownEditorHost } from './markdown-editor-host.js';
import { getAllowedModes } from './markdown-editor-dialect.js';
import { getLabelTexts, getMessage } from './markdown-editor-messages.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import { renderHelp } from './markdown-editor-keyboard.js';
import { html, nothing } from 'lit';
import { renderToolbarSlot } from './markdown-editor-toolbar-slot.js';
import { loadViews } from './markdown-editor-view-loading.js';
import { renderModeSwitcher, renderPaneTabs, renderSourcePane, renderViewPane } from './markdown-editor-template-panes.js';

/** Renders the character count and the dialect announcement region. */
function renderFooter(editor: MarkdownEditorHost, internals: ReturnType<typeof getMarkdownEditorInternals>) {
  return html`
${
      editor.showStatus
        ? html`<div class="status" role="status">
${editor.text.length} ${getMessage(editor, editor.text.length === 1 ? 'character' : 'characters')}
</div>`
        : nothing
    }
<span
class="sr-only"
data-role="dialect-live"
role="status"
aria-live="polite"
>${internals.dialectAnnouncement}</span
>
`;
}

/** Render for the markdown editor. */
export function render(editor: MarkdownEditorHost) {
  const internals = getMarkdownEditorInternals(editor);
  const mode = editor.currentMode;
  const labels = getLabelTexts(editor);
  const showSource =
    mode === 'source' ||
    (mode === 'split' &&
      (editor.layout !== 'tabs' || editor.activeTab === 'source'));
  const showRich = mode === 'wysiwyg';
  const showPreview =
    mode === 'preview' ||
    (mode === 'split' &&
      (editor.layout !== 'tabs' || editor.activeTab === 'preview'));
  const empty = editor.text === '';
  const split = mode === 'split' && editor.layout !== 'tabs';
  const modes = getAllowedModes(editor);
  if (mode !== 'source') loadViews(editor);
  // The textarea hides its own text under the highlight layer, so only mark it once that layer exists.
  const highlight = showSource ? editor.renderFeature('highlighting') : nothing;
  return html`<div
part="base"
class="base"
data-mode=${mode}
?data-wrap=${editor.lineWrapping}
?data-highlight=${highlight !== nothing}
?data-virtualized=${editor.virtualization}
aria-disabled=${editor.disabled ? 'true' : nothing}
>
${editor.showModeSwitcher ? renderModeSwitcher(editor, mode, labels, modes) : nothing}
${renderToolbarSlot(editor)}
${mode === 'split' && editor.layout === 'tabs' ? renderPaneTabs(editor, labels) : nothing}
<div
class="panes"
data-layout=${editor.layout}
data-preview-position=${editor.previewPosition}
@keydown=${internals.onKeyDown}
>
${showSource ? renderSourcePane(editor, highlight) : nothing}
${showRich ? renderViewPane(editor, 'rich', empty) : nothing}
${split && editor.resizable !== undefined ? editor.renderFeature('views', 'divider', empty) : nothing}
${showPreview ? renderViewPane(editor, 'preview', empty) : nothing}
</div>
${renderFooter(editor, internals)}
${editor.helpOpen ? renderHelp(editor) : nothing}
</div>`;
}
