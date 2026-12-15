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
import type { BuilderView, WarSearchBoxCondition } from './builder.js';
import {
  abbreviate,
  datePresets,
  formatSuggestionAmount,
  formatSuggestionDate,
  parseDateWords,
  presetLabel,
  presetRange,
  pseudoLocalize,
  ScanDetector,
  systemClock,
  type MetaFormat,
  type WarSearchBoxClock,
  type WarSearchBoxDateFormat,
  type WarSearchBoxDateRange,
  type WarSearchBoxUnitSystem,
} from './extras.js';
import { searchBoxStyles } from './styles.js';
import { exportSearchBoxTokens, searchBoxTokenNames } from './tooling.js';
import {
  didYouMean,
  highlightParts,
  inlineCompletion,
  matchSuggestions,
  parseSuggestions,
  parseSynonyms,
  type Suggestion,
} from './suggest.js';
import { en as searchBoxEnglish } from '@warlockcode/warui-core/i18n/messages/search-box';
import { registerMessages } from '../../base/messages.js';

registerMessages('search-box', 'en', searchBoxEnglish);

export type { Suggestion } from './suggest.js';
export type WarSearchBoxSuggestion = Suggestion;
export type { WarSearchBoxCondition } from './builder.js';
export type {
  WarSearchBoxClock,
  WarSearchBoxDateFormat,
  WarSearchBoxDateRange,
  WarSearchBoxUnitSystem,
} from './extras.js';

/** A place or address returned by the host's geocoding service. */
export interface WarSearchBoxPlace extends Suggestion {
  parts?: Readonly<Record<string, string>>;
  lat?: number;
  lon?: number;
}

/** The part of the Web Speech recogniser that the box uses. */
export interface WarSearchBoxRecognizer {
  lang: string;
  start(): void;
  stop(): void;
  onresult: ((event: unknown) => void) | null;
  onerror: ((event: unknown) => void) | null;
  onend: (() => void) | null;
}

/** Snapshot returned by `getState()`. */
export interface WarSearchBoxState {
  value: string;
  normalized: string;
  state: string;
  open: boolean;
  activeIndex: number;
  options: string[];
  page: number | undefined;
  refinements: string[];
  dateRange: WarSearchBoxDateRange | undefined;
  composing: boolean;
  paused: boolean;
}

type SearchSource =
  | 'submit'
  | 'debounce'
  | 'select'
  | 'scan'
  | 'voice'
  | 'page'
  | 'history'
  | 'programmatic';

const symbols = ['●', '■', '▲', '◆', '★'];
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

/** The speech recogniser of this browser, when it has one. */
function browserRecognizer(): (() => WarSearchBoxRecognizer) | undefined {
  const scope = globalThis as unknown as Record<
    string,
    (new () => WarSearchBoxRecognizer) | undefined
  >;
  const Native = scope.SpeechRecognition ?? scope.webkitSpeechRecognition;
  return Native ? () => new Native() : undefined;
}

interface Entry {
  id: string;
  kind: 'suggestion' | 'recent' | 'popular' | 'saved' | 'manual';
  label: string;
  group?: string;
  detail?: string;
  ranges: Array<[number, number]>;
  suggestion?: Suggestion;
}

/**
 * A search field with suggestions, history, filters and in-page search.
 * @tag war-search-box
 * @fires war-input - The query changed. Detail: `{ value }`, plus `programmatic: true` when set from code.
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
 * @csspart hint - Minimum length hint.
 * @csspart sort - Sort selector.
 * @csspart scope - Scope selector.
 * @csspart find - In-page match counter.
 * @csspart trigger - Button that opens an overlay or collapsed box.
 * @csspart panel - Box around the field.
 * @csspart save-button - Saves the query.
 * @csspart voice-button - Starts and stops dictation.
 * @csspart image-button - Chooses a picture to search with.
 * @csspart image-preview - The chosen picture.
 * @csspart scan-button - Reads a code from a photo.
 * @csspart builder-button - Opens the query builder.
 * @csspart builder - Query builder panel.
 * @csspart follow-button - Follows the current search.
 * @csspart badge - Count of new results.
 * @csspart pager - Previous and next page controls.
 * @csspart chain - Refinement steps.
 * @csspart dates - Date quick choices.
 * @csspart tooltip - Tooltip of a tool button.
 * @csspart debug - State dump shown with `debug`.
 * @fires war-composition - Text composition started or ended. Detail: `{ active }`.
 * @fires war-page - The result page changed. Detail: `{ page }`.
 * @fires war-refine - The refinement chain changed. Detail: `{ chain }`.
 * @fires war-follow - A search was followed or unfollowed. Detail: `{ followed, query }`.
 * @fires war-manual - The typed address was used as it is. Detail: `{ value }`.
 * @fires war-date-range - The date range changed. Detail: `{ range }`.
 * @fires war-voice - Dictation started, ended or failed. Detail: `{ state, error }`.
 * @fires war-image - A picture was attached or cleared. Detail: `{ file }`.
 * @fires war-localechange - The language changed while shown. Detail: `{ locale, direction }`.
 * @fires war-keydown - A key of the key map was handled. Detail: `{ key, action }`.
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
    voice: { type: Boolean },
    recognizer: { attribute: false },
    page: { type: Number, reflect: true },
    refine: { type: Boolean },
    builder: {},
    followable: { type: Boolean },
    followed: { type: Boolean, reflect: true },
    newCount: { type: Number, attribute: 'new-count' },
    places: { attribute: false },
    dateParsing: { type: Boolean, attribute: 'date-parsing' },
    scan: { type: Boolean },
    imageSearch: { type: Boolean, attribute: 'image-search' },
    dateFormat: { attribute: 'date-format' },
    calendar: {},
    timeZone: { attribute: 'time-zone' },
    currency: {},
    unit: {},
    unitSystem: { attribute: 'unit-system' },
    sortSuggestions: { type: Boolean, attribute: 'sort-suggestions' },
    abbreviateAt: { type: Number, attribute: 'abbreviate-at' },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    writingMode: { attribute: 'writing-mode', reflect: true },
    theme: { reflect: true },
    palette: { reflect: true },
    motion: { reflect: true },
    tooltips: { type: Boolean },
    animated: { type: Boolean, reflect: true },
    testId: { attribute: 'test-id' },
    debug: { type: Boolean },
    clock: { attribute: false },
    paused: { state: true },
    listening: { state: true },
    chain: { state: true },
    builderOpen: { state: true },
    builderRows: { state: true },
    builderRender: { state: true },
    image: { state: true },
    pickedRange: { state: true },
    tip: { state: true },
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
  declare suggestions: string | readonly (string | WarSearchBoxSuggestion)[];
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
      ) => Promise<readonly (string | WarSearchBoxSuggestion)[]>)
    | undefined;
  /** Number of provider answers to cache. */
  declare cache: number;
  declare suggestionTemplate:
    ((suggestion: WarSearchBoxSuggestion) => unknown) | undefined;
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
  /** Shows a microphone button where the browser can recognise speech. */
  declare voice: boolean;
  /** Replaces the browser speech recogniser, for tests or another engine. */
  declare recognizer: (() => WarSearchBoxRecognizer) | undefined;
  /** Current result page; a new query goes back to 1. Unset turns paging off. */
  declare page: number | undefined;
  /** Each submit narrows the previous one and is listed as a step. */
  declare refine: boolean;
  /** Comma-separated field names that turn on the query builder. */
  declare builder: string;
  declare followable: boolean;
  declare followed: boolean;
  /** Number of new results of a followed search, as counted by the host. */
  declare newCount: number | undefined;
  /** Host geocoding service. The library contacts no service itself. */
  declare places:
    | ((
        query: string,
        signal: AbortSignal,
      ) => Promise<readonly WarSearchBoxPlace[]>)
    | undefined;
  declare dateParsing: boolean;
  /** Treats a fast burst of keys ending in Enter as a barcode scan. */
  declare scan: boolean;
  declare imageSearch: boolean;
  declare dateFormat: WarSearchBoxDateFormat;
  declare calendar: string;
  declare timeZone: string;
  declare currency: string;
  declare unit: string;
  declare unitSystem: WarSearchBoxUnitSystem;
  declare sortSuggestions: boolean;
  /** Longest label shown before it is shortened; 0 shows it whole. */
  declare abbreviateAt: number;
  declare pseudoLocale: boolean;
  declare writingMode: '' | 'vertical-rl' | 'vertical-lr';
  declare theme: '' | 'high-contrast';
  declare palette: '' | 'categorical' | 'sequential' | 'diverging';
  declare motion: 'auto' | 'reduce' | 'full';
  declare tooltips: boolean;
  /** Fades new suggestions in. */
  declare animated: boolean;
  /** Adds `data-testid` to the parts, prefixed with this text. */
  declare testId: string;
  declare debug: boolean;
  declare clock: WarSearchBoxClock;
  declare private paused: boolean;
  declare private listening: boolean;
  declare private chain: readonly string[];
  declare private builderOpen: boolean;
  declare private builderRows: readonly WarSearchBoxCondition[];
  declare private builderRender:
    ((view: BuilderView) => unknown) | 'failed' | undefined;
  declare private image: { file: File; url: string } | undefined;
  declare private pickedRange: WarSearchBoxDateRange | undefined;
  declare private tip: { text: string; part: string } | undefined;

  /** Every key the box answers to, for help screens. */
  static readonly keymap: readonly { key: string; action: string }[] = [
    { key: 'Enter', action: 'Search, or choose the active suggestion' },
    { key: 'Shift+Enter', action: 'Previous match when searching a region' },
    { key: 'ArrowDown', action: 'Open the list or move to the next item' },
    { key: 'ArrowUp', action: 'Move to the previous item' },
    { key: 'Alt+ArrowUp', action: 'Previous query from history' },
    { key: 'Alt+ArrowDown', action: 'Next query from history' },
    { key: 'Home', action: 'First suggestion, while one is active' },
    { key: 'End', action: 'Last suggestion, while one is active' },
    { key: 'Escape', action: 'Close the list, then clear, then close' },
    { key: 'Tab', action: 'Accept the inline completion' },
  ];

  private readonly scanner = new ScanDetector();
  private recognition: WarSearchBoxRecognizer | undefined;
  private lastSearched: string | undefined;
  private frozen: Entry[] | undefined;
  private readonly events: { type: string; detail: unknown; at: number }[] = [];
  private shownLocale = '';

  readonly internals: ElementInternals | undefined =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;

  private readonly localize = new LocalizeController(this);
  private readonly history = new QueryHistory();
  private timer: unknown;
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
    this.voice = false;
    this.recognizer = undefined;
    this.page = undefined;
    this.refine = false;
    this.builder = '';
    this.followable = false;
    this.followed = false;
    this.newCount = undefined;
    this.places = undefined;
    this.dateParsing = false;
    this.scan = false;
    this.imageSearch = false;
    this.dateFormat = 'medium';
    this.calendar = '';
    this.timeZone = '';
    this.currency = '';
    this.unit = '';
    this.unitSystem = '';
    this.sortSuggestions = false;
    this.abbreviateAt = 0;
    this.pseudoLocale = false;
    this.writingMode = '';
    this.theme = '';
    this.palette = '';
    this.motion = 'auto';
    this.tooltips = false;
    this.animated = false;
    this.testId = '';
    this.debug = false;
    this.clock = systemClock;
    this.paused = false;
    this.listening = false;
    this.chain = [];
    this.builderOpen = false;
    this.builderRows = [];
    this.builderRender = undefined;
    this.image = undefined;
    this.pickedRange = undefined;
    this.tip = undefined;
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
    if (typeof value !== 'string') return;
    this.setValue(value, true, true);
  }

  /** Runs a search now; returns false when the query is too short. */
  submit(): boolean {
    return this.runSearch('programmatic');
  }

  /** Goes to a result page of the current query. */
  setPage(page: number): void {
    if (!Number.isInteger(page) || page < 1 || page === this.page) return;
    this.page = page;
    this.status = this.msg('searchBoxPage', { page });
    this.emit('page', { page });
    this.runSearch('page');
  }

  /** Earlier steps of a refined search, oldest first. */
  get refinements(): string[] {
    return [...this.chain];
  }

  /** Removes a refinement step and every step after it. */
  clearRefinements(from = 0): void {
    this.chain = this.chain.slice(0, from);
    this.emit('refine', { chain: this.refinements });
    this.syncFind();
  }

  /** Conditions of the current query, as plain data. */
  get conditions(): ReturnType<typeof parseOperators> {
    return parseOperators(this.normalizedValue);
  }

  /** The chosen date range, or the one named in the query. */
  get dateRange(): WarSearchBoxDateRange | undefined {
    if (!this.dateParsing) return undefined;
    return (
      this.pickedRange ??
      parseDateWords(this.value, this.localize.locale, this.clock.now())
    );
  }

  /** Forgets recent searches, the session history and cached answers. */
  clearHistory(): void {
    this.recentStore?.clear();
    this.history.clear();
    this.answers.clear();
    this.requestUpdate();
  }

  /** Stops applying new suggestions until `resume()`. */
  pause(): void {
    this.frozen = this.entries;
    this.paused = true;
  }

  resume(): void {
    this.frozen = undefined;
    this.paused = false;
  }

  /** Snapshot of what the box is doing, for tests and debugging. */
  getState(): WarSearchBoxState {
    return {
      value: this.value,
      normalized: this.normalizedValue,
      state: this.stateName,
      open: this.menuOpen,
      activeIndex: this.activeIndex,
      options: this.entries.map((entry) => entry.label),
      page: this.page,
      refinements: this.refinements,
      dateRange: this.dateRange,
      composing: this.composing,
      paused: this.paused,
    };
  }

  /** The last 50 events the box sent, newest last. Kept in memory only. */
  get eventLog(): readonly { type: string; detail: unknown; at: number }[] {
    return [...this.events];
  }

  /** Configuration problems in plain language; empty when healthy. */
  diagnostics(): string[] {
    const found: string[] = [];
    if (this.minLength < 0) found.push('min-length must not be negative.');
    if (this.maxSuggestions < 1)
      found.push('max-suggestions below 1 shows no suggestion.');
    if (this.provider && this.places)
      found.push('places replaces provider; set only one of them.');
    if (this.currency && !/^[A-Za-z]{3}$/.test(this.currency))
      found.push('currency must be a three-letter code.');
    if (this.timeZone) {
      try {
        new Intl.DateTimeFormat('en', { timeZone: this.timeZone });
      } catch {
        found.push(`time-zone "${this.timeZone}" is not valid.`);
      }
    }
    return found;
  }

  /** The design tokens in use here, as CSS text. */
  exportTokens(): string {
    const style = this.ownerDocument.defaultView?.getComputedStyle(this);
    return exportSearchBoxTokens(
      Object.fromEntries(
        searchBoxTokenNames.map((name) => [
          name,
          style?.getPropertyValue(`--war-search-box-${name}`).trim() ?? '',
        ]),
      ),
    );
  }

  /** Removes the box and releases listeners, timers and object URLs. */
  destroy(): void {
    this.remove();
  }

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    this.events.push({ type: `war-${name}`, detail, at: this.clock.now() });
    if (this.events.length > 50) this.events.shift();
    return super.emit(name, detail, options);
  }

  private msg(
    key: string,
    values?: Parameters<LocalizeController['message']>[1],
  ): string {
    const text = this.localize.message(key, values);
    return this.pseudoLocale ? pseudoLocalize(text) : text;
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

  private setValue(value: string, notify: boolean, programmatic = false): void {
    this.value = value;
    this.activeIndex = -1;
    this.pickedRange = undefined;
    if (notify)
      this.emit('input', { value, ...(programmatic && { programmatic }) });
    this.afterQueryChange();
  }

  private afterQueryChange(): void {
    this.syncFind();
    this.requestSuggestions();
    if (this.debounce > 0 && !this.composing) {
      this.clock.clearTimeout(this.timer);
      this.timer = this.clock.setTimeout(
        () => this.runSearch('debounce'),
        this.debounce,
      );
    }
    if (
      this.minLength > 0 &&
      this.value &&
      this.normalizedValue.length < this.minLength
    )
      this.status = this.msg('searchBoxMinHint', {
        min: this.minLength,
      });
  }

  private runSearch(source: SearchSource): boolean {
    const normalized = this.normalizedValue;
    if (
      normalized.length < this.minLength ||
      (this.minLength > 0 && !normalized)
    )
      return false;
    if (this.page !== undefined && source !== 'history') {
      if (
        this.lastSearched !== undefined &&
        normalized !== this.lastSearched &&
        source !== 'page'
      ) {
        this.page = 1;
        this.emit('page', { page: 1 });
      }
    }
    this.lastSearched = normalized;
    if (source !== 'debounce') {
      this.clock.clearTimeout(this.timer);
      this.history.push(normalized);
      if (normalized) this.recentStore?.add(normalized);
      this.menuOpen = false;
    }
    if (this.syncUrl && source !== 'history')
      this.writeUrl(normalized, source !== 'debounce');
    this.emit('search', {
      value: this.value,
      normalized,
      terms: splitTerms(normalized),
      parsed: parseOperators(normalized),
      scope: this.scope,
      source,
      page: this.page,
      chain: this.refinements,
      dateRange: this.dateRange,
    });
    if (this.refine && source === 'submit' && normalized) {
      this.chain = [
        ...this.chain.filter((step) => step !== normalized),
        normalized,
      ];
      this.value = '';
      this.emit('refine', { chain: this.refinements });
      this.syncFind();
    }
    return true;
  }

  private writeUrl(query: string, push: boolean): void {
    const url = new URL(this.ownerDocument.location.href);
    if (query) url.searchParams.set(this.syncUrl, query);
    else url.searchParams.delete(this.syncUrl);
    const page = `${this.syncUrl}-page`;
    if (this.page !== undefined && this.page > 1)
      url.searchParams.set(page, String(this.page));
    else url.searchParams.delete(page);
    const history = this.ownerDocument.defaultView?.history;
    // With paging, each search is a history entry so that Back keeps the page.
    if (
      push &&
      this.page !== undefined &&
      url.href !== this.ownerDocument.location.href
    )
      history?.pushState(null, '', url);
    else history?.replaceState(null, '', url);
  }

  private readUrl(): void {
    const params = new URL(this.ownerDocument.location.href).searchParams;
    const query = params.get(this.syncUrl) ?? '';
    if (this.page !== undefined)
      this.page = Number(params.get(`${this.syncUrl}-page`)) || 1;
    this.value = query;
  }

  private readonly handlePop = (): void => {
    if (!this.syncUrl || this.page === undefined) return;
    this.readUrl();
    this.emit('page', { page: this.page });
    this.runSearch('history');
  };

  // ---- Suggestions ------------------------------------------------------

  private get items(): Suggestion[] {
    return this.fetched
      ? [...this.fetched]
      : parseSuggestions(this.suggestions);
  }

  private get entries(): Entry[] {
    if (this.frozen) return this.frozen;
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
      if (this.sortSuggestions) {
        const collator = new Intl.Collator(this.localize.locale, {
          numeric: true,
          sensitivity: 'base',
        });
        pool.sort((a, b) => collator.compare(a.item.label, b.item.label));
      }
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
      if (this.places)
        entries.push({
          id: '',
          kind: 'manual',
          label: this.msg('searchBoxManual', { value: this.value }),
          ranges: [],
        });
    }
    return entries.map((entry, index) => ({ ...entry, id: `option-${index}` }));
  }

  private requestSuggestions(): void {
    const provider = this.places ?? this.provider;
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
            : this.msg('searchBoxError');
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
    if (entry.kind === 'manual') {
      this.emit('manual', { value: this.value });
      this.setMenu(false);
      this.runSearch('select');
      return;
    }
    this.setValue(entry.suggestion?.value ?? entry.label, true);
    this.status = this.msg('searchBoxSelected', {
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
        [...this.chain, this.normalizedValue].join(' ').trim(),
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
    const mapped = `${event.altKey ? 'Alt+' : event.shiftKey ? 'Shift+' : ''}${event.key}`;
    const known = WarSearchBox.keymap.find((item) => item.key === mapped);
    if (known) this.emit('keydown', { key: known.key, action: known.action });
    if (this.scan) {
      if (event.key.length === 1) this.scanner.key(this.clock.now());
      else if (event.key === 'Enter' && this.scanner.finish(this.clock.now())) {
        event.preventDefault();
        this.status = this.msg('searchBoxScanned', { value: this.value });
        this.setMenu(false);
        this.runSearch('scan');
        return;
      }
    }
    if (event.key === 'Escape' && this.tip) {
      event.preventDefault();
      this.tip = undefined;
      return;
    }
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
      this.status = this.msg('searchBoxSuggestionCount', {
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
    const view = doc.defaultView;
    view?.addEventListener('popstate', this.handlePop);
    this.disposables.add(() => {
      doc.removeEventListener('keydown', this.handleShortcut);
      view?.removeEventListener('popstate', this.handlePop);
      this.stopVoice();
      this.releaseImage();
      this.clock.clearTimeout(this.timer);
      this.controller?.abort();
      clearFind(doc);
    });
    if (this.syncUrl && !this.value) {
      const initial = new URL(doc.location.href).searchParams.get(this.syncUrl);
      if (initial) this.value = initial;
      const page = Number(
        new URL(doc.location.href).searchParams.get(`${this.syncUrl}-page`),
      );
      if (this.page !== undefined && page > 1) this.page = page;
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
    this.toggleAttribute('data-open', this.menuOpen);
    this.toggleAttribute('data-disabled', this.disabled);
    this.syncStates();
    this.syncTestIds();
    const locale = this.localize.locale;
    if (this.shownLocale && locale !== this.shownLocale) {
      this.answers.clear();
      this.emit('localechange', {
        locale,
        direction: this.localize.direction,
      });
    }
    this.shownLocale = locale;
  }

  /** Mirrors the state into `:state()` where the browser supports it. */
  private syncStates(): void {
    const states = this.internals?.states;
    if (!states) return;
    const wanted: Record<string, boolean> = {
      focused: this.focused,
      open: this.menuOpen,
      busy: this.loading || this.fetching,
      invalid: !!(this.error || this.fetchError),
      filled: !!this.value,
      empty: this.stateName === 'empty',
      listening: this.listening,
    };
    for (const [name, on] of Object.entries(wanted)) {
      if (on) states.add(name);
      else states.delete(name);
    }
  }

  private syncTestIds(): void {
    for (const node of this.renderRoot.querySelectorAll('[part]')) {
      if (this.testId)
        node.setAttribute(
          'data-testid',
          `${this.testId}-${node.getAttribute('part')}`,
        );
      else node.removeAttribute('data-testid');
    }
  }

  // ---- Voice, image and code input ------------------------------------

  private toggleVoice(): void {
    if (this.listening) {
      this.stopVoice();
      return;
    }
    const create = this.recognizer ?? browserRecognizer();
    if (!create) return;
    const recognition = create();
    this.recognition = recognition;
    recognition.lang = this.localize.locale;
    recognition.onresult = (event) => {
      const results = (event as { results?: [[{ transcript?: string }]] })
        .results;
      const text = results?.[0]?.[0]?.transcript?.trim();
      if (!text) return;
      this.setValue(text, true);
      this.runSearch('voice');
    };
    recognition.onerror = (event) => {
      const error = (event as { error?: string }).error ?? 'unknown';
      this.status = this.msg('searchBoxVoiceError', { error });
      this.emit('voice', { state: 'error', error });
    };
    recognition.onend = () => {
      this.listening = false;
      this.emit('voice', { state: 'ended' });
    };
    try {
      recognition.start();
    } catch (error) {
      recognition.onerror({ error: String(error) });
      return;
    }
    this.listening = true;
    this.status = this.msg('searchBoxListening');
    this.emit('voice', { state: 'listening' });
  }

  private stopVoice(): void {
    const recognition = this.recognition;
    this.recognition = undefined;
    if (!recognition) return;
    if (this.listening) recognition.stop();
    this.listening = false;
  }

  private releaseImage(): void {
    if (this.image) URL.revokeObjectURL(this.image.url);
    this.image = undefined;
  }

  /** Attaches a picture and hands it to the host through `war-image`. */
  attachImage(file: File): boolean {
    if (!file.type.startsWith('image/') || file.size > MAX_IMAGE_BYTES) {
      this.status = this.msg('searchBoxImageRejected');
      return false;
    }
    this.releaseImage();
    this.image = { file, url: URL.createObjectURL(file) };
    this.status = this.msg('searchBoxImageAttached', { name: file.name });
    this.emit('image', { file });
    return true;
  }

  clearImage(): void {
    if (!this.image) return;
    this.releaseImage();
    this.emit('image', { file: null });
  }

  /** Reads a barcode from a picture where `BarcodeDetector` exists. */
  async scanImage(source: ImageBitmapSource): Promise<string | undefined> {
    const Detector = (
      globalThis as unknown as {
        BarcodeDetector?: new () => {
          detect(image: ImageBitmapSource): Promise<{ rawValue: string }[]>;
        };
      }
    ).BarcodeDetector;
    if (!Detector) return undefined;
    try {
      const code = (await new Detector().detect(source))[0]?.rawValue;
      if (!code) return undefined;
      this.setValue(code, true);
      this.status = this.msg('searchBoxScanned', { value: code });
      this.runSearch('scan');
      return code;
    } catch {
      return undefined;
    }
  }

  // ---- Query builder and dates ------------------------------------------

  private async toggleBuilder(): Promise<void> {
    this.builderOpen = !this.builderOpen;
    if (!this.builderOpen) return;
    try {
      const module = await import('./builder.js');
      const rows = module.queryToConditions(this.value);
      this.builderRows = rows.length
        ? rows
        : [{ field: '', operator: 'is', value: '' }];
      this.builderRender = (view) => module.renderBuilder(view);
      this.builderQuery = module.conditionsToQuery;
    } catch {
      this.builderRender = 'failed';
    }
  }

  private builderQuery: (rows: readonly WarSearchBoxCondition[]) => string =
    () => this.value;

  private renderBuilderPanel() {
    if (!this.builderOpen) return nothing;
    if (this.builderRender === 'failed')
      return html`<div class="hint" role="alert">
        ${this.msg('searchBoxLoadFailed')}
      </div>`;
    if (!this.builderRender)
      return html`<div class="hint" role="status">
        ${this.msg('searchBoxLoading')}
      </div>`;
    return this.builderRender({
      fields: parseList(this.builder),
      rows: this.builderRows,
      query: this.value,
      message: (key) => this.msg(key),
      change: (rows) => {
        this.builderRows = rows;
        this.setValue(this.builderQuery(rows), true);
      },
    });
  }

  private setRange(range: WarSearchBoxDateRange): void {
    if (!range.from || !range.to) return;
    this.pickedRange =
      range.from <= range.to ? range : { from: range.to, to: range.from };
    this.status = this.msg('searchBoxDateRange', { ...this.pickedRange });
    this.emit('date-range', { range: this.pickedRange });
  }

  private renderDates() {
    if (!this.dateParsing) return nothing;
    const range = this.dateRange;
    const locale = this.localize.locale;
    const field = (key: 'from' | 'to') =>
      html`<input
        type="date"
        aria-label=${this.msg(key === 'from' ? 'searchBoxDateFrom' : 'searchBoxDateTo')}
        .value=${live(range?.[key] ?? '')}
        @change=${(event: Event) => {
          const value = (event.currentTarget as HTMLInputElement).value;
          this.setRange({
            from: range?.from ?? value,
            to: range?.to ?? value,
            [key]: value,
          });
        }}
      />`;
    return html`<div class="meta" part="dates">
      ${datePresets.map(
        (preset) =>
          html`<button
            type="button"
            class="preset"
            @click=${() => this.setRange(presetRange(preset, this.clock.now()))}
          >
            ${presetLabel(preset, locale)}
          </button>`,
      )}
      ${field('from')} ${field('to')}
      ${range ? html`<output>${range.from} – ${range.to}</output>` : nothing}
    </div>`;
  }

  // ---- Extra regions ------------------------------------------------------

  private renderExtras() {
    const parts = [];
    if (this.chain.length)
      parts.push(
        html`<ol class="chips" part="chain">
          ${this.chain.map(
            (step, index) =>
              html`<li class="chip">
                ${step}<button
                  type="button"
                  aria-label=${this.msg('searchBoxRemoveStep', { step })}
                  @click=${() => this.clearRefinements(index)}
                >
                  ×
                </button>
              </li>`,
          )}
        </ol>`,
      );
    if (this.image)
      parts.push(
        html`<div class="meta">
          <img
            part="image-preview"
            src=${this.image.url}
            alt=${this.image.file.name}
          />
          <span>${this.image.file.name}</span>
          <button
            type="button"
            aria-label=${this.msg('searchBoxImageClear')}
            @click=${() => this.clearImage()}
          >
            ×
          </button>
        </div>`,
      );
    if (this.page !== undefined)
      parts.push(
        html`<div class="meta" part="pager">
          <button
            type="button"
            aria-label=${this.msg('searchBoxPagePrevious')}
            ?disabled=${this.page <= 1}
            @click=${() => this.setPage((this.page ?? 1) - 1)}
          >
            ‹
          </button>
          <span>${this.msg('searchBoxPage', { page: this.page })}</span>
          <button
            type="button"
            aria-label=${this.msg('searchBoxPageNext')}
            @click=${() => this.setPage((this.page ?? 1) + 1)}
          >
            ›
          </button>
        </div>`,
      );
    if (this.debug)
      parts.push(
        html`<pre part="debug">
${JSON.stringify(this.getState(), null, 1)}</pre>`,
      );
    return [this.renderBuilderPanel(), this.renderDates(), ...parts];
  }

  private readonly showTip = (event: Event): void => {
    const button = event.currentTarget as HTMLElement;
    if (!this.tooltips) return;
    this.tip = {
      text: button.getAttribute('aria-label') ?? '',
      part: button.getAttribute('part') ?? '',
    };
  };

  private readonly hideTip = (): void => {
    this.tip = undefined;
  };

  private tool(
    part: string,
    label: string,
    symbol: string,
    run: () => void,
    pressed?: boolean,
  ) {
    return html`<span class="tool">
      <button
        type="button"
        part=${part}
        aria-label=${label}
        aria-pressed=${ifDefined(pressed === undefined ? undefined : String(pressed))}
        ?disabled=${this.disabled}
        @focus=${this.showTip}
        @blur=${this.hideTip}
        @mouseenter=${this.showTip}
        @keydown=${(event: KeyboardEvent) => {
          if (event.key === 'Escape') this.hideTip();
        }}
        @click=${run}
      >
        ${symbol}
      </button>
      ${
        this.tip?.part === part
          ? html`<span class="tooltip" part="tooltip" role="tooltip"
              >${this.tip.text}</span
            >`
          : nothing
      }
    </span>`;
  }

  private renderTools() {
    const pick = (use: (file: File) => void) => (event: Event) => {
      const input = event.currentTarget as HTMLInputElement;
      const file = input.files?.[0];
      if (file) use(file);
      input.value = '';
    };
    const open = (id: string) => () =>
      this.renderRoot.querySelector<HTMLInputElement>(`#${id}`)?.click();
    const detector = 'BarcodeDetector' in globalThis;
    return [
      this.voice && (this.recognizer ?? browserRecognizer())
        ? this.tool(
            'voice-button',
            this.msg(this.listening ? 'searchBoxVoiceStop' : 'searchBoxVoice'),
            this.listening ? '■' : '🎤',
            () => this.toggleVoice(),
            this.listening,
          )
        : nothing,
      this.imageSearch
        ? html`${this.tool('image-button', this.msg('searchBoxImage'), '🖼', open('image-file'))}<input
              id="image-file"
              type="file"
              accept="image/*"
              hidden
              @change=${pick((file) => this.attachImage(file))}
            />`
        : nothing,
      this.scan && detector
        ? html`${this.tool('scan-button', this.msg('searchBoxScan'), '▥', open('scan-file'))}<input
              id="scan-file"
              type="file"
              accept="image/*"
              capture="environment"
              hidden
              @change=${pick((file) => void this.scanImage(file))}
            />`
        : nothing,
      this.builder
        ? this.tool(
            'builder-button',
            this.msg('searchBoxBuilder'),
            '☰',
            () => void this.toggleBuilder(),
            this.builderOpen,
          )
        : nothing,
      this.followable && this.value
        ? this.tool(
            'follow-button',
            this.msg('searchBoxFollow'),
            this.followed ? '🔔' : '🔕',
            () => {
              this.followed = !this.followed;
              this.emit('follow', {
                followed: this.followed,
                query: this.normalizedValue,
              });
            },
            this.followed,
          )
        : nothing,
      this.followed && this.newCount
        ? html`<span class="badge" part="badge" role="status"
            >${this.msg('searchBoxNew', { count: this.newCount })}</span
          >`
        : nothing,
    ];
  }

  private renderMetaValues(suggestion: Suggestion) {
    const options: MetaFormat = {
      locale: this.localize.locale,
      dateFormat: this.dateFormat,
      calendar: this.calendar,
      timeZone: this.timeZone,
      currency: this.currency,
      unit: this.unit,
      unitSystem: this.unitSystem,
      now: this.clock.now(),
    };
    const values = [
      suggestion.date === undefined
        ? ''
        : formatSuggestionDate(suggestion.date, options),
      suggestion.amount === undefined
        ? ''
        : formatSuggestionAmount(suggestion.amount, options),
    ].filter(Boolean);
    return values.length
      ? html`<span class="detail value">${values.join(' · ')}</span>`
      : nothing;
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
        ${this.msg('searchBoxLoading')}
      </li>`;
    else if (!entries.length) {
      // Without any source of suggestions an empty list would only hide the
      // date, builder and refinement controls under it.
      const source =
        this.provider || this.places || parseSuggestions(this.suggestions)[0];
      const panels = this.dateParsing || this.refine || this.builder;
      if (!this.value || (panels && !source)) return nothing;
      body = html`<li class="state" role="status">
        ${this.emptyText || this.msg('searchBoxEmpty')}
      </li>`;
    } else {
      let group: string | undefined;
      let kind: Entry['kind'] | undefined;
      const groups = [...new Set(entries.map((entry) => entry.group ?? ''))];
      body = entries.map((entry, index) => {
        const heading =
          entry.group !== group || entry.kind !== kind
            ? (entry.group ??
              (entry.kind === 'suggestion' || entry.kind === 'manual'
                ? ''
                : this.kindLabel(entry.kind)))
            : '';
        group = entry.group;
        kind = entry.kind;
        const slot = groups.indexOf(entry.group ?? '') % symbols.length;
        const marker =
          this.palette && entry.group
            ? html`<span class="marker" data-slot=${slot} aria-hidden="true"
                >${symbols[slot]}</span
              >`
            : nothing;
        return html`${heading ? html`<li class="group" part="group" role="presentation">${marker}${heading}</li>` : nothing}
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
            ${entry.suggestion ? this.renderMetaValues(entry.suggestion) : nothing}
            ${
              entry.kind === 'recent'
                ? html`<button
                    type="button"
                    class="remove"
                    aria-label=${this.msg('searchBoxRemoveRecent', { item: entry.label })}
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
      aria-label=${this.msg('searchBoxLabel')}
    >
      ${body}
    </ul>`;
  }

  private kindLabel(kind: Entry['kind']): string {
    if (kind === 'recent') return this.msg('searchBoxRecent');
    if (kind === 'saved') return this.msg('searchBoxSaved');
    return this.msg('searchBoxPopular');
  }

  private renderLabel(entry: Entry) {
    if (entry.suggestion && this.suggestionTemplate)
      return this.suggestionTemplate(entry.suggestion);
    const label = abbreviate(
      entry.label,
      this.abbreviateAt,
      this.localize.locale,
    );
    if (this.noHighlight || !entry.ranges.length || label !== entry.label)
      return label;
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
          ${this.msg('searchBoxMinHint', { min: this.minLength })}
        </div>`,
      );
    if (count !== undefined && query) {
      const formatted = this.msg('searchBoxResults', { count });
      parts.push(
        count > 0
          ? html`<div class="summary" part="summary">
              ${this.msg('searchBoxSummary', { results: formatted, query })}
            </div>`
          : html`<div class="summary" part="summary" role="status">
              ${this.msg('searchBoxNoResults', { query })}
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
                  aria-label=${this.msg('searchBoxRemoveFilter', { filter })}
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
          <label class="sr" for="sort">${this.msg('searchBoxSort')}</label>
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
      ${this.msg('searchBoxDidYouMean', { suggestion })}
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
      <span>${this.msg('searchBoxFindCount', { current, total })}</span>
      <button
        type="button"
        aria-label=${this.msg('searchBoxFindPrevious')}
        ?disabled=${!total}
        @click=${() => this.stepFind(-1)}
      >
        ↑
      </button>
      <button
        type="button"
        aria-label=${this.msg('searchBoxFindNext')}
        ?disabled=${!total}
        @click=${() => this.stepFind(1)}
      >
        ↓
      </button>
    </div>`;
  }

  private renderField() {
    const name =
      this.accessibleName || (this.label ? '' : this.msg('searchBoxLabel'));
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
                aria-label=${this.msg('searchBoxScope')}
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
              this.clock.clearTimeout(this.timer);
              this.emit('composition', { active: true });
            }}
            @compositionend=${(event: Event) => {
              this.composing = false;
              this.emit('composition', { active: false });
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
              this.pickedRange = undefined;
              this.emit('input', { value: this.value });
              if (!this.composing) this.afterQueryChange();
            }}
            @keydown=${this.handleKey}
          />
        </div>
        ${this.loading || this.fetching ? html`<span class="busy" role="status" aria-label=${this.msg('searchBoxLoading')}></span>` : nothing}
        ${
          this.value && !this.disabled
            ? html`<button
                type="button"
                part="clear-button"
                aria-label=${this.clearLabel || this.msg('searchBoxClear')}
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
                aria-label=${this.msg('searchBoxSave')}
                @click=${() => {
                  this.savedStore?.add(this.normalizedValue);
                  this.status = this.msg('searchBoxSavedAdded');
                }}
              >
                ★
              </button>`
            : nothing
        }
        ${this.renderTools()}
        ${
          this.submitButton
            ? html`<button
                type="submit"
                part="submit-button"
                ?disabled=${this.disabled}
                aria-label=${this.msg('searchBoxSubmit')}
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
      ${this.renderExtras()}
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
        ${this.msg('searchBoxOpen')}${this.shortcut ? html` <kbd>${this.shortcut}</kbd>` : nothing}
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
        aria-label=${this.msg('searchBoxOpen')}
        @click=${() => this.focus()}
      >
        ⌕
      </button>`;
    }
    const overlay = this.mode !== 'inline';
    return html`<div
      class="root"
      data-state=${this.stateName}
      @dragover=${(event: DragEvent) => {
        if (this.imageSearch) event.preventDefault();
      }}
      @drop=${(event: DragEvent) => {
        const file = event.dataTransfer?.files[0];
        if (!this.imageSearch || !file) return;
        event.preventDefault();
        this.attachImage(file);
      }}
      @mouseleave=${this.hideTip}
    >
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
        aria-label=${ifDefined(overlay ? this.msg('searchBoxLabel') : undefined)}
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
