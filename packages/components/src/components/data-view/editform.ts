/* eslint-disable @typescript-eslint/no-base-to-string */
import { html, nothing, type TemplateResult } from 'lit';
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import type { WarDataViewEditing } from './edit.js';
import { applyFormCheck } from './editformcheck.js';
import { focusPopup, getReturnFocus, handlePopupTab } from './editmodal.js';
import { getEditorMode, getEditorStyle, getPopupTitle, isReplaceEditor, renderBackdrop } from './editoptions.js';

type Key = string | number;
type Item = Record<string, unknown>;

export interface WarDataViewFormField {
  field: string;
  label?: string;
  type?: 'text' | 'number';
  readOnly?: boolean;
  group?: string;
}

export interface WarDataViewEditorContext {
  draft: Item;
  save(): boolean;
  cancel(): void;
}

declare module './edit.js' {
  interface WarDataViewEditing {
    /** Dialog, docked panel, or panel that replaces the view. */
    editMode?: 'inline' | 'dialog' | 'popup' | 'panel' | 'form' | 'replace';
    formFields?: (string | WarDataViewFormField)[];
    editorTemplate?: (context: WarDataViewEditorContext) => TemplateResult;
    editorTitle?: (item: Item) => string;
  }
}

interface FormHost extends HTMLElement {
  editing?: WarDataViewEditing;
  getItemByKey?(key: Key): unknown;
  updateItems(item: Item, replace?: boolean): unknown;
  requestUpdate(): void;
  readonly updateComplete: Promise<boolean>;
}

interface Form {
  key: Key;
  draft: Item;
  original: Item;
  scroll: number;
  /** A popup gives the focus back to where it was. */
  returnFocus?: HTMLElement;
  errors: { field: string; message: string }[];
  passed?: unknown[];
}
const forms = new WeakMap<object, Form>();
export const formOf = (host: object): Readonly<Form> | undefined =>
  forms.get(host);

const fire = (
  host: FormHost,
  name: string,
  detail: unknown,
  cancelable = false,
): boolean =>
  host.dispatchEvent(
    new CustomEvent(`war-${name}`, {
      detail,
      cancelable,
      bubbles: true,
      composed: true,
    }),
  );

const fieldsOf = (host: FormHost): WarDataViewFormField[] =>
  (host.editing?.formFields ?? host.editing?.editableFields ?? []).map(
    (entry) => (typeof entry === 'string' ? { field: entry } : entry),
  );

export const isFormDirty = (host: FormHost): boolean => {
  const form = forms.get(host);
  return (
    !!form &&
    fieldsOf(host).some(
      ({ field }) => !Object.is(form.draft[field], form.original[field]),
    )
  );
};

const restoreFocus = (host: FormHost, key: Key): void =>
  host.shadowRoot
    ?.querySelector<HTMLElement>(`[data-war-row][data-key="${String(key)}"]`)
    ?.focus();

/** Opens the dialog or panel editor; a dirty draft triggers the guard. */
export function openEditorForm(host: FormHost, key: Key): boolean {
  const item = host.getItemByKey?.(key) as Item | undefined;
  const options = host.editing;
  if (!item || !options || options.editable === false) return false;
  const current = forms.get(host);
  if (current && current.key === key) return true;
  if (
    current &&
    isFormDirty(host) &&
    !fire(host, 'editor-guard', { from: current.key, to: key }, true)
  )
    return false;
  if (!fire(host, 'edit-start', { item, key, field: undefined }, true))
    return false;
  forms.set(host, {
    key,
    draft: { ...item },
    original: { ...item },
    scroll: host.scrollTop,
    returnFocus:
      options.editMode === 'popup'
        ? (current?.returnFocus ?? getReturnFocus(host.ownerDocument))
        : undefined,
    errors: [],
  });
  host.toggleAttribute('data-editor-replace', isReplaceEditor(options));
  host.requestUpdate();
  fire(host, 'editor-open', { key, item });
  void host.updateComplete.then(() => {
    const panel = host.shadowRoot?.querySelector<HTMLElement>('[part="edit-form"]');
    panel?.querySelector<HTMLElement>('input:not([readonly])')?.focus();
    if (panel && options.editMode === 'popup') focusPopup(panel);
  });
  return true;
}

/** Closes the editor and gives the focus back. */
export function closeEditorForm(
  host: FormHost,
  reason: 'save' | 'cancel',
): void {
  const form = forms.get(host);
  if (!form) return;
  forms.delete(host);
  host.removeAttribute('data-editor-replace');
  host.requestUpdate();
  fire(host, 'editor-close', { key: form.key, reason });
  if (form.returnFocus?.isConnected) form.returnFocus.focus();
  else restoreFocus(host, form.key);
  host.scrollTop = form.scroll;
}

/** Saves every changed field in one commit event. */
function handleFormSave(host: FormHost): boolean {
  const form = forms.get(host);
  if (!form) return false;
  const names = fieldsOf(host).map((entry) => entry.field);
  form.errors = dataViewFeatures.validateValues?.(host, form.draft, names) ?? [];
  if (form.errors.length) {
    host.requestUpdate();
    return false;
  }
  // A closed or replaced form drops the answer.
  const again = (): void => void (forms.get(host) === form && handleFormSave(host));
  if (applyFormCheck(host, form, names, again)) return false;
  const changes: Record<string, { oldValue: unknown; newValue: unknown }> = {};
  for (const { field, readOnly } of fieldsOf(host))
    if (!readOnly && !Object.is(form.draft[field], form.original[field]))
      changes[field] = {
        oldValue: form.original[field],
        newValue: form.draft[field],
      };
  for (const [field, change] of Object.entries(changes))
    dataViewFeatures.trackChange?.(
      host,
      form.key,
      field,
      change.oldValue,
      change.newValue,
    );
  const changed = Object.keys(changes).length > 0;
  if (changed) void host.updateItems({ ...form.draft }, true);
  fire(host, 'edit-commit', {
    item: form.draft,
    key: form.key,
    changes,
    changed,
  });
  closeEditorForm(host, 'save');
  return true;
}

const focusables = (root: HTMLElement): HTMLElement[] => [
  ...root.querySelectorAll<HTMLElement>(
    'input:not([disabled]),button:not([disabled]),select,textarea',
  ),
];

/** The popup or panel editor, when one is open. */
export function renderEditorForm(
  host: FormHost,
): TemplateResult | typeof nothing {
  const form = forms.get(host);
  const options = host.editing;
  if (!form || !options) return nothing;
  const { mode, context, title, body }: { mode: string; context: WarDataViewEditorContext; title: string; body: TemplateResult; } = computeMode(options, form, host);
  return html`${renderBackdrop(options, () => context.cancel())}<div
    part="edit-form"
    style=${getEditorStyle(options)}
    role=${mode === 'dialog' ? 'dialog' : 'region'}
    aria-modal=${mode === 'dialog' ? 'true' : ''}
    aria-labelledby="war-edit-title"
    data-mode=${options.editMode ?? mode}
    tabindex=${options.editMode === 'popup' ? '-1' : nothing}
    @keydown=${(event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        context.cancel();
      } else if (event.key === 'Tab' && options.editMode === 'popup') {
        handlePopupTab(event.currentTarget as HTMLElement, event);
      } else if (event.key === 'Tab' && mode === 'dialog') {
        const list = focusables(event.currentTarget as HTMLElement);
        const active = host.shadowRoot?.activeElement as HTMLElement | null;
        const at = active ? list.indexOf(active) : -1;
        const next =
          list[(at + (event.shiftKey ? -1 : 1) + list.length) % list.length];
        event.preventDefault();
        next?.focus();
      }
    }}
  >
    <h2 id="war-edit-title">${title}</h2>
    ${
      isReplaceEditor(options)
        ? html`<button type="button" data-back @click=${() => context.cancel()}>
            Back
          </button>`
        : nothing
    }
    ${body}
  </div>`;
}

export { handleFormSave as saveEditorForm };

const base = dataViewFeatures.beginEdit;
registerDataViewFeatures({
  openEditorForm: openEditorForm,
  closeEditorForm: closeEditorForm,
  saveEditorForm: handleFormSave,
  renderEditorForm: renderEditorForm,
  beginEdit: ((host: FormHost, key: Key, field?: string, initial?: string) => {
    return getEditorMode(host.editing) !== 'inline'
      ? openEditorForm(host, key)
      : base?.(host as never, key, field, initial);
  }) as never,
});

/** Computes mode for renderEditorForm. */
function computeMode(options: WarDataViewEditing, form: Form, host: FormHost) {
  const mode = getEditorMode(options) === 'dialog' ? 'dialog' : 'panel';
  const title = getPopupTitle(options, form.draft) ??
    String(form.draft.name ?? form.draft.title ?? `Item ${String(form.key)}`);
  const context: WarDataViewEditorContext = {
    draft: form.draft,
    save: () => handleFormSave(host),
    cancel: () => closeEditorForm(host, 'cancel'),
  };
  const body = options.editorTemplate
    ? options.editorTemplate(context)
    : html`${fieldsOf(host).map((entry, index) => {
      const id = `war-form-${String(index)}`;
      const error = form.errors.find((e) => e.field === entry.field);
      return html`<label for=${id} part="edit-label"
              >${entry.label ?? entry.field}</label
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
          form.draft[entry.field] =
            entry.type === 'number' && raw !== '' ? Number(raw) : raw;
        } }
            />`;
    })}<button type="button" data-save @click=${() => handleFormSave(host)}>
          Save</button
        ><button type="button" data-cancel @click=${() => context.cancel()}>
          Cancel
        </button>`;
  return { mode, context, title, body };
}
