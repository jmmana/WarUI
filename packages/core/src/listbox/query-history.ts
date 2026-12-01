import {
  HistoryStore,
  localStorageAdapter,
  type HistoryConfig,
  type StorageAdapter,
} from './history-store.js';

/**
 * Shell-style query history recall for a command palette input (COMM-A03-F20).
 *
 * Privacy: history stays on the device. It lives in memory unless the app opts in to a storage
 * adapter (`'localStorage'` or a custom one); nothing is sent anywhere and there is no telemetry.
 * When storage is unavailable (for example private browsing) it falls back to memory silently.
 */

export type QueryHistoryStorage = 'memory' | 'localStorage' | 'none' | StorageAdapter;

export interface QueryHistoryOptions {
  /** Default `true`. */
  enabled?: boolean;
  /** Entries kept; the oldest go first. Default 10. */
  historySize?: number;
  /** Default `'memory'`. `'none'` turns history off. */
  historyStorage?: QueryHistoryStorage;
  namespace?: string;
  context?: string;
  /** Mode prefixes (for example `>`, `@`, `#`, `:`) reported with a recalled entry. */
  prefixes?: readonly string[];
  now?: () => number;
  /** Fires after an entry is recorded or history is cleared, with the entries newest first. */
  onHistoryChange?: (entries: readonly string[]) => void;
}

export interface RecallResult {
  /** The value to put in the input, including any prefix. */
  text: string;
  /** The mode prefix the entry starts with, so the host can restore its mode. */
  prefix?: string;
}

export class QueryHistory {
  private readonly store: HistoryStore;
  private readonly active: boolean;
  private readonly prefixes: readonly string[];
  /** Position in the history while recalling; `-1` when not recalling. */
  private index = -1;
  private recalled = '';

  constructor(options: QueryHistoryOptions = {}) {
    const storage = options.historyStorage ?? 'memory';
    this.active = (options.enabled ?? true) && storage !== 'none';
    this.prefixes = [...(options.prefixes ?? [])].sort(
      (a, b) => b.length - a.length,
    );
    const config: HistoryConfig = {
      maxItems: options.historySize ?? 10,
      onEvent: (event) => {
        if (
          event.type === 'record' ||
          event.type === 'remove' ||
          event.type === 'clear' ||
          event.type === 'sync'
        )
          options.onHistoryChange?.(this.entries());
      },
    };
    const adapter =
      storage === 'localStorage'
        ? localStorageAdapter()
        : typeof storage === 'object'
          ? storage
          : undefined;
    if (adapter) config.storage = adapter;
    if (options.namespace !== undefined) config.namespace = options.namespace;
    if (options.context !== undefined) config.context = options.context;
    if (options.now) config.now = options.now;
    this.store = new HistoryStore(config);
  }

  /** History recall is on. */
  get enabled(): boolean {
    return this.active;
  }

  /** The user is stepping through history. */
  get recalling(): boolean {
    return this.index >= 0;
  }

  /** Stored queries, newest first. */
  entries(): string[] {
    return this.active ? this.store.entries().map((e) => e.text) : [];
  }

  /**
   * Records a query. Call it when an item is executed, never on keystrokes. A repeat moves to
   * the top. Returns `false` when nothing was recorded.
   */
  record(text: string): boolean {
    if (!this.active) return false;
    this.exit();
    return this.store.record(text, 'select');
  }

  /**
   * ArrowUp. Engages only when the query is empty; while recalling it steps to older entries.
   * Returns `undefined` when the key is not for history, so the host navigates results.
   */
  arrowUp(query: string): RecallResult | undefined {
    if (!this.active) return undefined;
    if (this.index >= 0 && query !== this.recalled) this.exit();
    const list = this.entries();
    if (this.index < 0) {
      if (query !== '' || list.length === 0) return undefined;
      this.index = 0;
    } else {
      this.index = Math.min(this.index + 1, list.length - 1);
    }
    return this.recall(list[this.index]);
  }

  /**
   * ArrowDown. Only acts while recalling: steps to newer entries and, past the newest, back to
   * an empty input. Returns `undefined` otherwise.
   */
  arrowDown(query: string): RecallResult | undefined {
    if (this.index < 0) return undefined;
    if (query !== this.recalled) {
      this.exit();
      return undefined;
    }
    if (this.index === 0) {
      this.exit();
      return { text: '' };
    }
    this.index--;
    return this.recall(this.entries()[this.index]);
  }

  /** Call on every user edit. Typing anything other than the recalled value exits recall. */
  input(text: string): void {
    if (this.index >= 0 && text !== this.recalled) this.exit();
  }

  /** Leaves recall without changing the input. */
  exit(): void {
    this.index = -1;
    this.recalled = '';
  }

  clearHistory(): void {
    this.exit();
    this.store.clear();
  }

  dispose(): void {
    this.store.dispose();
  }

  private recall(text: string | undefined): RecallResult | undefined {
    if (text === undefined) {
      this.exit();
      return undefined;
    }
    this.recalled = text;
    const prefix = this.prefixes.find((p) => text.startsWith(p));
    return prefix === undefined ? { text } : { text, prefix };
  }
}
