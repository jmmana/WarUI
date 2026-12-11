import { duplicate, isThenable, tokens } from './select-create.js';
import { SelectRequests } from './select-loader.js';
import { collectItems, type Item } from './select-model.js';
import {
  filterItems,
  indexedFilter,
  type SearchIndex,
  type SearchSettings,
} from './select-search.js';

import { CREATE, type WarSelectCloseDetail } from './select-types.js';
import { weighted } from './select-rank.js';
import { SelectSource } from './select-source.js';

/** Internal layer of `war-select`. */
export abstract class SelectQuery extends SelectSource {
  abstract hide(reason?: WarSelectCloseDetail['reason']): void;
  abstract show(): void;
  protected readonly requests = new SelectRequests({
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

  /** The first load started before the list opened. */
  protected warmed = false;
  /** Why the list closed last. */
  protected closeReason = 'api';

  private pageDone = false;
  private pageBusy = false;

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

  protected get searching(): boolean {
    return this.searchable || this.creatable || this.freeText;
  }

  protected createFrom(raw: string, source: 'pointer' | 'keyboard'): void {
    const text = this.normalizeCreated?.(raw) ?? raw.trim();
    if (!text || this.locked || this.creating) return;
    const existing = duplicate(this.items, text, this.locale);
    if (existing) {
      if (!this.multiple) this.commit(existing.value, 'select', source);
      else if (!this.chosen(existing.value))
        this.toggleValues([existing.value], source);
      this.setQuery('');
      return;
    }
    if (text.length < this.minCreateLength)
      return this.say(this.text('tooShort', this.minCreateLength));
    if (this.maxCreateLength && text.length > this.maxCreateLength)
      return this.say(this.text('tooLong', this.maxCreateLength));
    if (this.maxSelected > 0 && this.multiple)
      if (this.working.length >= this.maxSelected)
        return this.say(this.text('maxReached', this.maxSelected));
    if (this.canCreate && !this.canCreate(text)) return;
    const rejected = this.createValidator?.(text);
    if (rejected) return this.say(rejected);
    const before = { text };
    let wanted = text;
    Object.defineProperty(before, 'setText', {
      value: (next: string) => (wanted = next),
    });
    if (!this.emit('before-create', before, { cancelable: true })) return;
    const fail = () => {
      this.creating = false;
      this.say(this.text('createError', text));
    };
    const finish = (option: unknown) => {
      this.creating = false;
      const [item] = collectItems([option], this);
      if (!item) return;
      this.created = [...this.created, option];
      this.computeView();
      this.emit('create', { value: item.value, option });
      if (this.multiple) this.toggleValues([item.value], source);
      else {
        this.hide('select');
        this.commit(item.value, 'select', source);
      }
      this.setQuery('');
      this.announcement = this.text('created', item.label);
    };
    const make = (error: string | null | undefined) => {
      if (error) {
        this.creating = false;
        return this.say(error);
      }
      const option = this.createOption ? this.createOption(wanted) : wanted;
      if (!isThenable(option)) return finish(option);
      this.creating = true;
      void option.then(finish, fail);
    };
    this.notice = '';
    const checked = this.validateCreated?.(text);
    if (!isThenable(checked)) return make(checked);
    this.creating = true;
    void checked.then(make, fail);
  }

  /** Creates every complete token and keeps the unfinished rest. */
  protected onType(text: string, paste = false): void {
    const parts = this.creatable ? tokens(text, this.tokenSeparators) : [text];
    if (parts.length === 1 && !paste) return this.setQuery(text);
    const rest = paste ? '' : parts.pop()!;
    for (const part of parts) this.createFrom(part, 'keyboard');
    this.setQuery(rest);
  }

  /** Free text and create-on-blur take the query when the list is left. */
  protected takeQuery(reason: WarSelectCloseDetail['reason']): void {
    const text = this.typedQuery.trim();
    if (!text || !['outside', 'tab', 'blur', 'trigger'].includes(reason))
      return;
    if (this.freeText)
      this.commit(
        duplicate(this.items, text, this.locale)?.value ?? text,
        'select',
        'keyboard',
      );
    else if (this.creatable && this.createOnBlur)
      this.createFrom(text, 'keyboard');
  }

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

  private searchAbort: AbortController | undefined;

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

  private searchIndex: SearchIndex = new Map();
  private cacheFor: unknown[] = [];
  private lastFilter:
    { query: string; size: number; found: Item[] } | undefined;
  /** Options examined by the last local filter run. */
  scanned = 0;

  /** Local filter: indexed keys and narrowing of the previous result are opt-in. */
  private matching(pool: Item[]): Item[] {
    const query = this.appliedQuery;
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
    if (
      this.creatable &&
      text &&
      !duplicate(this.items, text, this.locale) &&
      (this.canCreate?.(text) ?? true)
    )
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

  protected resetActive(first: boolean): void {
    const selected = first
      ? -1
      : this.view.findIndex((item) => this.chosen(item.value));
    this.active =
      selected >= 0 && !this.view[selected]!.disabled ? selected : this.edge(1);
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

  protected page(step: 1 | -1): void {
    for (let i = 0; i < this.pageSize; i++)
      this.active = this.next(this.active, step, false);
  }

  protected textFor(item: Item): string {
    return item.label;
  }

  private foldTyped(text: string): string {
    const lower = text.toLocaleLowerCase(this.locale);
    return this.accentSensitive
      ? lower
      : lower.normalize('NFD').replace(/\p{M}/gu, '');
  }

  protected typeahead(char: string): void {
    clearTimeout(this.typedTimer);
    if (this.typeaheadTimeout <= 0) return;
    this.typedTimer = setTimeout(() => {
      this.typed = '';
      this.emit('typeahead', { buffer: '' });
    }, this.typeaheadTimeout);
    this.typed += this.foldTyped(char);
    this.emit('typeahead', { buffer: this.typed });
    // Repeating one character cycles through the options starting with it.
    const cycle = [...this.typed].every((c) => c === this.typed[0]);
    const query = cycle ? this.typed[0]! : this.typed;
    const from = this.shown
      ? this.active
      : this.view.findIndex((item) => this.isSame(item.value, this.getValue()));
    const start = cycle ? from + 1 : Math.max(from, 0);
    const count = this.view.length;
    for (let offset = 0; offset < count; offset++) {
      const index = (start + offset) % count;
      const item = this.view[index]!;
      const text = this.foldTyped(this.textFor(item));
      if (item.disabled || !text.startsWith(query)) continue;
      this.show();
      this.active = index;
      return;
    }
  }
}
