import { html, nothing, type TemplateResult } from 'lit';
import { registerDataViewFeatures } from './features.js';
import type { WarDataViewEditing } from './edit.js';

type Key = string | number;
type Item = Record<string, unknown>;
type Kind = 'add' | 'update' | 'remove';

export interface WarDataViewConflict {
  key: Key;
  kind: Kind;
  item?: Item;
  error: { message: string; status?: number };
}

declare module './edit.js' {
  interface WarDataViewEditing {
    /** Show a spinner marker on rows being saved. Default true. */
    pendingIndicator?: boolean;
    /** Resolves a 409 conflict: 'retry', 'discard' or a replacement item. */
    onConflict?: (
      conflict: WarDataViewConflict,
    ) => 'retry' | 'discard' | Item | Promise<'retry' | 'discard' | Item>;
  }
}

interface RemoteHost extends HTMLElement {
  editing?: WarDataViewEditing;
  keyField: string;
  announcement: string;
  dataProvider?: { insert?: (item: Item) => Promise<Item> };
  getItemByKey?(key: Key): unknown;
  updateItems(item: Item, replace?: boolean): unknown;
  addItems(item: Item): unknown;
  removeItems(key: Key): unknown;
  swapKey(from: Key, item: Item, to: Key): void;
  requestUpdate(): void;
  readonly updateComplete: Promise<boolean>;
  readonly shadowRoot: ShadowRoot | null;
}

interface Failure {
  kind: Kind;
  item?: Item;
  message: string;
}
interface Remote {
  states: Map<Key, 'pending' | 'error'>;
  payloads: Map<Key, { kind: Kind; item?: Item }>;
  failures: Map<Key, Failure>;
}
const remotes = new WeakMap<object, Remote>();
const remoteOf = (host: object): Remote => {
  let remote = remotes.get(host);
  if (!remote)
    remotes.set(
      host,
      (remote = {
        states: new Map(),
        payloads: new Map(),
        failures: new Map(),
      }),
    );
  return remote;
};

const fire = (host: RemoteHost, name: string, detail: unknown): void => {
  host.dispatchEvent(
    new CustomEvent(`war-${name}`, { detail, bubbles: true, composed: true }),
  );
};

export const itemState = (
  host: object,
  key: Key,
): 'idle' | 'pending' | 'error' => remotes.get(host)?.states.get(key) ?? 'idle';

const rowOf = (host: RemoteHost, key: Key): HTMLElement | null =>
  host.shadowRoot?.querySelector<HTMLElement>(
    `[data-war-row][data-key="${String(key)}"]`,
  ) ?? null;

interface MutationDetail {
  kind: Kind;
  keys: Key[];
  items?: Item[];
  error?: { message: string; status?: number };
  replaced?: [Key, Key][];
}

const installed = new WeakSet<object>();
function install(host: RemoteHost): void {
  if (installed.has(host)) return;
  installed.add(host);
  const remote = remoteOf(host);
  host.addEventListener('war-mutation-pending', (event) => {
    const d = (event as CustomEvent<MutationDetail>).detail;
    d.keys.forEach((key, index) => {
      remote.states.set(key, 'pending');
      remote.failures.delete(key);
      remote.payloads.set(key, { kind: d.kind, item: d.items?.[index] });
    });
    fire(host, 'item-saving', { keys: d.keys, kind: d.kind });
    host.requestUpdate();
  });
  applyAddEventListener(host, remote);
}

/** Applies add event listener for install. */
function applyAddEventListener(host: RemoteHost, remote: Remote) {
  host.addEventListener('war-mutation-commit', (event) => {
    const d = (event as CustomEvent<MutationDetail>).detail;
    const focused = host.shadowRoot?.activeElement?.getAttribute('data-key');
    for (const key of d.keys) {
      remote.states.delete(key);
      remote.payloads.delete(key);
    }
    host.requestUpdate();
    for (const [from, to] of d.replaced ?? [])
      if (focused === String(from))
        void host.updateComplete.then(() => rowOf(host, to)?.focus());
  });
  host.addEventListener('war-mutation-rollback', (event) => {
    const d = (event as CustomEvent<MutationDetail>).detail;
    const message = d.error?.message ?? 'Save failed';
    for (const key of d.keys) {
      const payload = remote.payloads.get(key);
      remote.states.set(key, 'error');
      remote.failures.set(key, { kind: d.kind, item: payload?.item, message });
      const conflict = host.editing?.onConflict;
      if (d.error?.status === 409 && conflict)
        void Promise.resolve(
          conflict({
            key,
            kind: d.kind,
            item: payload?.item,
            error: d.error,
          })
        ).then((answer) => {
          if (answer === 'discard') clear(host, key);
          else if (answer === 'retry') retrySave(host, key);
          else {
            const failure = remote.failures.get(key);
            if (failure) failure.item = answer;
            retrySave(host, key);
          }
        });
    }
    host.announcement = `Save failed: ${message}`;
    fire(host, 'save-error', { keys: d.keys, kind: d.kind, error: d.error });
    host.requestUpdate();
  });
}

function clear(host: RemoteHost, key: Key): void {
  const remote = remoteOf(host);
  remote.states.delete(key);
  remote.failures.delete(key);
  host.requestUpdate();
}

/** Re-sends failed saves; one key or every failed item. */
export function retrySave(host: RemoteHost, key?: Key): boolean {
  const remote = remoteOf(host);
  const keys = key === undefined ? [...remote.failures.keys()] : [key];
  let sent = false;
  for (const entry of keys) {
    const failure = remote.failures.get(entry);
    if (!failure) continue;
    clear(host, entry);
    sent = true;
    if (failure.kind === 'update' && failure.item)
      void host.updateItems(failure.item, true);
    else if (failure.kind === 'add' && failure.item)
      void host.addItems(failure.item);
    else if (failure.kind === 'remove') void host.removeItems(entry);
  }
  return sent;
}

/** Persists a committed draft through dataProvider.insert and swaps its id. */
export function persistCreate(host: RemoteHost, key: Key): void {
  const insert = host.dataProvider?.insert;
  const item = host.getItemByKey?.(key) as Item | undefined;
  if (!insert || !item || host.editing?.batchEdit) return;
  install(host);
  const remote = remoteOf(host);
  remote.states.set(key, 'pending');
  fire(host, 'item-saving', { keys: [key], kind: 'add' });
  host.requestUpdate();
  const focused = host.shadowRoot?.activeElement?.getAttribute('data-key');
  void insert(item).then(
    (saved) => {
      remote.states.delete(key);
      const next = saved[host.keyField] as Key;
      if (next !== undefined && next !== key) {
        host.swapKey(key, saved, next);
        if (focused === String(key))
          void host.updateComplete.then(() => rowOf(host, next)?.focus());
      } else void host.updateItems(saved);
      fire(host, 'item-saved', { key, id: next, item: saved });
      host.requestUpdate();
    },
    (cause: unknown) => {
      const message = cause instanceof Error ? cause.message : 'Save failed';
      remote.states.set(key, 'error');
      remote.failures.set(key, { kind: 'add', item, message });
      host.announcement = `Save failed: ${message}`;
      fire(host, 'save-error', { keys: [key], kind: 'add', error: cause });
      host.requestUpdate();
    },
  );
}

export function renderRemoteMark(
  host: RemoteHost,
  key: Key,
): TemplateResult | typeof nothing {
  install(host);
  const state = itemState(host, key);
  if (state === 'pending')
    return host.editing?.pendingIndicator === false
      ? nothing
      : html`<span part="pending-marker" role="status" aria-label="Saving"
          >saving</span
        >`;
  if (state === 'error')
    return html`<span part="error-marker" role="alert"
      >${remoteOf(host).failures.get(key)?.message ?? 'Save failed'}
      <button type="button" part="retry" @click=${() => retrySave(host, key)}>
        Retry
      </button></span
    >`;
  return nothing;
}

registerDataViewFeatures({
  itemState: itemState,
  retrySave: retrySave,
  persistCreate: persistCreate,
  renderRemoteMark: renderRemoteMark,
});
