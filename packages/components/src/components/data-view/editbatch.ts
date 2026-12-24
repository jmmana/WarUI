import { html, nothing, type TemplateResult } from 'lit';
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import type { WarDataViewEditing } from './edit.js';
import { createdKeys, forgetCreated } from './editcreate.js';

type Key = string | number;
type Item = Record<string, unknown>;

export interface WarDataViewBatchChanges {
  created: Item[];
  updated: { key: Key; item: Item; fields: Record<string, unknown> }[];
  deleted: Key[];
}

export interface WarDataViewBatchResult {
  /** Items the server rejected; they stay pending. */
  rejected?: { key: Key; message?: string }[];
}

declare module './edit.js' {
  interface WarDataViewEditing {
    /** Persists a change set. Reject to keep every change. */
    batchSave?: (
      changes: WarDataViewBatchChanges,
    ) => Promise<WarDataViewBatchResult | void> | WarDataViewBatchResult | void;
    /** Ask before Cancel all discards changes. */
    confirmCancelAll?: boolean;
  }
}

interface BatchHost extends HTMLElement {
  editing?: WarDataViewEditing;
  keyField: string;
  announcement: string;
  getItemByKey?(key: Key): unknown;
  updateItems(item: Item, replace?: boolean): unknown;
  removeItems(keys: Key[]): unknown;
  beginEdit(key: Key, field?: string): boolean;
  cancelEdit(): boolean;
  requestUpdate(): void;
}

interface State {
  saving: boolean;
  errors: { key: Key; field?: string; message: string }[];
}
const states = new WeakMap<object, State>();
const stateOf = (host: object): State => {
  let state = states.get(host);
  if (!state) states.set(host, (state = { saving: false, errors: [] }));
  return state;
};

export const isBatchSaving = (host: object): boolean =>
  states.get(host)?.saving ?? false;

const fire = (
  host: BatchHost,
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

/** Net change set: created-then-deleted items never appear. */
export function getChangeSet(host: BatchHost): WarDataViewBatchChanges {
  const made = createdKeys(host);
  const gone = new Set(dataViewFeatures.softDeletedKeys?.(host) ?? []);
  const set: WarDataViewBatchChanges = {
    created: [],
    updated: [],
    deleted: [],
  };
  for (const key of made)
    if (!gone.has(key)) set.created.push(host.getItemByKey?.(key) as Item);
  for (const change of dataViewFeatures.getChanges?.(host) ?? []) {
    if (made.includes(change.key) || gone.has(change.key)) continue;
    set.updated.push({
      key: change.key,
      item: host.getItemByKey?.(change.key) as Item,
      fields: Object.fromEntries(
        Object.entries(change.fields).map(([f, v]) => [f, v.current]),
      ),
    });
  }
  for (const key of gone) if (!made.includes(key)) set.deleted.push(key);
  return set;
}

const total = (set: WarDataViewBatchChanges): number =>
  set.created.length + set.updated.length + set.deleted.length;

const getBatchItems = (set: WarDataViewBatchChanges): Item[] => [...set.created, ...set.updated.map((u) => u.item)];

/** True when a change set holds the same items and values as one taken before. */
function isSameSet(before: WarDataViewBatchChanges, after: WarDataViewBatchChanges): boolean {
  const getParts = (set: WarDataViewBatchChanges): unknown[] => [
    set.created.length, ...set.created,
    set.updated.length, ...set.updated.flatMap((u) => [u.key, u.item, ...Object.entries(u.fields).flat()]),
    ...set.deleted,
  ];
  const [first, second] = [getParts(before), getParts(after)];
  return first.length === second.length && first.every((part, at) => Object.is(part, second[at]));
}

/** Says that a save is checking its items, so Save all is off meanwhile. */
function setChecking(host: BatchHost, state: State, isChecking: boolean): void {
  state.saving = isChecking;
  if (isChecking) host.setAttribute('aria-busy', 'true');
  else host.removeAttribute('aria-busy');
  host.requestUpdate();
}

/**
 * The errors of every new and changed item. Synchronous rules answer in the same
 * turn; with promise rules or `asyncValidator` a promise answers, null when
 * nothing should be sent: a newer check started or the changes are not the same.
 */
function getBatchErrors(
  host: BatchHost,
  set: WarDataViewBatchChanges,
  fields: string[],
): State['errors'] | Promise<State['errors'] | null> {
  const items = getBatchItems(set);
  const check = dataViewFeatures.createBatchCheck?.(host, items, fields);
  const getErrors = (found: { field: string; message: string }[][]): State['errors'] =>
    found.flatMap((own, at) => own.map((error) => ({ key: items[at]![host.keyField] as Key, ...error })));
  if (!check?.finish) return getErrors(check?.errors ?? []);
  const state = stateOf(host);
  setChecking(host, state, true);
  return check
    .finish()
    .then((found) => (found && isSameSet(set, getChangeSet(host)) ? getErrors(found) : null))
    .finally(() => setChecking(host, state, false));
}

/** Validates, then sends the change set once. Resolves true on success. */
async function handleSaveChanges(host: BatchHost): Promise<boolean> {
  const state = stateOf(host);
  if (state.saving) return false;
  host.cancelEdit();
  const set = getChangeSet(host);
  if (!total(set)) return true;
  const fields = host.editing?.editableFields ?? [];
  const now = getBatchErrors(host, set, fields);
  // Only rules that answer later are waited for: the others save in the same turn, as before.
  const found = Array.isArray(now) ? now : await now;
  if (!found) return false;
  state.errors = found;
  if (state.errors.length) {
    const first = state.errors[0]!;
    host.announcement = `${state.errors.length} validation errors`;
    host.requestUpdate();
    host.beginEdit(first.key, first.field);
    return false;
  }
  if (!fire(host, 'before-batch-save', set, true)) return false;
  state.saving = true;
  host.setAttribute('aria-busy', 'true');
  host.requestUpdate();
  try {
    await computeResult(host, set, state);
    return !state.errors.length;
  } catch (cause) {
    state.errors = [
      {
        key: '',
        message: cause instanceof Error ? cause.message : 'Save failed',
      },
    ];
    host.announcement = 'Save failed';
    fire(host, 'batch-save-error', { error: cause, changes: set });
    return false;
  } finally {
    state.saving = false;
    host.removeAttribute('aria-busy');
    host.requestUpdate();
  }
}

/** Computes result for saveChanges. */
async function computeResult(host: BatchHost, set: WarDataViewBatchChanges, state: State) {
  const result = (await host.editing?.batchSave?.(set)) ?? {};
  const rejected = new Map(
    (result.rejected ?? []).map((entry) => [entry.key, entry])
  );
  const ok = (key: Key): boolean => !rejected.has(key);
  const createdOk = createdKeys(host).filter(ok);
  const removable = (
    dataViewFeatures.softDeletedKeys?.(host as never) ?? []
  ).filter(ok);
  for (const key of createdOk) dataViewFeatures.forgetChange?.(host, key);
  for (const u of set.updated)
    if (ok(u.key)) dataViewFeatures.forgetChange?.(host, u.key);
  forgetCreated(host, createdOk);
  dataViewFeatures.restoreDeleted?.(host as never, removable);
  if (removable.length) void host.removeItems(removable);
  state.errors = [...rejected.values()].map((entry) => ({
    key: entry.key,
    message: entry.message ?? 'Rejected by the server',
  }));
  host.announcement = state.errors.length
    ? `${state.errors.length} changes were rejected`
    : 'Changes saved';
  fire(host, 'batch-save', {
    changes: set,
    rejected: [...rejected.values()],
  });
}

/** Reverts to the original snapshot, including created and deleted items. */
export function cancelChanges(host: BatchHost): void {
  if (isBatchSaving(host)) return;
  host.cancelEdit();
  const made = createdKeys(host);
  for (const change of dataViewFeatures.getChanges?.(host) ?? []) {
    if (made.includes(change.key)) continue;
    void host.updateItems({
      [host.keyField]: change.key,
      ...Object.fromEntries(
        Object.entries(change.fields).map(([f, v]) => [f, v.original]),
      ),
    });
  }
  if (made.length) void host.removeItems(made);
  forgetCreated(host, made);
  dataViewFeatures.restoreDeleted?.(host as never);
  dataViewFeatures.acceptChanges?.(host);
  stateOf(host).errors = [];
  host.announcement = 'Changes cancelled';
  host.requestUpdate();
}

/** The error summary; an entry of an item opens its field. */
function renderBatchErrors(host: BatchHost, errors: State['errors']): TemplateResult {
  return html`<ul part="batch-errors" role="alert" tabindex="-1">
    ${errors.map((error) =>
      error.key === ''
        ? html`<li>${error.message}</li>`
        : html`<li><button type="button" @click=${() => host.beginEdit(error.key, error.field)}>${String(error.key)}: ${error.message}</button></li>`,
    )}
  </ul>`;
}

/** The pending count with Save all, Cancel all and the errors of the last save. */
export function renderBatchBar(
  host: BatchHost,
): TemplateResult | typeof nothing {
  if (!host.editing?.batchEdit) return nothing;
  const state = stateOf(host);
  const count = total(getChangeSet(host));
  const off = count === 0 || state.saving;
  return html`<div part="batch-bar" role="toolbar" aria-label="Batch changes">
    <span part="batch-count" role="status">${count} pending</span>
    <button
      type="button"
      part="batch-save"
      ?disabled=${off}
      aria-disabled=${String(off)}
      @click=${() => void handleSaveChanges(host)}
    >
      Save all
    </button>
    <button
      type="button"
      part="batch-cancel"
      ?disabled=${off}
      aria-disabled=${String(off)}
      @click=${() => {
        if (host.editing?.confirmCancelAll && !confirm('Discard all changes?'))
          return;
        cancelChanges(host);
      }}
    >
      Cancel all
    </button>
    ${
      state.errors.length
        ? renderBatchErrors(host, state.errors)
        : nothing
    }
  </div>`;
}

registerDataViewFeatures({
  saveChanges: handleSaveChanges,
  cancelChanges: cancelChanges,
  getChangeSet: getChangeSet,
  isBatchSaving: isBatchSaving,
  renderBatchBar: renderBatchBar,
});

export { handleSaveChanges as saveChanges };
