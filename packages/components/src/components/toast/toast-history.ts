import type { WarToastSnapshot } from './toast-store.js';
import type { WarToastHistoryReason, WarToastHistoryEntry, WarToastHistoryFilter, WarToastHistoryChange, WarToastSyncMessage, WarToastHistoryConfig, WarToastHistoryOptions, Clock } from './toast-history-types.js';
import { historyDefaults } from './toast-history-constants.js';

import { getToastHistoryHost } from './toast-history-host.js';
import { enabled, configure, onRemoteDismiss, get, getEntry, unreadCount, subscribe, record, markRead, markUnread, markAllRead, remove, clear, destroy, insert, setRead, changed, emit, expire, schedulePrune } from './toast-history-entries.js';
import { storageObject, persist, hydrate, connect, broadcastDismiss, post, receive } from './toast-history-persistence.js';

export type { WarToastHistoryReason, WarToastHistoryEntry, WarToastStorageAdapter, WarToastHistoryFilter, WarToastHistoryChange, WarToastHistoryMarkRead, WarToastSyncConfig, WarToastSyncMessage, WarToastHistoryConfig, WarToastHistoryOptions } from './toast-history-types.js';
export { HISTORY_SCHEMA_VERSION, historyDefaults, plainText } from './toast-history-constants.js';

/** Dismissed-toast log with limits, storage, read state and cross-tab sync. */
export class WarToastHistory {
  readonly config: WarToastHistoryConfig = {
    ...historyDefaults,
    sync: { ...historyDefaults.sync },
  };

  private list: WarToastHistoryEntry[] = [];

  private listeners = new Set<(change: WarToastHistoryChange) => void>();

  private write?: ReturnType<typeof setTimeout>;

  private prune?: ReturnType<typeof setTimeout>;

  private channel?: BroadcastChannel;

  private tabId = Math.random().toString(36).slice(2);

  private ticks = 0;

  private remoteDismiss?: (id: string) => void;

  constructor(private clock: Clock) {}

  get enabled(): boolean { return enabled(getToastHistoryHost(this)); }

  configure(input: boolean | WarToastHistoryOptions): void { configure(getToastHistoryHost(this), input); }

  /** The store calls this so a remote `dismiss` message can close an active toast. */
  onRemoteDismiss(handler: (id: string) => void): void { onRemoteDismiss(getToastHistoryHost(this), handler); }

  get(filter: WarToastHistoryFilter = {}): WarToastHistoryEntry[] { return get(getToastHistoryHost(this), filter); }

  getEntry(id: string): WarToastHistoryEntry | undefined { return getEntry(getToastHistoryHost(this), id); }

  get unreadCount(): number { return unreadCount(getToastHistoryHost(this)); }

  subscribe(listener: (change: WarToastHistoryChange) => void): () => void { return subscribe(getToastHistoryHost(this), listener); }

  record(toast: WarToastSnapshot, reason: WarToastHistoryReason, options: { history?: boolean; redact?: (entry: WarToastHistoryEntry) => WarToastHistoryEntry | null; meta?: unknown; sensitive?: boolean; } = {},): WarToastHistoryEntry | undefined { return record(getToastHistoryHost(this), toast, reason, options); }

  markRead(ids: string | readonly string[]): number { return markRead(getToastHistoryHost(this), ids); }

  markUnread(ids: string | readonly string[]): number { return markUnread(getToastHistoryHost(this), ids); }

  markAllRead(): number { return markAllRead(getToastHistoryHost(this)); }

  remove(id: string): boolean { return remove(getToastHistoryHost(this), id); }

  clear(filter?: WarToastHistoryFilter): number { return clear(getToastHistoryHost(this), filter); }

  destroy(): void { destroy(getToastHistoryHost(this)); }

  private insert(entry: WarToastHistoryEntry): void { insert(getToastHistoryHost(this), entry); }

  private setRead(ids: readonly string[], read: boolean): number { return setRead(getToastHistoryHost(this), ids, read); }

  private changed(change: WarToastHistoryChange): void { changed(getToastHistoryHost(this), change); }

  private emit(change: WarToastHistoryChange): void { emit(getToastHistoryHost(this), change); }

  private expire(): void { expire(getToastHistoryHost(this)); }

  private schedulePrune(): void { schedulePrune(getToastHistoryHost(this)); }

  private storageObject(): Storage | undefined { return storageObject(getToastHistoryHost(this)); }

  private persist(): void { persist(getToastHistoryHost(this)); }

  /** Loads stored entries; an adapter may answer later, within `loadTimeoutMs`. */
  private hydrate(): void { hydrate(getToastHistoryHost(this)); }

  private connect(): void { connect(getToastHistoryHost(this)); }

  /** Sends a dismissal of an active toast to other tabs. */
  broadcastDismiss(id: string): void { broadcastDismiss(getToastHistoryHost(this), id); }

  private post(message: Omit<WarToastSyncMessage, 'tabId' | 'clock'>): void { post(getToastHistoryHost(this), message); }

  private receive(message: WarToastSyncMessage): void { receive(getToastHistoryHost(this), message); }
}
