import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import type { WarDataViewEditing } from './edit.js';

type Key = string | number;
type Item = Record<string, unknown>;

declare module './edit.js' {
  interface WarDataViewEditing {
    /** Enables addItem(). Default true. */
    allowCreate?: boolean;
    /** Field values every new item starts with. */
    newItemDefaults?: Record<string, unknown> | (() => Record<string, unknown>);
    /** Where a new item is inserted. Default top. */
    newItemPosition?: 'top' | 'bottom' | 'afterFocused';
    /** Remove a new item that was never changed when its editor closes. */
    discardEmptyNew?: boolean;
  }
}

interface CreateHost extends HTMLElement {
  readonly updateComplete: Promise<unknown>;
  editing?: WarDataViewEditing;
  keyField: string;
  data: unknown;
  insertPosition: string;
  announcement: string;
  getItemByKey?(key: Key): unknown;
  addItems(items: Item | Item[]): unknown;
  insertLocal?(items: Item | Item[]): void;
  removeItems(key: Key): unknown;
  visibleKeys(): Key[];
  beginEdit(key: Key, field?: string): boolean;
  requestUpdate(): void;
}

/** Temporary client ids of items not yet confirmed by a commit. */
const drafts = new WeakMap<object, Set<Key>>();
let sequence = 0;

const draftsOf = (host: object): Set<Key> => {
  let set = drafts.get(host);
  if (!set) drafts.set(host, (set = new Set()));
  return set;
};

const created = new WeakMap<object, Set<Key>>();
/** Keys of created items committed locally but not yet persisted. */
export const createdKeys = (host: object): Key[] => [
  ...(created.get(host) ?? []),
];
export const markCreated = (host: object, keys: Key[]): void => {
  let set = created.get(host);
  if (!set) created.set(host, (set = new Set()));
  for (const key of keys) set.add(key);
};
export const forgetCreated = (host: object, keys?: Key[]): void => {
  const set = created.get(host);
  if (!set) return;
  for (const key of keys ?? [...set]) set.delete(key);
};

/** The filtered entries plus any item still being created. */
export function applyDrafts<T extends [Key, unknown]>(host: object, all: T[], shown: T[]): T[] {
  const open = drafts.get(host);
  if (!open?.size) return shown;
  const present = new Set(shown.map(([key]) => key));
  return [...all.filter(([key]) => open.has(key) && !present.has(key)), ...shown];
}

export const isDraft = (host: object, key: Key): boolean =>
  drafts.get(host)?.has(key) ?? false;

/** Creates a draft item, inserts it and opens its editor. Null when vetoed. */
function handleItemAdd(host: CreateHost, values: Item = {}): Key | null {
  const options = host.editing;
  if (!options || options.editable === false || options.allowCreate === false)
    return null;
  const defaults =
    typeof options.newItemDefaults === 'function'
      ? options.newItemDefaults()
      : (options.newItemDefaults ?? {});
  const key = `new-${++sequence}`;
  const item: Item = { ...defaults, ...values, [host.keyField]: key };
  const accepted = host.dispatchEvent(
    new CustomEvent('war-before-item-create', {
      detail: { item, defaults },
      cancelable: true,
      bubbles: true,
      composed: true,
    }),
  );
  if (!accepted) return null;
  item[host.keyField] = key;
  const position = options.newItemPosition ?? 'top';
  const focused = host.shadowRoot?.activeElement?.getAttribute('data-key');
  if (
    position === 'afterFocused' &&
    focused != null &&
    Array.isArray(host.data)
  ) {
    const rows = [...(host.data as Item[])];
    const at = rows.findIndex((row) => String(row[host.keyField]) === focused);
    rows.splice(at < 0 ? rows.length : at + 1, 0, item);
    host.data = rows;
  } else {
    const previous = host.insertPosition;
    host.insertPosition = position === 'bottom' ? 'end' : 'start';
    if (host.insertLocal) host.insertLocal(item);
    else void host.addItems(item);
    host.insertPosition = previous;
  }
  draftsOf(host).add(key);
  host.announcement = 'New item added, editing';
  host.requestUpdate();
  const first = options.editableFields?.[0];
  if (!host.beginEdit(key, first)) {
    discardDraft(host, key);
    return null;
  }
  applyDraftReveal(host, key);
  return key;
}

/** Turns to the page, or scrolls to the place, where the new item and its editor are. */
function applyDraftReveal(host: CreateHost, key: Key): void {
  const list = host as unknown as { paging?: unknown; virtual?: boolean; scrollToIndex?(index: number): Promise<void> };
  if (!list.paging && !list.virtual) return;
  const said = host.announcement;
  const show = async (): Promise<void> => {
    await host.updateComplete;
    if (list.paging) await dataViewFeatures.scrollToItemKey?.(host as never, key);
    else await list.scrollToIndex?.(host.visibleKeys().indexOf(key));
    await host.updateComplete;
    host.announcement = said;
    host.shadowRoot?.querySelector<HTMLElement>('[part="editor-input"]')?.focus();
  };
  // A list that cannot place it keeps the editor where it is.
  void show().catch(() => undefined);
}

/** Removes a draft without leaving a trace in the change list. */
export function discardDraft(host: CreateHost, key: Key): boolean {
  if (!draftsOf(host).delete(key)) return false;
  void host.removeItems(key);
  dataViewFeatures.forgetChange?.(host, key);
  return true;
}

/** Says when the filter or search hides the item just created. */
function applyHiddenFlag(host: CreateHost, key: Key): void {
  void host.updateComplete.then(() => {
    const list = host as unknown as { visibleKeys?(): Key[] };
    if (!list.visibleKeys || list.visibleKeys().includes(key)) return;
    host.announcement = 'New item is hidden by the current filter';
    host.dispatchEvent(
      new CustomEvent('war-item-hidden', { detail: { key, reason: 'filter' }, bubbles: true, composed: true }),
    );
    host.requestUpdate();
  });
}

/** Called when an editor closes; settles the draft it belonged to. */
function applyDraftSettle(
  host: CreateHost,
  key: Key,
  outcome: 'commit' | 'cancel',
  changed = false,
): void {
  if (!isDraft(host, key)) return;
  if (
    outcome === 'cancel' ||
    (!changed && host.editing?.discardEmptyNew !== false)
  ) {
    discardDraft(host, key);
    return;
  }
  draftsOf(host).delete(key);
  dataViewFeatures.persistCreate?.(host as never, key);
  let set = created.get(host);
  if (!set) created.set(host, (set = new Set()));
  set.add(key);
  applyHiddenFlag(host, key);
  host.dispatchEvent(
    new CustomEvent('war-item-create', {
      detail: { item: host.getItemByKey?.(key), key, temporary: true },
      bubbles: true,
      composed: true,
    }),
  );
}

registerDataViewFeatures({
  addItem: handleItemAdd,
  isDraft: isDraft,
  applyDrafts: applyDrafts,
  settleDraft: applyDraftSettle,
});

export { applyDraftSettle as settleDraft, handleItemAdd as addItem };
