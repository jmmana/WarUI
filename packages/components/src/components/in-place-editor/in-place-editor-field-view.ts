/** The field and counter of the editing state, by `type`. */
import { html, nothing, type TemplateResult } from 'lit';
import { inPlaceEditorText } from './in-place-editor-model.js';
import { getCount } from './in-place-editor-text-tools.js';
import {
  renderAutocompleteField,
  renderCheckboxField,
  renderCompoundField,
  renderKeyValueField,
  renderRatingField,
  renderRichTextField,
  renderSelectField,
  renderTagsField,
  type FieldListeners,
} from './in-place-editor-fields.js';
import { handleBlurOut, handleFieldKey } from './in-place-editor-keys.js';
import type { InPlaceEditorHost } from './in-place-editor-host.js';

/** Renders the input that matches the editor type. */
export function renderField(
  host: InPlaceEditorHost,
  input: (type: string, extra?: Record<string, unknown>) => TemplateResult,
  label: string,
  invalid: boolean,
): TemplateResult {
  const listen: FieldListeners = {
    key: (e: KeyboardEvent) => handleFieldKey(host, e),
    blur: (e: FocusEvent) => handleBlurOut(host, e),
  };
  switch (host.type) {
    case 'textarea':
      return renderTextareaField(host, label, invalid, listen);
    case 'select':
      return renderSelectField(host, label, listen);
    case 'boolean':
    case 'switch':
      return renderCheckboxField(host, label, listen);
    case 'rating':
      return renderRatingField(host, label, listen);
    case 'richtext':
      return renderRichTextField(host, label, listen);
    case 'tags':
    case 'list':
      return renderTagsField(host, label, listen);
    case 'autocomplete':
      return renderAutocompleteField(host, label, listen);
    case 'compound':
      return renderCompoundField(host, listen);
    case 'keyvalue':
      return renderKeyValueField(host, label, listen);
    case 'secret':
      return html`<span class="row"
        >${input(host.revealed ? 'text' : 'password', { autocomplete: 'off' })}
        ${host.reveal ? html`<button type="button" @click=${() => host.setRevealed(!host.revealed)}>${host.revealed ? host.msg('hide') : host.msg('reveal')}</button>` : nothing}</span
      >`;
    default:
      return renderNativeField(host, input, host.type);
  }
}

/** The native input of the simple types, with the options some of them need. */
function renderNativeField(
  _host: InPlaceEditorHost,
  input: (type: string, extra?: Record<string, unknown>) => TemplateResult,
  type: string,
): TemplateResult {
  switch (type) {
    case 'date':
      return input('date');
    case 'time':
      return input('time');
    case 'datetime':
      return input('datetime-local');
    case 'range':
      return input('range');
    case 'color':
      return input('color');
    case 'file':
      return input('file');
    case 'number':
      return input('number');
    case 'email':
      return input('email', { autocomplete: 'email' });
    case 'tel':
      return input('tel');
    case 'url':
      return input('url');
    default:
      return input('text');
  }
}

/** The multi-line text field. */
function renderTextareaField(
  host: InPlaceEditorHost,
  label: string,
  invalid: boolean,
  listen: FieldListeners,
): TemplateResult {
  return html`<textarea
    class="field"
    part="editor"
    rows=${host.rows}
    .value=${inPlaceEditorText(host.draft ?? '')}
    maxlength=${host.maxLength ?? nothing}
    aria-label=${label || nothing}
    aria-invalid=${invalid ? 'true' : 'false'}
    @input=${(e: Event) => host.setDraft((e.target as HTMLTextAreaElement).value)}
    @keydown=${listen.key}
    @blur=${listen.blur}
  ></textarea>`;
}

/** Renders the character counter. */
export function renderCounter(host: InPlaceEditorHost): TemplateResult {
  const n = getCount(
    inPlaceEditorText(host.draft ?? ''),
    host.countBy,
  );
  return html`<div class="counter" part="counter" aria-live="polite">
    ${
      host.maxLength !== undefined
        ? host.msg('count', { count: n, max: host.maxLength })
        : inPlaceEditorText(n)
    }
  </div>`;
}
