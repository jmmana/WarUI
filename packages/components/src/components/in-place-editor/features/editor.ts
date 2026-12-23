/** The editing state: field, unit, buttons, counter and preview. Loaded once `editing` is set. */
import { html, nothing, type TemplateResult } from 'lit';
import { inPlaceEditorText } from '../in-place-editor-model.js';
import { formatMarkdown } from '../in-place-editor-text-tools.js';
import { handleBlurOut, handleFieldKey } from '../in-place-editor-keys.js';
import type { InPlaceEditorHost } from '../in-place-editor-host.js';
import { renderCounter, renderField } from '../in-place-editor-field-view.js';

export { handleCommit, handleFlush, handleSave } from '../in-place-editor-save.js';

/** The unit select of a number field. */
function renderUnitSelect(host: InPlaceEditorHost) {
  return host.units.length && host.type === 'number'
    ? html`<select
        class="field"
        aria-label=${host.unit || 'unit'}
        @change=${(e: Event) => {
          host.unit = (e.target as HTMLSelectElement).value;
        }}
      >
        ${host.units.map((u) => html`<option value=${u} ?selected=${u === host.unit}>${u}</option>`)}
      </select>`
    : nothing;
}

/** The save and cancel buttons. */
function renderButtons(host: InPlaceEditorHost) {
  return host.showButtons
    ? html`<span class="row" part="buttons">
        <button
          type="button"
          part="save"
          @click=${() => void host.save()}
          ?disabled=${host.saving}
        >
          ${host.saveLabel || host.msg('save')}
        </button>
        <button type="button" part="cancel" @click=${() => host.cancel()}>
          ${host.cancelLabel || host.msg('cancel')}
        </button>
      </span>`
    : nothing;
}

/** Renders the editing UI. */
export function render(host: InPlaceEditorHost): TemplateResult {
  const label = host.label || host.name;
  const invalid = host.errors.length > 0;
  const input = (type: string, extra: Record<string, unknown> = {}) =>
    html`<input
      class="field"
      part="editor"
      .type=${type}
      .value=${inPlaceEditorText(host.draft ?? '')}
      name=${host.name || nothing}
      form=${host.form || nothing}
      placeholder=${host.placeholder || nothing}
      maxlength=${host.maxLength !== undefined && host.type !== 'number' ? host.maxLength : nothing}
      min=${host.min ?? nothing}
      max=${host.max ?? nothing}
      step=${host.step ?? nothing}
      ?required=${host.required}
      aria-label=${label || nothing}
      aria-invalid=${invalid ? 'true' : 'false'}
      aria-describedby=${invalid ? 'err' : nothing}
      autocomplete=${extra.autocomplete ?? nothing}
      @input=${(e: Event) => host.setDraft((e.target as HTMLInputElement).value)}
      @keydown=${(e: KeyboardEvent) => handleFieldKey(host, e)}
      @blur=${(e: FocusEvent) => handleBlurOut(host, e)}
    />`;
  const slotted = host.querySelector('[slot="editor"]');
  let field: TemplateResult;
  if (host.type === 'custom' || slotted)
    field = html`<slot name="editor"></slot>`;
  else field = renderField(host, input, label, invalid);
  return html`<div class="row" part="row">
      ${field} ${renderUnitSelect(host)} ${renderButtons(host)}
    </div>
    ${host.counter ? renderCounter(host) : nothing}
    ${host.preview ? html`<div class="hint-text" part="preview">${host.previewTemplate ? host.previewTemplate(host.draft) : host.type === 'richtext' ? '' : formatMarkdown(inPlaceEditorText(host.draft))}</div>` : nothing}`;
}
