import type { MarkdownEditorHost } from './markdown-editor-host.js';
import { getAllowedModes } from './markdown-editor-dialect.js';
import { getLabelTexts, getMessage } from './markdown-editor-messages.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import { renderHelp } from './markdown-editor-keyboard.js';
import { html, nothing } from 'lit';
import { isTabbedMode } from './markdown-editor-view-mode.js';
import { featureModule } from '../../base/features.js';
import { renderToolbarSlot } from './markdown-editor-toolbar-slot.js';
import { loadViews } from './markdown-editor-view-loading.js';
import {
  renderModeSwitcher,
  renderSourcePane,
  renderViewPane,
} from './markdown-editor-template-panes.js';

/** Renders the character count and the dialect announcement region. */
function renderFooter(
  editor: MarkdownEditorHost,
  internals: ReturnType<typeof getMarkdownEditorInternals>,
) {
  return html`
    ${
      editor.showStatus && editor.showStatusBar === undefined
        ? html`<div part="status-bar" class="status" role="status">
            ${editor.text.length}
            ${getMessage(editor, editor.text.length === 1 ? 'character' : 'characters')}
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

/** How the two panes share the room: `splitRatio` is the pane at the start. */
function getPaneShares(editor: MarkdownEditorHost): string {
  const ratio = editor.currentSplitRatio;
  const [source, preview] =
    editor.previewPosition === 'start'
      ? [1 - ratio, ratio]
      : [ratio, 1 - ratio];
  return `--_source-grow:${source * 2};--_preview-grow:${preview * 2}`;
}

/** The divider, or its room until the views that draw it have loaded. */
function renderDividerSpace(editor: MarkdownEditorHost, empty: boolean) {
  // Once the views are here the divider is theirs, whatever they draw.
  if (featureModule(editor, 'views'))
    return editor.renderFeature('views', 'divider', empty);
  return html`<div class="divider" style="visibility:hidden"></div>`;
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
  // F12 on a footnote must be answered at once: its check comes with such a text.
  if (editor.text.includes('[^')) loadViews(editor, 'navigate');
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
    ${editor.showModeSwitcher && !isTabbedMode(editor) ? renderModeSwitcher(editor, mode, labels, modes) : nothing}
    ${editor.renderFeature('frame', 'head')}
    ${renderToolbarSlot(editor)} ${editor.renderFeature('find')}
    ${editor.renderFeature('navigate')}
    ${mode === 'split' && editor.layout === 'tabs' ? editor.renderFeature('views', 'tabs', empty) : nothing}
    <div
      part="workspace"
      class="panes"
      data-layout=${editor.layout}
      data-preview-position=${editor.previewPosition}
      style=${split ? getPaneShares(editor) : nothing}
      @keydown=${internals.onKeyDown}
    >
      ${showSource ? renderSourcePane(editor, highlight) : nothing}
      ${showRich ? renderViewPane(editor, 'rich', empty) : nothing}
      ${split && editor.resizable !== undefined ? renderDividerSpace(editor, empty) : nothing}
      ${showPreview ? renderViewPane(editor, 'preview', empty) : nothing}
    </div>
    ${renderFooter(editor, internals)} ${editor.renderFeature('frame', 'foot')}
    ${editor.helpOpen ? renderHelp(editor) : nothing}
  </div>`;
}
