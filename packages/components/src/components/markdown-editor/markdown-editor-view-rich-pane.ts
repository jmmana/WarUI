/** The rich editing surface. */
import { html, nothing } from 'lit';
import { getMessage } from './markdown-editor-messages.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import { resolveEditGuard } from './markdown-editor-source.js';
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import { handleRichInput, handleRichKey } from './markdown-editor-view-rich.js';

/** Renders the rich text pane. */
export function renderRichPane(editor: MarkdownEditorHost, empty: boolean) {
  const internals = getMarkdownEditorInternals(editor);
  return html`<div class="pane" data-pane="rich">
<div
part="rich"
class="rich"
role="textbox"
aria-multiline="true"
aria-label=${editor.label || getMessage(editor, 'rich', 'Rich text editor')}
aria-placeholder=${editor.placeholder || nothing}
aria-readonly=${editor.readOnly ? 'true' : nothing}
aria-disabled=${editor.disabled ? 'true' : nothing}
aria-describedby="rich-live"
tabindex=${editor.disabled ? '-1' : '0'}
contenteditable=${editor.readOnly || editor.disabled ? 'false' : 'true'}
dir=${editor.dir || nothing}
@input=${() => handleRichInput(editor)}
@keydown=${(e: KeyboardEvent) => handleRichKey(editor, e)}
@beforeinput=${internals.onBeforeInput}
@paste=${(e: ClipboardEvent) => resolveEditGuard(editor, e, 'paste')}
@cut=${(e: ClipboardEvent) => resolveEditGuard(editor, e, 'cut')}
@drop=${(e: DragEvent) => resolveEditGuard(editor, e, 'drop')}
></div>
${empty && editor.placeholder ? html`<p class="placeholder" data-role="placeholder">${editor.placeholder}</p>` : nothing}
<span
id="rich-live"
class="sr-only"
role="status"
aria-live="polite"
>${internals.richStatus}</span
>
</div>`;
}
