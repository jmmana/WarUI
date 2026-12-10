import { devWarn } from '../../base/dev-warn.js';
import type { WarToastClock, WarToastSnapshot } from './toast-store.js';

export type WarToastHistoryReason =
  | 'timeout'
  | 'user'
  | 'action'
  | 'programmatic'
  | 'swipe'
  | 'replaced'
  | 'synced'
  | (string & {});

export const HISTORY_SCHEMA_VERSION = 1;

export interface WarToastHistoryEntry {
  schemaVersion: number;
  id: string;
  /** Text only: node content is reduced to its text. */
  message: string;
  description?: string;
  type: string;
  reason: WarToastHistoryReason;
  shownAt: number;
  dismissedAt: number;
  read: boolean;
  count: number;
  groups: string[];
  meta?: unknown;
  /** Sensitive entries stay in memory and are never written to storage. */
  sensitive?: boolean;
}

export interface WarToastStorageAdapter {
  load(): Promise<WarToastHistoryEntry[]> | WarToastHistoryEntry[];
  save(entries: WarToastHistoryEntry[]): Promise<void> | void;
  clear(): Promise<void> | void;
}

export interface WarToastHistoryFilter {
  type?: string;
  reason?: string;
  read?: boolean;
  group?: string;
  since?: number;
  text?: string;
}

export interface WarToastHistoryChange {
  type: 'add' | 'update' | 'remove' | 'clear';
  entries: readonly WarToastHistoryEntry[];
}

export type WarToastHistoryMarkRead =
  'view' | 'open' | 'manual' | 'dismiss-by-user';

export interface WarToastSyncConfig {
  enabled: boolean;
  channelName: string;
  /** Mirror dismissals of toasts that set `syncDismiss`. */
  dismiss: boolean;
  /** `lww` keeps the change with the highest clock; or decide yourself. */
  conflictStrategy:
    | 'lww'
    | ((
        local: WarToastHistoryEntry,
        remote: WarToastHistoryEntry,
      ) => WarToastHistoryEntry);
  onSyncMessage?: (message: WarToastSyncMessage) => void;
  onSyncConflict?: (
    local: WarToastHistoryEntry,
    remote: WarToastHistoryEntry,
  ) => void;
}

export interface WarToastSyncMessage {
  type: 'add' | 'read' | 'unread' | 'remove' | 'clear' | 'dismiss';
  tabId: string;
  clock: number;
  entries?: WarToastHistoryEntry[];
  ids?: string[];
}

export interface WarToastHistoryConfig {
  enabled: boolean;
  maxEntries: number;
  storage: 'memory' | 'local' | 'session' | WarToastStorageAdapter;
  storageKey: string;
  writeDebounceMs: number;
  loadTimeoutMs: number;
  /** Entries older than this are removed; `0` keeps them. */
  ttlMs: number;
  pruneIntervalMs: number;
  markReadOn: WarToastHistoryMarkRead;
  /** Return a changed entry, or `null` to skip it. */
  redact?: (entry: WarToastHistoryEntry) => WarToastHistoryEntry | null;
  include?: (toast: WarToastSnapshot) => boolean;
  migrate?: (entries: unknown[], fromVersion: number) => WarToastHistoryEntry[];
  onEvict?: (entry: WarToastHistoryEntry, reason: 'capacity' | 'ttl') => void;
  onStorageError?: (error: unknown) => void;
  onHistoryClear?: () => void;
  onUnreadCountChange?: (count: number) => void;
  onReadStateChange?: (ids: readonly string[], read: boolean) => void;
  sync: WarToastSyncConfig;
}

/** What you pass as `history`: every field is optional. */
export type WarToastHistoryOptions = Partial<
  Omit<WarToastHistoryConfig, 'sync'>
> & {
  sync?: Partial<WarToastSyncConfig>;
};

export const historyDefaults: WarToastHistoryConfig = {
  enabled: false,
  maxEntries: 100,
  storage: 'memory',
  storageKey: 'war-toast-history',
  writeDebounceMs: 250,
  loadTimeoutMs: 3000,
  ttlMs: 0,
  pruneIntervalMs: 60000,
  markReadOn: 'manual',
  sync: {
    enabled: false,
    channelName: 'war-toast-sync',
    dismiss: true,
    conflictStrategy: 'lww',
  },
};

/** Plain text of a toast message or description. */
export function plainText(content: unknown): string | undefined {
  if (content === undefined || content === null) return undefined;
  if (typeof content === 'string') return content;
  return (content as Node).textContent ?? '';
}

type Clock = () => WarToastClock;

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

  get enabled(): boolean {
    return this.config.enabled;
  }

  configure(input: boolean | WarToastHistoryOptions): void {
    // An options object turns the history on unless it says `enabled: false`.
    const next =
      typeof input === 'boolean'
        ? { enabled: input }
        : { enabled: true, ...input };
    const { sync, ...rest } = next;
    Object.assign(this.config, rest);
    if (sync) Object.assign(this.config.sync, sync);
    if (this.config.enabled) {
      this.hydrate();
      this.schedulePrune();
    }
    this.connect();
  }

  /** The store calls this so a remote `dismiss` message can close an active toast. */
  onRemoteDismiss(handler: (id: string) => void): void {
    this.remoteDismiss = handler;
  }

  // Reading

  get(filter: WarToastHistoryFilter = {}): WarToastHistoryEntry[] {
    this.expire();
    const text = filter.text?.toLowerCase();
    return this.list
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

  getEntry(id: string): WarToastHistoryEntry | undefined {
    const found = this.list.find((e) => e.id === id);
    return found ? { ...found } : undefined;
  }

  get unreadCount(): number {
    return this.list.reduce((n, e) => n + (e.read ? 0 : 1), 0);
  }

  subscribe(listener: (change: WarToastHistoryChange) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  // Writing

  record(
    toast: WarToastSnapshot,
    reason: WarToastHistoryReason,
    options: {
      history?: boolean;
      redact?: (entry: WarToastHistoryEntry) => WarToastHistoryEntry | null;
      meta?: unknown;
      sensitive?: boolean;
    } = {},
  ): WarToastHistoryEntry | undefined {
    if (!this.config.enabled || options.history === false) return undefined;
    if (this.config.include && !this.config.include(toast)) return undefined;
    let entry: WarToastHistoryEntry | null = {
      schemaVersion: HISTORY_SCHEMA_VERSION,
      id: toast.id,
      message: plainText(toast.message) ?? '',
      description: plainText(toast.description),
      type: toast.type,
      reason,
      shownAt: this.clock().now(),
      dismissedAt: this.clock().now(),
      read: this.config.markReadOn === 'dismiss-by-user' && reason === 'user',
      count: toast.count,
      groups: [...toast.groups],
      meta: options.meta ?? toast.data,
      sensitive: options.sensitive || undefined,
    };
    for (const redact of [options.redact, this.config.redact])
      if (entry && redact) entry = redact(entry);
    if (!entry) return undefined;
    this.insert(entry);
    this.emit({ type: 'add', entries: [entry] });
    this.post({ type: 'add', entries: [entry] });
    return { ...entry };
  }

  markRead(ids: string | readonly string[]): number {
    return this.setRead(typeof ids === 'string' ? [ids] : ids, true);
  }

  markUnread(ids: string | readonly string[]): number {
    return this.setRead(typeof ids === 'string' ? [ids] : ids, false);
  }

  markAllRead(): number {
    return this.setRead(
      this.list.filter((e) => !e.read).map((e) => e.id),
      true,
    );
  }

  remove(id: string): boolean {
    const index = this.list.findIndex((e) => e.id === id);
    if (index < 0) return false;
    const [gone] = this.list.splice(index, 1);
    this.changed({ type: 'remove', entries: [gone!] });
    this.post({ type: 'remove', ids: [id] });
    return true;
  }

  clear(filter?: WarToastHistoryFilter): number {
    const doomed = filter
      ? new Set(this.get(filter).map((e) => e.id))
      : new Set(this.list.map((e) => e.id));
    const removed = this.list.filter((e) => doomed.has(e.id));
    this.list = this.list.filter((e) => !doomed.has(e.id));
    if (!removed.length) return 0;
    this.changed({ type: 'clear', entries: removed });
    this.post({ type: 'clear', ids: [...doomed] });
    this.config.onHistoryClear?.();
    return removed.length;
  }

  destroy(): void {
    this.clock().clearTimeout(this.write);
    this.clock().clearTimeout(this.prune);
    this.channel?.close();
    this.channel = undefined;
    this.listeners.clear();
  }

  // Internals

  private insert(entry: WarToastHistoryEntry): void {
    const same = this.list.findIndex((e) => e.id === entry.id);
    if (same >= 0) this.list.splice(same, 1);
    this.list.push(entry);
    while (this.list.length > this.config.maxEntries) {
      const evicted = this.list.shift()!;
      this.config.onEvict?.(evicted, 'capacity');
    }
    this.persist();
  }

  private setRead(ids: readonly string[], read: boolean): number {
    const changed = this.list.filter(
      (e) => ids.includes(e.id) && e.read !== read,
    );
    if (!changed.length) return 0;
    for (const entry of changed) entry.read = read;
    this.changed({ type: 'update', entries: changed });
    this.config.onReadStateChange?.(
      changed.map((e) => e.id),
      read,
    );
    this.post({
      type: read ? 'read' : 'unread',
      ids: changed.map((e) => e.id),
    });
    return changed.length;
  }

  private changed(change: WarToastHistoryChange): void {
    this.persist();
    this.emit(change);
  }

  private emit(change: WarToastHistoryChange): void {
    for (const listener of this.listeners)
      try {
        listener(change);
      } catch (error) {
        devWarn('war-toast', `a history listener failed (${String(error)}).`);
      }
    this.config.onUnreadCountChange?.(this.unreadCount);
  }

  private expire(): void {
    const { ttlMs } = this.config;
    if (ttlMs <= 0) return;
    const limit = this.clock().now() - ttlMs;
    const gone = this.list.filter((e) => e.dismissedAt < limit);
    if (!gone.length) return;
    this.list = this.list.filter((e) => e.dismissedAt >= limit);
    for (const entry of gone) this.config.onEvict?.(entry, 'ttl');
    this.changed({ type: 'remove', entries: gone });
  }

  private schedulePrune(): void {
    this.clock().clearTimeout(this.prune);
    if (this.config.ttlMs <= 0 || this.config.pruneIntervalMs <= 0) return;
    this.prune = this.clock().setTimeout(() => {
      this.expire();
      this.schedulePrune();
    }, this.config.pruneIntervalMs);
  }

  private storageObject(): Storage | undefined {
    const { storage } = this.config;
    try {
      if (storage === 'local') return globalThis.localStorage;
      if (storage === 'session') return globalThis.sessionStorage;
    } catch (error) {
      this.config.onStorageError?.(error);
    }
    return undefined;
  }

  private persist(): void {
    const { storage, writeDebounceMs } = this.config;
    if (storage === 'memory' || !this.config.enabled) return;
    this.clock().clearTimeout(this.write);
    this.write = this.clock().setTimeout(() => {
      const entries = this.list
        .filter((e) => !e.sensitive)
        .map((e) => ({ ...e }));
      try {
        if (typeof storage === 'object') {
          const done = storage.save(entries);
          if (done instanceof Promise)
            done.catch((error: unknown) => this.config.onStorageError?.(error));
        } else {
          this.storageObject()?.setItem(
            this.config.storageKey,
            JSON.stringify({ schemaVersion: HISTORY_SCHEMA_VERSION, entries }),
          );
        }
      } catch (error) {
        this.config.onStorageError?.(error);
      }
    }, writeDebounceMs);
  }

  /** Loads stored entries; an adapter may answer later, within `loadTimeoutMs`. */
  private hydrate(): void {
    const { storage } = this.config;
    if (storage === 'memory') return;
    const accept = (loaded: unknown[], version: number) => {
      let entries = loaded as WarToastHistoryEntry[];
      if (version !== HISTORY_SCHEMA_VERSION) {
        if (!this.config.migrate) {
          this.config.onStorageError?.(
            new Error(`unknown history schema ${version}`),
          );
          return;
        }
        entries = this.config.migrate(loaded, version);
      }
      const known = new Set(this.list.map((e) => e.id));
      this.list = [
        ...entries.filter((e) => !known.has(e.id)),
        ...this.list,
      ].slice(-this.config.maxEntries);
      this.expire();
      this.emit({ type: 'add', entries });
    };
    try {
      if (typeof storage === 'object') {
        const loaded = storage.load();
        if (!(loaded instanceof Promise))
          return accept(loaded, HISTORY_SCHEMA_VERSION);
        let late = false;
        const timer = this.clock().setTimeout(() => {
          late = true;
          this.config.onStorageError?.(new Error('history load timed out'));
        }, this.config.loadTimeoutMs);
        loaded.then(
          (entries) => {
            this.clock().clearTimeout(timer);
            if (!late) accept(entries, HISTORY_SCHEMA_VERSION);
          },
          (error: unknown) => {
            this.clock().clearTimeout(timer);
            this.config.onStorageError?.(error);
          },
        );
        return;
      }
      const raw = this.storageObject()?.getItem(this.config.storageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        schemaVersion?: number;
        entries?: unknown[];
      };
      accept(parsed.entries ?? [], parsed.schemaVersion ?? 0);
    } catch (error) {
      this.config.onStorageError?.(error);
    }
  }

  // Cross-tab sync

  private connect(): void {
    const { sync } = this.config;
    const want =
      this.config.enabled &&
      sync.enabled &&
      typeof BroadcastChannel === 'function';
    if (!want) {
      this.channel?.close();
      this.channel = undefined;
      return;
    }
    if (this.channel) return;
    this.channel = new BroadcastChannel(sync.channelName);
    this.channel.onmessage = (event: MessageEvent<WarToastSyncMessage>) =>
      this.receive(event.data);
  }

  /** Sends a dismissal of an active toast to other tabs. */
  broadcastDismiss(id: string): void {
    if (this.config.sync.dismiss) this.post({ type: 'dismiss', ids: [id] });
  }

  private post(message: Omit<WarToastSyncMessage, 'tabId' | 'clock'>): void {
    if (!this.channel) return;
    this.channel.postMessage({
      ...message,
      tabId: this.tabId,
      clock: this.clock().now() * 1000 + (this.ticks++ % 1000),
    } satisfies WarToastSyncMessage);
  }

  private receive(message: WarToastSyncMessage): void {
    if (!message || message.tabId === this.tabId) return;
    const { sync } = this.config;
    sync.onSyncMessage?.(message);
    const ids = message.ids ?? [];
    if (message.type === 'dismiss') {
      for (const id of ids) this.remoteDismiss?.(id);
    } else if (message.type === 'add') {
      for (const remote of message.entries ?? []) {
        const local = this.list.find((e) => e.id === remote.id);
        if (local) {
          sync.onSyncConflict?.(local, remote);
          const winner =
            typeof sync.conflictStrategy === 'function'
              ? sync.conflictStrategy(local, remote)
              : remote.dismissedAt >= local.dismissedAt
                ? remote
                : local;
          this.insert({ ...winner });
        } else this.insert({ ...remote });
        this.emit({ type: 'add', entries: [remote] });
      }
    } else if (message.type === 'read' || message.type === 'unread') {
      const read = message.type === 'read';
      const changed = this.list.filter(
        (e) => ids.includes(e.id) && e.read !== read,
      );
      for (const entry of changed) entry.read = read;
      if (changed.length) this.changed({ type: 'update', entries: changed });
    } else if (message.type === 'remove' || message.type === 'clear') {
      const gone = this.list.filter((e) => ids.includes(e.id));
      this.list = this.list.filter((e) => !ids.includes(e.id));
      if (gone.length) this.changed({ type: message.type, entries: gone });
    }
  }
}
