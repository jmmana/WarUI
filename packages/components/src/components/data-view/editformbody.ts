/* eslint-disable @typescript-eslint/no-base-to-string */
/** What a popup or panel editor shows: the app's template, or a field per entry. */
import { html, nothing, type TemplateResult } from 'lit';
import type { WarDataViewEditing } from './edit.js';
import type { WarDataViewEditorContext, WarDataViewFormField } from './editform.js';

interface BodyForm {
  key: string | number;
  draft: Record<string, unknown>;
  errors: { field: string; message: string }[];
}

interface BodyHost {
  selectedKeys?: unknown[];
  readonly shadowRoot: ShadowRoot | null;
}

/** True for the panel asked for with `form` or a position, the names that carry these states. */
const isFormPanel = (options: WarDataViewEditing): boolean =>
  options.editMode === 'form' || !!options.formEditorPosition;

/** A way back to the row in the list that leaves the panel open. */
function renderListLink(host: BodyHost, key: string | number): TemplateResult {
  const focus = () =>
    host.shadowRoot?.querySelector<HTMLElement>(`[data-war-row][data-key="${String(key)}"]`)?.focus();
  return html`<button type="button" data-to-list @click=${focus}>Back to the list</button>`;
}

/** One labelled input of the form. */
function renderField(form: BodyForm, entry: WarDataViewFormField, index: number): TemplateResult {
  const id = `war-form-${String(index)}`;
  const error = form.errors.find((e) => e.field === entry.field);
  return html`<label for=${id} part="edit-label">${entry.label ?? entry.field}</label
    ><input
      id=${id}
      data-group=${entry.group ?? ''}
      type=${entry.type ?? 'text'}
      ?readonly=${entry.readOnly}
      aria-invalid=${error ? 'true' : 'false'}
      aria-describedby=${error ? `${id}-error` : ''}
      .value=${String(form.draft[entry.field] ?? '')}
      @input=${(event: Event) => {
        const raw = (event.target as HTMLInputElement).value;
        form.draft[entry.field] = entry.type === 'number' && raw !== '' ? Number(raw) : raw;
      }}
    />`;
}

/** The body of the editor; a form panel says when several items are selected. */
export function renderFormBody(
  host: BodyHost,
  options: WarDataViewEditing,
  fields: WarDataViewFormField[],
  form: BodyForm,
  context: WarDataViewEditorContext,
): TemplateResult {
  const link = isFormPanel(options) ? renderListLink(host, form.key) : nothing;
  if (isFormPanel(options) && (host.selectedKeys?.length ?? 0) > 1)
    return html`<p part="editor-multi" role="status">Editing several items at once is not supported.</p>${link}`;
  if (options.editorTemplate) return html`${options.editorTemplate(context)}${link}`;
  return html`${fields.map((entry, index) => renderField(form, entry, index))}<button type="button" data-save @click=${() => context.save()}>
      Save</button
    ><button type="button" data-cancel @click=${() => context.cancel()}>Cancel</button>${link}`;
}
