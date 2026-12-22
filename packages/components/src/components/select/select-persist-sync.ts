import { persistAdapter } from './select-storage.js';
import type { PropertyValues } from 'lit';
import type { Envelope } from './select-persist-store.js';
import { SelectPersistStore } from './select-persist-store.js';


/** Reading, writing and syncing the persisted state and recent searches. */
export abstract class SelectPersistSync extends SelectPersistStore {
  /** Reads the entry, checking its age and version. */
  protected readStore(source: string): void {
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


  /** Writes a delayed change now. */
  flushPersist(): void {
    if (this.writeTimer === undefined) return;
    clearTimeout(this.writeTimer);
    this.writeTimer = undefined;
    this.write();
  }


  protected write(): void {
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


  /** Saves pending state when the page is hidden. */
  protected readonly onPageHide = () => this.flushPersist();


  protected connectStore(): void {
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


  /** Saves pending state and releases the storage subscription. */
  protected disconnectStore(): void {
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


  /** Applies initial state and reconnects the store before an update. */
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


  /** Persists the state after an update, or clears it without consent. */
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


  /** Restores the saved signature when the element connects. */
  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) this.connectStore();
  }


  /** Aborts any handoff in progress when the element disconnects. */
  override disconnectedCallback(): void {
    this.disconnectStore();
    clearTimeout(this.promptTimer);
    super.disconnectedCallback();
  }


  /* Recent searches */

  protected setSearches(terms: string[]): void {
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
}
