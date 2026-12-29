import type { MarkdownEditorHost } from './markdown-editor-host.js';
import { applyModeRequest } from './markdown-editor-layout.js';
import { getLabelTexts, getMessage } from './markdown-editor-messages.js';
import { getAllowedModes } from './markdown-editor-dialect.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import { handleTabKey } from './markdown-editor-keyboard.js';
import { html, nothing } from 'lit';
import { resolveEditGuard } from './markdown-editor-source.js';

type Labels = ReturnType<typeof getLabelTexts>;

/** Renders the mode switcher tabs. */
export function renderModeSwitcher(editor: MarkdownEditorHost, mode: string, labels: Labels, modes: ReturnType<typeof getAllowedModes>) {
  return html`<div
part="modes"
class="modes"
role="tablist"
aria-label=${getMessage(editor, 'modeSwitcher')}
>
${modes.map(
              (m) =>
                html`<button
part="mode"
class="mode"
type="button"
role="tab"
data-mode=${m}
aria-selected=${m === mode ? 'true' : 'false'}
tabindex=${m === mode ? '0' : '-1'}
aria-label=${labels[m]}
?disabled=${editor.disabled}
@click=${() => applyModeRequest(editor, m, 'user')}
@keydown=${(e: KeyboardEvent) => handleTabKey(editor, e, modes, m)}
>
${labels[m]}
</button>`,
            )}
</div>`;
}

/** Renders the source and preview tabs of the split layout in tabs mode. */
export function renderPaneTabs(editor: MarkdownEditorHost, labels: Labels) {
  return html`<div
class="modes"
role="tablist"
aria-label=${getMessage(editor, 'panes')}
data-role="pane-tabs"
>
${(['source', 'preview'] as const).map(
              (t) =>
                html`<button
class="mode"
type="button"
role="tab"
data-tab=${t}
aria-selected=${editor.activeTab === t ? 'true' : 'false'}
@click=${() => {
                    editor.activeTab = t;
                  }}
>
${t === 'source' ? labels.source : labels.preview}
</button>`,
            )}
</div>`;
}

/** Renders the source pane with its highlight layer and textarea. */
export function renderSourcePane(editor: MarkdownEditorHost, highlight: unknown) {
  const internals = getMarkdownEditorInternals(editor);
  return html`<div part="source-pane" class="pane" data-pane="source">
<div class="stack">
${highlight}
<textarea
part="source"
class="source"
spellcheck="false"
wrap=${editor.lineWrapping ? 'soft' : 'off'}
placeholder=${editor.placeholder}
aria-label=${editor.label || getMessage(editor, 'source')}
aria-multiline="true"
aria-placeholder=${editor.placeholder || nothing}
aria-readonly=${editor.readOnly ? 'true' : nothing}
aria-disabled=${editor.disabled ? 'true' : nothing}
aria-describedby="hint"
aria-required=${editor.required ? 'true' : nothing}
dir=${editor.dir || nothing}
lang=${editor.lang || nothing}
?readonly=${editor.readOnly}
?disabled=${editor.disabled}
@input=${internals.onInput}
@beforeinput=${internals.onBeforeInput}
@keydown=${internals.onSourceKey}
@keyup=${internals.syncSelection}
@select=${internals.syncSelection}
@pointerup=${internals.syncSelection}
@focus=${internals.syncSelection}
@scroll=${internals.onSourceScroll}
@paste=${(e: ClipboardEvent) => resolveEditGuard(editor, e, 'paste')}
@cut=${(e: ClipboardEvent) => resolveEditGuard(editor, e, 'cut')}
@drop=${(e: DragEvent) => resolveEditGuard(editor, e, 'drop')}
@compositionstart=${internals.onCompositionStart}
@compositionend=${internals.onCompositionEnd}
></textarea>
</div>
<span id="hint" class="sr-only"
>${getMessage(editor, 'tabHint')}</span
>
</div>`;
}

/**
 * Renders a preview or rich pane. Until the views chunk has loaded, or if it
 * fails to, the document shows as plain (escaped) text instead of nothing.
 */
export function renderViewPane(
  editor: MarkdownEditorHost,
  pane: 'preview' | 'rich',
  empty: boolean,
) {
  const view = editor.renderFeature('views', pane, empty);
  if (view !== nothing) return view;
  return html`<div class="pane" data-pane="plain" style="white-space:pre-wrap">${editor.text}</div>`;
}

export { renderRichPane } from './markdown-editor-view-rich-pane.js';
export {
  renderDivider,
  renderPreviewPane,
} from './markdown-editor-view-preview-pane.js';
