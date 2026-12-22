import type { WarSelectCloseDetail } from './select-types.js';
import { type SearchSettings, type SearchIndex, indexedFilter, filterItems } from './select-search.js';
import { weighted } from './select-rank.js';
import type { Item } from './select-model.js';
import { SelectSource } from './select-source.js';


/** Panel visibility, page loading and option filtering of the select query. */
export abstract class SelectQueryFilter extends SelectSource {
  abstract hide(reason?: WarSelectCloseDetail['reason']): void;

  abstract show(): void;


  /** The first load started before the list opened. */
  protected warmed = false;

  /** Why the list closed last. */
  protected closeReason = 'api';


  protected pageDone = false;

  protected pageBusy = false;


  /** Fetches the next page and appends it; an empty page ends the list. */
  protected loadPage(): void {
    if (!this.loader || this.pageBusy || this.pageDone || this.pending) return;
    const loader = this.loader;
    const query = this.appliedQuery;
    const offset = this.loaded?.length ?? 0;
    this.pageBusy = true;
    const done = () => (this.pageBusy = false);
    this.emit('load-start', { query, offset });
    void Promise.resolve(
      loader(query, { signal: new AbortController().signal, offset }),
    )
      .then(async (page) => {
        const rows: unknown[] = [];
        if (Symbol.asyncIterator in page)
          for await (const chunk of page) rows.push(...chunk);
        else rows.push(...page);
        if (query !== this.appliedQuery) return;
        if (!rows.length) this.pageDone = true;
        else this.loaded = [...(this.loaded ?? []), ...rows];
        this.emit('load', { query, count: rows.length });
      })
      .catch((error: unknown) => this.emit('load-error', { query, error }))
      .finally(done);
  }


  /** Whether the panel has a text query to type into. */
  protected get searching(): boolean {
    return this.searchable || this.creatable || this.freeText;
  }


  protected searchAbort: AbortController | undefined;


  /** Search settings built from the matching properties. */
  protected get settings(): SearchSettings {
    return {
      mode: this.matchMode,
      caseSensitive: this.caseSensitive,
      accentSensitive: this.accentSensitive,
      locale: this.locale,
      fields: this.searchFields
        .map(weighted)
        .filter((field) => field.weight > 0)
        .map((field) => field.key),
      threshold: this.fuzzyThreshold,
      filter: this.filter,
    };
  }


  protected searchIndex: SearchIndex = new Map();

  protected cacheFor: unknown[] = [];

  protected lastFilter:
    { query: string; size: number; found: Item[] } | undefined;

  /** Options examined by the last local filter run. */
  scanned = 0;


  /** Local filter: indexed keys and narrowing of the previous result are opt-in. */
  protected matching(pool: Item[]): Item[] {
    const query = this.appliedQuery;
    this.syncSearchCache();
    const last = this.lastFilter;
    const narrowing =
      this.incrementalFilter &&
      (!this.filter || this.filterIsMonotonic) &&
      this.matchMode !== 'fuzzy' &&
      last !== undefined &&
      last.size === pool.length &&
      query.startsWith(last.query) &&
      last.query.trim() !== '';
    const candidates = narrowing ? last.found : pool;
    this.scanned = candidates.length;
    let found: Item[];
    if (
      this.indexSearch &&
      !this.filter &&
      this.matchMode === 'contains' &&
      query.trim()
    ) {
      const result = indexedFilter(
        candidates,
        query,
        this.settings,
        this.searchIndex,
        this.normalizeSearch,
      );
      found = result.found;
      if (result.built)
        this.emit('index-built', { count: result.built, duration: 0 });
    } else found = filterItems(candidates, query, this.settings);
    this.lastFilter = {
      query,
      size: pool.length,
      found,
    };
    return found;
  }


  /** Resets the search cache when one of its inputs changed. */
  private syncSearchCache() {
    const inputs = [
      this.options,
      this.accentSensitive,
      this.caseSensitive,
      this.normalizeSearch,
      this.searchFields,
      this.matchMode,
    ];
    if (inputs.some((value, i) => value !== this.cacheFor[i])) {
      this.searchIndex = new Map();
      this.lastFilter = undefined;
      this.cacheFor = inputs;
    }
  }

  /** Hook: turns nested options into a list. */
  protected flatten(options: readonly unknown[]): readonly unknown[] {
    return options;
  }


  /** Hook: filters applied before the search. */
  protected narrow(items: Item[]): Item[] {
    return items;
  }


  /** Hook: command rows around the options. */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  protected withActions(view: Item[], _query: string): Item[] {
    return view;
  }


  protected edge(step: 1 | -1): number {
    return this.next(step === 1 ? -1 : this.view.length, step, false);
  }


  protected reachable(item: Item): boolean {
    return !item.disabled || this.disabledFocusMode === 'focusable';
  }


  protected next(from: number, step: 1 | -1, wrap = this.wrap): number {
    for (let i = from + step; i >= 0 && i < this.view.length; i += step)
      if (this.reachable(this.view[i]!)) return i;
    if (wrap) return this.edge(step);
    return from >= 0 && from < this.view.length ? from : -1;
  }
}
