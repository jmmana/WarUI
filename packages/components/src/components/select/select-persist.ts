import type { Item } from './select-model.js';
import { html, nothing } from 'lit';
import { SelectPersistSync } from './select-persist-sync.js';


const SEARCH = 'recent-search';

/** Internal layer of `war-select`: snapshots, storage, recent searches and undo. */
export abstract class SelectPersist extends SelectPersistSync {

  /** Records changes so the last removal can be undone. */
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


  clearRecentSearches(): void {
    this.setSearches([]);
  }


  protected override remember(values: readonly unknown[]): void {
    super.remember(values);
    this.addRecentSearch(this.typedQuery);
  }


  /** Hook: command rows around the options. */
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


  /** Adds the undo prompt after the base template. */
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

