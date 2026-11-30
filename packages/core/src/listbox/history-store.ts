import { foldText } from './filter-mode.js';

export interface HistoryEntry {
  text: string;
  /** Epoch milliseconds of the last use. */
  at: number;
  pinned?: boolean;
  /** Optional app data kept with the entry (must be JSON-serializable). */
  data?: unknown;
}

/** The part of the Web Storage API used here; implement it to plug in any storage. */
export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  /** Reports changes made elsewhere (other tabs). Returns an unsubscribe function. */
  subscribe?(key: string, listener: () => void): () => void;
}

export type RecordTrigger = 'select' | 'enter' | 'blur' | 'create';

export type HistoryEvent =
  | { type: 'record'; text: string }
  | { type: 'remove'; text: string }
  | { type: 'clear' }
  | { type: 'pin'; text: string; pinned: boolean }
  | { type: 'expire'; count: number }
  | { type: 'sync' }
  | { type: 'storageError'; error: unknown };

export interface HistoryConfig {
  /** Storage key prefix. Default `warui`. */
  namespace?: string;
  /** Separate history per context (a field, a page). Default: one shared history. */
  context?: string;
  /** Entries kept; the oldest unpinned ones go first. Default 10. */
  maxItems?: number;
  /** Entries older than this are dropped on read. */
  ttlMs?: number;
  /** Persistent storage. Without one, history lives in memory for the session. */
  storage?: StorageAdapter;
  /** Schema version of the stored data. Default 1. */
  version?: number;
  /** Upgrades data stored under an older version. Return `undefined` to discard it. */
  migrate?: (
    stored: unknown,
    fromVersion: number,
  ) => HistoryEntry[] | undefined;
  /** Writing to persistent storage needs consent. Without it, memory only. Default: granted. */
  hasConsent?: () => boolean;
  /** Entries for which this returns `true` are never recorded (passwords, tokens…). */
  isSensitive?: (text: string) => boolean;
  /** Private mode: nothing is recorded and nothing is stored. */
  private?: boolean;
  /** Events that record an entry. Default `['select', 'enter']`. */
  recordOn?: readonly RecordTrigger[];
  now?: () => number;
  onEvent?: (event: HistoryEvent) => void;
}

interface StoredShape {
  v: number;
  items: HistoryEntry[];
}

/**
 * Recent searches and pins for an input. Opt-in persistence with namespacing, schema versions,
 * expiry, size limit, de-duplication (a repeat moves to the top), sensitive-value filtering,
 * consent gating and a memory fallback when storage fails.
 */
export class HistoryStore {
  private readonly config: HistoryConfig;
  private memory: HistoryEntry[] = [];
  private loaded = false;
  private broken = false;
  private stopWatching: (() => void) | undefined;
  private listeners = new Set<() => void>();

  constructor(config: HistoryConfig = {}) {
    this.config = config;
  }

  get key(): string {
    const base = this.config.namespace ?? 'warui';
    return this.config.context
      ? `${base}:history:${this.config.context}`
      : `${base}:history`;
  }

  /** Persistence is configured, allowed and working. */
  get persistent(): boolean {
    return Boolean(this.config.storage) && !this.broken && this.consented();
  }

  /** Whether a trigger records. */
  shouldRecord(trigger: RecordTrigger): boolean {
    return (this.config.recordOn ?? ['select', 'enter']).includes(trigger);
  }

  onChange(listener: () => void): () => void {
    this.listeners.add(listener);
    this.watch();
    return () => {
      this.listeners.delete(listener);
      if (this.listeners.size === 0) {
        this.stopWatching?.();
        this.stopWatching = undefined;
      }
    };
  }

  /** All entries, pinned first, then most recent first. Expired entries are dropped. */
  entries(): HistoryEntry[] {
    this.ensureLoaded();
    this.expire();
    return [...this.memory].sort(
      (a, b) =>
        Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || b.at - a.at,
    );
  }

  /** Recent (unpinned) entries, optionally narrowed by what is typed. */
  recents(query = ''): HistoryEntry[] {
    const needle = foldText(query.trim(), { ignoreDiacritics: true });
    return this.entries().filter(
      (e) =>
        !e.pinned &&
        (needle === '' ||
          foldText(e.text, { ignoreDiacritics: true }).includes(needle)),
    );
  }

  pinned(): HistoryEntry[] {
    return this.entries().filter((e) => e.pinned);
  }

  /** Records text. Returns `false` when it was skipped (empty, private, sensitive, trigger). */
  record(
    text: string,
    trigger: RecordTrigger = 'select',
    data?: unknown,
  ): boolean {
    const value = text.trim();
    if (value === '' || this.config.private || !this.shouldRecord(trigger))
      return false;
    if (this.config.isSensitive?.(value)) return false;
    this.ensureLoaded();
    const existing = this.memory.find(
      (e) => e.text.toLowerCase() === value.toLowerCase(),
    );
    const entry: HistoryEntry = {
      ...(existing ?? {}),
      text: value,
      at: this.now(),
      ...(data !== undefined ? { data } : {}),
    };
    this.memory = [entry, ...this.memory.filter((e) => e !== existing)];
    this.trim();
    this.save();
    this.emit({ type: 'record', text: value });
    return true;
  }

  remove(text: string): boolean {
    this.ensureLoaded();
    const before = this.memory.length;
    this.memory = this.memory.filter(
      (e) => e.text.toLowerCase() !== text.trim().toLowerCase(),
    );
    if (this.memory.length === before) return false;
    this.save();
    this.emit({ type: 'remove', text });
    return true;
  }

  /** Removes everything, pinned entries too unless `keepPinned`. */
  clear(keepPinned = false): void {
    this.ensureLoaded();
    this.memory = keepPinned ? this.memory.filter((e) => e.pinned) : [];
    this.save();
    this.emit({ type: 'clear' });
  }

  pin(text: string, pinned = true): boolean {
    this.ensureLoaded();
    const entry = this.memory.find(
      (e) => e.text.toLowerCase() === text.trim().toLowerCase(),
    );
    if (!entry) return false;
    if (pinned) entry.pinned = true;
    else delete entry.pinned;
    this.save();
    this.emit({ type: 'pin', text: entry.text, pinned });
    return true;
  }

  /** Serializes history for backup or transfer. */
  export(): string {
    this.ensureLoaded();
    return JSON.stringify({
      v: this.version,
      items: this.memory,
    } satisfies StoredShape);
  }

  /** Loads exported history. Invalid input leaves the history untouched and returns `false`. */
  import(json: string, mode: 'replace' | 'merge' = 'merge'): boolean {
    const parsed = this.parse(json);
    if (!parsed) return false;
    this.ensureLoaded();
    const incoming = parsed.filter((e) => !this.config.isSensitive?.(e.text));
    if (mode === 'replace') this.memory = incoming;
    else {
      const byText = new Map(this.memory.map((e) => [e.text.toLowerCase(), e]));
      for (const e of incoming) {
        const key = e.text.toLowerCase();
        const current = byText.get(key);
        if (!current || current.at < e.at)
          byText.set(key, { ...current, ...e });
      }
      this.memory = [...byText.values()];
    }
    this.trim();
    this.save();
    this.emit({ type: 'sync' });
    return true;
  }

  /** Re-reads persistent storage (after another tab changed it). */
  reload(): void {
    this.loaded = false;
    this.ensureLoaded();
    this.emit({ type: 'sync' });
  }

  dispose(): void {
    this.stopWatching?.();
    this.stopWatching = undefined;
    this.listeners.clear();
  }

  private get version(): number {
    return this.config.version ?? 1;
  }

  private now(): number {
    return (this.config.now ?? Date.now)();
  }

  private consented(): boolean {
    return this.config.hasConsent ? this.config.hasConsent() : true;
  }

  private max(): number {
    return Math.max(1, this.config.maxItems ?? 10);
  }

  private trim(): void {
    const sorted = [...this.memory].sort((a, b) => b.at - a.at);
    const pinned = sorted.filter((e) => e.pinned);
    const rest = sorted
      .filter((e) => !e.pinned)
      .slice(0, Math.max(0, this.max() - pinned.length));
    this.memory = [...pinned, ...rest];
  }

  private expire(): void {
    const ttl = this.config.ttlMs;
    if (!ttl || ttl <= 0) return;
    const cutoff = this.now() - ttl;
    const kept = this.memory.filter((e) => e.pinned || e.at >= cutoff);
    if (kept.length !== this.memory.length) {
      const count = this.memory.length - kept.length;
      this.memory = kept;
      this.save();
      this.emit({ type: 'expire', count });
    }
  }

  private ensureLoaded(): void {
    if (this.loaded) return;
    this.loaded = true;
    if (!this.persistent || !this.config.storage) return;
    try {
      const raw = this.config.storage.getItem(this.key);
      if (raw) this.memory = this.parse(raw) ?? [];
    } catch (error) {
      this.fail(error);
    }
  }

  private parse(json: string): HistoryEntry[] | undefined {
    let data: unknown;
    try {
      data = JSON.parse(json);
    } catch {
      return undefined;
    }
    if (typeof data !== 'object' || data === null) return undefined;
    const shape = data as Partial<StoredShape>;
    const from = typeof shape.v === 'number' ? shape.v : 0;
    const items =
      from === this.version
        ? shape.items
        : this.config.migrate?.(shape.items, from);
    if (!Array.isArray(items)) return undefined;
    return items.filter(
      (e): e is HistoryEntry =>
        typeof e === 'object' &&
        e !== null &&
        typeof e.text === 'string' &&
        typeof e.at === 'number',
    );
  }

  private save(): void {
    if (!this.persistent || !this.config.storage) return;
    try {
      this.config.storage.setItem(this.key, this.export());
    } catch (error) {
      this.fail(error);
    }
  }

  private fail(error: unknown): void {
    // Quota, private browsing or blocked storage: keep working in memory.
    this.broken = true;
    this.emit({ type: 'storageError', error });
  }

  private watch(): void {
    if (
      this.stopWatching ||
      !this.config.storage?.subscribe ||
      !this.persistent
    )
      return;
    this.stopWatching = this.config.storage.subscribe(this.key, () =>
      this.reload(),
    );
  }

  private emit(event: HistoryEvent): void {
    this.config.onEvent?.(event);
    for (const listener of this.listeners) listener();
  }
}

/** Browser `localStorage` as a {@link StorageAdapter}, with cross-tab change notifications. */
export function localStorageAdapter(): StorageAdapter | undefined {
  const scope = globalThis as {
    localStorage?: Storage;
    addEventListener?: (
      type: 'storage',
      l: (e: { key: string | null }) => void,
    ) => void;
    removeEventListener?: (
      type: 'storage',
      l: (e: { key: string | null }) => void,
    ) => void;
  };
  let storage: Storage;
  try {
    if (!scope.localStorage) return undefined;
    storage = scope.localStorage;
  } catch {
    return undefined;
  }
  return {
    getItem: (k) => storage.getItem(k),
    setItem: (k, v) => storage.setItem(k, v),
    removeItem: (k) => storage.removeItem(k),
    subscribe: (key, listener) => {
      const handler = (e: { key: string | null }): void => {
        if (e.key === key || e.key === null) listener();
      };
      scope.addEventListener?.('storage', handler);
      return () => scope.removeEventListener?.('storage', handler);
    },
  };
}
