import { html, nothing, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import {
  clearFind,
  ensureHighlightStyles,
  filterItems,
  findInRoot,
  paintFind,
} from './find.js';
import { QueryHistory, RecentStore } from './history.js';
import {
  normalizeQuery,
  parseList,
  parseOperators,
  pasteToQuery,
  splitTerms,
} from './query.js';
import { searchBoxStyles } from './styles.js';
import {
  didYouMean,
  highlightParts,
  inlineCompletion,
  matchSuggestions,
  parseSuggestions,
  parseSynonyms,
  type Suggestion,
} from './suggest.js';

export type { Suggestion } from './suggest.js';

interface Entry {
  id: string;
  kind: 'suggestion' | 'recent' | 'popular' | 'saved';
  label: string;
  group?: string;
  detail?: string;
  ranges: Array<[number, number]>;
  suggestion?: Suggestion;
}

/**
 * A search field with suggestions, history, filters and in-page search.
 * @tag war-search-box
 * @fires war-input - The query changed. Detail: `{ value }`.
 * @fires war-search - A search was requested (Enter, button, debounce or a chosen suggestion). Detail: `{ value, normalized, terms, parsed, scope, source }`.
 * @fires war-select - A suggestion was chosen. Detail: `{ label, kind, suggestion }`.
 * @fires war-scope - The scope changed. Detail: `{ scope }`.
 * @fires war-sort - The sort changed. Detail: `{ sort }`.
 * @fires war-filter-remove - A filter chip was removed. Detail: `{ filter }`.
 * @fires war-open - The suggestion list opened or closed. Detail: `{ open }`.
 * @csspart label - Field label.
 * @csspart input - Native search field.
 * @csspart clear-button - Clear control.
 * @csspart submit-button - Search button.
 * @csspart popup - Suggestion list.
 * @csspart option - One suggestion.
 * @csspart group - Group heading.
 * @csspart chip - Active filter chip.
 * @csspart summary - Result summary.
 * @slot prefix - Content before the field, such as an icon.
 * @slot suffix - Content after the field.
 */
export class WarSearchBox extends WarElement {
  static override shadowRootOptions: ShadowRootInit = {
    ...WarElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static get formAssociated(): boolean {
    return true;
  }

  static override properties = {
    value: {},
    label: {},
    placeholder: {},
    accessibleName: { attribute: 'aria-label' },
    clearLabel: { attribute: 'clear-label' },
    disabled: { type: Boolean, reflect: true },
    name: {},
    submitButton: { type: Boolean, attribute: 'submit-button' },
    debounce: { type: Number },
    minLength: { type: Number, attribute: 'min-length' },
    normalizeSteps: { attribute: 'normalize' },
    scopes: {},
    scope: { reflect: true },
    suggestions: {},
    popular: {},
    synonyms: {},
    fuzzy: { type: Boolean },
    inline: { type: Boolean },
    noHighlight: { type: Boolean, attribute: 'no-highlight' },
    maxSuggestions: { type: Number, attribute: 'max-suggestions' },
    recent: {},
    recentLimit: { type: Number, attribute: 'recent-limit' },
    saved: {},
    loading: { type: Boolean, reflect: true },
    error: {},
    emptyText: { attribute: 'empty-text' },
    resultCount: { type: Number, attribute: 'result-count' },
    filters: {},
    sorts: {},
    sort: { reflect: true },
    findIn: { attribute: 'find-in' },
    filterIn: { attribute: 'filter-in' },
    variant: { reflect: true },
    size: { reflect: true },
    popup: { reflect: true },
    mode: { reflect: true },
    open: { type: Boolean, reflect: true },
    expandable: { type: Boolean },
    shortcut: {},
    syncUrl: { attribute: 'sync-url' },
    provider: { attribute: false },
    cache: { type: Number },
    suggestionTemplate: { attribute: false },
    expanded: { state: true },
    menuOpen: { state: true },
    activeIndex: { state: true },
    status: { state: true },
    fetched: { state: true },
    fetching: { state: true },
    fetchError: { state: true },
    findState: { state: true },
    filterCount: { state: true },
    composing: { state: true },
    focused: { state: true },
  };

  static override styles = searchBoxStyles;

  declare value: string;
  declare label: string;
  declare placeholder: string;
  declare accessibleName: string;
  declare clearLabel: string;
  declare disabled: boolean;
  /** Form field name; the query is submitted with the form. */
  declare name: string;
  declare submitButton: boolean;
  /** Milliseconds to wait after typing before a `war-search` event; 0 disables it. */
  declare debounce: number;
  declare minLength: number;
  /** Space-separated steps: trim, collapse, lower, accents, sanitize. */
  declare normalizeSteps: string;
  /** Comma-separated scopes shown in a selector. */
  declare scopes: string;
  declare scope: string;
  /** `label|group|detail; label2` or an array of strings or objects. */
  declare suggestions:
    | string
    | readonly (
        | string
        | { label: string; value?: string; group?: string; detail?: string }
      )[];
  declare popular: string;
  /** `car=auto|vehicle; tv=television`. */
  declare synonyms: string;
  declare fuzzy: boolean;
  declare inline: boolean;
  declare noHighlight: boolean;
  declare maxSuggestions: number;
  /** Storage key that turns on recent searches (kept in this browser only). */
  declare recent: string;
  declare recentLimit: number;
  /** Storage key that turns on saved searches. */
  declare saved: string;
  declare loading: boolean;
  declare error: string;
  declare emptyText: string;
  declare resultCount: number | undefined;
  /** Comma-separated `name:value` chips. */
  declare filters: string;
  declare sorts: string;
  declare sort: string;
  /** CSS selector of a region whose text is searched and highlighted. */
  declare findIn: string;
  /** CSS selector of the items to show or hide by query. */
  declare filterIn: string;
  declare variant: 'outlined' | 'filled' | 'underline';
  declare size: 'sm' | 'md' | 'lg';
  declare popup: 'bottom' | 'top';
  declare mode: 'inline' | 'overlay' | 'palette';
  declare open: boolean;
  declare expandable: boolean;
  /** Key that focuses the box, such as `/` or `mod+k`. */
  declare shortcut: string;
  /** Query-string parameter that mirrors the query in the address. */
  declare syncUrl: string;
  /** Async source of suggestions; stale answers are dropped. */
  declare provider:
    | ((
        query: string,
        signal: AbortSignal,
      ) => Promise<
        readonly (
          | string
          | { label: string; value?: string; group?: string; detail?: string }
        )[]
      >)
    | undefined;
  /** Number of provider answers to cache. */
  declare cache: number;
  declare suggestionTemplate:
    | ((suggestion: {
        label: string;
        value?: string;
        group?: string;
        detail?: string;
      }) => unknown)
    | undefined;
  declare private expanded: boolean;
  declare private menuOpen: boolean;
  declare private activeIndex: number;
  declare private status: string;
  declare private fetched: readonly Suggestion[] | undefined;
  declare private fetching: boolean;
  declare private fetchError: string;
  declare private findState: { total: number; current: number };
  declare private filterCount: number | undefined;
  declare private composing: boolean;
  declare private focused: boolean;

  readonly internals: ElementInternals | undefined =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;

  private readonly localize = new LocalizeController(this);
  private readonly history = new QueryHistory();
  private timer: ReturnType<typeof setTimeout> | undefined;
  private controller: AbortController | undefined;
  private readonly answers = new Map<string, readonly Suggestion[]>();
  private ranges: Range[] = [];
  private lastQuery = '';

  constructor() {
    super();
    this.value = '';
    this.label = '';
    this.placeholder = '';
    this.accessibleName = '';
    this.clearLabel = '';
    this.disabled = false;
    this.name = '';
    this.submitButton = false;
    this.debounce = 0;
    this.minLength = 0;
    this.normalizeSteps = 'trim';
    this.scopes = '';
    this.scope = '';
    this.suggestions = '';
    this.popular = '';
    this.synonyms = '';
    this.fuzzy = false;
    this.inline = false;
    this.noHighlight = false;
    this.maxSuggestions = 8;
    this.recent = '';
    this.recentLimit = 5;
    this.saved = '';
    this.loading = false;
    this.error = '';
    this.emptyText = '';
    this.resultCount = undefined;
    this.filters = '';
    this.sorts = '';
    this.sort = '';
    this.findIn = '';
    this.filterIn = '';
    this.variant = 'outlined';
    this.size = 'md';
    this.popup = 'bottom';
    this.mode = 'inline';
    this.open = false;
    this.expandable = false;
    this.shortcut = '';
    this.syncUrl = '';
    this.provider = undefined;
    this.cache = 20;
    this.suggestionTemplate = undefined;
    this.expanded = false;
    this.menuOpen = false;
    this.activeIndex = -1;
    this.status = '';
    this.fetched = undefined;
    this.fetching = false;
    this.fetchError = '';
    this.findState = { total: 0, current: 0 };
    this.filterCount = undefined;
    this.composing = false;
    this.focused = false;
  }

  /** The query after the `normalize` steps. */
  get normalizedValue(): string {
    return normalizeQuery(this.value, this.normalizeSteps);
  }

  /** The query split into terms; quoted phrases stay together. */
  get terms(): string[] {
    return splitTerms(this.normalizedValue);
  }

  private get input(): HTMLInputElement | null {
    return this.renderRoot.querySelector('input');
  }

  private get recentStore(): RecentStore | undefined {
    return this.recent
      ? new RecentStore(this.recent, this.recentLimit)
      : undefined;
  }

  private get savedStore(): RecentStore | undefined {
    return this.saved ? new RecentStore(`saved:${this.saved}`, 20) : undefined;
  }

  // ---- Public API -----------------------------------------------------

  /** Empties the query, notifies listeners and keeps focus in the field. */
  clear(): void {
    if (this.disabled || !this.value) return;
    this.setValue('', true);
    this.input?.focus();
  }

  /** Sets the query, as typing would, without running a search. */
  setQuery(value: string): void {
    this.setValue(value, true);
  }

  /** Runs a search now; returns false when the query is too short. */
  submit(): boolean {
    return this.runSearch('submit');
  }

  /** Moves focus into the field. */
  override focus(options?: FocusOptions): void {
    if (this.mode !== 'inline') this.open = true;
    this.expanded = true;
    void this.updateComplete.then(() => this.input?.focus(options));
  }

  /** Selects the query text. */
  select(): void {
    this.input?.select();
  }

  // ---- Query ------------------------------------------------------------

  private setValue(value: string, notify: boolean): void {
    this.value = value;
    this.activeIndex = -1;
    if (notify) this.emit('input', { value });
    this.afterQueryChange();
  }

  private afterQueryChange(): void {
    this.syncFind();
    this.requestSuggestions();
    if (this.debounce > 0 && !this.composing) {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.runSearch('debounce'), this.debounce);
    }
    if (
      this.minLength > 0 &&
      this.value &&
      this.normalizedValue.length < this.minLength
    )
      this.status = this.localize.message('searchBoxMinHint', {
        min: this.minLength,
      });
  }

  private runSearch(source: 'submit' | 'debounce' | 'select'): boolean {
    const normalized = this.normalizedValue;
    if (
      normalized.length < this.minLength ||
      (this.minLength > 0 && !normalized)
    )
      return false;
    if (source !== 'debounce') {
      clearTimeout(this.timer);
      this.history.push(normalized);
      if (normalized) this.recentStore?.add(normalized);
      this.menuOpen = false;
    }
    if (this.syncUrl) this.writeUrl(normalized);
    this.emit('search', {
      value: this.value,
      normalized,
      terms: splitTerms(normalized),
      parsed: parseOperators(normalized),
      scope: this.scope,
      source,
    });
    return true;
  }

  private writeUrl(query: string): void {
    const url = new URL(this.ownerDocument.location.href);
    if (query) url.searchParams.set(this.syncUrl, query);
    else url.searchParams.delete(this.syncUrl);
    this.ownerDocument.defaultView?.history.replaceState(null, '', url);
  }

  // ---- Suggestions ------------------------------------------------------

  private get items(): Suggestion[] {
    return this.fetched
      ? [...this.fetched]
      : parseSuggestions(this.suggestions);
  }

  private get entries(): Entry[] {
    const query = this.normalizedValue;
    let entries: Entry[] = [];
    if (!query) {
      const recent = (this.recentStore?.list() ?? []).map<Entry>((label) => ({
        id: '',
        kind: 'recent',
        label,
        ranges: [],
      }));
      const saved = (this.savedStore?.list() ?? []).map<Entry>((label) => ({
        id: '',
        kind: 'saved',
        label,
        ranges: [],
      }));
      const popular = parseList(this.popular).map<Entry>((label) => ({
        id: '',
        kind: 'popular',
        label,
        ranges: [],
      }));
      entries = [...recent, ...saved, ...popular];
    } else if (query.length >= this.minLength) {
      const options = {
        fuzzy: this.fuzzy,
        synonyms: parseSynonyms(this.synonyms),
      };
      const matches = matchSuggestions(this.items, query, {
        ...options,
        limit: 999,
      });
      const pool = this.fetched
        ? this.items.map(
            (item) =>
              matches.find((match) => match.item === item) ?? {
                item,
                ranges: [] as Array<[number, number]>,
              },
          )
        : matches;
      entries = pool.slice(0, this.maxSuggestions).map<Entry>((match) => ({
        id: '',
        kind: 'suggestion',
        label: match.item.label,
        ...(match.item.group && { group: match.item.group }),
        ...(match.item.detail && { detail: match.item.detail }),
        ranges: match.ranges,
        suggestion: match.item,
      }));
      const order = [...new Set(entries.map((entry) => entry.group ?? ''))];
      entries.sort(
        (a, b) => order.indexOf(a.group ?? '') - order.indexOf(b.group ?? ''),
      );
    }
    return entries.map((entry, index) => ({ ...entry, id: `option-${index}` }));
  }

  private requestSuggestions(): void {
    const provider = this.provider;
    const query = this.normalizedValue;
    this.controller?.abort();
    if (!provider || !query || query.length < this.minLength) {
      this.fetched = undefined;
      this.fetching = false;
      this.fetchError = '';
      return;
    }
    const cached = this.answers.get(query);
    if (cached) {
      this.fetched = cached;
      this.fetching = false;
      return;
    }
    const controller = new AbortController();
    this.controller = controller;
    this.fetching = true;
    this.fetchError = '';
    provider(query, controller.signal).then(
      (items) => {
        if (controller.signal.aborted) return;
        const parsed = parseSuggestions([...items]);
        this.answers.set(query, parsed);
        if (this.answers.size > this.cache)
          this.answers.delete(this.answers.keys().next().value ?? '');
        this.fetched = parsed;
        this.fetching = false;
      },
      (reason: unknown) => {
        if (controller.signal.aborted) return;
        this.fetching = false;
        this.fetchError =
          reason instanceof Error && reason.message
            ? reason.message
            : this.localize.message('searchBoxError');
      },
    );
  }

  private setMenu(open: boolean): void {
    if (this.menuOpen === open) return;
    this.menuOpen = open;
    if (!open) this.activeIndex = -1;
    this.emit('open', { open });
  }

  private choose(entry: Entry): void {
    this.setValue(entry.suggestion?.value ?? entry.label, true);
    this.status = this.localize.message('searchBoxSelected', {
      item: entry.label,
    });
    this.emit('select', {
      label: entry.label,
      kind: entry.kind,
      suggestion: entry.suggestion,
    });
    this.setMenu(false);
    this.runSearch('select');
  }

  private get ghost(): string {
    if (!this.inline || !this.focused || !this.value) return '';
    return inlineCompletion(this.items, this.value);
  }

  // ---- Find and filter ---------------------------------------------------

  private findRoot(): Element | null {
    const scope = this.getRootNode() as Document | ShadowRoot;
    return this.findIn ? scope.querySelector(this.findIn) : null;
  }

  private syncFind(): void {
    const root = this.findRoot();
    if (root) {
      ensureHighlightStyles(this.ownerDocument);
      this.ranges = findInRoot(root, this.normalizedValue, 0).ranges;
      this.findState = {
        total: this.ranges.length,
        current: this.ranges.length ? 1 : 0,
      };
      this.scrollToMatch();
    } else if (!this.findIn) {
      clearFind(this.ownerDocument);
    }
    if (this.filterIn)
      this.filterCount = filterItems(
        this.ownerDocument,
        this.filterIn,
        this.normalizedValue,
      );
  }

  private scrollToMatch(): void {
    const range = this.ranges[this.findState.current - 1];
    if (!range) return;
    paintFind(this.ownerDocument, this.ranges, this.findState.current - 1);
    range.startContainer.parentElement?.scrollIntoView?.({ block: 'center' });
  }

  private stepFind(direction: 1 | -1): void {
    const total = this.findState.total;
    if (!total) return;
    const current =
      ((this.findState.current - 1 + direction + total) % total) + 1;
    this.findState = { total, current };
    this.scrollToMatch();
  }

  // ---- Events -------------------------------------------------------------

  private readonly handleKey = (event: KeyboardEvent): void => {
    if (event.isComposing || this.composing) return;
    const entries = this.entries;
    const showing = this.menuOpen && entries.length > 0;
    const { key } = event;
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      const step = key === 'ArrowDown' ? 1 : -1;
      if (event.altKey || (!showing && this.value !== '' && !this.hasPopup())) {
        this.stepHistory(step === 1 ? 1 : -1, event);
        return;
      }
      event.preventDefault();
      if (!this.menuOpen) this.setMenu(true);
      else if (entries.length)
        this.activeIndex =
          (this.activeIndex + step + entries.length) % entries.length;
      else this.stepHistory(step === 1 ? 1 : -1, event);
      this.announceActive();
    } else if (
      (key === 'Home' || key === 'End') &&
      showing &&
      this.activeIndex >= 0
    ) {
      event.preventDefault();
      this.activeIndex = key === 'Home' ? 0 : entries.length - 1;
    } else if (key === 'Escape') {
      if (this.menuOpen) {
        event.preventDefault();
        event.stopPropagation();
        this.setMenu(false);
      } else if (this.value) {
        event.preventDefault();
        event.stopPropagation();
        this.clear();
      } else if (this.open) {
        this.open = false;
      }
    } else if (key === 'Enter') {
      const active = showing ? entries[this.activeIndex] : undefined;
      if (active) {
        event.preventDefault();
        this.choose(active);
      } else if (this.findIn && this.findState.total) {
        this.stepFind(event.shiftKey ? -1 : 1);
        this.runSearch('submit');
      } else {
        this.runSearch('submit');
      }
    } else if (
      (key === 'Tab' || key === 'ArrowRight') &&
      this.ghost &&
      this.atEnd()
    ) {
      event.preventDefault();
      this.setValue(this.ghost, true);
    }
  };

  private hasPopup(): boolean {
    return this.entries.length > 0 || this.fetching;
  }

  private atEnd(): boolean {
    const input = this.input;
    return !!input && input.selectionStart === input.value.length;
  }

  private stepHistory(direction: -1 | 1, event: KeyboardEvent): void {
    const next = this.history.step(direction, this.value);
    if (next === undefined) return;
    event.preventDefault();
    this.setValue(next, true);
  }

  private announceActive(): void {
    const entries = this.entries;
    if (this.menuOpen && this.activeIndex < 0 && entries.length)
      this.status = this.localize.message('searchBoxSuggestionCount', {
        count: entries.length,
      });
  }

  private readonly handleShortcut = (event: KeyboardEvent): void => {
    const combo = this.shortcut.toLowerCase();
    if (!combo || event.defaultPrevented) return;
    const parts = combo.split('+');
    const key = parts[parts.length - 1];
    const needsMod = parts.includes('mod');
    const hasMod = event.ctrlKey || event.metaKey;
    if (event.key.toLowerCase() !== key || needsMod !== hasMod) return;
    const target = event.composedPath()[0];
    const typing =
      target instanceof HTMLElement &&
      /^(input|textarea|select)$/i.test(target.tagName);
    if (typing && !needsMod) return;
    event.preventDefault();
    this.focus();
  };

  override connectedCallback(): void {
    super.connectedCallback();
    const doc = this.ownerDocument;
    doc.addEventListener('keydown', this.handleShortcut);
    this.disposables.add(() => {
      doc.removeEventListener('keydown', this.handleShortcut);
      clearTimeout(this.timer);
      this.controller?.abort();
      clearFind(doc);
    });
    if (this.syncUrl && !this.value) {
      const initial = new URL(doc.location.href).searchParams.get(this.syncUrl);
      if (initial) this.value = initial;
    }
  }

  formResetCallback(): void {
    this.value = '';
  }

  override firstUpdated(): void {
    if (this.value) this.syncFind();
  }

  protected override updated(changed: PropertyValues): void {
    if (changed.has('value') || changed.has('name'))
      this.internals?.setFormValue(this.disabled ? null : this.value);
    if (changed.has('value') && this.lastQuery !== this.value) {
      this.lastQuery = this.value;
      if (changed.get('value') !== undefined) this.syncFind();
    }
    if (changed.has('filterIn') || changed.has('findIn')) this.syncFind();
    this.toggleAttribute('data-has-value', !!this.value);
    this.toggleAttribute('data-focused', this.focused);
    this.toggleAttribute('data-busy', this.loading || this.fetching);
    this.toggleAttribute('data-invalid', !!(this.error || this.fetchError));
    this.dataset.state = this.stateName;
  }

  /** `idle`, `loading`, `error`, `empty` or `open`, for styling and tests. */
  get stateName(): string {
    if (this.error || this.fetchError) return 'error';
    if (this.loading || this.fetching) return 'loading';
    if (this.menuOpen && this.entries.length) return 'open';
    if (this.menuOpen && this.value) return 'empty';
    return 'idle';
  }

  // ---- Render --------------------------------------------------------------

  private renderPopup() {
    if (!this.menuOpen || this.disabled) return nothing;
    const entries = this.entries;
    const failed = this.error || this.fetchError;
    const busy = this.loading || this.fetching;
    let body;
    if (failed) body = html`<li class="state" role="alert">${failed}</li>`;
    else if (busy && !entries.length)
      body = html`<li class="state" role="status">
        ${this.localize.message('searchBoxLoading')}
      </li>`;
    else if (!entries.length) {
      if (!this.value) return nothing;
      body = html`<li class="state" role="status">
        ${this.emptyText || this.localize.message('searchBoxEmpty')}
      </li>`;
    } else {
      let group: string | undefined;
      let kind: Entry['kind'] | undefined;
      body = entries.map((entry, index) => {
        const heading =
          entry.group !== group || entry.kind !== kind
            ? (entry.group ??
              (entry.kind === 'suggestion' ? '' : this.kindLabel(entry.kind)))
            : '';
        group = entry.group;
        kind = entry.kind;
        return html`${heading ? html`<li class="group" part="group" role="presentation">${heading}</li>` : nothing}
          <li
            id=${entry.id}
            class="option"
            part="option"
            role="option"
            aria-selected=${index === this.activeIndex ? 'true' : 'false'}
            @mousedown=${(event: Event) => event.preventDefault()}
            @click=${() => this.choose(entry)}
          >
            <span>${this.renderLabel(entry)}</span>
            ${entry.detail ? html`<span class="detail">${entry.detail}</span>` : nothing}
            ${
              entry.kind === 'recent'
                ? html`<button
                    type="button"
                    class="remove"
                    aria-label=${this.localize.message('searchBoxRemoveRecent', { item: entry.label })}
                    @click=${(event: Event) => {
                      event.stopPropagation();
                      this.recentStore?.remove(entry.label);
                      this.requestUpdate();
                    }}
                  >
                    ×
                  </button>`
                : nothing
            }
          </li>`;
      });
    }
    return html`<ul
      id="list"
      class="popup"
      part="popup"
      role="listbox"
      aria-label=${this.localize.message('searchBoxLabel')}
    >
      ${body}
    </ul>`;
  }

  private kindLabel(kind: Entry['kind']): string {
    if (kind === 'recent') return this.localize.message('searchBoxRecent');
    if (kind === 'saved') return this.localize.message('searchBoxSaved');
    return this.localize.message('searchBoxPopular');
  }

  private renderLabel(entry: Entry) {
    if (entry.suggestion && this.suggestionTemplate)
      return this.suggestionTemplate(entry.suggestion);
    if (this.noHighlight || !entry.ranges.length) return entry.label;
    return highlightParts(entry.label, entry.ranges).map((part) =>
      part.hit ? html`<mark>${part.text}</mark>` : part.text,
    );
  }

  private renderMeta() {
    const query = this.normalizedValue;
    const count = this.resultCount ?? this.filterCount;
    const parts = [];
    if (this.minLength > 0 && this.value && query.length < this.minLength)
      parts.push(
        html`<div class="hint" part="hint">
          ${this.localize.message('searchBoxMinHint', { min: this.minLength })}
        </div>`,
      );
    if (count !== undefined && query) {
      const formatted = this.localize.message('searchBoxResults', { count });
      parts.push(
        count > 0
          ? html`<div class="summary" part="summary">
              ${this.localize.message('searchBoxSummary', { results: formatted, query })}
            </div>`
          : html`<div class="summary" part="summary" role="status">
              ${this.localize.message('searchBoxNoResults', { query })}
              ${this.renderRecovery()}
            </div>`,
      );
    }
    const filters = parseList(this.filters);
    if (filters.length)
      parts.push(
        html`<div class="chips">
          ${filters.map(
            (filter) =>
              html`<span class="chip" part="chip"
                >${filter}<button
                  type="button"
                  aria-label=${this.localize.message('searchBoxRemoveFilter', { filter })}
                  @click=${() => this.removeFilter(filter)}
                >
                  ×
                </button></span
              >`,
          )}
        </div>`,
      );
    const sorts = parseList(this.sorts);
    if (sorts.length)
      parts.push(
        html`<div class="meta">
          <label class="sr" for="sort"
            >${this.localize.message('searchBoxSort')}</label
          >
          <select
            id="sort"
            part="sort"
            .value=${live(this.sort || (sorts[0] ?? ''))}
            @change=${(event: Event) => {
              this.sort = (event.currentTarget as HTMLSelectElement).value;
              this.emit('sort', { sort: this.sort });
            }}
          >
            ${sorts.map((item) => html`<option value=${item}>${item}</option>`)}
          </select>
        </div>`,
      );
    return parts;
  }

  private renderRecovery() {
    const suggestion = didYouMean(this.items, this.normalizedValue);
    if (!suggestion) return nothing;
    return html` <button
      type="button"
      class="did-you-mean"
      @click=${() => this.setValue(suggestion, true)}
    >
      ${this.localize.message('searchBoxDidYouMean', { suggestion })}
    </button>`;
  }

  private removeFilter(filter: string): void {
    this.filters = parseList(this.filters)
      .filter((item) => item !== filter)
      .join(', ');
    this.emit('filter-remove', { filter });
  }

  private renderFind() {
    if (!this.findIn || !this.value) return nothing;
    const { current, total } = this.findState;
    return html`<div class="find" part="find">
      <span
        >${this.localize.message('searchBoxFindCount', { current, total })}</span
      >
      <button
        type="button"
        aria-label=${this.localize.message('searchBoxFindPrevious')}
        ?disabled=${!total}
        @click=${() => this.stepFind(-1)}
      >
        ↑
      </button>
      <button
        type="button"
        aria-label=${this.localize.message('searchBoxFindNext')}
        ?disabled=${!total}
        @click=${() => this.stepFind(1)}
      >
        ↓
      </button>
    </div>`;
  }

  private renderField() {
    const name =
      this.accessibleName ||
      (this.label ? '' : this.localize.message('searchBoxLabel'));
    const scopes = parseList(this.scopes);
    const entries = this.entries;
    const popupShown =
      this.menuOpen &&
      !this.disabled &&
      (entries.length > 0 || !!this.value || this.fetching);
    const active = entries[this.activeIndex];
    const ghost = this.ghost;
    return html`
      ${this.label ? html`<label for="field" part="label">${this.label}</label>` : nothing}
      <div class="controls">
        <slot name="prefix"></slot>
        ${
          scopes.length
            ? html`<select
                part="scope"
                aria-label=${this.localize.message('searchBoxScope')}
                .value=${live(this.scope || (scopes[0] ?? ''))}
                ?disabled=${this.disabled}
                @change=${(event: Event) => {
                  this.scope = (event.currentTarget as HTMLSelectElement).value;
                  this.emit('scope', { scope: this.scope });
                }}
              >
                ${scopes.map((item) => html`<option value=${item}>${item}</option>`)}
              </select>`
            : nothing
        }
        <div class="field">
          ${ghost ? html`<span class="ghost" aria-hidden="true"><span>${this.value}</span>${ghost.slice(this.value.length)}</span>` : nothing}
          <input
            id="field"
            part="input"
            type="search"
            role="combobox"
            autocomplete="off"
            aria-autocomplete=${ghost ? 'both' : 'list'}
            aria-expanded=${popupShown ? 'true' : 'false'}
            aria-controls=${ifDefined(popupShown ? 'list' : undefined)}
            aria-activedescendant=${ifDefined(active?.id)}
            aria-busy=${this.loading || this.fetching ? 'true' : 'false'}
            aria-invalid=${this.error || this.fetchError ? 'true' : 'false'}
            .value=${live(this.value ?? '')}
            placeholder=${this.placeholder}
            aria-label=${ifDefined(name || undefined)}
            ?disabled=${this.disabled}
            @focus=${() => {
              this.focused = true;
              this.setMenu(true);
            }}
            @blur=${() => {
              this.focused = false;
              this.setMenu(false);
              if (this.expandable && !this.value) this.expanded = false;
            }}
            @compositionstart=${() => {
              this.composing = true;
            }}
            @compositionend=${(event: Event) => {
              this.composing = false;
              this.setValue(
                (event.currentTarget as HTMLInputElement).value,
                false,
              );
            }}
            @paste=${(event: ClipboardEvent) => {
              const text = event.clipboardData?.getData('text') ?? '';
              if (!/[\r\n\t]/.test(text)) return;
              event.preventDefault();
              this.setValue(this.value + pasteToQuery(text), true);
            }}
            @input=${(event: Event) => {
              this.value = (event.currentTarget as HTMLInputElement).value;
              this.activeIndex = -1;
              this.setMenu(true);
              this.emit('input', { value: this.value });
              if (!this.composing) this.afterQueryChange();
            }}
            @keydown=${this.handleKey}
          />
        </div>
        ${this.loading || this.fetching ? html`<span class="busy" role="status" aria-label=${this.localize.message('searchBoxLoading')}></span>` : nothing}
        ${
          this.value && !this.disabled
            ? html`<button
                type="button"
                part="clear-button"
                aria-label=${this.clearLabel || this.localize.message('searchBoxClear')}
                @click=${() => this.clear()}
              >
                ×
              </button>`
            : nothing
        }
        ${
          this.saved && this.value && !this.disabled
            ? html`<button
                type="button"
                part="save-button"
                aria-label=${this.localize.message('searchBoxSave')}
                @click=${() => {
                  this.savedStore?.add(this.normalizedValue);
                  this.status = this.localize.message('searchBoxSavedAdded');
                }}
              >
                ★
              </button>`
            : nothing
        }
        ${
          this.submitButton
            ? html`<button
                type="submit"
                part="submit-button"
                ?disabled=${this.disabled}
                aria-label=${this.localize.message('searchBoxSubmit')}
                @click=${(event: Event) => {
                  event.preventDefault();
                  this.runSearch('submit');
                }}
              >
                ⌕
              </button>`
            : nothing
        }
        <slot name="suffix"></slot>
      </div>
      ${this.renderPopup()} ${this.renderMeta()} ${this.renderFind()}
      <div class="sr" role="status" aria-live="polite">${this.status}</div>
    `;
  }

  override render() {
    if (this.mode !== 'inline' && !this.open) {
      return html`<button
        type="button"
        part="trigger"
        @click=${() => this.focus()}
      >
        ${this.localize.message('searchBoxOpen')}${this.shortcut ? html` <kbd>${this.shortcut}</kbd>` : nothing}
      </button>`;
    }
    if (
      this.mode === 'inline' &&
      this.expandable &&
      !this.expanded &&
      !this.value
    ) {
      return html`<button
        type="button"
        part="trigger"
        aria-label=${this.localize.message('searchBoxOpen')}
        @click=${() => this.focus()}
      >
        ⌕
      </button>`;
    }
    const overlay = this.mode !== 'inline';
    return html`<div class="root" data-state=${this.stateName}>
      ${
        overlay
          ? html`<div
              class="backdrop"
              @click=${() => {
                this.open = false;
              }}
            ></div>`
          : nothing
      }
      <div
        class="panel"
        part="panel"
        role=${overlay ? 'dialog' : 'search'}
        aria-label=${ifDefined(overlay ? this.localize.message('searchBoxLabel') : undefined)}
      >
        ${this.renderField()}
      </div>
    </div>`;
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('open') && this.open)
      this.menuOpen = this.mode === 'palette' || this.menuOpen;
    if (changed.has('provider') || changed.has('suggestions'))
      this.answers.clear();
  }
}

defineWarElement('search-box', WarSearchBox);
