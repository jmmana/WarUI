import { SelectRequestQueue } from './select-request-queue.js';
import { collectItems, type Item } from './select-model.js';
import { duplicate } from './select-create.js';
import { CREATE } from './select-types.js';
import { SelectQueryFilter } from './select-query-filter.js';


/** View computation, request loading and query updates of the select. */
export abstract class SelectQueryView extends SelectQueryFilter {
  protected readonly requests = new SelectRequestQueue(this, {
    wait: () => {
      this.pending = true;
      this.loadFailed = false;
    },
    start: () => {
      this.emit('load-start', { query: this.appliedQuery });
      this.pending = true;
      this.loadFailed = false;
      this.announcement = this.text('loading');
    },
    done: (query, options) => {
      this.pending = false;
      this.loadFailed = false;
      this.loaded = options;
      // A late answer to a removed select is kept but not announced.
      if (this.isConnected) this.emit('load', { query, count: options.length });
      void this.updateComplete.then(() => this.resetActive(true));
    },
    partial: (_query, options) => {
      this.loaded = options;
    },
    event: (detail) => {
      if (this.isConnected) this.emit('request', detail);
    },
    fail: (query, error) => {
      this.pending = false;
      this.loadFailed = true;
      this.loaded = [];
      this.announcement = this.text('loadError');
      if (this.isConnected) this.emit('load-error', { query, error });
    },
  });


  protected load(query: string, wait = 0): void {
    if (!this.loader) return;
    this.pageDone = false;
    if (query.length < this.minQueryLength) {
      this.requests.cancel();
      this.pending = false;
      this.loaded = [];
      return;
    }
    this.requests.request(
      query,
      {
        loader: this.loader,
        retries: this.loadRetries,
        retryDelay: this.retryDelay,
        timeout: this.loadTimeout,
        cache: this.cacheResults,
        shared: this.requestCache,
        staleAfter: this.staleAfter,
        paged: this.paged,
        sort: this.sortMode === 'server' ? this.activeSort : undefined,
      },
      wait,
    );
  }


  protected setQuery(query: string): void {
    this.typedQuery = query;
    clearTimeout(this.searchTimer);
    const run = () => {
      this.appliedQuery = query;
      this.searchAbort?.abort();
      this.searchAbort = new AbortController();
      const detail = { query };
      Object.defineProperty(detail, 'signal', {
        value: this.searchAbort.signal,
      });
      this.emit('search', detail);
      if (this.loader) this.load(query);
      else {
        this.computeView();
        this.resetActive(true);
        this.emit('filter', { query, count: this.view.length });
        this.announcement = this.view.length
          ? this.text('results', this.view.length)
          : this.text('empty');
      }
    };
    if (this.searchDebounce > 0)
      this.searchTimer = setTimeout(run, this.searchDebounce);
    else run();
  }


  /** Computes view for startRepeat. */
  protected computeView(): void {
    const source =
      (this.optionsFrom
        ? this.children_
        : this.loader
          ? (this.loaded ?? this.sourceList)
          : this.sourceList) ?? [];
    const all = this.flatten(
      this.created.length ? [...source, ...this.created] : source,
    );
    const keep = this.view[this.active];
    const made = this.createdGroup ? new Set(this.created) : undefined;
    this.items = this.applyAvailability(
      this.sorted(
        all,
        this.unique(collectItems(all, this)).map((item) =>
          made?.has(item.option) ? { ...item, group: this.createdGroup } : item,
        ),
      ),
    );
    this.syncKnownItems();
    const listed = this.narrow(this.visible(this.items));
    const text = this.appliedQuery.trim();
    const local = this.searching && !this.loader;
    const pool =
      local && text && this.searchExcludesDisabled
        ? listed.filter((item) => !item.disabled)
        : listed;
    let found: Item[];
    if (!local) found = pool;
    else if (this.appliedQuery.length < this.minQueryLength) found = [];
    else if (this.searchScorer && text) found = pool;
    else found = this.matching(pool);
    this.view = this.arrange(found, local ? text : '', this.settings);
    this.appendCreateRow(text);
    this.view = this.withActions(this.view, text);
    if (this.shown && keep) {
      const moved = this.resetActiveOnReorder
        ? this.edge(1)
        : this.view.findIndex(
            (item) => item.key === keep.key && item.section === keep.section,
          );
      if (this.view[this.active]?.key !== keep.key && moved >= 0)
        this.active = moved;
    }
  }


  /** Rebuilds the known chosen items and the remembered resolved item. */
  private syncKnownItems() {
    if (this.multiple) {
      // A lookup table keeps thousands of chosen values fast.
      const byValue = new Map(this.items.map((item) => [item.value, item]));
      this.known = this.list
        .map((value) => byValue.get(value) ?? this.itemOf(value))
        .filter((item): item is Item => Boolean(item));
    }
    if (this.resolved !== undefined) {
      const [item] = collectItems([this.resolved], this);
      if (item) this.remembered = item;
    }
  }

  /** Adds the create row when the typed text can become a new option. */
  private appendCreateRow(text: string) {
    if (this.creatable &&
      text &&
      !duplicate(this.items, text, this.locale) &&
      (this.canCreate?.(text) ?? true))
      this.view = [
        ...this.view,
        {
          option: null,
          value: CREATE,
          label: this.text('create', text),
          key: CREATE,
          disabled: false,
          group: '',
        },
      ];
  }

  protected resetActive(first: boolean): void {
    const selected = first
      ? -1
      : this.view.findIndex((item) => this.chosen(item.value));
    this.active =
      selected >= 0 && !this.view[selected]!.disabled ? selected : this.edge(1);
  }
}
