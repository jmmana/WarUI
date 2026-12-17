import { SearchBoxBaseApi } from './search-box-base-api.js';
import type { WarSearchBoxSuggestion } from './search-box-types.js';
import { clear, submit } from './search-box-api.js';
import { items } from './search-box-suggestions.js';
import type { PropertyDeclarations } from 'lit';

/** Propiedades reactivas de consulta, sugerencias, filtros, ordenación, modo y red. */
export class SearchBoxBaseSearchProperties extends SearchBoxBaseApi {
  static override properties: PropertyDeclarations = {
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
  };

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
  }
}
