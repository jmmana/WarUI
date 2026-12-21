import type { DataListHost } from './data-list-host.js';
import type { WarDataListValidationErrors } from './editing.js';
import { validateAll,validateSync,writePath } from './editing.js';
import type { WarDataListItem,WarDataListKey } from './types.js';
import { getByKey } from './data-list-dirty-history.js';
import { itemKeyOf, applyList } from './data-list-keyboard-focus.js';

/** Computes historyEnabled for WarDataList. */
export function historyEnabled(host: DataListHost): boolean {
  return host.historyLimit > 0;
}

/** Executes isEditing for WarDataList. */
export function isEditing(host: DataListHost, key?: WarDataListKey): boolean {
  return key === undefined ? !!host.editing : host.editing?.key === key;
}

/** Computes draftItem for WarDataList. */
export function draftItem(host: DataListHost): WarDataListItem {
  return host.editing ? host.editing.draft : undefined;
}

/** Executes beginEdit for WarDataList. */
export function getBeginEdit(host: DataListHost, key: WarDataListKey, field?: string): boolean {
  if (!host.editable) return false;
  const item = getByKey(host, key);
  if (item === undefined || typeof item !== 'object') return false;
  if (host.editing && host.editing.key !== key && !finishEdit(host))
    return false;
  const detail = {
    key,
    item,
    cancelable: true,
    defaultPrevented: false,
    preventDefault() {
      this.defaultPrevented = true;
    },
  };
  host.event('itemEditStart', detail);
  if (detail.defaultPrevented) return false;
  host.editing = {
    key,
    draft: { ...(item as Record<string, unknown>) },
    original: item,
    isNew: false,
    field,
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
  return true;
}

type EditState = NonNullable<DataListHost['editing']>;

/** Emits the commit events and applies the edited item to the list. */
function getPublishCommittedEdit(host: DataListHost, edit: EditState): void {
  const next = edit.draft as WarDataListItem;
  const index = host.current().findIndex(
    (item, i) => itemKeyOf(host, item, i) === edit.key,
  );
  host.editing = undefined;
  if (edit.isNew) {
    host.event('itemEditCommit', { key: edit.key, item: next, isNew: true });
    host.event('itemAdded', { key: edit.key, item: next, index });
    applyList(host, 
      host.current().map((item, i) => (i === index ? next : item)),
      'Add item',
      { type: 'add', key: edit.key, item: next },
    );
  } else {
    host.event('itemEditCommit', {
      key: edit.key,
      item: next,
      previous: edit.original,
      isNew: false,
    });
    applyList(host, 
      host.current().map((item, i) => (i === index ? next : item)),
      'Edit item',
      { type: 'update', key: edit.key, item: next },
    );
  }
}

/** Executes commitEdit for WarDataList. */
export async function getCommitEdit(host: DataListHost): Promise<boolean> {
  const edit = host.editing;
  if (!edit) return false;
  host.validateAbort?.abort();
  const controller = new AbortController();
  host.validateAbort = controller;
  edit.pending = true;
  host.event('validationPending', { key: edit.key, pending: true });
  host.requestUpdate();
  const errors = await validateAll(
    edit.draft,
    host.validators,
    controller.signal,
  );
  if (controller.signal.aborted || host.editing !== edit) return false;
  edit.pending = false;
  edit.errors = errors;
  host.event('validationPending', { key: edit.key, pending: false });
  if (Object.keys(errors).length) {
    host.event('itemValidationError', { key: edit.key, errors });
    host.requestUpdate();
    return false;
  }
  getPublishCommittedEdit(host, edit);
  host.editAnnouncement = 'Saved';
  host.requestUpdate();
  return true;
}

/** Executes finishEdit for WarDataList. */
export function finishEdit(host: DataListHost): boolean {
  const edit = host.editing;
  if (!edit) return true;
  if (Object.keys(validateSync(edit.draft, host.validators).errors).length)
    return false;
  void host.commitEdit();
  return true;
}

/** Executes cancelEdit for WarDataList. */
export function closeEdit(host: DataListHost): void {
  const edit = host.editing;
  if (!edit) return;
  host.validateAbort?.abort();
  host.editing = undefined;
  if (edit.isNew && host.removeOnCancelIfNew)
    host.items = host.current().filter(
      (item, i) => itemKeyOf(host, item, i) !== edit.key,
    );
  host.event('itemEditCancel', { key: edit.key, isNew: edit.isNew });
  host.requestUpdate();
}

/** Executes validateItem for WarDataList. */
export function validateItem(host: DataListHost, item?: WarDataListItem): WarDataListValidationErrors {
  const target = item ?? host.editing?.draft;
  return validateSync(target, host.validators).errors;
}

/** Executes setDraftField for WarDataList. */
export function setDraftField(host: DataListHost, field: string, value: unknown): void {
  const edit = host.editing;
  if (!edit) return;
  edit.draft = writePath(edit.draft, field, value);
  if (host.validateOn === 'input') liveValidate(host, field);
  host.requestUpdate();
}

/** Executes liveValidate for WarDataList. */
export function liveValidate(host: DataListHost, field: string): void {
  const edit = host.editing;
  if (!edit) return;
  const { errors, asyncFields } = validateSync(edit.draft, host.validators, [
    field,
  ]);
  if (errors[field]) edit.errors = { ...edit.errors, [field]: errors[field] };
  else {
    const rest = { ...edit.errors };
    delete rest[field];
    edit.errors = rest;
  }
  if (!asyncFields.includes(field) || errors[field]) return;
  clearTimeout(host.validateTimer);
  host.validateAbort?.abort();
  const controller = new AbortController();
  host.validateAbort = controller;
  edit.pending = true;
  host.event('validationPending', { key: edit.key, pending: true });
  host.validateTimer = setTimeout(() => {
    void validateAll(
      edit.draft,
      host.validators && { [field]: host.validators[field]! },
      controller.signal,
    ).then((result) => {
      if (controller.signal.aborted || host.editing !== edit) return;
      edit.pending = false;
      if (result[field])
        edit.errors = { ...edit.errors, [field]: result[field] };
      host.event('validationPending', { key: edit.key, pending: false });
      host.requestUpdate();
    });
  }, host.asyncDebounceMs);
  host.requestUpdate();
}
