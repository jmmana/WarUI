import { getNextAutocompleteSerial } from './autocomplete-ids.js';
import { OptionModel,type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { SearchEngine } from '@warlockcode/warui-core/listbox/search-engine';
import type { VirtualAxis } from '@warlockcode/warui-core/virtualizer/axis';
import type { PropertyDeclarations } from 'lit';
import { AutocompletePropsPasteTreeScopes } from './autocomplete-props-paste-tree-scopes.js';
import type { WarAutocompleteFilterFn } from './autocomplete-types.js';

export class AutocompletePropsFilterVirtualLoading extends AutocompletePropsPasteTreeScopes {
  static override properties: PropertyDeclarations = {
    fuzzyMaxDistance: { type: Number, attribute: 'fuzzy-max-distance' },
    maxResults: { type: Number, attribute: 'max-results' },
    searchFields: { attribute: false },
    fieldWeights: { attribute: false },
    sortByScore: { attribute: false },
    sortComparer: { attribute: false },
    filterFn: { attribute: false },
    normalizer: { attribute: false },
    normalizerPosition: { attribute: 'normalizer-position' },
    virtualScroll: { type: Boolean, attribute: 'virtual-scroll' },
    idPrefix: { attribute: 'id-prefix' },
    itemHeight: { type: Number, attribute: 'item-height' },
    getOptionHeight: { attribute: false },
    estimatedOptionHeight: {
      type: Number,
      attribute: 'estimated-option-height',
    },
    listHeight: { type: Number, attribute: 'list-height' },
    overscan: { type: Number },
    listScroll: { state: true },
    groupBy: { attribute: 'group-by' },
    loadingText: { attribute: 'loading-text' },
    errorText: { attribute: 'error-text' },
    open: { state: true },
    tick: { state: true },
    loadingDelay: { type: Number, attribute: 'loading-delay' },
    inputRateMode: { attribute: 'input-rate-mode' },
    throttleEdges: { attribute: 'throttle-edges' },
    retryText: { attribute: 'retry-text' },
    retryAttempts: { type: Number, attribute: 'retry-attempts' },
    retryBaseMs: { type: Number, attribute: 'retry-base-ms' },
    timeoutMs: { type: Number, attribute: 'timeout-ms' },
    cancelOnClose: { type: Boolean, attribute: 'cancel-on-close' },
    adaptiveDebounce: { attribute: false },
    pageSize: { type: Number, attribute: 'page-size' },
    loadMode: { attribute: 'load-mode' },
    loadThreshold: { type: Number, attribute: 'load-threshold' },
    loadMoreText: { attribute: 'load-more-text' },
    loadingMoreText: { attribute: 'loading-more-text' },
    endText: { attribute: 'end-text' },
    showTotal: { type: Boolean, attribute: 'show-total' },
    dedupeKey: { attribute: false },
    listMaxHeight: { type: Number, attribute: 'list-max-height' },
    popupGap: { type: Number, attribute: 'popup-gap' },
    openOnFocus: { type: Boolean, attribute: 'open-on-focus' },
    clickToggle: { type: Boolean, attribute: 'click-toggle' },
    selectOnTab: { type: Boolean, attribute: 'select-on-tab' },
    iconField: { attribute: 'icon-field' },
    metaField: { attribute: 'meta-field' },
    dividers: { type: Boolean, reflect: true },
    headerText: { attribute: 'header-text' },
    footerText: { attribute: 'footer-text' },
    disabledReasonField: { attribute: 'disabled-reason-field' },
    truncate: { type: Boolean, reflect: true },
    popupPlacement: { attribute: 'popup-placement', reflect: true },
    listWidth: { attribute: 'list-width', reflect: true },
  };

  declare fuzzyMaxDistance: number | undefined;

  declare maxResults: number | undefined;

  /** Option fields searched: `label`, `description` and/or `value`. Default `['label']`. */
  declare searchFields:
    readonly ('label' | 'description' | 'value')[] | undefined;

  /** Weight per entry of `searchFields`, same order. */
  declare fieldWeights: readonly number[] | undefined;

  /** Order matches by relevance (default true); false keeps the source order. */
  declare sortByScore: boolean;

  declare sortComparer:
    | ((
        a: import('@warlockcode/warui-core').SearchHit<unknown>,
        b: import('@warlockcode/warui-core').SearchHit<unknown>,
      ) => number)
    | undefined;

  /** Replaces the built-in matching: return true to keep the option for the typed text. */
  declare filterFn: WarAutocompleteFilterFn | undefined;

  declare normalizer:
    | import('@warlockcode/warui-core').Normalizer
    | readonly import('@warlockcode/warui-core').Normalizer[]
    | undefined;

  declare normalizerPosition: 'before' | 'after' | undefined;

  /** How many options matched the last typed text, before `maxResults` cut the list. */
  totalMatches = 0;

  declare virtualScroll: boolean;

  /** Prefix for generated ids (listbox, options, groups). */
  declare idPrefix: string;

  declare itemHeight: number;

  /** Height in pixels of one option when rows differ (rich templates); `virtual-scroll` then uses variable heights. */
  declare getOptionHeight:
    ((item: unknown, index: number) => number) | undefined;

  /** Height used for rows that `getOptionHeight` does not size. Defaults to `itemHeight`. */
  declare estimatedOptionHeight: number | undefined;

  private axisCache:
    { results: readonly unknown[]; key: string; axis: VirtualAxis } | undefined;

  declare listHeight: number;

  declare overscan: number;

  declare protected listScroll: number;

  /** Option field (or function) that names each option's group. Headers are not focusable. */
  declare groupBy:
    | string
    | readonly string[]
    | ((item: unknown) => string | null | undefined)
    | undefined;

  declare loadingText: string;

  declare errorText: string;

  declare protected open: boolean;

  declare private tick: number;

  declare loadingDelay: number;

  declare listMaxHeight: number | undefined;

  declare popupGap: number | undefined;

  declare openOnFocus: boolean;

  declare clickToggle: boolean;

  declare selectOnTab: boolean;

  declare iconField: string | undefined;

  declare metaField: string | undefined;

  declare dividers: boolean;

  declare headerText: string;

  declare footerText: string;

  declare disabledReasonField: string | undefined;

  declare truncate: boolean;

  declare popupPlacement: 'bottom' | 'top';

  declare listWidth: 'match' | 'auto' | 'min';

  declare inputRateMode: 'debounce' | 'throttle';

  declare throttleEdges: 'both' | 'leading' | 'trailing';

  declare retryText: string;

  declare retryAttempts: number;

  declare retryBaseMs: number;

  declare timeoutMs: number;

  declare cancelOnClose: boolean;

  /** Adapt the debounce to the observed latency of `dataSource`. */
  declare adaptiveDebounce:
    { minMs: number; maxMs: number; factor?: number } | undefined;

  declare pageSize: number;

  declare loadMode: 'scroll' | 'button';

  declare loadThreshold: number;

  declare loadMoreText: string;

  declare loadingMoreText: string;

  declare endText: string;

  declare showTotal: boolean;

  /** Identity of an item; a page never repeats an item with the same key. */
  declare dedupeKey: ((item: unknown) => unknown) | undefined;

  private readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;

  private readonly serial = getNextAutocompleteSerial();

  private idCache: { key: string; value: string } | undefined;

  protected optionModel = new OptionModel<unknown>([]);

  protected engine = new SearchEngine<unknown>(this.optionModel);

  protected results: readonly OptionItem<unknown>[] = [];

  constructor() {
    super();
    this.sortByScore = true;
    this.virtualScroll = false;
    this.idPrefix = '';
    this.itemHeight = 32;
    this.getOptionHeight = undefined;
    this.estimatedOptionHeight = undefined;
    this.listHeight = 320;
    this.overscan = 5;
    this.listScroll = 0;
    this.groupBy = undefined;
    this.loadingText = 'Loading…';
    this.errorText = 'Could not load results';
    this.open = false;
    this.tick = 0;
    this.loadingDelay = 0;
    this.openOnFocus = false;
    this.clickToggle = false;
    this.selectOnTab = false;
    this.dividers = false;
    this.headerText = '';
    this.footerText = '';
    this.truncate = false;
    this.popupPlacement = 'bottom';
    this.listWidth = 'match';
    this.inputRateMode = 'debounce';
    this.throttleEdges = 'both';
    this.retryText = 'Retry';
    this.retryAttempts = 0;
    this.retryBaseMs = 200;
    this.timeoutMs = 0;
    this.cancelOnClose = false;
    this.adaptiveDebounce = undefined;
    this.pageSize = 0;
    this.loadMode = 'scroll';
    this.loadThreshold = 48;
    this.loadMoreText = 'Load more';
    this.loadingMoreText = 'Loading more…';
    this.endText = '';
    this.showTotal = false;
    this.dedupeKey = undefined;
  }
}
