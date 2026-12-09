import {
  html,
  nothing,
  type PropertyDeclarations,
  type PropertyValues,
} from 'lit';
import { SelectApi } from './select-api.js';
import { collectItems, type Item } from './select-model.js';
import { toList } from './select-multi.js';
import {
  persistAdapter,
  type WarSelectPersistAdapter,
  type WarSelectPersistTarget,
  type WarSelectState,
  type WarSelectStateKey,
} from './select-storage.js';

interface Envelope {
  version?: number;
  savedAt?: number;
  state: WarSelectState;
}

const SEARCH = 'recent-search';

/** Internal layer of `war-select`: snapshots, storage, recent searches and undo. */
export abstract class SelectPersist extends SelectApi {
  static override properties: PropertyDeclarations = {
    initialState: { attribute: false },
    persistKey: { attribute: 'persist-key' },
    persistNamespace: { attribute: 'persist-namespace' },
    persistAdapter: { attribute: 'persist-adapter' },
    persistKeys: { attribute: false },
    persistDebounce: { type: Number, attribute: 'persist-debounce' },
    persistTtl: { type: Number, attribute: 'persist-ttl' },
    persistExclude: { attribute: false },
    persistConsent: { attribute: false },
    stateVersion: { type: Number, attribute: 'state-version' },
    migrate: { attribute: false },
    syncTabs: { type: Boolean, attribute: 'sync-tabs' },
    urlParam: { attribute: 'url-param' },
    urlEncoding: { attribute: 'url-encoding' },
    historyMode: { attribute: 'history-mode' },
    resetTarget: { attribute: 'reset-target' },
    clearOnReset: { type: Boolean, attribute: 'clear-on-reset' },
    recentSearches: { attribute: false },
    recentSearchesMax: { type: Number, attribute: 'recent-searches-max' },
    undoDepth: { type: Number, attribute: 'undo-depth' },
    undoTimeout: { type: Number, attribute: 'undo-timeout' },
    prompt: { state: true },
  };

  /** State applied before the first render. */
  declare initialState: WarSelectState | undefined;
  /** Name of the stored entry; setting it turns persistence on. */
  declare persistKey: string | undefined;
  declare persistNamespace: string | undefined;
  declare persistAdapter: WarSelectPersistTarget | undefined;
  /** Parts of the state that are stored; `value` by default. */
  declare persistKeys: readonly WarSelectStateKey[] | undefined;
  declare persistDebounce: number | undefined;
  /** Milliseconds after which a stored entry is ignored. */
  declare persistTtl: number | undefined;
  /** Values that are never stored. */
  declare persistExclude: ((value: unknown) => boolean) | undefined;
  /** `false` stops writing and removes what was stored. */
  declare persistConsent: boolean | undefined;
  declare stateVersion: number | undefined;
  declare migrate:
    ((state: WarSelectState, from: number) => WarSelectState) | undefined;
  declare syncTabs: boolean | undefined;
  declare urlParam: string | undefined;
  declare urlEncoding: 'repeat' | 'comma' | undefined;
  declare historyMode: 'replace' | 'push' | undefined;
  /** What a form reset restores. */
  declare resetTarget: 'default' | 'persisted' | undefined;
  declare clearOnReset: boolean | undefined;
  declare recentSearches: readonly string[] | undefined;
  /** How many searches are remembered; 0 turns the list off. */
  declare recentSearchesMax: number | undefined;
  /** How many removals can be undone; 0 turns undo off. */
  declare undoDepth: number | undefined;
  /** Milliseconds the undo prompt stays; 0 keeps it. */
  declare undoTimeout: number | undefined;
  declare protected prompt: string;

  private store: WarSelectPersistAdapter | undefined;
  private stored: WarSelectState | undefined;
  private written: string | undefined;
  private restoring = false;
  private writeTimer: ReturnType<typeof setTimeout> | undefined;
  private promptTimer: ReturnType<typeof setTimeout> | undefined;
  private unsubscribe: (() => void) | undefined;
  private past: unknown[] = [];
  private future: unknown[] = [];
  private travelling = false;

  constructor() {
    super();
    this.addEventListener('war-change', (event) => {
      const { previousValue, removed, value } = (
        event as CustomEvent<{
          previousValue: unknown;
          value: unknown;
          removed?: unknown[];
        }>
      ).detail;
      if (event.target === this) this.record(previousValue, value, removed);
    });
    this.addEventListener('keydown', (event) => this.onHistoryKey(event));
  }

  private get entry(): string {
    if (this.persistAdapter === 'url')
      return this.urlParam || this.persistKey || '';
    return [this.persistNamespace, this.persistKey].filter(Boolean).join(':');
  }

  /** A serialisable snapshot. */
  getState(): WarSelectState {
    return {
      value: this.getValue(),
      search: this.typedQuery,
      recentSearches: [...(this.recentSearches ?? [])],
      history: [...this.recentValues],
      open: this.open,
    };
  }

  /** Restores a snapshot. `silent` changes the value without `war-change`. */
  setState(
    state: WarSelectState,
    options: { silent?: boolean; source?: string } = {},
  ): void {
    if (state.value !== undefined) {
      this.travelling = true;
      if (options.silent || !this.hasUpdated) this.value = state.value;
      else this.setValue(state.value);
      this.travelling = false;
    }
    if (state.recentSearches) this.recentSearches = [...state.recentSearches];
    if (state.history) this.recentValues = [...state.history];
    if (state.search !== undefined && state.search !== this.typedQuery)
      this.setQuery(state.search);
    if (state.open !== undefined) this.open = state.open;
    this.emit('state-restore', { state, source: options.source ?? 'api' });
  }

  /** Removes the stored entry. */
  clearPersistedState(): void {
    clearTimeout(this.writeTimer);
    this.writeTimer = undefined;
    this.stored = undefined;
    this.written = JSON.stringify(this.persisted());
    this.attempt(() => this.store?.clear(this.entry));
  }

  private fail(reason: string, error: unknown): void {
    this.emit('persist-error', { reason, error, message: String(error) });
  }

  private attempt(run: () => unknown, done?: (result: unknown) => void) {
    const failed = (error: unknown) => {
      const name = (error as { name?: string } | null)?.name;
      this.fail(
        error instanceof SyntaxError
          ? 'corrupt'
          : name === 'QuotaExceededError'
            ? 'quota'
            : name === 'SecurityError'
              ? 'unavailable'
              : 'adapter',
        error,
      );
      done?.(undefined);
    };
    try {
      const result = run();
      if (typeof (result as PromiseLike<unknown> | null)?.then === 'function')
        void (result as PromiseLike<unknown>).then(done, failed);
      else done?.(result);
    } catch (error) {
      failed(error);
    }
  }

  /** Reads the entry, checking its age and version. */
  private readStore(source: string): void {
    this.restoring = true;
    let late = false;
    this.attempt(
      () => this.store!.read(this.entry),
      (result) => {
        this.restoring = false;
        if (late) this.loading = false;
        const state = this.accept(result as Envelope | undefined);
        if (state) this.restore(state, source);
        this.written = JSON.stringify(this.persisted());
      },
    );
    if (this.restoring) late = this.loading = true;
  }

  private accept(found: Envelope | undefined): WarSelectState | undefined {
    if (!found?.state) return undefined;
    if (
      this.persistTtl &&
      found.savedAt &&
      Date.now() - found.savedAt > this.persistTtl
    ) {
      this.attempt(() => this.store?.clear(this.entry));
      return undefined;
    }
    const wanted = this.stateVersion ?? 1;
    const version = found.version ?? wanted;
    if (version === wanted) return found.state;
    if (version < wanted && this.migrate)
      return this.migrate(found.state, version);
    this.fail('incompatible', new Error(`Stored version ${version}`));
    return undefined;
  }

  private restore(state: WarSelectState, source: string): void {
    let { value } = state;
    if (this.persistAdapter === 'url' && value !== undefined) {
      // A URL holds text; take the typed value of the matching option.
      const items = collectItems(
        Array.isArray(this.options) ? (this.options as unknown[]) : [],
        this,
      );
      const typed = (text: unknown) =>
        items.find((item) => `${item.value as string}` === text)?.value ?? text;
      value = this.multiple ? toList(value).map(typed) : typed(value);
    }
    this.stored = { ...state, value };
    this.setState(this.stored, { silent: source === 'storage', source });
  }

  private persisted(): WarSelectState {
    const all = this.getState();
    const keep = this.persistKeys ?? ['value'];
    const state = Object.fromEntries(
      keep.map((key) => [key, all[key]]),
    ) as WarSelectState;
    const exclude = this.persistExclude;
    if (exclude) {
      if (state.value !== undefined)
        state.value = this.multiple
          ? toList(state.value).filter((v) => !exclude(v))
          : exclude(state.value)
            ? null
            : state.value;
      if (state.history)
        state.history = state.history.filter((v) => !exclude(v));
    }
    return state;
  }

  /** Writes a delayed change now. */
  flushPersist(): void {
    if (this.writeTimer === undefined) return;
    clearTimeout(this.writeTimer);
    this.writeTimer = undefined;
    this.write();
  }

  private write(): void {
    const state = this.persisted();
    this.stored = state;
    this.attempt(
      () =>
        this.store?.write(this.entry, {
          version: this.stateVersion ?? 1,
          savedAt: Date.now(),
          state,
        }),
      () => this.emit('persist', { state }),
    );
  }

  private readonly onPageHide = () => this.flushPersist();

  private connectStore(): void {
    this.disconnectStore();
    if (!this.entry) return;
    this.store = persistAdapter(this.persistAdapter ?? 'local', () => ({
      encoding: this.urlEncoding ?? 'repeat',
      history: this.historyMode ?? 'replace',
      multiple: this.multiple,
    }));
    const url = this.persistAdapter === 'url';
    if (this.syncTabs || (url && this.historyMode === 'push'))
      this.unsubscribe = this.store.subscribe?.(this.entry, () =>
        this.readStore(url ? 'history' : 'external'),
      );
    addEventListener('pagehide', this.onPageHide);
  }

  private disconnectStore(): void {
    this.flushPersist();
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    this.store = undefined;
    removeEventListener('pagehide', this.onPageHide);
  }

  protected get resetValue(): unknown {
    return this.resetTarget === 'persisted' && this.stored?.value !== undefined
      ? this.stored.value
      : this.initial;
  }

  protected afterReset(): void {
    this.past = [];
    this.future = [];
    this.prompt = '';
    if (this.clearOnReset) this.clearPersistedState();
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    const first = !this.hasUpdated;
    if (first && this.initialState)
      this.setState(this.initialState, { source: 'initial' });
    if (
      ['persistKey', 'persistNamespace', 'persistAdapter', 'urlParam'].some(
        (name) => changed.has(name),
      )
    ) {
      this.connectStore();
      if (this.store) this.readStore('storage');
    }
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (!this.store || this.restoring) return;
    if (this.persistConsent === false) {
      if (changed.has('persistConsent')) this.clearPersistedState();
      return;
    }
    const next = JSON.stringify(this.persisted());
    if (next === this.written) return;
    this.written = next;
    clearTimeout(this.writeTimer);
    this.writeTimer = undefined;
    if (this.persistDebounce)
      this.writeTimer = setTimeout(() => {
        this.writeTimer = undefined;
        this.write();
      }, this.persistDebounce);
    else this.write();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) this.connectStore();
  }

  override disconnectedCallback(): void {
    this.disconnectStore();
    clearTimeout(this.promptTimer);
    super.disconnectedCallback();
  }

  /* Recent searches */

  private setSearches(terms: string[]): void {
    this.recentSearches = terms;
    this.emit('recent-searches-change', { terms });
  }

  /** Adds a term to the recent searches. */
  addRecentSearch(term: string): void {
    const text = term.trim();
    if (!text || !this.recentSearchesMax) return;
    this.setSearches(
      [text, ...(this.recentSearches ?? []).filter((t) => t !== text)].slice(
        0,
        this.recentSearchesMax,
      ),
    );
  }

  removeRecentSearch(term: string): void {
    this.setSearches((this.recentSearches ?? []).filter((t) => t !== term));
  }

  clearRecentSearches(): void {
    this.setSearches([]);
  }

  protected override remember(values: readonly unknown[]): void {
    super.remember(values);
    this.addRecentSearch(this.typedQuery);
  }

  protected override withActions(view: Item[], query: string): Item[] {
    const rows = super.withActions(view, query);
    const terms = this.recentSearches ?? [];
    if (!this.recentSearchesMax || query || !this.searchable || !terms.length)
      return rows;
    const row = (label: string, term: string | null): Item => ({
      option: null,
      value: { term },
      label,
      key: `${SEARCH}:${term ?? ''}`,
      disabled: false,
      group: this.text('recentSearches'),
      action: SEARCH,
    });
    return [
      ...terms.map((term) => row(term, term)),
      row(this.text('clearSearches'), null),
      ...rows,
    ];
  }

  protected override runAction(item: Item): void {
    if (item.action !== SEARCH) return super.runAction(item);
    const { term } = item.value as { term: string | null };
    if (term === null) this.clearRecentSearches();
    else {
      this.emit('recent-search-select', { term });
      this.setQuery(term);
    }
    this.requestUpdate();
  }

  /* Undo */

  get canUndo(): boolean {
    return this.past.length > 0;
  }

  get canRedo(): boolean {
    return this.future.length > 0;
  }

  private record(
    previous: unknown,
    value: unknown,
    removed: unknown[] | undefined,
  ): void {
    if (!this.undoDepth || this.travelling) return;
    const gone = this.multiple
      ? (removed ?? [])
      : value === this.clearValue
        ? [previous]
        : [];
    if (!gone.length) return;
    this.past = [...this.past, previous].slice(-this.undoDepth);
    this.future = [];
    const labels = gone.map((v) => this.itemOf(v)?.label ?? `${v as string}`);
    this.prompt = this.text('removedValue', labels.join(', '));
    this.arm();
    this.changedHistory();
  }

  private arm(): void {
    clearTimeout(this.promptTimer);
    if (this.undoTimeout)
      this.promptTimer = setTimeout(() => {
        this.prompt = '';
        this.emit('undo-expired', {});
      }, this.undoTimeout);
  }

  private changedHistory(): void {
    this.requestUpdate();
    this.emit('history-change', {
      canUndo: this.canUndo,
      canRedo: this.canRedo,
    });
  }

  private travel(from: unknown[], to: unknown[]): boolean {
    if (!from.length || this.locked) return false;
    const value = from.pop();
    to.push(this.getValue());
    this.travelling = true;
    this.setValue(value);
    this.travelling = false;
    this.prompt = '';
    clearTimeout(this.promptTimer);
    this.changedHistory();
    return true;
  }

  /** Takes the last removal back. */
  undo(): void {
    if (this.travel(this.past, this.future))
      this.emit('removal-undone', { value: this.getValue() });
  }

  redo(): void {
    this.travel(this.future, this.past);
  }

  private onHistoryKey(event: KeyboardEvent): void {
    if (!this.undoDepth || !(event.ctrlKey || event.metaKey)) return;
    if (event.key.toLowerCase() !== 'z' || this.typedQuery) return;
    event.preventDefault();
    if (event.shiftKey) this.redo();
    else this.undo();
  }

  override render() {
    return html`${super.render()}${
      this.prompt
        ? html`<div
            part="undo"
            role="status"
            @pointerenter=${() => clearTimeout(this.promptTimer)}
            @pointerleave=${() => this.arm()}
            @focusin=${() => clearTimeout(this.promptTimer)}
            @focusout=${() => this.arm()}
          >
            ${this.prompt}
            <button type="button" @click=${() => this.undo()}>
              ${this.text('undo')}
            </button>
          </div>`
        : nothing
    }`;
  }
}
