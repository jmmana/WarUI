import { warnToast } from './toast-warnings.js';
import type { WarToastSnapshot } from './toast-store.js';
import type { WarToastHistoryReason, WarToastHistoryEntry, WarToastHistoryFilter, WarToastHistoryChange, WarToastHistoryOptions } from './toast-history-types.js';
import { HISTORY_SCHEMA_VERSION, plainText } from './toast-history-constants.js';
import type { ToastHistoryHost } from './toast-history-host.js';
import type { WarToastHistory } from './toast-history.js';

/** Computes enabled for WarToastHistory. */
export function enabled(host: ToastHistoryHost): boolean {
  return host.config.enabled;
}

/** Executes configure for WarToastHistory. */
export function configure(host: ToastHistoryHost, input: boolean | WarToastHistoryOptions): void {
  // An options object turns the history on unless it says `enabled: false`.
  const next =
    typeof input === 'boolean'
      ? { enabled: input }
      : { enabled: true, ...input };
  const { sync, ...rest } = next;
  Object.assign(host.config, rest);
  if (sync) Object.assign(host.config.sync, sync);
  if (host.config.enabled) {
    host.hydrate();
    host.schedulePrune();
  }
  host.connect();
}

/** Executes onRemoteDismiss for WarToastHistory. */
export function onRemoteDismiss(host: ToastHistoryHost, handler: (id: string) => void): void {
  host.remoteDismiss = handler;
}

/** Executes get for WarToastHistory. */
export function get(host: ToastHistoryHost, filter: WarToastHistoryFilter = {}): WarToastHistoryEntry[] {
  host.expire();
  const text = filter.text?.toLowerCase();
  return host.list
    .filter(
      (e) =>
        (filter.type === undefined || e.type === filter.type) &&
        (filter.reason === undefined || e.reason === filter.reason) &&
        (filter.read === undefined || e.read === filter.read) &&
        (filter.group === undefined || e.groups.includes(filter.group)) &&
        (filter.since === undefined || e.dismissedAt >= filter.since) &&
        (text === undefined ||
          `${e.message} ${e.description ?? ''}`.toLowerCase().includes(text)),
    )
    .map((e) => ({ ...e }))
    .reverse();
}

/** Executes getEntry for WarToastHistory. */
export function getEntry(host: ToastHistoryHost, id: string): WarToastHistoryEntry | undefined {
  const found = host.list.find((e) => e.id === id);
  return found ? { ...found } : undefined;
}

/** Computes unreadCount for WarToastHistory. */
export function unreadCount(host: ToastHistoryHost): number {
  return host.list.reduce((n, e) => n + (e.read ? 0 : 1), 0);
}

/** Executes subscribe for WarToastHistory. */
export function subscribe(host: ToastHistoryHost, listener: (change: WarToastHistoryChange) => void): () => void {
  host.listeners.add(listener);
  return () => host.listeners.delete(listener);
}

/** Executes record for WarToastHistory. */
export function record(host: ToastHistoryHost, toast: WarToastSnapshot, reason: WarToastHistoryReason, options: { history?: boolean; redact?: (entry: WarToastHistoryEntry) => WarToastHistoryEntry | null; meta?: unknown; sensitive?: boolean; } = {},): WarToastHistoryEntry | undefined {
  if (!host.config.enabled || options.history === false) return undefined;
  if (host.config.include && !host.config.include(toast)) return undefined;
  let entry: WarToastHistoryEntry | null = {
    schemaVersion: HISTORY_SCHEMA_VERSION,
    id: toast.id,
    message: plainText(toast.message) ?? '',
    description: plainText(toast.description),
    type: toast.type,
    reason,
    shownAt: host.clock().now(),
    dismissedAt: host.clock().now(),
    read: host.config.markReadOn === 'dismiss-by-user' && reason === 'user',
    count: toast.count,
    groups: [...toast.groups],
    meta: options.meta ?? toast.data,
    sensitive: options.sensitive || undefined,
  };
  for (const redact of [options.redact, host.config.redact])
    if (entry && redact) entry = redact(entry);
  if (!entry) return undefined;
  host.insert(entry);
  host.emit({ type: 'add', entries: [entry] });
  host.post({ type: 'add', entries: [entry] });
  return { ...entry };
}

/** Executes markRead for WarToastHistory. */
export function markRead(host: ToastHistoryHost, ids: string | readonly string[]): number {
  return host.setRead(typeof ids === 'string' ? [ids] : ids, true);
}

/** Executes markUnread for WarToastHistory. */
export function markUnread(host: ToastHistoryHost, ids: string | readonly string[]): number {
  return host.setRead(typeof ids === 'string' ? [ids] : ids, false);
}

/** Executes markAllRead for WarToastHistory. */
export function markAllRead(host: ToastHistoryHost): number {
  return host.setRead(
    host.list.filter((e) => !e.read).map((e) => e.id),
    true,
  );
}

/** Executes remove for WarToastHistory. */
export function remove(host: ToastHistoryHost, id: string): boolean {
  const index = host.list.findIndex((e) => e.id === id);
  if (index < 0) return false;
  const [gone] = host.list.splice(index, 1);
  host.changed({ type: 'remove', entries: [gone!] });
  host.post({ type: 'remove', ids: [id] });
  return true;
}

/** Executes clear for WarToastHistory. */
export function clear(host: ToastHistoryHost, filter?: WarToastHistoryFilter): number {
  const doomed = filter
    ? new Set(host.get(filter).map((e) => e.id))
    : new Set(host.list.map((e) => e.id));
  const removed = host.list.filter((e) => doomed.has(e.id));
  host.list = host.list.filter((e) => !doomed.has(e.id));
  if (!removed.length) return 0;
  host.changed({ type: 'clear', entries: removed });
  host.post({ type: 'clear', ids: [...doomed] });
  host.config.onHistoryClear?.();
  return removed.length;
}

/** Executes destroy for WarToastHistory. */
export function destroy(host: ToastHistoryHost): void {
  host.clock().clearTimeout(host.write);
  host.clock().clearTimeout(host.prune);
  host.channel?.close();
  host.channel = undefined;
  host.listeners.clear();
}

/** Executes insert for WarToastHistory. */
export function insert(host: ToastHistoryHost, entry: WarToastHistoryEntry): void {
  const same = host.list.findIndex((e) => e.id === entry.id);
  if (same >= 0) host.list.splice(same, 1);
  host.list.push(entry);
  while (host.list.length > host.config.maxEntries) {
    const evicted = host.list.shift()!;
    host.config.onEvict?.(evicted, 'capacity');
  }
  host.persist();
}

/** Executes setRead for WarToastHistory. */
export function setRead(host: ToastHistoryHost, ids: readonly string[], read: boolean): number {
  const changed = host.list.filter(
    (e) => ids.includes(e.id) && e.read !== read,
  );
  if (!changed.length) return 0;
  for (const entry of changed) entry.read = read;
  host.changed({ type: 'update', entries: changed });
  host.config.onReadStateChange?.(
    changed.map((e) => e.id),
    read,
  );
  host.post({
    type: read ? 'read' : 'unread',
    ids: changed.map((e) => e.id),
  });
  return changed.length;
}

/** Executes changed for WarToastHistory. */
export function changed(host: ToastHistoryHost, change: WarToastHistoryChange): void {
  host.persist();
  host.emit(change);
}

/** Executes emit for WarToastHistory. */
export function emit(host: ToastHistoryHost, change: WarToastHistoryChange): void {
  for (const listener of host.listeners)
    try {
      listener(change);
    } catch (error) {
      warnToast('WT-W011', `a history listener failed (${String(error)}).`);
    }
  host.config.onUnreadCountChange?.(host.unreadCount);
}

/** Executes expire for WarToastHistory. */
export function expire(host: ToastHistoryHost): void {
  const { ttlMs } = host.config;
  if (ttlMs <= 0) return;
  const limit = host.clock().now() - ttlMs;
  const gone = host.list.filter((e) => e.dismissedAt < limit);
  if (!gone.length) return;
  host.list = host.list.filter((e) => e.dismissedAt >= limit);
  for (const entry of gone) host.config.onEvict?.(entry, 'ttl');
  host.changed({ type: 'remove', entries: gone });
}

/** Executes schedulePrune for WarToastHistory. */
export function schedulePrune(host: ToastHistoryHost): void {
  host.clock().clearTimeout(host.prune);
  if (host.config.ttlMs <= 0 || host.config.pruneIntervalMs <= 0) return;
  host.prune = host.clock().setTimeout(() => {
    host.expire();
    host.schedulePrune();
  }, host.config.pruneIntervalMs);
}
