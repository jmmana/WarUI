import type { AsyncMessages,Page } from '@warlockcode/warui-core/listbox/async-source';
import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import type { PropertyDeclarations } from 'lit';
import { AutocompleteBaseWillUpdate } from './autocomplete-base-will-update.js';
import type { AutoCompleteCacheAdapter,AutoCompleteCacheStore } from './autocomplete-cache.js';
import type { AutoCompleteGroupContext,AutoCompleteOptionContext } from './autocomplete-templates.js';

export class AutocompletePropsOptionsCacheGroups extends AutocompleteBaseWillUpdate {
  static override properties: PropertyDeclarations = {
    options: { attribute: false },
    value: { reflect: true },
    placeholder: { reflect: true },
    label: { reflect: true },
    name: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    clearable: { type: Boolean, reflect: true },
    allowCustom: { type: Boolean, attribute: 'allow-custom', reflect: true },
    escapeBehavior: { attribute: 'escape-behavior' },
    blurBehavior: { attribute: 'blur-behavior' },
    groupOrder: { attribute: false },
    groupItemSort: { attribute: false },
    groupLabel: { attribute: false },
    fallbackGroupLabel: { attribute: 'fallback-group-label' },
    hideFallbackGroup: { type: Boolean, attribute: 'hide-fallback-group' },
    knownGroups: { attribute: false },
    emptyGroupMode: { attribute: 'empty-group-mode' },
    collapsibleGroups: { type: Boolean, attribute: 'collapsible-groups' },
    collapsedGroups: { attribute: false },
    persistGroupState: { type: Boolean, attribute: 'persist-group-state' },
    optionTemplate: { attribute: false },
    optionTemplates: { attribute: false },
    templateKeyField: { attribute: 'template-key-field' },
    selectOptionTemplate: { attribute: false },
    groupHeaderTemplate: { attribute: false },
    noResultsTemplate: { attribute: false },
    stickyGroupHeaders: {
      type: Boolean,
      attribute: 'sticky-group-headers',
      reflect: true,
    },
    selectedIndicator: { type: Boolean, attribute: 'selected-indicator' },
    avatarField: { attribute: 'avatar-field' },
    avatarShape: { attribute: 'avatar-shape' },
    cacheAdapter: { attribute: false },
    cacheNamespace: { attribute: 'cache-namespace' },
    localRefinement: { type: Boolean, attribute: 'local-refinement' },
    dedupeInFlight: { type: Boolean, attribute: 'dedupe-in-flight' },
    prefetchOnFocus: { type: Boolean, attribute: 'prefetch-on-focus' },
    prefetchOnHover: { type: Boolean, attribute: 'prefetch-on-hover' },
    prefetchQuery: { attribute: 'prefetch-query' },
    announcements: { attribute: false },
    isOffline: { attribute: false },
    offlineText: { attribute: 'offline-text' },
    filterSide: { attribute: 'filter-side' },
    filterPredicate: { attribute: false },
    trackBy: { attribute: false },
    loadingTemplate: { attribute: false },
    emptyTemplate: { attribute: false },
    errorTemplate: { attribute: false },
    textAccessor: { attribute: false },
    valueAccessor: { attribute: false },
    itemToString: { attribute: false },
    inputValue: { attribute: 'input-value', noAccessor: true },
    textField: { attribute: 'text-field' },
    valueField: { attribute: 'value-field' },
    descriptionField: { attribute: 'description-field' },
    disabledField: { attribute: 'disabled-field' },
    minLength: { type: Number, attribute: 'min-length' },
    match: { reflect: true },
    ignoreDiacritics: { type: Boolean, attribute: 'ignore-diacritics' },
    autoHighlight: { type: Boolean, attribute: 'auto-highlight' },
    noResultsText: { attribute: 'no-results-text' },
  };

  declare options: readonly unknown[];

  declare value: string;

  declare placeholder: string;

  declare label: string;

  declare name: string;

  declare disabled: boolean;

  declare readonly: boolean;

  declare required: boolean;

  declare clearable: boolean;

  declare allowCustom: boolean;

  declare textField: string | undefined;

  declare valueField: string | undefined;

  declare descriptionField: string | undefined;

  declare disabledField: string | undefined;

  declare minLength: number;

  declare match: import('@warlockcode/warui-core').SearchStrategy;

  declare ignoreDiacritics: boolean;

  declare autoHighlight: boolean;

  declare noResultsText: string;

  declare escapeBehavior: 'close-only' | 'revert' | 'clear';

  declare blurBehavior: 'revert' | 'keep' | 'commit' | 'clear';

  /** Reads the option text with a function (`textField` also accepts nested paths such as `owner.name`). */
  declare textAccessor: ((item: unknown, index: number) => unknown) | undefined;

  declare valueAccessor:
    ((item: unknown, index: number) => unknown) | undefined;

  /** Text of any item (mixed primitives, objects); wins when the item has no text field. */
  declare itemToString: ((item: unknown) => string) | undefined;

  /** `client` filters in the component (default for static options); `server` trusts the source. */
  declare filterSide: 'client' | 'server' | undefined;

  /** Client-mode predicate on the raw item; overrides the text matching. */
  declare filterPredicate:
    ((item: unknown, query: string) => boolean) | undefined;

  /** Identity of an item; keeps the active option stable across live updates. */
  declare trackBy: ((item: unknown) => unknown) | undefined;

  declare loadingTemplate: (() => unknown) | undefined;

  declare emptyTemplate: ((query: string) => unknown) | undefined;

  declare errorTemplate:
    ((error: unknown, retry: () => void) => unknown) | undefined;

  /** Storage backend of the cache (memory by default; see `autoCompleteStorageAdapter`). */
  declare cacheAdapter: AutoCompleteCacheAdapter<Page<unknown>> | undefined;

  /** Instances with the same namespace share one cache. */
  declare cacheNamespace: string | undefined;

  /** Narrow complete results locally when the query only grows (skips the request). */
  declare localRefinement: boolean;

  /** Identical in-flight queries share one request (default on). */
  declare dedupeInFlight: boolean;

  declare prefetchOnFocus: boolean;

  declare prefetchOnHover: boolean;

  /** Query prefetched on focus/hover (needs `cache`). */
  declare prefetchQuery: string;

  /** Live-region control: `enabled: false` silences it, `messages` localises the async texts. */
  declare announcements:
    { enabled?: boolean; messages?: Partial<AsyncMessages> } | undefined;

  declare isOffline: (() => boolean) | undefined;

  declare offlineText: string;

  private cacheStore: AutoCompleteCacheStore<Page<unknown>> | undefined;

  /** Replaces the row content; the component keeps the row, ARIA and keyboard. */
  declare optionTemplate:
    ((ctx: AutoCompleteOptionContext) => unknown) | undefined;

  /** Templates by type (`templateKeyField` or `selectOptionTemplate` picks the key). */
  declare optionTemplates:
    | Readonly<Record<string, (ctx: AutoCompleteOptionContext) => unknown>>
    | undefined;

  declare templateKeyField: string | undefined;

  declare selectOptionTemplate: ((item: unknown) => string) | undefined;

  declare groupHeaderTemplate:
    ((ctx: AutoCompleteGroupContext) => unknown) | undefined;

  /** Alias of `emptyTemplate` with the same query context. */
  declare noResultsTemplate: ((query: string) => unknown) | undefined;

  declare stickyGroupHeaders: boolean;

  declare selectedIndicator: boolean;

  /** Item field with the avatar image URL; initials show when it is empty or fails. */
  declare avatarField: string | undefined;

  declare avatarShape: 'circle' | 'square';

  /** Explicit group key order, or a comparator; unlisted groups follow. */
  declare groupOrder:
    readonly string[] | ((a: string, b: string) => number) | undefined;

  /** Sort inside each group. */
  declare groupItemSort:
    ((a: OptionItem<unknown>, b: OptionItem<unknown>) => number) | undefined;

  declare groupLabel: ((key: string) => string) | undefined;

  declare fallbackGroupLabel: string;

  declare hideFallbackGroup: boolean;

  /** Groups that always get a header, even without matches (see `emptyGroupMode`). */
  declare knownGroups: readonly string[] | undefined;

  declare emptyGroupMode: 'hide' | 'show';

  declare collapsibleGroups: boolean;

  /** Group keys collapsed at start: an array, or `'all'`. */
  declare collapsedGroups: readonly string[] | 'all' | undefined;

  /** Keep the collapse state in localStorage under `stateKey`. */
  declare persistGroupState: boolean;

  constructor() {
    super();
    this.options = [];
    this.value = '';
    this.placeholder = '';
    this.label = '';
    this.name = '';
    this.disabled = false;
    this.readonly = false;
    this.required = false;
    this.clearable = false;
    this.allowCustom = false;
    this.minLength = 0;
    this.match = 'substring';
    this.ignoreDiacritics = false;
    this.autoHighlight = false;
    this.noResultsText = 'No results';
    this.escapeBehavior = 'close-only';
    this.blurBehavior = 'revert';
    this.localRefinement = false;
    this.dedupeInFlight = true;
    this.prefetchOnFocus = false;
    this.prefetchOnHover = false;
    this.prefetchQuery = '';
    this.offlineText = 'Offline: showing saved results';
    this.stickyGroupHeaders = false;
    this.selectedIndicator = false;
    this.avatarShape = 'circle';
    this.fallbackGroupLabel = 'Other';
    this.hideFallbackGroup = false;
    this.emptyGroupMode = 'hide';
    this.collapsibleGroups = false;
    this.persistGroupState = false;
  }
}
