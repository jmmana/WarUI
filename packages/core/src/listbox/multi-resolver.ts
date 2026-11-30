export type ChipStatus = 'resolved' | 'loading' | 'unresolved' | 'failed';

export interface ResolvedChip<T, K> {
  key: K;
  status: ChipStatus;
  item?: T;
  error?: unknown;
}

export interface MultiResolverConfig<T, K> {
  /** Finds an item among the options that are already loaded. */
  known: (key: K) => T | undefined;
  /** Fetches the items for keys that are not loaded. Missing keys stay `unresolved`. */
  fetch: (keys: readonly K[], signal: AbortSignal) => Promise<readonly T[]>;
  keyOf: (item: T) => K;
  /** Keys fetched in one request. Default 50. */
  batchSize?: number;
  onChange?: () => void;
}

/**
 * Shows chips for selected values whose options are not on the current page: resolves them in
 * batches, remembers the result and keeps `unresolved` (the server does not know it) and
 * `failed` (the request failed, retry possible) apart.
 */
export class MultiValueResolver<T, K = unknown> {
  private readonly cache = new Map<K, T>();
  private readonly state = new Map<
    K,
    { status: ChipStatus; error?: unknown }
  >();
  private controller: AbortController | undefined;
  private version = 0;

  constructor(private readonly config: MultiResolverConfig<T, K>) {}

  /** Chip data for the selected keys, in order. Starts fetching what is missing. */
  resolve(keys: readonly K[]): ResolvedChip<T, K>[] {
    const missing: K[] = [];
    const chips = keys.map((key): ResolvedChip<T, K> => {
      const known = this.config.known(key) ?? this.cache.get(key);
      if (known !== undefined) return { key, status: 'resolved', item: known };
      const s = this.state.get(key);
      if (!s) {
        missing.push(key);
        this.state.set(key, { status: 'loading' });
        return { key, status: 'loading' };
      }
      return {
        key,
        status: s.status,
        ...(s.error !== undefined ? { error: s.error } : {}),
      };
    });
    if (missing.length > 0) void this.load(missing);
    return chips;
  }

  /** Tries again for keys that failed. */
  retry(keys?: readonly K[]): void {
    const targets = [...this.state.entries()]
      .filter(([k, s]) => s.status === 'failed' && (!keys || keys.includes(k)))
      .map(([k]) => k);
    for (const k of targets) this.state.set(k, { status: 'loading' });
    if (targets.length > 0) {
      this.config.onChange?.();
      void this.load(targets);
    }
  }

  /** Drops what was learned (for example after the data source changed). */
  reset(): void {
    this.controller?.abort();
    this.version++;
    this.cache.clear();
    this.state.clear();
  }

  dispose(): void {
    this.controller?.abort();
    this.version++;
  }

  private async load(keys: readonly K[]): Promise<void> {
    const size = Math.max(1, this.config.batchSize ?? 50);
    const controller = new AbortController();
    this.controller = controller;
    const version = this.version;
    for (let i = 0; i < keys.length; i += size) {
      const batch = keys.slice(i, i + size);
      try {
        const items = await this.config.fetch(batch, controller.signal);
        if (controller.signal.aborted || version !== this.version) return;
        for (const item of items) this.cache.set(this.config.keyOf(item), item);
        for (const key of batch) {
          this.state.set(
            key,
            this.cache.has(key)
              ? { status: 'resolved' }
              : { status: 'unresolved' },
          );
        }
      } catch (error) {
        if (controller.signal.aborted || version !== this.version) return;
        for (const key of batch)
          this.state.set(key, { status: 'failed', error });
      }
      this.config.onChange?.();
    }
  }
}

export interface RequestLogEntry {
  at: number;
  type: 'start' | 'end' | 'error';
  query: string;
  ok?: boolean;
  error?: unknown;
}

/**
 * A bounded in-memory log of request events for debugging. Spread `hooks()` into the async
 * source options; nothing leaves the page.
 */
export class RequestLog {
  private readonly entries: RequestLogEntry[] = [];

  constructor(
    private readonly size = 100,
    private readonly now: () => number = Date.now,
  ) {}

  get log(): readonly RequestLogEntry[] {
    return this.entries;
  }

  clear(): void {
    this.entries.length = 0;
  }

  hooks(): {
    onRequestStart: (d: { query: string }) => void;
    onRequestEnd: (d: { query: string; ok: boolean }) => void;
    onRequestError: (d: { query: string; error: unknown }) => void;
  } {
    return {
      onRequestStart: (d) => this.push({ type: 'start', query: d.query }),
      onRequestEnd: (d) => this.push({ type: 'end', query: d.query, ok: d.ok }),
      onRequestError: (d) =>
        this.push({ type: 'error', query: d.query, error: d.error }),
    };
  }

  private push(entry: Omit<RequestLogEntry, 'at'>): void {
    this.entries.push({ at: this.now(), ...entry });
    if (this.entries.length > this.size) this.entries.shift();
  }
}
