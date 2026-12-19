import type { WarToastHistoryEntry, WarToastSyncMessage } from './toast-history-types.js';
import { HISTORY_SCHEMA_VERSION } from './toast-history-constants.js';
import type { ToastHistoryHost } from './toast-history-host.js';
import type { WarToastHistory } from './toast-history.js';

/** Executes storageObject for WarToastHistory. */
export function storageObject(host: ToastHistoryHost): Storage | undefined {
  const { storage } = host.config;
  try {
    if (storage === 'local') return globalThis.localStorage;
    if (storage === 'session') return globalThis.sessionStorage;
  } catch (error) {
    host.config.onStorageError?.(error);
  }
  return undefined;
}

/** Executes persist for WarToastHistory. */
export function persist(host: ToastHistoryHost): void {
  const { storage, writeDebounceMs } = host.config;
  if (storage === 'memory' || !host.config.enabled) return;
  host.clock().clearTimeout(host.write);
  host.write = host.clock().setTimeout(() => {
    const entries = host.list
      .filter((e) => !e.sensitive)
      .map((e) => ({ ...e }));
    try {
      if (typeof storage === 'object') {
        const done = storage.save(entries);
        if (done instanceof Promise)
          done.catch((error: unknown) => host.config.onStorageError?.(error));
      } else {
        host.storageObject()?.setItem(
          host.config.storageKey,
          JSON.stringify({ schemaVersion: HISTORY_SCHEMA_VERSION, entries }),
        );
      }
    } catch (error) {
      host.config.onStorageError?.(error);
    }
  }, writeDebounceMs);
}

/** Merges hydrated history entries into the store after schema migration. */
function applyHydratedEntries(host: ToastHistoryHost, loaded: unknown[], version: number): void {
  let entries = loaded as WarToastHistoryEntry[];
  if (version !== HISTORY_SCHEMA_VERSION) {
    if (!host.config.migrate) {
      host.config.onStorageError?.(new Error(`unknown history schema ${version}`));
      return;
    }
    entries = host.config.migrate(loaded, version);
  }
  const known = new Set(host.list.map((e) => e.id));
  host.list = [...entries.filter((e) => !known.has(e.id)), ...host.list].slice(-host.config.maxEntries);
  host.expire();
  host.emit({ type: 'add', entries });
}

/** Executes hydrate for WarToastHistory. */
export function hydrate(host: ToastHistoryHost): void {
  const { storage } = host.config;
  if (storage === 'memory') return;
  const accept = (loaded: unknown[], version: number) => applyHydratedEntries(host, loaded, version);
  try {
    if (typeof storage === 'object') {
      const loaded = storage.load();
      if (!(loaded instanceof Promise))
        return accept(loaded, HISTORY_SCHEMA_VERSION);
      let late = false;
      const timer = host.clock().setTimeout(() => {
        late = true;
        host.config.onStorageError?.(new Error('history load timed out'));
      }, host.config.loadTimeoutMs);
      loaded.then(
        (entries) => {
          host.clock().clearTimeout(timer);
          if (!late) accept(entries, HISTORY_SCHEMA_VERSION);
        },
        (error: unknown) => {
          host.clock().clearTimeout(timer);
          host.config.onStorageError?.(error);
        },
      );
      return;
    }
    const raw = host.storageObject()?.getItem(host.config.storageKey);
    if (!raw) return;
    const parsed = JSON.parse(raw) as {
      schemaVersion?: number;
      entries?: unknown[];
    };
    accept(parsed.entries ?? [], parsed.schemaVersion ?? 0);
  } catch (error) {
    host.config.onStorageError?.(error);
  }
}

/** Executes connect for WarToastHistory. */
export function connect(host: ToastHistoryHost): void {
  const { sync } = host.config;
  const want =
    host.config.enabled &&
    sync.enabled &&
    typeof BroadcastChannel === 'function';
  if (!want) {
    host.channel?.close();
    host.channel = undefined;
    return;
  }
  if (host.channel) return;
  host.channel = new BroadcastChannel(sync.channelName);
  host.channel.onmessage = (event: MessageEvent<WarToastSyncMessage>) =>
    host.receive(event.data);
}

/** Executes broadcastDismiss for WarToastHistory. */
export function broadcastDismiss(host: ToastHistoryHost, id: string): void {
  if (host.config.sync.dismiss) host.post({ type: 'dismiss', ids: [id] });
}

/** Executes post for WarToastHistory. */
export function post(host: ToastHistoryHost, message: Omit<WarToastSyncMessage, 'tabId' | 'clock'>): void {
  if (!host.channel) return;
  host.channel.postMessage({
    ...message,
    tabId: host.tabId,
    clock: host.clock().now() * 1000 + (host.ticks++ % 1000),
  } satisfies WarToastSyncMessage);
}

/** Executes receive for WarToastHistory. */
export function receive(host: ToastHistoryHost, message: WarToastSyncMessage): void {
  if (!message || message.tabId === host.tabId) return;
  const { sync } = host.config;
  sync.onSyncMessage?.(message);
  const ids = message.ids ?? [];
  if (message.type === 'dismiss') {
    for (const id of ids) host.remoteDismiss?.(id);
  } else if (message.type === 'add') {
    for (const remote of message.entries ?? []) {
      const local = host.list.find((e) => e.id === remote.id);
      if (local) {
        sync.onSyncConflict?.(local, remote);
        const winner =
          typeof sync.conflictStrategy === 'function'
            ? sync.conflictStrategy(local, remote)
            : remote.dismissedAt >= local.dismissedAt
              ? remote
              : local;
        host.insert({ ...winner });
      } else host.insert({ ...remote });
      host.emit({ type: 'add', entries: [remote] });
    }
  } else if (message.type === 'read' || message.type === 'unread') {
    const read = message.type === 'read';
    const changed = host.list.filter(
      (e) => ids.includes(e.id) && e.read !== read,
    );
    for (const entry of changed) entry.read = read;
    if (changed.length) host.changed({ type: 'update', entries: changed });
  } else if (message.type === 'remove' || message.type === 'clear') {
    const gone = host.list.filter((e) => ids.includes(e.id));
    host.list = host.list.filter((e) => !ids.includes(e.id));
    if (gone.length) host.changed({ type: message.type, entries: gone });
  }
}
