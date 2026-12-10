import { html, nothing, type PropertyValues } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { accordionStyles } from './accordion-styles.js';
import {
  findRanges,
  queryTerms,
  textMatches,
  textNodes,
  unwrap,
  wrapRanges,
  type WarAccordionMatchMode,
  type WarAccordionMatchOptions,
} from './accordion-search.js';
import { WarAccordionItem } from './war-accordion-item.js';

export type WarAccordionExpandMode = 'single' | 'multiple';
export type WarAccordionOverflowPolicy =
  'close-oldest' | 'close-newest' | 'block';
export type WarAccordionModeChangeStrategy =
  'keep-first' | 'keep-last-opened' | 'keep-focused' | 'collapse-all';
export type WarAccordionSearchScope = 'header' | 'content' | 'both';
export type WarAccordionAutoExpand = 'none' | 'content' | 'all';
export type WarAccordionFilterCombine = 'and' | 'or';
export type WarAccordionFilterPredicate = (
  item: WarAccordionItem,
  data: WarAccordionData,
  query: string,
) => boolean;
export type WarAccordionSource =
  | 'user'
  | 'api'
  | 'mode-change'
  | 'search'
  | 'hash'
  | 'storage';
export type WarAccordionErrorCode =
  'item-not-found' | 'blocked-by-limit' | 'not-collapsible' | 'guard-failed';
export type WarAccordionGuard = (
  detail: WarAccordionChangeDetail,
) => boolean | Promise<boolean>;
/** Where open values are kept between visits; `load` may be asynchronous. */
export interface WarAccordionPersistence {
  load(): string[] | null | Promise<string[] | null>;
  save(values: string[]): void | Promise<void>;
}
export interface WarAccordionBulkResult {
  changed: string[];
  blocked: string[];
}
export type WarAccordionData = Readonly<Record<string, unknown>>;

export interface WarAccordionChangeDetail {
  value: string;
  index: number;
  expanded: boolean;
  source: WarAccordionSource;
}
export interface WarAccordionExpandedDetail extends WarAccordionChangeDetail {
  /** Expanded values in document order. */
  values: string[];
}
export interface WarAccordionResult {
  status:
    'opened' | 'closed' | 'unchanged' | 'blocked' | 'not-found' | 'pending';
  code?: WarAccordionErrorCode;
}
export interface WarAccordionMethodOptions {
  focus?: boolean;
  scrollIntoView?: boolean;
}

let generated = 0;
const text = (value: unknown): string =>
  typeof value === 'string' ||
  typeof value === 'number' ||
  typeof value === 'boolean'
    ? String(value)
    : '';

/**
 * A group of expandable sections.
 *
 * The tag is `war-accordion-list` because `war-accordion` is the disclosure
 * panel group of `war-collapse`.
 *
 * @tag war-accordion-list
 *
 * @slot - `war-accordion-item` elements.
 * @slot empty - Shown while there are no items.
 * @fires war-expanded-change - Requested or applied expanded values after one action.
 * @fires war-before-expand - Cancelable, before an item opens.
 * @fires war-before-collapse - Cancelable, before an item closes.
 * @fires war-item-expand - An item opened.
 * @fires war-item-collapse - An item closed.
 * @fires war-items-change - A new `items` array was set.
 */
export class WarAccordion extends WarElement {
  static override properties = {
    expandMode: { type: String, attribute: 'expand-mode' },
    collapsible: {
      converter: (value: string | null) => value !== 'false',
    },
    expanded: { type: Array },
    defaultExpanded: { type: Array, attribute: 'default-expanded' },
    maxExpanded: { type: Number, attribute: 'max-expanded' },
    overflowPolicy: { type: String, attribute: 'overflow-policy' },
    modeChangeStrategy: { type: String, attribute: 'mode-change-strategy' },
    items: { type: Array },
    headerField: { type: String, attribute: 'header-field' },
    subtitleField: { type: String, attribute: 'subtitle-field' },
    contentField: { type: String, attribute: 'content-field' },
    footerField: { type: String, attribute: 'footer-field' },
    expandedField: { type: String, attribute: 'expanded-field' },
    emptyText: { type: String, attribute: 'empty-text' },
    variant: { type: String, reflect: true },
    density: { type: String, reflect: true },
    elevation: { type: String, reflect: true },
    unstyled: { type: Boolean, reflect: true },
    duration: { type: Number },
    collapseDuration: { type: Number, attribute: 'collapse-duration' },
    easing: { type: String },
    fade: { type: Boolean },
    childrenField: { type: String, attribute: 'children-field' },
    hashSync: { type: Boolean, attribute: 'hash-sync' },
    persistKey: { type: String, attribute: 'persist-key' },
    persistStorage: { type: String, attribute: 'persist-storage' },
    loading: { type: Boolean, reflect: true },
    skeletonCount: { type: Number, attribute: 'skeleton-count' },
    count: { state: true },
    searchable: { type: Boolean },
    searchQuery: { type: String, attribute: 'search-query' },
    searchPlaceholder: { type: String, attribute: 'search-placeholder' },
    searchScope: { type: String, attribute: 'search-scope' },
    searchContentSelector: {
      type: String,
      attribute: 'search-content-selector',
    },
    searchTextExtractor: { attribute: false },
    highlightMatches: { type: Boolean, attribute: 'highlight-matches' },
    highlightClass: { type: String, attribute: 'highlight-class' },
    highlightTag: { type: String, attribute: 'highlight-tag' },
    activeHighlightClass: { type: String, attribute: 'active-highlight-class' },
    autoExpandMatches: { type: String, attribute: 'auto-expand-matches' },
    restoreExpandedOnClear: {
      type: Boolean,
      attribute: 'restore-expanded-on-clear',
    },
    maxAutoExpanded: { type: Number, attribute: 'max-auto-expanded' },
    caseSensitive: { type: Boolean, attribute: 'case-sensitive' },
    ignoreDiacritics: { type: Boolean, attribute: 'ignore-diacritics' },
    wholeWord: { type: Boolean, attribute: 'whole-word' },
    matchMode: { type: String, attribute: 'match-mode' },
    searchDebounce: { type: Number, attribute: 'search-debounce' },
    minSearchLength: { type: Number, attribute: 'min-search-length' },
    locale: { type: String },
    announceResults: { type: Boolean, attribute: 'announce-results' },
    noResultsText: { type: String, attribute: 'no-results-text' },
    resultSummaryTemplate: { attribute: false },
    matchNavigation: { type: Boolean, attribute: 'match-navigation' },
    wrapMatches: { type: Boolean, attribute: 'wrap-matches' },
    activeMatchIndex: { type: Number, attribute: 'active-match-index' },
    filterPredicate: { attribute: false },
    filterCombine: { type: String, attribute: 'filter-combine' },
    matchCount: { state: true },
    visibleCount: { state: true },
    announcement: { state: true },
  };
  static override styles = [WarElement.styles, accordionStyles];

  /** `single` closes the open item when another one opens. */
  declare expandMode: WarAccordionExpandMode;
  /** `collapsible="false"` keeps at least one item open. */
  declare collapsible: boolean;
  /** Controlled state: when set, only this array changes what is open. */
  declare expanded?: string[];
  /** Values opened on first render. */
  declare defaultExpanded: string[];
  /** Maximum open items in multiple mode; 0 means no limit. */
  declare maxExpanded: number;
  declare overflowPolicy: WarAccordionOverflowPolicy;
  declare modeChangeStrategy: WarAccordionModeChangeStrategy;
  /** Data-driven items, rendered after the markup items. */
  declare items?: ReadonlyArray<WarAccordionData | null>;
  declare headerField: string;
  declare subtitleField: string;
  declare contentField: string;
  declare footerField: string;
  declare expandedField: string;
  /** Message shown while there are no items. */
  declare emptyText: string;
  /** `bordered`, `separated`, `flush` or `ghost`; unset keeps the default rules. */
  declare variant: string;
  declare density: 'compact' | 'comfortable' | 'spacious' | '';
  /** Shadow level `1` to `3`. */
  declare elevation: string;
  /** Removes borders and padding so you can style the parts yourself. */
  declare unstyled: boolean;
  /** Open transition in ms; 0 turns animation off. */
  declare duration: number;
  /** Close transition in ms when it differs from `duration`. */
  declare collapseDuration?: number;
  declare easing: string;
  /** Fades the panel in and out while it changes height. */
  declare fade: boolean;
  /** Data field holding nested items. */
  declare childrenField: string;
  /** Keeps the open values in `location.hash` and follows hash changes. */
  declare hashSync: boolean;
  /** Storage key; open values are saved there and restored on load. */
  declare persistKey: string;
  declare persistStorage: 'local' | 'session';
  /** Replaces web storage with your own store. */
  persistence?: WarAccordionPersistence;
  /** Decides each user or API toggle; may answer later. */
  guard?: WarAccordionGuard;
  /** Shows placeholder rows while data is on its way. */
  declare loading: boolean;
  declare skeletonCount: number;
  declare protected count: number;
  /** Shows a search field above the items. */
  declare searchable: boolean;
  declare searchQuery: string;
  declare searchPlaceholder: string;
  declare searchScope: WarAccordionSearchScope;
  /** Limits the content search to descendants matching this selector. */
  declare searchContentSelector: string;
  /** Returns the text searched for an item and a scope, instead of the DOM text. */
  declare searchTextExtractor?: (
    item: WarAccordionItem,
    scope: 'header' | 'content',
  ) => string;
  declare highlightMatches: boolean;
  declare highlightClass: string;
  declare highlightTag: string;
  declare activeHighlightClass: string;
  declare autoExpandMatches: WarAccordionAutoExpand;
  declare restoreExpandedOnClear: boolean;
  /** Maximum number of items opened by a search; 0 means no limit. */
  declare maxAutoExpanded: number;
  declare caseSensitive: boolean;
  declare ignoreDiacritics: boolean;
  declare wholeWord: boolean;
  declare matchMode: WarAccordionMatchMode;
  /** Milliseconds between the last keystroke and the filter pass. */
  declare searchDebounce: number;
  declare minSearchLength: number;
  declare locale: string;
  declare announceResults: boolean;
  declare noResultsText: string;
  /** Builds the result summary from the counts. */
  declare resultSummaryTemplate?: (counts: {
    visible: number;
    total: number;
    matches: number;
  }) => string;
  declare matchNavigation: boolean;
  /** Wraps next and previous around the ends of the match list. */
  declare wrapMatches: boolean;
  declare activeMatchIndex: number;
  declare filterPredicate?: WarAccordionFilterPredicate;
  declare filterCombine: WarAccordionFilterCombine;
  /** Highlighted occurrences, read only. */
  declare matchCount: number;
  /** Items shown after filtering, read only. */
  declare visibleCount: number;
  declare protected announcement: string;

  /** Opened values, oldest first. */
  #order: string[] = [];
  readonly #seen = new WeakSet<WarAccordionItem>();

  constructor() {
    super();
    this.expandMode = 'single';
    this.collapsible = true;
    this.defaultExpanded = [];
    this.maxExpanded = 0;
    this.overflowPolicy = 'close-oldest';
    this.modeChangeStrategy = 'keep-first';
    this.headerField = 'header';
    this.subtitleField = 'subtitle';
    this.contentField = 'content';
    this.footerField = 'footer';
    this.expandedField = 'expanded';
    this.emptyText = 'No items';
    this.variant = '';
    this.density = '';
    this.elevation = '';
    this.unstyled = false;
    this.duration = 200;
    this.easing = 'ease';
    this.fade = false;
    this.childrenField = 'children';
    this.hashSync = false;
    this.persistKey = '';
    this.persistStorage = 'local';
    this.loading = false;
    this.skeletonCount = 3;
    this.count = 0;
    this.searchable = false;
    this.searchQuery = '';
    this.searchPlaceholder = 'Search';
    this.searchScope = 'header';
    this.searchContentSelector = '';
    this.highlightMatches = false;
    this.highlightClass = 'war-accordion-match';
    this.highlightTag = 'mark';
    this.activeHighlightClass = 'war-accordion-match-active';
    this.autoExpandMatches = 'none';
    this.restoreExpandedOnClear = false;
    this.maxAutoExpanded = 0;
    this.caseSensitive = false;
    this.ignoreDiacritics = false;
    this.wholeWord = false;
    this.matchMode = 'contains';
    this.searchDebounce = 0;
    this.minSearchLength = 1;
    this.locale = '';
    this.announceResults = false;
    this.noResultsText = 'No results';
    this.matchNavigation = false;
    this.wrapMatches = true;
    this.activeMatchIndex = 0;
    this.filterCombine = 'and';
    this.matchCount = 0;
    this.visibleCount = 0;
    this.announcement = '';
    this.addEventListener('keydown', this.#navigate);
    this.addEventListener('focusin', (event) => {
      const from = event.composedPath()[0];
      if (!(from instanceof HTMLButtonElement)) return;
      const item = this.getItems().find((entry) =>
        event.composedPath().includes(entry),
      );
      if (item)
        this.emit('item-focus', {
          value: item.value,
          index: this.getItems().indexOf(item),
        });
    });
    this.addEventListener('war-accordion-item-toggle', (event) => {
      const item = event.composedPath()[0] as WarAccordionItem;
      if (!this.getItems().includes(item)) return;
      event.preventDefault();
      event.stopPropagation();
      this.#request(item, !item.expanded, 'user');
    });
  }

  /** Arrow keys, Home and End move between the headers of this accordion. */
  #navigate = (event: KeyboardEvent): void => {
    const path = event.composedPath();
    const from = path[0];
    if (!(from instanceof HTMLButtonElement)) return;
    if (from.getAttribute('part') !== 'trigger') return;
    const items = this.getItems().filter(
      (item) => !item.disabled && !item.hidden,
    );
    const index = items.findIndex((item) => path.includes(item));
    if (index < 0 || event.defaultPrevented) return;
    const next = {
      ArrowDown: (index + 1) % items.length,
      ArrowUp: (index - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    items[next]!.focus();
  };

  /** Items of this accordion, markup items first. */
  getItems(): WarAccordionItem[] {
    return [
      ...this.querySelectorAll<WarAccordionItem>(':scope > war-accordion-item'),
      ...(this.renderRoot?.querySelectorAll<WarAccordionItem>(
        'war-accordion-item',
      ) ?? []),
    ];
  }

  isEmpty(): boolean {
    return this.getItems().length === 0;
  }

  isExpanded(value: string): boolean {
    return this.#find(value)?.expanded ?? false;
  }

  /** Expanded values in document order. */
  getExpanded(): string[] {
    return this.getItems()
      .filter((item) => item.expanded)
      .map((item) => item.value);
  }

  open(
    value: string,
    options: WarAccordionMethodOptions = {},
  ): WarAccordionResult {
    return this.#method(value, true, options);
  }

  close(
    value: string,
    options: WarAccordionMethodOptions = {},
  ): WarAccordionResult {
    return this.#method(value, false, options);
  }

  toggle(
    value: string,
    options: WarAccordionMethodOptions = {},
  ): WarAccordionResult {
    return this.#method(value, !this.isExpanded(value), options);
  }

  /** Opens every enabled item. Does nothing in single mode. */
  expandAll(
    options: { includeDisabled?: boolean } = {},
  ): WarAccordionBulkResult {
    return this.#bulk(true, options);
  }

  /** Closes every enabled item, keeping one open when not collapsible. */
  collapseAll(
    options: { includeDisabled?: boolean } = {},
  ): WarAccordionBulkResult {
    return this.#bulk(false, options);
  }

  #bulk(
    open: boolean,
    options: { includeDisabled?: boolean },
  ): WarAccordionBulkResult {
    const result: WarAccordionBulkResult = { changed: [], blocked: [] };
    if (open && this.expandMode !== 'multiple') return result;
    for (const item of this.getItems()) {
      if (item.disabled && !options.includeDisabled) continue;
      const { status } = this.#request(item, open, 'api');
      if (status === 'opened' || status === 'closed')
        result.changed.push(item.value);
      else if (status === 'blocked') result.blocked.push(item.value);
    }
    return result;
  }

  /** Snapshot of the open values and the item values. */
  getState(): { expanded: string[]; items: string[] } {
    return {
      expanded: this.getExpanded(),
      items: this.getItems().map((item) => item.value),
    };
  }

  /**
   * Sets the open values at once. `silent` skips the events. In `diff` mode
   * only the changed items report; otherwise every item does.
   */
  setState(
    values: readonly string[],
    options: { silent?: boolean } = {},
  ): void {
    const known = this.getItems().map((item) => item.value);
    const next = values.filter((value) => known.includes(value));
    const kept = this.expandMode === 'multiple' ? next : next.slice(0, 1);
    if (options.silent) {
      for (const item of this.getItems())
        item.expanded = kept.includes(item.value);
      this.#remember();
      this.#lock();
      return;
    }
    this.#apply(kept, 'api');
    this.emit('expanded-change', {
      value: '',
      index: -1,
      expanded: kept.length > 0,
      source: 'api',
      values: this.getExpanded(),
    });
  }

  /** Reads the DOM again after content changed outside Lit. */
  refresh(): void {
    this.#sync();
    this.emit('refresh', { items: this.getItems().length });
  }

  /** Subscribes to a `war-` event by its short name; returns the unsubscribe. */
  on(
    name: string,
    handler: (event: CustomEvent) => void,
    options: { once?: boolean } = {},
  ): () => void {
    const listener = handler as EventListener;
    this.addEventListener(`war-${name}`, listener, options);
    return () => this.removeEventListener(`war-${name}`, listener);
  }

  off(name: string, handler: (event: CustomEvent) => void): void {
    this.removeEventListener(`war-${name}`, handler as EventListener);
  }

  once(name: string, handler: (event: CustomEvent) => void): () => void {
    return this.on(name, handler, { once: true });
  }

  /** Moves focus to the header of an item. */
  focusItem(value: string): WarAccordionResult {
    const item = this.#find(value);
    if (!item) return this.#missing(value);
    item.focus();
    return { status: 'unchanged' };
  }

  /**
   * Moves an item within its group (markup items or data items) to a new index.
   * The cancelable `war-reorder` event runs first.
   */
  move(value: string, to: number): WarAccordionResult {
    const item = this.#find(value);
    if (!item) return this.#missing(value);
    const markup = this.getItems().filter((entry) => entry.parentNode === this);
    const isMarkup = markup.includes(item);
    const group = isMarkup
      ? markup
      : this.getItems().filter((entry) => !markup.includes(entry));
    const from = group.indexOf(item);
    const target = Math.max(0, Math.min(group.length - 1, to));
    if (from === target) return { status: 'unchanged' };
    if (
      !this.emit('reorder', { value, from, to: target }, { cancelable: true })
    )
      return { status: 'blocked' };
    if (isMarkup) {
      const rest = group.filter((entry) => entry !== item);
      this.insertBefore(
        item,
        rest[target] ?? rest[rest.length - 1]!.nextSibling,
      );
      this.#sync();
    } else if (this.items) {
      const list = [...this.items];
      const at = list.findIndex(
        (entry, index) =>
          entry && (text(entry.value) || `item-${index}`) === value,
      );
      const [moved] = list.splice(at, 1);
      const before = group.filter((entry) => entry !== item)[target];
      const position = before
        ? list.findIndex(
            (entry, index) =>
              entry && (text(entry.value) || `item-${index}`) === before.value,
          )
        : list.length;
      list.splice(position, 0, moved!);
      this.items = list;
    }
    return { status: 'unchanged' };
  }

  #missing(value: string): WarAccordionResult {
    this.emit('error', {
      code: 'item-not-found' satisfies WarAccordionErrorCode,
      value,
      message: `No item has the value "${value}".`,
    });
    return { status: 'not-found', code: 'item-not-found' };
  }

  /** Plain description of the accordion, safe to serialize. */
  toJSON(): {
    expandMode: WarAccordionExpandMode;
    expanded: string[];
    items: {
      value: string;
      header: string;
      expanded: boolean;
      disabled: boolean;
    }[];
  } {
    return {
      expandMode: this.expandMode,
      expanded: this.getExpanded(),
      items: this.getItems().map((item) => ({
        value: item.value,
        header: item.header,
        expanded: item.expanded,
        disabled: item.disabled,
      })),
    };
  }

  #find(value: string): WarAccordionItem | undefined {
    return this.getItems().find((item) => item.value === value);
  }

  #method(
    value: string,
    open: boolean,
    options: WarAccordionMethodOptions,
  ): WarAccordionResult {
    const item = this.#find(value);
    if (!item) return this.#missing(value);
    const result = this.#request(item, open, 'api');
    void item.updateComplete.then(() => {
      if (options.scrollIntoView) item.scrollIntoView({ block: 'nearest' });
      if (options.focus) item.focus();
    });
    return result;
  }

  #request(
    item: WarAccordionItem,
    open: boolean,
    source: WarAccordionSource,
  ): WarAccordionResult {
    if (item.expanded === open) return { status: 'unchanged' };
    if (source === 'user' && this.#snapshot) this.#touched.add(item.value);
    const current = this.getExpanded();
    const refuse = (code: WarAccordionErrorCode): WarAccordionResult => {
      this.emit('error', { code, value: item.value, message: code });
      return { status: 'blocked', code };
    };
    let next: string[];
    if (open) {
      next =
        this.expandMode === 'multiple'
          ? [...current, item.value]
          : [item.value];
      const max = this.maxExpanded;
      if (this.expandMode === 'multiple' && max > 0 && current.length >= max) {
        if (this.overflowPolicy === 'block') return refuse('blocked-by-limit');
        const oldest = this.#order.filter((value) => current.includes(value));
        const kept =
          this.overflowPolicy === 'close-newest'
            ? oldest.slice(0, max - 1)
            : oldest.slice(oldest.length - max + 1);
        next = [...kept, item.value];
      }
    } else {
      next = current.filter((value) => value !== item.value);
      if (!this.collapsible && next.length === 0)
        return refuse('not-collapsible');
    }
    const detail: WarAccordionChangeDetail = {
      value: item.value,
      index: this.getItems().indexOf(item),
      expanded: open,
      source,
    };
    if (
      !this.emit(open ? 'before-expand' : 'before-collapse', detail, {
        cancelable: true,
      })
    )
      return { status: 'blocked' };
    const commit = (): void => {
      const values = this.getItems()
        .filter((other) => next.includes(other.value))
        .map((other) => other.value);
      if (!this.expanded) this.#apply(next, source);
      this.emit<WarAccordionExpandedDetail>('expanded-change', {
        ...detail,
        values,
      });
    };
    const verdict = this.guard?.(detail);
    if (verdict instanceof Promise) {
      item.pending = true;
      verdict.then(
        (allowed) => {
          item.pending = false;
          if (allowed) commit();
        },
        () => {
          item.pending = false;
          this.emit('error', {
            code: 'guard-failed' satisfies WarAccordionErrorCode,
            value: item.value,
            message: 'The guard rejected.',
          });
        },
      );
      return { status: 'pending' };
    }
    if (verdict === false) return { status: 'blocked' };
    commit();
    return { status: open ? 'opened' : 'closed' };
  }

  #apply(values: readonly string[], source: WarAccordionSource): void {
    const items = this.getItems();
    items.forEach((item, index) => {
      const open = values.includes(item.value);
      if (item.expanded === open) return;
      item.expanded = open;
      this.emit<WarAccordionChangeDetail>(
        open ? 'item-expand' : 'item-collapse',
        { value: item.value, index, expanded: open, source },
      );
    });
    this.#remember();
    this.#lock();
    if (source === 'user' || source === 'api') this.#publish(values, source);
  }

  /** Writes the open values to the hash and to storage. */
  #publish(values: readonly string[], source: WarAccordionSource): void {
    const open = [...values];
    if (this.hashSync && typeof location !== 'undefined') {
      const hash = open.map(encodeURIComponent).join(',');
      try {
        const url = hash ? `#${hash}` : location.pathname + location.search;
        if (source === 'user') history.pushState(null, '', url);
        else history.replaceState(null, '', url);
      } catch {
        // Sandboxed frames may forbid history changes.
      }
    }
    if (this.persistence) void this.persistence.save(open);
    else if (this.persistKey) {
      try {
        const store =
          this.persistStorage === 'session' ? sessionStorage : localStorage;
        store.setItem(this.persistKey, JSON.stringify(open));
      } catch {
        // Storage can be unavailable or full.
      }
    }
  }

  #fromHash = (): void => {
    if (!this.hashSync) return;
    const known = this.getItems().map((item) => item.value);
    const wanted = location.hash
      .slice(1)
      .split(',')
      .filter(Boolean)
      .map(decodeURIComponent)
      .filter((value) => known.includes(value));
    const next = this.expandMode === 'multiple' ? wanted : wanted.slice(0, 1);
    this.#apply(next, 'hash');
  };

  async #restore(): Promise<void> {
    if (this.hashSync && location.hash.length > 1) return this.#fromHash();
    let saved: string[] | null = null;
    try {
      if (this.persistence) saved = await this.persistence.load();
      else if (this.persistKey) {
        const store =
          this.persistStorage === 'session' ? sessionStorage : localStorage;
        const raw = store.getItem(this.persistKey);
        saved = raw ? (JSON.parse(raw) as string[]) : null;
      }
    } catch {
      saved = null;
    }
    if (!Array.isArray(saved)) return;
    const known = this.getItems().map((item) => item.value);
    const next = saved.filter((value) => known.includes(value));
    this.#apply(
      this.expandMode === 'multiple' ? next : next.slice(0, 1),
      'storage',
    );
  }

  override connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener('hashchange', this.#fromHash);
    window.addEventListener('popstate', this.#fromHash);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener('hashchange', this.#fromHash);
    window.removeEventListener('popstate', this.#fromHash);
  }

  #remember(): void {
    const open = this.getExpanded();
    this.#order = [
      ...this.#order.filter((value) => open.includes(value)),
      ...open.filter((value) => !this.#order.includes(value)),
    ];
  }

  #lock(): void {
    const open = this.getExpanded();
    for (const item of this.getItems())
      item.locked = !this.collapsible && item.expanded && open.length === 1;
  }

  /** Gives new items a value and their initial state, then enforces the mode. */
  #sync = (): void => {
    const items = this.getItems();
    this.count = items.length;
    for (const item of items) {
      item.value ||= `war-accordion-${++generated}`;
      if (this.#seen.has(item)) continue;
      this.#seen.add(item);
      if (item.defaultOpen || this.defaultExpanded.includes(item.value))
        item.expanded = true;
    }
    if (this.expanded) {
      for (const item of items)
        item.expanded = this.expanded.includes(item.value);
    } else if (this.expandMode !== 'multiple') {
      const open = items.filter((item) => item.expanded);
      for (const item of open.slice(1)) item.expanded = false;
    }
    if (!this.collapsible && !items.some((item) => item.expanded)) {
      const first = items.find((item) => !item.disabled);
      if (first && !this.expanded) first.expanded = true;
    }
    this.#remember();
    this.#lock();
    if (!this.#restored && items.length > 0) {
      this.#restored = true;
      void this.#restore();
    }
  };

  #slotChange = (): void => {
    this.#sync();
    this.#runFilter();
  };
  #restored = false;

  #reconcileMode(): void {
    const open = this.getExpanded();
    if (open.length < 2) return;
    const focused = this.getItems().find((item) =>
      item.matches(':focus-within'),
    )?.value;
    const keep = {
      'keep-first': open[0],
      'keep-last-opened': this.#order.at(-1),
      'keep-focused': focused ?? open[0],
      'collapse-all': this.collapsible ? undefined : open[0],
    }[this.modeChangeStrategy];
    this.#apply(keep ? [keep] : [], 'mode-change');
  }

  #motion(): void {
    const set = (name: string, value: string | undefined): void => {
      if (value === undefined) this.style.removeProperty(name);
      else this.style.setProperty(name, value);
    };
    set(
      '--war-accordion-duration',
      `${this.collapseDuration ?? this.duration}ms`,
    );
    set('--war-accordion-expand-duration', `${this.duration}ms`);
    set('--war-accordion-easing', this.easing);
    set('--war-accordion-closed-opacity', this.fade ? '0' : undefined);
  }

  // ---- search, filter and highlight ----

  #marks: HTMLElement[] = [];
  #signature = '';
  #snapshot?: string[];
  #touched = new Set<string>();
  #timer?: ReturnType<typeof setTimeout>;
  #wasActive = false;
  #lastIds = '';
  #force: 'query' | 'predicate' | undefined;

  get #matchOptions(): WarAccordionMatchOptions {
    return {
      caseSensitive: this.caseSensitive,
      ignoreDiacritics: this.ignoreDiacritics,
      wholeWord: this.wholeWord,
      matchMode: this.matchMode,
      locale: this.locale || undefined,
    };
  }

  #searching(): boolean {
    const query = this.searchQuery.trim();
    return query.length > 0 && query.length >= this.minSearchLength;
  }

  /** Sets the query at once, without the typing debounce. */
  setSearchQuery(query: string): void {
    clearTimeout(this.#timer);
    this.searchQuery = query;
  }

  /** Empties the query, shows every item again and focuses the field. */
  clearSearch(): void {
    this.setSearchQuery('');
    const input = this.renderRoot?.querySelector('input');
    if (input) {
      input.value = '';
      input.focus();
    }
  }

  /** Runs the filter again, for example after the data behind a predicate changed. */
  refreshFilter(): void {
    this.#force = 'predicate';
    this.#signature = '';
    this.#runFilter();
  }

  #roots(item: WarAccordionItem, scope: 'header' | 'content'): Element[] {
    const slots =
      scope === 'header' ? ['header', 'title', 'subtitle'] : ['panel'];
    const roots = [...item.children].filter((child) =>
      slots.includes(child.slot),
    );
    if (scope === 'content' && this.searchContentSelector)
      return roots.flatMap((root) => [
        ...(root.matches(this.searchContentSelector) ? [root] : []),
        ...root.querySelectorAll(this.searchContentSelector),
      ]);
    return roots;
  }

  #text(item: WarAccordionItem, scope: 'header' | 'content'): string {
    if (this.searchTextExtractor) return this.searchTextExtractor(item, scope);
    const own = scope === 'header' ? item.header : item.content;
    return [own, ...this.#roots(item, scope).map((root) => root.textContent)]
      .filter(Boolean)
      .join(' ');
  }

  #scopes(): Array<'header' | 'content'> {
    return this.searchScope === 'both'
      ? ['header', 'content']
      : [this.searchScope === 'content' ? 'content' : 'header'];
  }

  #itemMatches(item: WarAccordionItem, scopes = this.#scopes()): boolean {
    const text = scopes.map((scope) => this.#text(item, scope)).join(' ');
    return textMatches(text, this.searchQuery, this.#matchOptions);
  }

  #data(item: WarAccordionItem): WarAccordionData {
    const entry = (this.items ?? []).find(
      (candidate) => text(candidate?.value) === item.value,
    );
    return entry ?? { ...item.dataset };
  }

  #visible(item: WarAccordionItem): boolean {
    const byText = this.#searching();
    const byPredicate = !!this.filterPredicate;
    let textOk = true;
    let predicateOk = true;
    if (byText) textOk = this.#itemMatches(item);
    if (byPredicate) {
      try {
        predicateOk = this.filterPredicate!(
          item,
          this.#data(item),
          this.searchQuery,
        );
      } catch (error) {
        console.error('war-accordion-list: filterPredicate threw', error);
        predicateOk = true;
      }
    }
    if (byText && byPredicate)
      return this.filterCombine === 'or'
        ? textOk || predicateOk
        : textOk && predicateOk;
    return byText ? textOk : byPredicate ? predicateOk : true;
  }

  #highlight(item: WarAccordionItem, terms: string[]): number {
    const options = this.#matchOptions;
    let count = 0;
    for (const scope of this.#scopes()) {
      const own = scope === 'header' ? item.header : item.content;
      if (own) count += findRanges(own, terms, options).length;
      for (const root of this.#roots(item, scope))
        for (const node of textNodes(root)) {
          const ranges = findRanges(node.data, terms, options);
          if (ranges.length === 0) continue;
          count += ranges.length;
          if (!this.highlightMatches) continue;
          const doc = this.ownerDocument;
          this.#marks.push(
            ...wrapRanges(node, ranges, () => {
              const mark = doc.createElement(this.highlightTag || 'mark');
              if (this.highlightClass) mark.className = this.highlightClass;
              return mark;
            }),
          );
        }
    }
    return count;
  }

  #runFilter(): void {
    const items = this.getItems();
    const active = this.#searching();
    const signature = JSON.stringify([
      this.searchQuery,
      this.searchScope,
      this.searchContentSelector,
      this.highlightMatches,
      this.highlightClass,
      this.highlightTag,
      this.caseSensitive,
      this.ignoreDiacritics,
      this.wholeWord,
      this.matchMode,
      this.minSearchLength,
      this.locale,
      this.autoExpandMatches,
      this.maxAutoExpanded,
      this.filterCombine,
      !!this.filterPredicate,
      !!this.searchTextExtractor,
      this.announceResults,
      items.map((item) => item.value),
    ]);
    if (signature === this.#signature && !this.#force) return;
    this.#signature = signature;
    const source = this.#force ?? 'query';
    this.#force = undefined;

    unwrap(this.#marks);
    this.#marks = [];
    if (active && !this.#wasActive) {
      this.#snapshot = this.getExpanded();
      this.#touched.clear();
    }
    let matches = 0;
    const visible: WarAccordionItem[] = [];
    const terms = active
      ? queryTerms(this.searchQuery, this.#matchOptions)
      : [];
    for (const item of items) {
      const show = this.#visible(item);
      item.hidden = !show;
      if (!show) continue;
      visible.push(item);
      if (active) matches += this.#highlight(item, terms);
    }
    this.visibleCount = visible.length;
    this.matchCount = matches;

    if (active && this.autoExpandMatches !== 'none') {
      const limit = this.maxAutoExpanded > 0 ? this.maxAutoExpanded : Infinity;
      const wanted = visible.filter(
        (item) =>
          this.autoExpandMatches === 'all' ||
          this.#itemMatches(item, ['content']),
      );
      for (const item of wanted.slice(0, limit))
        this.#request(item, true, 'search');
    }
    if (!active && this.#wasActive) {
      if (this.restoreExpandedOnClear && this.#snapshot && !this.expanded) {
        const before = this.#snapshot;
        this.#apply(
          items
            .filter((item) =>
              this.#touched.has(item.value)
                ? item.expanded
                : before.includes(item.value),
            )
            .map((item) => item.value),
          'search',
        );
      }
      this.#snapshot = undefined;
      this.#touched.clear();
    }
    this.#wasActive = active;

    const total = items.length;
    this.announcement = this.announceResults && active ? this.#summary() : '';
    this.#markActive(false);
    const ids = visible.map((item) => item.value);
    const key = ids.join('\u0000');
    if (key !== this.#lastIds || source === 'predicate') {
      this.#lastIds = key;
      this.emit('filter-change', { ids, total, source });
    }
  }

  #summary(): string {
    const counts = {
      visible: this.visibleCount,
      total: this.count,
      matches: this.matchCount,
    };
    if (this.resultSummaryTemplate) return this.resultSummaryTemplate(counts);
    return `${counts.visible} of ${counts.total} items · ${counts.matches} matches`;
  }

  /** Highlights live in the light DOM, so their styles join the root node. */
  #styleHighlights(): void {
    const root = this.getRootNode();
    if (!(root instanceof Document || root instanceof ShadowRoot)) return;
    if (
      typeof CSSStyleSheet === 'undefined' ||
      !('replaceSync' in CSSStyleSheet.prototype)
    )
      return;
    const sheet = new CSSStyleSheet();
    const active = `.${CSS.escape(this.activeHighlightClass)}`;
    sheet.replaceSync(
      `${active}{outline:2px solid var(--war-color-focus-ring);outline-offset:1px}`,
    );
    if (
      !root.adoptedStyleSheets.some(
        (existing) =>
          existing.cssRules[0]?.cssText === sheet.cssRules[0]?.cssText,
      )
    )
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
  }

  #markActive(scroll: boolean): void {
    if (this.matchNavigation) this.#styleHighlights();
    const marks = this.#marks;
    for (const mark of marks) mark.classList.remove(this.activeHighlightClass);
    const mark = this.matchNavigation
      ? marks[this.activeMatchIndex]
      : undefined;
    if (!mark) return;
    mark.classList.add(this.activeHighlightClass);
    if (!scroll) return;
    const item = mark.closest<WarAccordionItem>('war-accordion-item');
    if (item) {
      this.#request(item, true, 'search');
      void item.updateComplete.then(() =>
        mark.scrollIntoView({ block: 'center' }),
      );
    }
    this.emit('active-match-change', {
      index: this.activeMatchIndex,
      total: marks.length,
      value: item?.value ?? '',
    });
  }

  /** Moves to the next highlighted occurrence; opens its item and scrolls to it. */
  nextMatch(): void {
    this.#step(1);
  }

  prevMatch(): void {
    this.#step(-1);
  }

  #step(direction: 1 | -1): void {
    const total = this.#marks.length;
    if (total === 0) return;
    let index = this.activeMatchIndex + direction;
    if (index < 0 || index >= total) {
      if (!this.wrapMatches) return;
      index = (index + total) % total;
    }
    this.activeMatchIndex = index;
    this.#markActive(true);
  }

  #onSearchInput = (event: Event): void => {
    const value = (event.target as HTMLInputElement).value;
    clearTimeout(this.#timer);
    if (this.searchDebounce > 0)
      this.#timer = setTimeout(() => {
        this.searchQuery = value;
      }, this.searchDebounce);
    else this.searchQuery = value;
  };

  #onSearchKey = (event: KeyboardEvent): void => {
    if (event.key !== 'Enter' || !this.matchNavigation) return;
    event.preventDefault();
    this.#step(event.shiftKey ? -1 : 1);
  };

  #renderSearch() {
    return html`${
      this.searchable
        ? html`<div class="search" part="search">
            <input
              type="search"
              part="search-input"
              .value=${this.searchQuery}
              placeholder=${this.searchPlaceholder}
              aria-label=${this.searchPlaceholder}
              @input=${this.#onSearchInput}
              @keydown=${this.#onSearchKey}
            />
            ${
              this.matchNavigation
                ? html`<button
                      type="button"
                      part="previous-match"
                      aria-label="Previous match"
                      ?disabled=${
                        !this.#marks.length ||
                        (!this.wrapMatches && this.activeMatchIndex === 0)
                      }
                      @click=${() => this.prevMatch()}
                    >
                      ↑</button
                    ><button
                      type="button"
                      part="next-match"
                      aria-label="Next match"
                      ?disabled=${
                        !this.#marks.length ||
                        (!this.wrapMatches &&
                          this.activeMatchIndex >= this.#marks.length - 1)
                      }
                      @click=${() => this.nextMatch()}
                    >
                      ↓
                    </button>`
                : nothing
            }
          </div>`
        : nothing
    }
    ${
      this.searchable || this.#searching()
        ? html`<div
            class="summary"
            part="summary"
            role="status"
            aria-live=${this.announceResults ? 'polite' : 'off'}
          >
            ${this.#searching() ? this.#summary() : ''}
          </div>`
        : nothing
    }
    ${
      this.#searching() && this.count > 0 && this.visibleCount === 0
        ? html`<div class="no-results" part="no-results">
            <slot name="no-results">${this.noResultsText}</slot>
            <button type="button" @click=${() => this.clearSearch()}>
              Clear search
            </button>
          </div>`
        : nothing
    }`;
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('searchQuery') && changed.get('searchQuery') !== undefined)
      this.activeMatchIndex = 0;
  }

  protected override updated(changed: PropertyValues): void {
    this.#motion();
    if (
      changed.get('expandMode') === 'multiple' &&
      this.expandMode === 'single' &&
      !this.expanded
    )
      this.#reconcileMode();
    if (changed.has('items') && this.items)
      this.emit('items-change', { items: this.items });
    if (changed.has('searchQuery') && changed.get('searchQuery') !== undefined)
      this.emit('search-change', { query: this.searchQuery });
    if (changed.has('filterPredicate')) this.#force = 'predicate';
    this.#sync();
    this.#runFilter();
  }

  override render() {
    const data = (this.items ?? []).filter(
      (entry): entry is WarAccordionData => !!entry,
    );
    return html`${this.#renderSearch()}<slot
        @slotchange=${this.#slotChange}
      ></slot>
      ${repeat(
        data,
        (entry, index) => text(entry.value) || index,
        (entry, index) =>
          html`<war-accordion-item
            value=${text(entry.value) || `item-${index}`}
            .header=${text(entry[this.headerField])}
            .subtitle=${text(entry[this.subtitleField])}
            .content=${text(entry[this.contentField])}
            .footer=${text(entry[this.footerField])}
            .defaultOpen=${entry[this.expandedField] === true}
          >
            ${
              Array.isArray(entry[this.childrenField])
                ? html`<war-accordion-list
                    slot="panel"
                    header-field=${this.headerField}
                    content-field=${this.contentField}
                    children-field=${this.childrenField}
                    .items=${entry[this.childrenField] as WarAccordionData[]}
                  ></war-accordion-list>`
                : nothing
            }
          </war-accordion-item>`,
      )}
      ${
        this.loading
          ? html`<div class="skeletons" role="status" aria-busy="true">
              <span class="sr-only">Loading</span>
              ${Array.from(
                { length: this.skeletonCount },
                () => html`<div class="skeleton" aria-hidden="true"></div>`,
              )}
            </div>`
          : nothing
      }
      ${
        this.count === 0
          ? html`<div class="empty">
              <slot name="empty">${this.emptyText}</slot>
            </div>`
          : nothing
      }`;
  }
}

void WarAccordionItem;
defineWarElement('accordion-list', WarAccordion);
