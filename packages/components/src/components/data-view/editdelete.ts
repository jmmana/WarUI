/* eslint-disable @typescript-eslint/no-base-to-string */
import { html, nothing, type TemplateResult } from 'lit';
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import type { WarDataViewEditing } from './edit.js';
import { createdKeys, forgetCreated } from './editcreate.js';

type Key = string | number;
type Item = Record<string, unknown>;

export interface WarDataViewDeleteContext {
  keys: Key[];
  items: Item[];
  count: number;
  confirm(): void;
  cancel(): void;
}

declare module './edit.js' {
  interface WarDataViewEditing {
    /** Enables deleteItems() and the Delete key. Default true. */
    allowDelete?: boolean;
    /** Ask before deleting. Default false. */
    confirmDelete?: boolean;
    /** Custom dialog message (text or template). */
    confirmDialogTemplate?: (
      context: WarDataViewDeleteContext,
    ) => string | TemplateResult;
    /** Locks items against deletion. */
    canDelete?: (item: Item) => boolean;
    /** Hold deletions until saved (see batchEdit). */
    batchEdit?: boolean;
    /** Mark items as deleted instead of removing them. */
    softDelete?: boolean;
    /** Delete key shortcut. Default true. */
    deleteKey?: boolean;
  }
}

interface DeleteHost extends HTMLElement {
  editing?: WarDataViewEditing;
  selectedKeys: Key[];
  data: unknown;
  keyField: string;
  announcement: string;
  getItemByKey?(key: Key): unknown;
  removeItems(keys: Key[]): unknown;
  visibleKeys(): Key[];
  requestUpdate(): void;
  cancelEdit(): boolean;
  readonly updateComplete: Promise<boolean>;
  readonly renderRoot: ParentNode;
}

interface Pending {
  keys: Key[];
  items: Item[];
  restore: Element | null;
}
const pending = new WeakMap<object, Pending>();
const soft = new WeakMap<object, Set<Key>>();
let ids = 0;

const softOf = (host: object): Set<Key> => {
  let set = soft.get(host);
  if (!set) soft.set(host, (set = new Set()));
  return set;
};
export const isSoftDeleted = (host: object, key: Key): boolean =>
  soft.get(host)?.has(key) ?? false;

const fire = (
  host: DeleteHost,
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

const labelOf = (item: Item | undefined, key: Key): string =>
  String(item?.name ?? item?.title ?? item?.label ?? key);

/** Starts a delete: veto/filter, optional confirmation, then removal. */
export function deleteItems(host: DeleteHost, input?: Key[]): boolean {
  const options = host.editing;
  if (!options || options.editable === false || options.allowDelete === false)
    return false;
  if (pending.has(host)) return false;
  const wanted = input ?? host.selectedKeys;
  const keys: Key[] = [];
  const items: Item[] = [];
  for (const key of wanted) {
    const item = host.getItemByKey?.(key) as Item | undefined;
    if (!item || isSoftDeleted(host, key)) continue;
    if (options.canDelete && !options.canDelete(item)) continue;
    keys.push(key);
    items.push(item);
  }
  if (!keys.length) return false;
  const detail = { keys, items };
  if (!fire(host, 'before-items-delete', detail, true)) return false;
  const final = detail.keys.filter((key) => keys.includes(key));
  if (!final.length) return false;
  const state: Pending = {
    keys: final,
    items: final.map((key) => host.getItemByKey?.(key) as Item),
    restore: host.shadowRoot?.activeElement ?? null,
  };
  if (options.confirmDelete) {
    pending.set(host, state);
    host.requestUpdate();
    void host.updateComplete.then(() =>
      host.renderRoot
        .querySelector<HTMLElement>('[part="confirm-cancel"]')
        ?.focus(),
    );
    return true;
  }
  perform(host, state);
  return true;
}

function perform(host: DeleteHost, state: Pending): void {
  const { keys, items } = state;
  const order = host.visibleKeys();
  const last = Math.max(...keys.map((key) => order.indexOf(key)));
  const next =
    order.slice(last + 1).find((key) => !keys.includes(key)) ??
    [...order.slice(0, Math.min(...keys.map((k) => order.indexOf(k))))]
      .reverse()
      .find((key) => !keys.includes(key));
  host.cancelEdit();
  const rowsNow = Array.isArray(host.data) ? (host.data as Item[]) : [];
  const indexes = keys.map((key) =>
    rowsNow.findIndex((row) => row[host.keyField] === key),
  );
  const isSoft = host.editing?.softDelete === true || !!host.editing?.batchEdit;
  const made = new Set(createdKeys(host));
  const hard = isSoft ? keys.filter((key) => made.has(key)) : keys;
  for (const key of keys) if (!hard.includes(key)) softOf(host).add(key);
  if (hard.length) {
    for (const key of hard) {
      if (dataViewFeatures.isDraft?.(host, key))
        dataViewFeatures.settleDraft?.(host as never, key, 'cancel');
      else dataViewFeatures.forgetChange?.(host, key);
    }
    forgetCreated(host, hard);
    void host.removeItems(hard);
    host.selectedKeys = host.selectedKeys.filter((key) => !hard.includes(key));
  }
  const count = keys.length;
  host.announcement = `${count} ${count === 1 ? 'item' : 'items'} deleted`;
  fire(host, 'items-delete', { keys, items, soft: isSoft, indexes });
  host.requestUpdate();
  if (state.restore)
    void host.updateComplete.then(() => {
      const target =
        next === undefined
          ? host.renderRoot.querySelector<HTMLElement>('[part="empty"]')
          : host.renderRoot.querySelector<HTMLElement>(
              `[data-war-row][data-key="${String(next)}"]`,
            );
      target?.focus();
    });
}

/** Restores soft-deleted items (e.g. on cancel). */
export function restoreDeleted(host: DeleteHost, keys?: Key[]): void {
  const set = softOf(host);
  for (const key of keys ?? [...set]) set.delete(key);
  host.requestUpdate();
}

export const softDeletedKeys = (host: object): Key[] => [...softOf(host)];

function settle(host: DeleteHost, ok: boolean): void {
  const state = pending.get(host);
  if (!state) return;
  pending.delete(host);
  if (ok) perform(host, state);
  else {
    host.requestUpdate();
    void host.updateComplete.then(() =>
      (state.restore as HTMLElement)?.focus?.(),
    );
  }
}

/** Delete key on a row. True when consumed. */
export function deleteKeydown(
  host: DeleteHost,
  event: KeyboardEvent,
  key: Key,
): boolean {
  if (
    event.key !== 'Delete' ||
    host.editing?.deleteKey === false ||
    event.isComposing ||
    event.defaultPrevented
  )
    return false;
  const path = event.composedPath()[0] as HTMLElement | undefined;
  if (path && /^(INPUT|TEXTAREA|SELECT)$/.test(path.tagName)) return false;
  if (path?.isContentEditable) return false;
  const keys = host.selectedKeys.includes(key) ? host.selectedKeys : [key];
  if (!deleteItems(host, keys)) return false;
  event.preventDefault();
  return true;
}

export const renderDeleteDialog = (host: DeleteHost): TemplateResult =>
  html`${dialog(host)}${dataViewFeatures.renderBatchBar?.(host as never)}${dataViewFeatures.renderHistoryBar?.(host as never)}${dataViewFeatures.renderFileDrop?.(host as never)}`;

function dialog(host: DeleteHost): TemplateResult | typeof nothing {
  const state = pending.get(host);
  if (!state) return nothing;
  const count = state.keys.length;
  const context: WarDataViewDeleteContext = {
    keys: state.keys,
    items: state.items,
    count,
    confirm: () => settle(host, true),
    cancel: () => settle(host, false),
  };
  const custom = host.editing?.confirmDialogTemplate?.(context);
  const message =
    custom ??
    (count === 1
      ? `Delete "${labelOf(state.items[0], state.keys[0]!)}"?`
      : `Delete ${count} items?`);
  const id = `war-delete-${++ids}`;
  return html`<div
    part="confirm-dialog"
    role="alertdialog"
    aria-modal="true"
    aria-labelledby="${id}-title"
    aria-describedby="${id}-desc"
    @keydown=${(event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        context.cancel();
      }
    }}
  >
    <h2 part="confirm-title" id="${id}-title">Confirm deletion</h2>
    <p part="confirm-message" id="${id}-desc">${message}</p>
    <button
      type="button"
      part="confirm-cancel"
      @click=${() => context.cancel()}
    >
      Cancel
    </button>
    <button
      type="button"
      part="confirm-accept"
      @click=${() => context.confirm()}
    >
      Delete
    </button>
  </div>`;
}

export function renderDeleteMark(
  host: DeleteHost,
  key: Key,
): TemplateResult | typeof nothing {
  return isSoftDeleted(host, key)
    ? html`<s part="deleted-marker" data-deleted>deleted</s>`
    : nothing;
}

registerDataViewFeatures({
  deleteItems: deleteItems,
  deleteKeydown: deleteKeydown,
  renderDeleteDialog: renderDeleteDialog,
  renderDeleteMark: renderDeleteMark,
  restoreDeleted: restoreDeleted,
  softDeletedKeys: softDeletedKeys,
  isSoftDeleted: isSoftDeleted,
});
