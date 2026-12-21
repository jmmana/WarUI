import { html,nothing } from 'lit';
import type { DataListHost } from './data-list-host.js';
import type { Row } from './data-list-types.js';
import { insertAt,readPath } from './editing.js';
import { toText } from './text.js';
import type { WarDataListItem,WarDataListKey,WarDataListTemplateResult } from './types.js';
import { finishEdit, setDraftField, liveValidate } from './data-list-editing-validation.js';
import { itemKeyOf, applyList } from './data-list-keyboard-focus.js';

/** Executes editorView for WarDataList. */
export function getEditorView(host: DataListHost, row: Row): WarDataListTemplateResult | string {
  const edit = host.editing!;
  const commit = () => void host.commitEdit();
  const cancel = () => host.cancelEdit();
  if (host.editTemplate)
    return host.editTemplate(edit.draft, {
      key: row.key,
      errors: edit.errors,
      pending: edit.pending,
      isNew: edit.isNew,
      commit,
      cancel,
      setField: (field, value) => setDraftField(host, field, value),
    });
  const field =
    edit.field ??
    (typeof host.editField === 'string'
      ? host.editField
      : typeof host.textField === 'string'
        ? host.textField
        : 'name');
  const message = edit.errors[field];
  return html`<span class="editor" part="editor">
    <input
      type="text"
      aria-label=${`Edit ${field}`}
      aria-invalid=${message ? 'true' : 'false'}
      .value=${toText(readPath(edit.draft, field))}
      @input=${(event: Event) => setDraftField(host, field, (event.target as HTMLInputElement).value)}
      @blur=${() => {
        if (host.validateOn === 'blur') liveValidate(host, field);
      }}
      @keydown=${(event: KeyboardEvent) => {
        event.stopPropagation();
        if (event.key === 'Enter') {
          event.preventDefault();
          commit();
        } else if (event.key === 'Escape') {
          event.preventDefault();
          cancel();
        }
      }}
    />
    ${edit.pending ? html`<span class="edit-pending" role="status">Validating</span>` : nothing}
    ${message ? (host.errorTemplate ? html`<span class="edit-error" role="alert">${message}</span>` : html`<span class="edit-error" role="alert">${message}</span>`) : nothing}
  </span>`;
}

/** Executes addItem for WarDataList. */
export function addItem(host: DataListHost, initial?: Partial<Record<string, unknown>>, position?: 'start' | 'end',): WarDataListKey | undefined {
  const at =
    (position ?? host.addPosition) === 'start' ? 0 : host.current().length;
  return host.insertItem(at, initial);
}

/** Executes insertItem for WarDataList. */
export function updateInsertItem(host: DataListHost, index: number, initial?: Partial<Record<string, unknown>>,): WarDataListKey | undefined {
  if (host.editing && !finishEdit(host)) return undefined;
  const made = {
    ...(host.newItemFactory?.() ?? {}),
    ...(initial ?? {}),
  } as Record<string, unknown>;
  const detail = {
    item: made,
    index,
    defaultPrevented: false,
    preventDefault() {
      this.defaultPrevented = true;
    },
  };
  host.event('itemAdding', detail);
  if (detail.defaultPrevented) return undefined;
  const item = made as WarDataListItem;
  const list = insertAt(host.current(), index, item);
  const key = itemKeyOf(host, 
    item,
    Math.min(Math.max(0, index), list.length - 1),
  );
  host.items = list;
  host.editing = {
    key,
    draft: { ...made },
    original: item,
    isNew: true,
    errors: {},
    pending: false,
  };
  host.requestUpdate();
  void host.updateComplete.then(() =>
    host.shadowRoot
      ?.querySelector<HTMLElement>(
        '.editor input, .editor textarea, .editor select',
      )
      ?.focus(),
  );
  return key;
}

/** Executes deleteItems for WarDataList. */
export async function closeItems(host: DataListHost, keys: WarDataListKey[]): Promise<boolean> {
  if (!keys.length) return false;
  const detail = {
    keys,
    defaultPrevented: false,
    preventDefault() {
      this.defaultPrevented = true;
    },
  };
  host.event('itemsDeleting', detail);
  if (detail.defaultPrevented) return false;
  if (
    typeof host.deleteConfirmation === 'function' &&
    !(await host.deleteConfirmation(keys))
  )
    return false;
  const set = new Set(keys);
  const before = host.current();
  const removed = before.filter((item, i) =>
    set.has(itemKeyOf(host, item, i)),
  );
  const next = before.filter((item, i) => !set.has(itemKeyOf(host, item, i)));
  applyList(host, next, 'Delete items', { type: 'delete', keys });
  host.selectedKeys = host.selectedKeys.filter((key) => !set.has(key));
  host.event('itemsDeleted', { keys, items: removed });
  if (host.undoToastMs > 0) {
    clearTimeout(host.undoToast?.timer);
    host.undoToast = {
      keys,
      timer: setTimeout(() => {
        host.undoToast = undefined;
        host.requestUpdate();
      }, host.undoToastMs),
    };
  }
  host.editAnnouncement = `${keys.length} deleted`;
  host.requestUpdate();
  return true;
}

/** Executes undoToastView for WarDataList. */
export function undoToastView(host: DataListHost) {
  if (!host.undoToast) return nothing;
  return html`<div class="undo-toast" role="status">
    ${host.undoToast.keys.length} deleted
    <button
      type="button"
      @click=${() => {
        clearTimeout(host.undoToast?.timer);
        host.undoToast = undefined;
        host.undo();
        host.requestUpdate();
      }}
    >
      Undo
    </button>
  </div>`;
}
