/** Lazy part of `war-bar-chart`: events, history, persistence, URL and linking. */
import {
  deserializeState,
  diffState,
  encodeStateToken,
  isStateEqual,
  serializeState,
  stateSlices,
  stateToUrlParams,
  urlParamsToState,
  validateState,
  type WarBarChartStateSlice,
} from './bar-chart-state.js';
import type {
  WarBarChartState,
  WarBarChartStateChange,
  WarBarChartStateOptions,
  WarBarChartStateSource,
} from './bar-chart-types.js';

export interface StateHost {
  stateOptions: WarBarChartStateOptions | undefined;
  readonly updateComplete: Promise<unknown>;
  getState(): WarBarChartState;
  setState(state: WarBarChartState): Promise<void>;
  emit(name: string, detail: unknown): boolean;
  say(text: string): void;
  toggleAttribute(name: string, force?: boolean): boolean;
}

const copy = <T>(value: T): T => structuredClone(value);

const pick = (
  state: WarBarChartState,
  slices: readonly string[],
): WarBarChartState =>
  Object.fromEntries(
    Object.entries(state).filter(([key]) => slices.includes(key)),
  );

export class StateController {
  private last: WarBarChartState = {};
  private initial: WarBarChartState = {};
  private past: WarBarChartState[] = [];
  private future: WarBarChartState[] = [];
  private log: WarBarChartStateChange[] = [];
  private seq = 0;
  private ready = false;
  private busy = false;
  private pending?: { source: WarBarChartStateSource; id?: string };
  private saveTimer?: ReturnType<typeof setTimeout>;
  private urlTimer?: ReturnType<typeof setTimeout>;
  private off: (() => void)[] = [];
  private controlled = new Set<string>();
  private stamps: Partial<Record<string, number>> = {};

  constructor(private host: StateHost) {}

  private get options(): WarBarChartStateOptions {
    return this.host.stateOptions ?? {};
  }

  private now(): number {
    return this.options.now?.() ?? Date.now();
  }

  private storage() {
    const { persistStorage } = this.options;
    if (persistStorage) return persistStorage;
    return {
      get: (key: string) => localStorage.getItem(key),
      set: (key: string, value: string) => localStorage.setItem(key, value),
      remove: (key: string) => localStorage.removeItem(key),
    };
  }

  private url() {
    const sync = this.options.urlSync;
    if (!sync) return undefined;
    const adapter = sync.adapter ?? {
      read: () => location.search,
      write: (search: string, mode: 'push' | 'replace') =>
        history[mode === 'push' ? 'pushState' : 'replaceState'](
          history.state,
          '',
          `${location.pathname}${search}${location.hash}`,
        ),
      subscribe: (listener: () => void) => {
        addEventListener('popstate', listener);
        return () => removeEventListener('popstate', listener);
      },
    };
    return { sync, adapter };
  }

  /** Applies defaults, server state, URL and saved state, in that order. */
  async start(): Promise<void> {
    const { defaultState, initialState, state, store } = this.options;
    await this.host.updateComplete;
    this.initial = copy(this.host.getState());
    const seed = { ...defaultState, ...initialState, ...state };
    await this.apply(seed);
    this.initial = copy(this.host.getState());
    this.last = copy(this.initial);
    this.watchControlled();
    this.ready = true;
    const url = this.url();
    if (url) {
      const read = () =>
        urlParamsToState(url.adapter.read(), { prefix: url.sync.prefix });
      await this.set(read(), { source: 'url' });
      const stop = url.adapter.subscribe?.(
        () => void this.set({ ...this.initial, ...read() }, { source: 'url' }),
      );
      if (stop) this.off.push(stop);
    }
    await this.restore();
    if (store) {
      const linked = this.options.linkSlices ?? stateSlices;
      const follow = (next: WarBarChartState) =>
        void this.set(pick(next, linked), { source: 'link' });
      follow(store.getState());
      this.off.push(store.subscribe(follow));
    }
  }

  stop(): void {
    clearTimeout(this.saveTimer);
    clearTimeout(this.urlTimer);
    for (const off of this.off.splice(0)) off();
  }

  private async restore(): Promise<void> {
    const { persistKey, onRestore, onPersistError } = this.options;
    if (!persistKey) return;
    this.host.toggleAttribute('data-restoring', true);
    try {
      const text = await this.storage().get(persistKey);
      if (text) {
        const report = deserializeState(text, {
          chartId: this.options.chartId,
          migrations: this.options.stateMigrations,
          strict: this.options.strictRestore,
          onMigrate: this.options.onMigrate,
        });
        if (report.dropped.length) this.options.onStateSanitized?.(report);
        const envelope = JSON.parse(text) as {
          stamps?: Record<string, number>;
        };
        this.stamps = { ...envelope.stamps };
        const state = this.persisted(report.state).filter(([slice]) => {
          const ttl = this.options.persistTtl?.[slice as 'hidden'];
          const at = this.stamps[slice];
          return !ttl || !at || this.now() - at <= ttl;
        });
        const restored = Object.fromEntries(state) as WarBarChartState;
        await this.set(restored, { source: 'storage' });
        onRestore?.(restored);
      } else onRestore?.(undefined);
    } catch (error) {
      onPersistError?.(error);
      this.host.emit('state-error', { error: String(error) });
    }
    this.host.toggleAttribute('data-restoring', false);
  }

  private persisted(state: WarBarChartState): [string, unknown][] {
    const { persistInclude, persistExclude } = this.options;
    return Object.entries(state).filter(
      ([slice]) =>
        persistInclude?.includes(slice as WarBarChartStateSlice) !== false &&
        !persistExclude?.includes(slice as WarBarChartStateSlice),
    );
  }

  private save(changed: string[]): void {
    const { persistKey, persistDebounceMs = 150 } = this.options;
    if (!persistKey) return;
    for (const slice of changed) this.stamps[slice] = this.now();
    clearTimeout(this.saveTimer);
    const write = async () => {
      try {
        const text = serializeState(
          Object.fromEntries(this.persisted(this.host.getState())),
          {
            v: this.options.version,
            chartId: this.options.chartId,
            savedAt: this.now(),
          },
        );
        await this.storage().set(
          persistKey,
          JSON.stringify({ ...JSON.parse(text), stamps: this.stamps }),
        );
      } catch (error) {
        this.options.onPersistError?.(error);
      }
    };
    this.saveTimer = setTimeout(() => void write(), persistDebounceMs);
  }

  async clearPersisted(): Promise<void> {
    clearTimeout(this.saveTimer);
    if (this.options.persistKey)
      await this.storage().remove(this.options.persistKey);
  }

  private writeUrl(): void {
    const url = this.url();
    if (!url) return;
    const { prefix = 'bc.', slices, encoding, maxLength = 2000 } = url.sync;
    clearTimeout(this.urlTimer);
    this.urlTimer = setTimeout(() => {
      const params = new URLSearchParams(url.adapter.read());
      for (const key of [...params.keys()])
        if (key.startsWith(prefix)) params.delete(key);
      const state = this.host.getState();
      // Only what differs from the starting view goes into the address.
      const moved = pick(state, Object.keys(diffState(this.initial, state)));
      const wanted = slices ? pick(moved, slices) : moved;
      const readable = stateToUrlParams(wanted, { prefix });
      const compact =
        encoding === 'compact' ||
        (encoding === 'auto' && readable.toString().length > maxLength);
      if (compact) params.set(`${prefix}s`, encodeStateToken(wanted));
      else for (const [key, value] of readable) params.append(key, value);
      const search = `?${params}`;
      url.adapter.write(search, url.sync.mode ?? 'replace');
      url.sync.onSync?.(search);
    }, url.sync.debounceMs ?? 150);
  }

  private watchControlled(): void {
    this.controlled = new Set(Object.keys(this.options.state ?? {}));
  }

  /** Called when `stateOptions` is replaced. */
  async optionsChanged(): Promise<void> {
    if (!this.ready) return;
    const state = this.options.state;
    const keys = new Set(Object.keys(state ?? {}));
    for (const slice of stateSlices) {
      const before = this.controlled.has(slice);
      if (before === keys.has(slice)) continue;
      const direction = before
        ? 'controlled to uncontrolled'
        : 'uncontrolled to controlled';
      const message = `war-bar-chart: "${slice}" changed from ${direction}`;
      if (this.options.devWarnings !== false) console.warn(message);
      this.host.emit('state-warning', { slice, direction, message });
    }
    this.watchControlled();
    if (state) {
      await this.apply(state);
      this.last = copy(this.host.getState());
    }
  }

  private async apply(state: WarBarChartState): Promise<void> {
    const full = { ...state } as Record<string, unknown>;
    // `null` keeps a slice controlled with an empty value.
    for (const key of ['hidden', 'selected', 'drill'])
      if (full[key] === null) full[key] = [];
    this.busy = true;
    await this.host.setState(full as WarBarChartState);
    await this.host.updateComplete;
    this.busy = false;
  }

  async set(
    state: WarBarChartState,
    options: { source?: WarBarChartStateSource; correlationId?: string } = {},
  ): Promise<void> {
    const wanted = validateState(state).state;
    const next = { ...this.host.getState(), ...wanted };
    if (isStateEqual(this.host.getState(), next)) return;
    this.pending = {
      source: options.source ?? 'api',
      id: options.correlationId,
    };
    if (this.options.state) {
      // Controlled: propose the change, the owner decides.
      this.commit(this.last, next);
      this.pending = undefined;
      return;
    }
    await this.host.setState(wanted);
    await this.host.updateComplete;
    this.check();
  }

  /** Compares the chart with the last committed state. Called after renders. */
  check(): void {
    if (!this.ready || this.busy) return;
    const next = this.host.getState();
    if (isStateEqual(this.last, next)) return;
    this.commit(this.last, copy(next));
    this.pending = undefined;
  }

  private commit(previous: WarBarChartState, next: WarBarChartState): void {
    const source = this.pending?.source ?? 'user';
    const context = {
      previous: copy(previous),
      next: copy(next),
      changed: Object.keys(diffState(previous, next)),
      source,
      prevented: false,
      reason: '',
    };
    this.options.onBeforeStateChange?.(context);
    if (context.prevented) {
      if (context.reason) this.host.say(context.reason);
      this.host.emit('state-blocked', {
        changed: context.changed,
        reason: context.reason,
      });
      void this.apply(previous);
      return;
    }
    const state = context.next;
    const changed = Object.keys(diffState(previous, state));
    if (!changed.length) {
      void this.apply(previous);
      return;
    }
    const change: WarBarChartStateChange = {
      state: copy(state),
      changed,
      events: changed.map((slice) => ({
        type: `${slice}-change`,
        payload: state[slice as 'hidden'],
      })),
      meta: {
        source,
        seq: ++this.seq,
        timestamp: this.now(),
        correlationId: this.pending?.id,
      },
    };
    this.options.onStateChange?.(change.state, changed, change);
    this.host.emit('state-change', change);
    if (this.options.state) {
      void this.apply(previous);
      return;
    }
    this.last = copy(state);
    if (!isStateEqual(state, this.host.getState())) void this.apply(state);
    this.log.push(change);
    if (source !== 'history' && source !== 'replay') {
      this.past.push(copy(previous));
      this.past.splice(0, this.past.length - (this.options.historyLimit ?? 50));
      this.future = [];
    }
    this.options.onHistoryChange?.({
      canUndo: this.canUndo,
      canRedo: this.canRedo,
      size: this.past.length,
    });
    this.save(changed);
    if (source !== 'url') this.writeUrl();
    if (source !== 'link' && this.options.store)
      this.options.store.setState(
        pick(state, this.options.linkSlices ?? stateSlices),
      );
  }

  get canUndo(): boolean {
    return this.past.length > 0;
  }
  get canRedo(): boolean {
    return this.future.length > 0;
  }

  async undo(): Promise<boolean> {
    const state = this.past.pop();
    if (!state) return false;
    this.future.push(copy(this.last));
    await this.set(state, { source: 'history' });
    return true;
  }

  async redo(): Promise<boolean> {
    const state = this.future.pop();
    if (!state) return false;
    this.past.push(copy(this.last));
    await this.set(state, { source: 'history' });
    return true;
  }

  reset(slices: readonly string[] = stateSlices): Promise<void> {
    return this.set(pick(this.initial, slices), { source: 'api' });
  }

  eventLog(): { start: WarBarChartState; changes: WarBarChartStateChange[] } {
    return copy({ start: this.initial, changes: this.log });
  }

  async replay(
    recording: ReturnType<StateController['eventLog']>,
    options: {
      speed?: number;
      stopAt?: number;
      onProgress?: (step: number, total: number) => void;
    } = {},
  ): Promise<void> {
    const { start, changes } = copy(recording);
    const total = Math.min(changes.length, options.stopAt ?? changes.length);
    await this.set(start, { source: 'replay' });
    for (let i = 0; i < total; i += 1) {
      const wait = 400 / (options.speed ?? 1);
      if (Number.isFinite(wait) && wait > 0)
        await new Promise((done) => setTimeout(done, wait));
      await this.set(changes[i]!.state, { source: 'replay' });
      options.onProgress?.(i + 1, total);
    }
  }
}
