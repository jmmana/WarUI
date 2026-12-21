/** Lazy part of `war-bar-chart`: events, history, persistence, URL and linking. */
import {
  deserializeState,
  isStateEqual,
  stateSlices,
  urlParamsToState,
  validateState,
} from './bar-chart-state.js';
import { applyState } from './bar-chart-state-commit.js';
import { createStateCopy, getStateSlices } from './bar-chart-state-copy.js';
import {
  getStorage,
  getUrlSync,
  getPersisted,
} from './bar-chart-state-persist.js';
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

export class StateController {
  last: WarBarChartState = {};
  initial: WarBarChartState = {};
  past: WarBarChartState[] = [];
  future: WarBarChartState[] = [];
  log: WarBarChartStateChange[] = [];
  seq = 0;
  ready = false;
  busy = false;
  pending?: { source: WarBarChartStateSource; id?: string };
  saveTimer?: ReturnType<typeof setTimeout>;
  urlTimer?: ReturnType<typeof setTimeout>;
  off: (() => void)[] = [];
  controlled = new Set<string>();
  stamps: Partial<Record<string, number>> = {};

  constructor(readonly host: StateHost) {}

  get options(): WarBarChartStateOptions {
    return this.host.stateOptions ?? {};
  }

  now(): number {
    return this.options.now?.() ?? Date.now();
  }

  /** Applies defaults, server state, URL and saved state, in that order. */
  async start(): Promise<void> {
    const { defaultState, initialState, state, store } = this.options;
    await this.host.updateComplete;
    this.initial = createStateCopy(this.host.getState());
    const seed = { ...defaultState, ...initialState, ...state };
    await this.apply(seed);
    this.initial = createStateCopy(this.host.getState());
    this.last = createStateCopy(this.initial);
    this.watchControlled();
    this.ready = true;
    const url = getUrlSync(this);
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
        void this.set(getStateSlices(next, linked), { source: 'link' });
      follow(store.getState());
      this.off.push(store.subscribe(follow));
    }
  }

  stop(): void {
    clearTimeout(this.saveTimer);
    clearTimeout(this.urlTimer);
    for (const off of this.off.splice(0)) off();
  }

  async restore(): Promise<void> {
    const { persistKey, onRestore, onPersistError } = this.options;
    if (!persistKey) return;
    this.host.toggleAttribute('data-restoring', true);
    try {
      const text = await getStorage(this).get(persistKey);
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
        const state = getPersisted(this, report.state).filter(([slice]) => {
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

  async clearPersisted(): Promise<void> {
    clearTimeout(this.saveTimer);
    if (this.options.persistKey)
      await getStorage(this).remove(this.options.persistKey);
  }

  watchControlled(): void {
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
      this.last = createStateCopy(this.host.getState());
    }
  }

  async apply(state: WarBarChartState): Promise<void> {
    const full = { ...state } as Record<string, unknown>;
    // `null` keeps a slice controlled with an empty value.
    for (const key of ['hidden', 'selected', 'drill'])
      if (full[key] === null) full[key] = [];
    this.busy = true;
    await this.host.setState(full);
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
    this.commit(this.last, createStateCopy(next));
    this.pending = undefined;
  }

  commit(previous: WarBarChartState, next: WarBarChartState): void {
    applyState(this, previous, next);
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
    this.future.push(createStateCopy(this.last));
    await this.set(state, { source: 'history' });
    return true;
  }

  async redo(): Promise<boolean> {
    const state = this.future.pop();
    if (!state) return false;
    this.past.push(createStateCopy(this.last));
    await this.set(state, { source: 'history' });
    return true;
  }

  reset(slices: readonly string[] = stateSlices): Promise<void> {
    return this.set(getStateSlices(this.initial, slices), { source: 'api' });
  }

  eventLog(): { start: WarBarChartState; changes: WarBarChartStateChange[] } {
    return createStateCopy({ start: this.initial, changes: this.log });
  }

  async replay(
    recording: ReturnType<StateController['eventLog']>,
    options: {
      speed?: number;
      stopAt?: number;
      onProgress?: (step: number, total: number) => void;
    } = {},
  ): Promise<void> {
    const { start, changes } = createStateCopy(recording);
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
