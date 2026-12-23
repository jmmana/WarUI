import { html, nothing, type TemplateResult } from 'lit';
import type { InPlaceEditorHost } from './in-place-editor-host.js';
import { inPlaceEditorText } from './in-place-editor-model.js';

/** Key and blur listeners shared by the field templates. */
export interface FieldListeners {
  key: (e: KeyboardEvent) => void;
  blur: (e: FocusEvent) => void;
}

/** The select, single or multiple. */
export function renderSelectField(
  host: InPlaceEditorHost,
  label: string,
  listen: FieldListeners,
): TemplateResult {
  return html`<select
    class="field"
    part="editor"
    ?multiple=${host.multiple}
    aria-label=${label || nothing}
    @change=${(e: Event) => {
      const el = e.target as HTMLSelectElement;
      host.setDraft(
        host.multiple
          ? [...el.selectedOptions].map((o) => o.value)
          : el.value,
      );
    }}
    @keydown=${listen.key}
    @blur=${listen.blur}
  >
    ${host.options.map(
      (o) =>
        html`<option
          value=${o.value}
          ?disabled=${o.disabled}
          ?selected=${
            host.multiple
              ? (host.draft as string[]).includes(o.value)
              : host.draft === o.value
          }
        >
          ${o.label ?? o.value}
        </option>`,
    )}
  </select>`;
}

/** The checkbox or switch. */
export function renderCheckboxField(
  host: InPlaceEditorHost,
  label: string,
  listen: FieldListeners,
): TemplateResult {
  return html`<input
    class="field"
    part="editor"
    type="checkbox"
    role=${host.type === 'switch' ? 'switch' : nothing}
    .checked=${Boolean(host.draft)}
    aria-label=${label || nothing}
    @change=${(e: Event) => host.setDraft((e.target as HTMLInputElement).checked)}
    @keydown=${listen.key}
    @blur=${listen.blur}
  />`;
}

/** The five-star rating. */
export function renderRatingField(
  host: InPlaceEditorHost,
  label: string,
  listen: FieldListeners,
): TemplateResult {
  return html`<span
    role="radiogroup"
    part="editor"
    aria-label=${label || nothing}
  >
    ${[1, 2, 3, 4, 5].map(
      (n) =>
        html`<button
          type="button"
          role="radio"
          aria-checked=${Number(host.draft) >= n ? 'true' : 'false'}
          aria-label=${inPlaceEditorText(n)}
          @click=${() => host.setDraft(n)}
          @keydown=${listen.key}
        >
          ${Number(host.draft) >= n ? '★' : '☆'}
        </button>`,
    )}
  </span>`;
}

/** The editable rich text box. */
export function renderRichTextField(
  host: InPlaceEditorHost,
  label: string,
  listen: FieldListeners,
): TemplateResult {
  return html`<div
    class="field richtext"
    part="editor"
    contenteditable="true"
    role="textbox"
    aria-multiline="true"
    aria-label=${label || nothing}
    .innerText=${inPlaceEditorText(host.draft ?? '')}
    @input=${(e: Event) => host.setDraft((e.target as HTMLElement).innerText)}
    @keydown=${listen.key}
    @blur=${listen.blur}
  ></div>`;
}

/** The tag list with its input and suggestions. */
export function renderTagsField(
  host: InPlaceEditorHost,
  label: string,
  listen: FieldListeners,
): TemplateResult {
  return html`<span class="row" part="editor">
    ${(host.draft as string[]).map(
      (tag, i) =>
        html`<span class="tag"
          >${tag}<button
            type="button"
            aria-label=${`${host.msg('cancel')} ${tag}`}
            @click=${() => host.removeTag(i)}
          >
            ×
          </button></span
        >`,
    )}
    <input
      class="field"
      aria-label=${label || nothing}
      list="options"
      @input=${(e: Event) => host.queryLookup((e.target as HTMLInputElement).value)}
      @keydown=${listen.key}
      @blur=${listen.blur}
    />
    <datalist id="options">
      ${host.lookup.map((o) => html`<option value=${o}></option>`)}
    </datalist>
  </span>`;
}

/** The combobox with suggestions. */
export function renderAutocompleteField(
  host: InPlaceEditorHost,
  label: string,
  listen: FieldListeners,
): TemplateResult {
  return html`<span class="row"
    ><input
      class="field"
      part="editor"
      role="combobox"
      aria-expanded=${host.lookup.length ? 'true' : 'false'}
      list="options"
      .value=${inPlaceEditorText(host.draft ?? '')}
      aria-label=${label || nothing}
      @input=${(e: Event) => host.setDraft((e.target as HTMLInputElement).value)}
      @keydown=${listen.key}
      @blur=${listen.blur}
    />
    <datalist id="options">
      ${host.lookup.map((o) => html`<option value=${o}></option>`)}
    </datalist></span
  >`;
}

/** The row of inputs of a compound value. */
export function renderCompoundField(
  host: InPlaceEditorHost,
  listen: FieldListeners,
): TemplateResult {
  return html`<span class="row" part="editor"
    >${host.fields.map(
      (f) =>
        html`<input
          class="field"
          aria-label=${f.label ?? f.name}
          .type=${f.type ?? 'text'}
          ?required=${f.required}
          .value=${inPlaceEditorText((host.draft as Record<string, unknown>)[f.name] ?? '')}
          @input=${(e: Event) => host.setDraft({ ...(host.draft as Record<string, unknown>), [f.name]: (e.target as HTMLInputElement).value })}
          @keydown=${listen.key}
        />`,
    )}</span
  >`;
}

/** The text area of key-value pairs. */
export function renderKeyValueField(
  host: InPlaceEditorHost,
  label: string,
  listen: FieldListeners,
): TemplateResult {
  return html`<textarea
    class="field"
    part="editor"
    rows=${host.rows}
    aria-label=${label || nothing}
    .value=${inPlaceEditorText(host.draft ?? '')}
    @input=${(e: Event) => host.setDraft((e.target as HTMLTextAreaElement).value)}
    @keydown=${listen.key}
    @blur=${listen.blur}
  ></textarea>`;
}
