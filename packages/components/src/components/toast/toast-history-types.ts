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

export type Clock = () => WarToastClock;
