export type ChangeSource = 'user' | 'api' | 'restore' | 'sync' | 'reset';

export interface SelectionState<V> {
  value: readonly V[];
  query: string;
  open: boolean;
  activeIndex: number | undefined;
  disabled: boolean;
  readOnly: boolean;
}

export type StoreEvent<V> = (
  | { type: 'setValue'; value: readonly V[] }
  | { type: 'select'; value: V }
  | { type: 'deselect'; value: V }
  | { type: 'clear' }
  | { type: 'setQuery'; query: string }
  | { type: 'open' }
  | { type: 'close' }
  | { type: 'toggle' }
  | { type: 'setActive'; index: number | undefined }
  | { type: 'setDisabled'; disabled: boolean }
  | { type: 'setReadOnly'; readOnly: boolean }
) & {
  source?: ChangeSource;
  /** Update state and subscribers but do not call `onChange`. */
  silent?: boolean;
};

export interface StoreChange<V> {
  value: readonly V[];
  previousValue: readonly V[];
  added: readonly V[];
  removed: readonly V[];
  source: ChangeSource;
}

export interface TransitionEntry {
  at: number;
  event: string;
  source: ChangeSource;
  changed: boolean;
  /** Only with `includeContext`. */
  from?: unknown;
  to?: unknown;
}

/** An extension sees the event and the state the core would produce, and may adjust it. */
export type Extension<V> = (
  state: SelectionState<V>,
  event: StoreEvent<V>,
  next: SelectionState<V>,
) => SelectionState<V> | undefined;

export interface PersistAdapter {
  get(key: string): Promise<string | null | undefined>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
}

export interface SelectionSnapshot<V> {
  schemaVersion: number;
  value: V[];
  query: string;
  open: boolean;
}

export interface StoreConfig<V> {
  initial?: Partial<SelectionState<V>>;
  maxSelected?: number;
  compareWith?: (a: V, b: V) => boolean;
  /** Values that cannot be selected. */
  isValueDisabled?: (value: V) => boolean;
  onChange?: (change: StoreChange<V>) => void;
  /** Called for every processed event when set (no cost otherwise). */
  inspector?: (entry: TransitionEntry) => void;
  includeContext?: boolean;
  historyLimit?: number;
  now?: () => number;
  /** Persist value and query. */
  persist?: {
    adapter: PersistAdapter;
    key: string;
    throttleMs?: number;
    flushOnDestroy?: boolean;
  };
  onPersistError?: (error: unknown) => void;
  /** Upgrades snapshots of older versions. Pure functions keyed by the version they upgrade. */
  migrations?: Readonly<Record<number, (old: unknown) => unknown>>;
}

export class DisposedError extends Error {
  constructor() {
    super('The selection store was destroyed.');
    this.name = 'DisposedError';
  }
}

const SCHEMA = 1;

/**
 * A DOM-free state machine for a multi-select: events go through the core reducer, extensions
 * and the invariants (disabled, read-only, maximum, no duplicates). Supports batches with
 * rollback, selector subscriptions, snapshots, undo/redo, persistence and shared views.
 */
export class SelectionStore<V> {
  private current: SelectionState<V>;
  private readonly listeners = new Set<(state: SelectionState<V>) => void>();
  private readonly extensions: Extension<V>[] = [];
  private past: (readonly V[])[] = [];
  private future: (readonly V[])[] = [];
  private depth = 0;
  private batchStart: SelectionState<V> | undefined;
  private batchSource: ChangeSource = 'api';
  private batchSilent = true;
  private destroyed = false;
  private saveTimer: ReturnType<typeof setTimeout> | undefined;
  private pendingSave = false;

  constructor(private readonly config: StoreConfig<V> = {}) {
    this.current = {
      value: [],
      query: '',
      open: false,
      activeIndex: undefined,
      disabled: false,
      readOnly: false,
      ...config.initial,
    };
  }

  get state(): SelectionState<V> {
    return this.current;
  }

  /** Adds an extension. They run in registration order, then the invariants are re-applied. */
  extend(extension: Extension<V>): () => void {
    this.extensions.push(extension);
    return () => {
      const at = this.extensions.indexOf(extension);
      if (at !== -1) this.extensions.splice(at, 1);
    };
  }

  subscribe(listener: (state: SelectionState<V>) => void): () => void {
    this.alive();
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** Calls the listener only when the selected slice changes (compared with `equals`). */
  select<S>(
    selector: (state: SelectionState<V>) => S,
    listener: (slice: S, previous: S) => void,
    equals: (a: S, b: S) => boolean = Object.is,
  ): () => void {
    let last = selector(this.current);
    return this.subscribe((state) => {
      const next = selector(state);
      if (equals(next, last)) return;
      const previous = last;
      last = next;
      listener(next, previous);
    });
  }

  dispatch(event: StoreEvent<V>): boolean {
    this.alive();
    const source = event.source ?? 'api';
    const before = this.current;
    let next = this.reduce(before, event);
    for (const extension of [...this.extensions]) {
      next = extension(before, event, next) ?? next;
    }
    next = this.enforce(before, next, event);
    const changed = !this.same(before, next);
    this.config.inspector?.({
      at: (this.config.now ?? Date.now)(),
      event: event.type,
      source,
      changed,
      ...(this.config.includeContext ? { from: before, to: next } : {}),
    });
    if (!changed) return false;
    if (
      this.depth === 0 &&
      !this.sameValue(before.value, next.value) &&
      !this.historyPaused
    ) {
      this.past.push(before.value);
      if (this.past.length > (this.config.historyLimit ?? 50))
        this.past.shift();
      this.future = [];
    }
    this.current = next;
    if (this.depth > 0) {
      this.batchSource = source;
      this.batchSilent = this.batchSilent && event.silent === true;
    } else this.commit(before, next, source, event.silent === true);
    return true;
  }

  /**
   * Runs several dispatches as one: nested batches join the outer one, subscribers and
   * `onChange` fire once with the combined diff. If the function throws, state is rolled back
   * (value, query and open state) and the error is rethrown.
   */
  batch<R>(fn: () => R): R {
    this.alive();
    const outer = this.depth === 0;
    if (outer) {
      this.batchStart = this.current;
      this.batchSilent = true;
      this.pastBefore = this.past.length;
    }
    this.depth++;
    try {
      const result = fn();
      this.depth--;
      if (outer) this.finishBatch();
      return result;
    } catch (error) {
      this.depth--;
      if (outer && this.batchStart) {
        this.current = this.batchStart;
        this.past.length = this.pastBefore;
        this.batchStart = undefined;
      }
      throw error;
    }
  }

  canUndo(): boolean {
    return this.past.length > 0;
  }

  canRedo(): boolean {
    return this.future.length > 0;
  }

  undo(): boolean {
    const previous = this.past.pop();
    if (!previous) return false;
    this.future.push(this.current.value);
    this.applyHistory(previous);
    return true;
  }

  redo(): boolean {
    const next = this.future.pop();
    if (!next) return false;
    this.past.push(this.current.value);
    this.applyHistory(next);
    return true;
  }

  /** A JSON-safe copy of the state worth saving. */
  snapshot(): SelectionSnapshot<V> {
    return {
      schemaVersion: SCHEMA,
      value: [...this.current.value],
      query: this.current.query,
      open: this.current.open,
    };
  }

  /**
   * Restores a snapshot (older versions go through `migrations`). An invalid snapshot is
   * rejected with a list of problems and the state is left unchanged.
   */
  restore(input: unknown): { ok: true } | { ok: false; errors: string[] } {
    this.alive();
    const problems: string[] = [];
    let data = input;
    if (typeof data === 'object' && data !== null) {
      let version = (data as { schemaVersion?: unknown }).schemaVersion;
      while (typeof version === 'number' && version < SCHEMA) {
        const migrate = this.config.migrations?.[version];
        if (!migrate) break;
        data = migrate(data);
        version = (data as { schemaVersion?: unknown }).schemaVersion;
      }
    }
    const snap = data as Partial<SelectionSnapshot<V>> | null;
    if (typeof snap !== 'object' || snap === null)
      problems.push('Snapshot must be an object.');
    else {
      if (!Number.isInteger(snap.schemaVersion))
        problems.push('schemaVersion must be an integer.');
      else if (snap.schemaVersion !== SCHEMA)
        problems.push(
          `Unsupported schemaVersion ${String(snap.schemaVersion)}.`,
        );
      if (!Array.isArray(snap.value)) problems.push('value must be an array.');
      if (typeof snap.query !== 'string')
        problems.push('query must be a string.');
      if (typeof snap.open !== 'boolean')
        problems.push('open must be a boolean.');
    }
    if (problems.length > 0 || !snap) return { ok: false, errors: problems };
    this.batch(() => {
      this.dispatch({
        type: 'setValue',
        value: snap.value as V[],
        source: 'restore',
      });
      this.dispatch({
        type: 'setQuery',
        query: snap.query as string,
        source: 'restore',
      });
      this.dispatch({
        type: (snap.open as boolean) ? 'open' : 'close',
        source: 'restore',
      });
    });
    return { ok: true };
  }

  /** Loads the persisted snapshot, if any. Failures are reported and never thrown. */
  async load(): Promise<boolean> {
    const p = this.config.persist;
    if (!p) return false;
    try {
      const raw = await p.adapter.get(p.key);
      if (!raw) return false;
      return this.restore(JSON.parse(raw)).ok;
    } catch (error) {
      this.config.onPersistError?.(error);
      return false;
    }
  }

  /** Writes pending state now. */
  async flush(): Promise<void> {
    const p = this.config.persist;
    if (!p || !this.pendingSave) return;
    clearTimeout(this.saveTimer);
    this.pendingSave = false;
    try {
      await p.adapter.set(p.key, JSON.stringify(this.snapshot()));
    } catch (error) {
      this.config.onPersistError?.(error);
    }
  }

  /** A view of the same store with its own `open` and `activeIndex` (shared value and query). */
  connect(): StoreView<V> {
    return new StoreView(this);
  }

  /** Stops everything: flushes persistence if asked, drops listeners and timers. */
  async destroy(): Promise<void> {
    if (this.destroyed) return;
    if (this.config.persist?.flushOnDestroy) await this.flush();
    this.destroyed = true;
    clearTimeout(this.saveTimer);
    this.listeners.clear();
    this.extensions.length = 0;
  }

  get isDestroyed(): boolean {
    return this.destroyed;
  }

  private pastBefore = 0;
  private historyPaused = false;

  private alive(): void {
    if (this.destroyed) throw new DisposedError();
  }

  private applyHistory(value: readonly V[]): void {
    this.historyPaused = true;
    try {
      this.dispatch({ type: 'setValue', value, source: 'user' });
    } finally {
      this.historyPaused = false;
    }
  }

  private finishBatch(): void {
    const start = this.batchStart;
    this.batchStart = undefined;
    if (!start || this.same(start, this.current)) return;
    if (!this.sameValue(start.value, this.current.value)) {
      this.past.push(start.value);
      this.future = [];
    }
    this.commit(start, this.current, this.batchSource, this.batchSilent);
  }

  private commit(
    before: SelectionState<V>,
    after: SelectionState<V>,
    source: ChangeSource,
    silent: boolean,
  ): void {
    if (!silent && !this.sameValue(before.value, after.value)) {
      this.config.onChange?.({
        value: after.value,
        previousValue: before.value,
        added: after.value.filter(
          (v) => !before.value.some((p) => this.eq(p, v)),
        ),
        removed: before.value.filter(
          (v) => !after.value.some((n) => this.eq(n, v)),
        ),
        source,
      });
    }
    for (const listener of [...this.listeners]) {
      if (!this.listeners.has(listener)) continue; // unsubscribed during this dispatch
      try {
        listener(after);
      } catch {
        // one failing listener must not stop the others
      }
    }
    this.scheduleSave();
  }

  private scheduleSave(): void {
    const p = this.config.persist;
    if (!p) return;
    this.pendingSave = true;
    if (this.saveTimer !== undefined) return;
    this.saveTimer = setTimeout(() => {
      this.saveTimer = undefined;
      void this.flush();
    }, p.throttleMs ?? 0);
  }

  private eq(a: V, b: V): boolean {
    return this.config.compareWith
      ? this.config.compareWith(a, b)
      : Object.is(a, b);
  }

  private sameValue(a: readonly V[], b: readonly V[]): boolean {
    return a.length === b.length && a.every((v, i) => this.eq(v, b[i] as V));
  }

  private same(a: SelectionState<V>, b: SelectionState<V>): boolean {
    return (
      this.sameValue(a.value, b.value) &&
      a.query === b.query &&
      a.open === b.open &&
      a.activeIndex === b.activeIndex &&
      a.disabled === b.disabled &&
      a.readOnly === b.readOnly
    );
  }

  private reduce(s: SelectionState<V>, e: StoreEvent<V>): SelectionState<V> {
    switch (e.type) {
      case 'setValue':
        return { ...s, value: [...e.value] };
      case 'select':
        return s.value.some((v) => this.eq(v, e.value))
          ? s
          : { ...s, value: [...s.value, e.value] };
      case 'deselect':
        return { ...s, value: s.value.filter((v) => !this.eq(v, e.value)) };
      case 'clear':
        return { ...s, value: [] };
      case 'setQuery':
        return { ...s, query: e.query };
      case 'open':
        return { ...s, open: true };
      case 'close':
        return { ...s, open: false, activeIndex: undefined };
      case 'toggle':
        return {
          ...s,
          open: !s.open,
          activeIndex: s.open ? undefined : s.activeIndex,
        };
      case 'setActive':
        return { ...s, activeIndex: e.index };
      case 'setDisabled':
        return {
          ...s,
          disabled: e.disabled,
          open: e.disabled ? false : s.open,
        };
      case 'setReadOnly':
        return { ...s, readOnly: e.readOnly };
    }
  }

  /** Invariants no extension can bypass. */
  private enforce(
    before: SelectionState<V>,
    next: SelectionState<V>,
    event: StoreEvent<V>,
  ): SelectionState<V> {
    const mutates = ['setValue', 'select', 'deselect', 'clear'].includes(
      event.type,
    );
    const external = event.source === 'restore' || event.source === 'sync';
    if (mutates && (before.disabled || (before.readOnly && !external)))
      return before;
    let value = next.value.filter(
      (v, i) => next.value.findIndex((o) => this.eq(o, v)) === i,
    );
    const blocked = this.config.isValueDisabled;
    if (blocked)
      value = value.filter(
        (v) => !blocked(v) || before.value.some((p) => this.eq(p, v)),
      );
    const max = this.config.maxSelected;
    if (
      max !== undefined &&
      value.length > max &&
      value.length > before.value.length
    )
      value = [...before.value];
    return this.sameValue(value, next.value) ? next : { ...next, value };
  }
}

/** A view on a shared store: value and query are shared, `open` and `activeIndex` are local. */
export class StoreView<V> {
  private local: { open: boolean; activeIndex: number | undefined };
  private off: (() => void)[] = [];
  private disconnected = false;

  constructor(private readonly store: SelectionStore<V>) {
    this.local = { open: false, activeIndex: undefined };
  }

  get state(): SelectionState<V> {
    return { ...this.store.state, ...this.local };
  }

  dispatch(event: StoreEvent<V>): boolean {
    if (this.disconnected) throw new DisposedError();
    if (
      event.type === 'open' ||
      event.type === 'close' ||
      event.type === 'toggle' ||
      event.type === 'setActive'
    ) {
      const next = { ...this.local };
      if (event.type === 'open') next.open = true;
      else if (event.type === 'close') {
        next.open = false;
        next.activeIndex = undefined;
      } else if (event.type === 'toggle') next.open = !next.open;
      else next.activeIndex = event.index;
      const changed =
        next.open !== this.local.open ||
        next.activeIndex !== this.local.activeIndex;
      this.local = next;
      return changed;
    }
    return this.store.dispatch(event);
  }

  subscribe(listener: (state: SelectionState<V>) => void): () => void {
    const off = this.store.subscribe(() => listener(this.state));
    this.off.push(off);
    return off;
  }

  /** Leaves the shared store; other views keep working. */
  disconnect(): void {
    this.disconnected = true;
    for (const off of this.off) off();
    this.off = [];
  }
}

export interface UrlSyncOptions {
  /** Query-string parameter. Default `sel`. */
  param?: string;
  separator?: string;
}

/** Encodes values for a URL query string, escaping reserved characters. */
export function encodeSelectionParam(
  values: readonly string[],
  options: UrlSyncOptions = {},
): string {
  const sep = options.separator ?? ',';
  const encoded = values.map((v) =>
    encodeURIComponent(v)
      .split(sep === ',' ? ',' : sep)
      .join(encodeURIComponent(sep)),
  );
  return `${encodeURIComponent(options.param ?? 'sel')}=${encoded.join(sep)}`;
}

/**
 * Reads values from a query string. Values not in `known` are returned separately instead of
 * throwing.
 */
export function decodeSelectionParam(
  search: string,
  known?: readonly string[],
  options: UrlSyncOptions = {},
): { values: string[]; unknown: string[] } {
  const sep = options.separator ?? ',';
  const wanted = options.param ?? 'sel';
  const raw = search
    .replace(/^\?/, '')
    .split('&')
    .find((p) => decodeURIComponent(p.split('=')[0] ?? '') === wanted);
  const text = raw?.slice(raw.indexOf('=') + 1) ?? '';
  const all =
    text === '' || !raw?.includes('=')
      ? []
      : text.split(sep).map((p) => safeDecode(p));
  if (!known) return { values: all, unknown: [] };
  return {
    values: all.filter((v) => known.includes(v)),
    unknown: all.filter((v) => !known.includes(v)),
  };
}

function safeDecode(text: string): string {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}
