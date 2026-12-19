import type { WarSelectPersistAdapter, WarSelectState } from './select-storage.js';
import { collectItems } from './select-model.js';
import { toList } from './select-multi.js';
import { SelectPersistProperties } from './select-persist-properties.js';


export interface Envelope {
  version?: number;
  savedAt?: number;
  state: WarSelectState;
}

/** Storage state, undo history and consent prompt of the select. */
export abstract class SelectPersistStore extends SelectPersistProperties {
  protected store: WarSelectPersistAdapter | undefined;

  protected stored: WarSelectState | undefined;

  protected written: string | undefined;

  protected restoring = false;

  protected writeTimer: ReturnType<typeof setTimeout> | undefined;

  protected promptTimer: ReturnType<typeof setTimeout> | undefined;

  protected unsubscribe: (() => void) | undefined;

  protected past: unknown[] = [];

  protected future: unknown[] = [];

  protected travelling = false;


  protected get entry(): string {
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


  protected fail(reason: string, error: unknown): void {
    this.emit('persist-error', { reason, error, message: String(error) });
  }


  protected attempt(run: () => unknown, done?: (result: unknown) => void) {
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


  protected accept(found: Envelope | undefined): WarSelectState | undefined {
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


  protected restore(state: WarSelectState, source: string): void {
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


  protected persisted(): WarSelectState {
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
}
