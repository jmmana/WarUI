import type {
  WarSelectClassNames,
  WarSelectPartStyles,
} from './select-parts.js';
import type { WarSelectAsyncValidator } from './select-async-validate.js';
import type { PropertyDeclarations } from 'lit';
import type { WarSelectSearchField } from './select-rank.js';
import { type CSSResultGroup } from 'lit';
import { forcedColors, reducedMotion } from '../../base/styles.js';
import { WarElement } from '../../base/war-element.js';
import {
  type WarSelectLoader,
  type WarSelectRequestCache,
} from './select-loader.js';
import { type Item, type WarSelectAccessor } from './select-model.js';
import { type WarSelectMessageOverrides } from './select-messages.js';
import type { WarSelectGroupContext } from './select-display.js';
import { selectDisplayStyles } from './select-display-styles.js';
import { selectActionStyles } from './select-action-styles.js';
import { selectMultiStyles } from './select-multi-styles.js';
import { type WarSelectFilter } from './select-search.js';
import { selectStateStyles } from './select-state-styles.js';
import { selectStyles } from './select-styles.js';

import {
  type WarSelectOptionState,
  type WarSelectSchema,
  type WarSelectValidator,
} from './select-types.js';

let nextId = 0;

/** Internal layer of `war-select`. */
export abstract class SelectElement extends WarElement {
  static readonly formAssociated = true;
  static override shadowRootOptions: ShadowRootInit = {
    mode: 'open',
    delegatesFocus: true,
  };
  static override properties: PropertyDeclarations = {
    options: { attribute: false },
    value: { attribute: false },
    defaultValue: { attribute: 'default-value' },
    placeholder: {},
    label: {},
    hint: {},
    error: {},
    name: { reflect: true },
    size: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    optionValue: { attribute: 'option-value' },
    optionLabel: { attribute: 'option-label' },
    optionKey: { attribute: 'option-key' },
    optionDisabled: { attribute: 'option-disabled' },
    groupBy: { attribute: 'group-by' },
    isValueEqual: { attribute: false },
    renderValue: { attribute: false },
    renderOption: { attribute: false },
    showGroupInValue: { type: Boolean, attribute: 'show-group-in-value' },
    clearable: { type: Boolean, reflect: true },
    clearValue: { attribute: false },
    allowDeselect: { type: Boolean, attribute: 'allow-deselect' },
    serialize: { attribute: false },
    searchable: { type: Boolean, reflect: true },
    matchMode: { attribute: 'match-mode' },
    caseSensitive: { type: Boolean, attribute: 'case-sensitive' },
    accentSensitive: { type: Boolean, attribute: 'accent-sensitive' },
    locale: {},
    searchFields: { attribute: false },
    fuzzyThreshold: { type: Number, attribute: 'fuzzy-threshold' },
    filter: { attribute: false },
    noHighlight: { type: Boolean, attribute: 'no-highlight' },
    minQueryLength: { type: Number, attribute: 'min-query-length' },
    searchDebounce: { type: Number, attribute: 'search-debounce' },
    keepQuery: { type: Boolean, attribute: 'keep-query' },
    loader: { attribute: false },
    loading: { type: Boolean, reflect: true },
    cacheResults: { type: Boolean, attribute: 'cache-results' },
    requestCache: { attribute: false },
    paged: { type: Boolean, reflect: true },
    restoreScroll: { type: Boolean, attribute: 'restore-scroll' },
    instrument: { type: Boolean },
    unstyled: { type: Boolean, attribute: 'unstyled', reflect: true },
    partStyles: { attribute: false },
    classNames: { attribute: false },
    restoreState: { type: Boolean, attribute: 'restore-state' },
    asyncPolicy: { type: String, attribute: 'async-policy' },
    asyncDebounce: { type: Number, attribute: 'async-debounce' },
    asyncValidators: { attribute: false },
    lazyTemplates: { type: Boolean, attribute: 'lazy-templates' },
    preserveScrollOnUpdate: {
      type: Boolean,
      attribute: 'preserve-scroll-on-update',
    },
    memoizeOptions: { type: Boolean, attribute: 'memoize-options' },
    measureItems: { type: Boolean, attribute: 'measure-items' },
    estimatedItemHeight: { type: Number, attribute: 'estimated-item-height' },
    stickyGroupHeaders: {
      type: Boolean,
      attribute: 'sticky-group-headers',
      reflect: true,
    },
    filterIsMonotonic: { type: Boolean, attribute: 'filter-is-monotonic' },
    incrementalFilter: { type: Boolean, attribute: 'incremental-filter' },
    normalizeSearch: { attribute: false },
    indexSearch: { type: Boolean, attribute: 'index-search' },
    loadMoreThreshold: { type: Number, attribute: 'load-more-threshold' },
    staleAfter: { type: Number, attribute: 'stale-after' },
    preload: { reflect: true },
    preloadDelay: { type: Number, attribute: 'preload-delay' },
    loadRetries: { type: Number, attribute: 'load-retries' },
    retryDelay: { type: Number, attribute: 'retry-delay' },
    loadTimeout: { type: Number, attribute: 'load-timeout' },
    resolveValue: { attribute: false },
    open: { type: Boolean, reflect: true },
    placement: { reflect: true },
    panelWidth: { attribute: 'panel-width' },
    panelOffset: { type: Number, attribute: 'panel-offset' },
    wrap: { type: Boolean },
    pageSize: { type: Number, attribute: 'page-size' },
    typeaheadTimeout: { type: Number, attribute: 'typeahead-timeout' },
    filterDuringComposition: {
      type: Boolean,
      attribute: 'filter-during-composition',
    },
    validators: { attribute: false },
    schema: { attribute: false },
    dependsOn: { attribute: false },
    createValidator: { attribute: false },
    validateOn: { attribute: 'validate-on' },
    messages: { attribute: false },
    variant: { reflect: true },
    status: { reflect: true },
    labelPosition: { attribute: 'label-position', reflect: true },
    fullWidth: { type: Boolean, attribute: 'full-width', reflect: true },
    floatingLabel: {
      type: Boolean,
      attribute: 'floating-label',
      reflect: true,
    },
    reserveMessage: {
      type: Boolean,
      attribute: 'reserve-message',
      reflect: true,
    },
    stickyGroups: { type: Boolean, attribute: 'sticky-groups', reflect: true },
    multiple: { type: Boolean, reflect: true },
    maxSelected: { type: Number, attribute: 'max-selected' },
    minSelected: { type: Number, attribute: 'min-selected' },
    selectAll: { type: Boolean, attribute: 'select-all' },
    groupSelect: { type: Boolean, attribute: 'group-select' },
    selectionBehavior: { attribute: 'selection-behavior' },
    optionLocked: { attribute: 'option-locked' },
    maxTags: { type: Number, attribute: 'max-tags' },
    overflowPopover: { type: Boolean, attribute: 'overflow-popover' },
    overflowOpen: { state: true },
    tagDisplay: { attribute: 'tag-display' },
    summaryThreshold: { type: Number, attribute: 'summary-threshold' },
    tagOrder: { attribute: 'tag-order' },
    tagLabel: { attribute: false },
    renderTag: { attribute: false },
    confirmSelection: { type: Boolean, attribute: 'confirm-selection' },
    creatable: { type: Boolean, reflect: true },
    freeText: { type: Boolean, attribute: 'free-text' },
    createdBadge: { attribute: 'created-badge' },
    createdGroup: { attribute: 'created-group' },
    createOnBlur: { type: Boolean, attribute: 'create-on-blur' },
    tokenSeparators: { attribute: 'token-separators' },
    canCreate: { attribute: false },
    createOption: { attribute: false },
    normalizeCreated: { attribute: false },
    validateCreated: { attribute: false },
    minCreateLength: { type: Number, attribute: 'min-create-length' },
    maxCreateLength: { type: Number, attribute: 'max-create-length' },
    virtual: { type: Boolean },
    virtualThreshold: { type: Number, attribute: 'virtual-threshold' },
    rowHeight: { type: Number, attribute: 'row-height' },
    overscan: { type: Number },
    optionDescription: { attribute: 'option-description' },
    optionIcon: { attribute: 'option-icon' },
    optionBadge: { attribute: 'option-badge' },
    checkIndicator: { type: Boolean, attribute: 'check-indicator' },
    renderGroup: { attribute: false },
    renderEmpty: { attribute: false },
    sort: {},
    collation: { attribute: false },
    density: { reflect: true },
    selectOn: { attribute: 'select-on' },
    mobileMode: { attribute: 'mobile-mode' },
    mobileBreakpoint: { type: Number, attribute: 'mobile-breakpoint' },
    scrollBehavior: { attribute: 'scroll-behavior' },
    outsideIgnore: { attribute: false },
    returnFocus: { attribute: false },
    loadOnOpen: { attribute: 'load-on-open' },
    hideWhenClipped: { type: Boolean, attribute: 'hide-when-clipped' },
    hostLabel: { attribute: 'aria-label' },
    labelledBy: { attribute: 'aria-labelledby' },
    describedBy: { attribute: 'aria-describedby' },
    hostInvalid: { attribute: 'aria-invalid' },
    active: { state: true },
    typedQuery: { state: true },
    appliedQuery: { state: true },
    loaded: { state: true },
    pending: { state: true },
    loadFailed: { state: true },
    announcement: { state: true },
    reveal: { state: true },
    resolved: { state: true },
    formDisabled: { state: true },
    notice: { state: true },
    expandedTags: { state: true },
    created: { state: true },
    draft: { state: true },
    creating: { state: true },
    scrolled: { state: true },
    vetoPending: { state: true },
    pendingTimeout: { type: Number, attribute: 'pending-timeout' },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    reducedMotion,
    forcedColors,
    selectStyles,
    selectMultiStyles,
    selectActionStyles,
    selectStateStyles,
    selectDisplayStyles,
  ];

  /** Strings, numbers, option objects, or `{ label, options }` groups. */
  declare options: readonly unknown[];
  /** Selected value. */
  declare value: unknown;
  /** Initial value, restored by form reset. */
  declare defaultValue: unknown;
  declare placeholder: string;
  declare label: string;
  declare hint: string;
  declare error: string;
  declare name: string;
  declare size: 'sm' | 'md' | 'lg';
  declare disabled: boolean;
  declare readonly: boolean;
  declare required: boolean;
  declare invalid: boolean;
  declare optionValue:
    string | ((option: unknown, index: number) => unknown) | undefined;
  declare optionLabel: string | ((option: unknown, index: number) => unknown);
  declare optionKey:
    string | ((option: unknown, index: number) => unknown) | undefined;
  declare optionDisabled:
    string | ((option: unknown, index: number) => unknown);
  declare groupBy: string | ((option: unknown, index: number) => unknown);
  /** Decides whether an option value and the selected value are the same. */
  declare isValueEqual: ((a: unknown, b: unknown) => boolean) | undefined;
  /** Custom content of the trigger for the selected option. */
  declare renderValue:
    ((option: unknown, value: unknown) => unknown) | undefined;
  /** Custom content of an option. */
  declare renderOption:
    ((option: unknown, state: WarSelectOptionState) => unknown) | undefined;
  declare showGroupInValue: boolean;
  declare clearable: boolean;
  /** Value set by clearing. */
  declare clearValue: unknown;
  /** Choosing the selected option again clears it. */
  declare allowDeselect: boolean;
  /** Text submitted with the form for a value. */
  declare serialize: ((value: unknown) => string) | undefined;
  declare searchable: boolean;
  declare matchMode: 'contains' | 'starts-with' | 'word-start' | 'fuzzy';
  declare caseSensitive: boolean;
  declare accentSensitive: boolean;
  declare locale: string | undefined;
  /** Option fields searched, most important first. Defaults to the label. */
  declare searchFields: readonly (WarSelectAccessor | WarSelectSearchField)[];
  declare fuzzyThreshold: number;
  declare filter: WarSelectFilter | undefined;
  declare noHighlight: boolean;
  declare minQueryLength: number;
  declare searchDebounce: number;
  declare keepQuery: boolean;
  /** Fetches options when the list opens and, if searchable, per query. */
  declare loader: WarSelectLoader | undefined;
  declare loading: boolean;
  declare cacheResults: boolean;
  /** Cache and in-flight requests shared with other selects. */
  /** The loader is asked for the next `offset` as the list nears its end. */
  declare paged: boolean;
  /** Reopening returns the list to where it was scrolled. */
  declare restoreScroll: boolean;
  /** Emits `war-perf` with local timings; nothing leaves the page. */
  declare instrument: boolean;
  /** Removes the default visual styles, keeping behaviour and ARIA. */
  declare unstyled: boolean;
  /** Style declarations per part, set through the CSSOM. */
  declare partStyles: WarSelectPartStyles | undefined;
  /** Classes appended to each part, keyed by part name. */
  declare classNames: WarSelectClassNames | undefined;
  /** Restores the value on back navigation and session restore. */
  declare restoreState: boolean;
  /** 'block' keeps the field invalid while checking; 'allow' does not. */
  declare asyncPolicy: 'block' | 'allow';
  /** Milliseconds to debounce async validators. */
  declare asyncDebounce: number;
  /** Async validators; may return a Promise and receive an AbortSignal. */
  declare asyncValidators: readonly WarSelectAsyncValidator[];
  /** Option templates are built only once the list opens. */
  declare lazyTemplates: boolean;
  /** Replacing options keeps the list scroll position. */
  declare preserveScrollOnUpdate: boolean;
  /** Option rows re-render only when their data or state changed. */
  declare memoizeOptions: boolean;
  /** Virtual rows are measured and may differ in height. */
  declare measureItems: boolean;
  /** Height assumed for rows that were not measured; 0 uses rowHeight. */
  declare estimatedItemHeight: number;
  /** Group headers stay pinned while their options scroll. */
  declare stickyGroupHeaders: boolean;
  /** Declares that a custom filter only narrows as the query grows. */
  declare filterIsMonotonic: boolean;
  /** A longer query filters only the previous result. */
  declare incrementalFilter: boolean;
  /** Replaces the built-in text normalisation of the search index. */
  declare normalizeSearch: ((text: string) => string) | undefined;
  /** Matches against keys built once per option. */
  declare indexSearch: boolean;
  /** Rows from the end at which the next page starts loading. */
  declare loadMoreThreshold: number;
  declare requestCache: WarSelectRequestCache | undefined;
  /** Milliseconds a cached result stays fresh; 0 keeps it forever. */
  declare staleAfter: number;
  /** Starts the first load before the list opens. */
  declare preload: 'none' | 'hover' | 'focus' | 'intent';
  /** Milliseconds the pointer rests on the trigger before `hover` preloads. */
  declare preloadDelay: number;
  declare loadRetries: number;
  declare retryDelay: number;
  declare loadTimeout: number;
  /** Fetches the option of a preset value that is not among the options. */
  declare resolveValue: ((value: unknown) => Promise<unknown>) | undefined;
  declare open: boolean;
  declare placement: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';
  declare panelWidth: 'trigger' | 'auto';
  declare panelOffset: number;
  declare wrap: boolean;
  declare pageSize: number;
  /** Pause that ends a type-ahead word; 0 turns type-ahead off. */
  declare typeaheadTimeout: number;
  declare filterDuringComposition: boolean;
  declare validators: readonly WarSelectValidator[];
  /** A Standard Schema object that validates the value. */
  declare schema: WarSelectSchema | undefined;
  /** Names of sibling fields whose change revalidates this one. */
  declare dependsOn: readonly string[];
  /** Returns a message to reject a created value. */
  declare createValidator:
    ((text: string) => string | null | undefined) | undefined;
  declare validateOn: 'submit' | 'blur' | 'change' | 'always';
  declare messages: WarSelectMessageOverrides;
  declare variant: 'outlined' | 'filled' | 'borderless';
  declare status: 'default' | 'warning' | 'success';
  declare labelPosition: 'top' | 'inline';
  declare fullWidth: boolean;
  /** The label sits in the field and floats up once there is a value or focus. */
  declare floatingLabel: boolean;
  /** Keeps room for the hint and error line so the layout does not jump. */
  declare reserveMessage: boolean;
  declare stickyGroups: boolean;
  /** Several values; `value` is then a list. */
  declare multiple: boolean;
  /** Most values that can be chosen; 0 means no limit. */
  declare maxSelected: number;
  /** Fewest values the user can keep. */
  declare minSelected: number;
  /** Shows a tri-state checkbox over the listed options. */
  declare selectAll: boolean;
  /** Group headings select their options. */
  declare groupSelect: boolean;
  /** With `replace`, a plain click keeps only that option and Ctrl or Cmd toggles. */
  declare selectionBehavior: 'toggle' | 'replace';
  /** Chosen options with this field cannot be removed. */
  declare optionLocked: string | ((option: unknown, index: number) => unknown);
  declare maxTags: number;
  /** `+N` opens a popover of the hidden chips instead of expanding. */
  declare overflowPopover: boolean;
  declare protected overflowOpen: boolean;
  declare tagDisplay: 'chips' | 'summary';
  /** Switches to the summary above this many values. */
  declare summaryThreshold: number;
  declare tagOrder:
    'selection' | 'list' | 'label' | ((a: unknown, b: unknown) => number);
  declare tagLabel: ((option: unknown, label: string) => string) | undefined;
  declare renderTag:
    | ((option: unknown, label: string, remove: () => void) => unknown)
    | undefined;
  /** Multiple choices apply with Done and are dropped by Cancel or Escape. */
  declare confirmSelection: boolean;
  declare creatable: boolean;
  /** The typed text becomes the value without being an option. */
  declare freeText: boolean;
  declare createOnBlur: boolean;
  /** Text shown beside options the user created. */
  declare createdBadge: string;
  /** Group heading that collects the options the user created. */
  declare createdGroup: string;
  /** Characters that end a new entry, for example `,;`. */
  declare tokenSeparators: string;
  declare canCreate: ((text: string) => boolean) | undefined;
  /** Builds the new option; may return a promise. */
  declare createOption: ((text: string) => unknown) | undefined;
  declare normalizeCreated: ((text: string) => string) | undefined;
  /** Returns an error message, possibly through a promise. */
  declare validateCreated:
    | ((
        text: string,
      ) => string | null | undefined | PromiseLike<string | null | undefined>)
    | undefined;
  declare minCreateLength: number;
  declare maxCreateLength: number;
  /** Renders only the visible rows of a list without groups. */
  declare virtual: boolean;
  /** Virtualises on its own above this many options. */
  declare virtualThreshold: number;
  declare rowHeight: number;
  declare overscan: number;
  declare optionDescription:
    string | ((option: unknown, index: number) => unknown);
  declare optionIcon: string | ((option: unknown, index: number) => unknown);
  declare optionBadge: string | ((option: unknown, index: number) => unknown);
  declare checkIndicator: boolean;
  declare renderGroup:
    | ((
        group: string,
        count: number,
        context: WarSelectGroupContext,
      ) => unknown)
    | undefined;
  declare renderEmpty: ((query: string) => unknown) | undefined;
  declare sort: 'none' | 'asc' | 'desc';
  declare collation: Intl.CollatorOptions | undefined;
  /** `pointerup` picks on release over the pressed option; dragging away cancels. */
  declare selectOn: 'click' | 'pointerup';
  /** Option under the pointer press, or -1. */
  protected pressed = -1;
  declare density: 'default' | 'compact' | 'comfortable';
  /** Presentation on viewports narrower than `mobileBreakpoint`. */
  declare mobileMode: 'dropdown' | 'sheet' | 'fullscreen';
  declare mobileBreakpoint: number;
  /** What page scrolling does while the list is open. */
  /** Elements or selectors whose clicks do not count as outside. */
  declare outsideIgnore: readonly (string | Element)[];
  /** Where focus goes after the list closes: true (trigger), false, an element or a function. */
  declare returnFocus:
    | boolean
    | HTMLElement
    | ((reason: string) => HTMLElement | null | undefined);
  /** `once` keeps the first loaded list instead of loading on every open. */
  declare loadOnOpen: 'always' | 'once';
  declare scrollBehavior: 'reposition' | 'close' | 'block';
  /** Closes the list when scrolling clips the trigger out of view. */
  declare hideWhenClipped: boolean;
  /** Longest wait for `detail.waitUntil`; 0 waits for ever. */
  declare pendingTimeout: number;
  declare protected vetoPending: boolean;
  declare protected notice: string;
  declare protected expandedTags: boolean;
  declare protected created: readonly unknown[];
  declare protected draft: unknown[] | undefined;
  declare protected creating: boolean;
  declare protected scrolled: number;
  declare protected hostLabel: string | null;
  declare protected labelledBy: string | null;
  declare protected describedBy: string | null;
  declare protected hostInvalid: string | null;
  declare protected active: number;
  declare protected typedQuery: string;
  declare protected appliedQuery: string;
  declare protected loaded: readonly unknown[] | undefined;
  declare protected pending: boolean;
  declare protected loadFailed: boolean;
  declare protected announcement: string;
  declare protected reveal: boolean;
  declare protected resolved: unknown;
  declare protected formDisabled: boolean;

  private sequence = 0;
  protected readonly listeners = new Set<
    [name: string, handler: (event: CustomEvent) => void]
  >();

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    if (typeof detail === 'object' && detail !== null) {
      Object.defineProperties(detail, {
        sequence: { value: ++this.sequence, configurable: true },
        timestamp: { value: Date.now(), configurable: true },
      });
    }
    const event = new CustomEvent<T>(`war-${name}`, {
      detail,
      bubbles: true,
      composed: true,
      cancelable: options.cancelable ?? false,
    });
    const allowed = this.dispatchEvent(event);
    for (const [wanted, handler] of this.listeners)
      if (wanted === '*' || wanted === name) handler(event);
    return allowed && !event.defaultPrevented;
  }

  protected readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;
  protected readonly uid = `war-select-${++nextId}`;
  protected items: Item[] = [];
  protected anchor: unknown;
  protected known: Item[] = [];
  protected view: Item[] = [];
  protected remembered: Item | undefined;
  protected shown = false;
  protected composing = false;
  protected touchedState = false;
  protected resolving: unknown;
  protected typed = '';
  protected typedTimer: ReturnType<typeof setTimeout> | undefined;
  protected searchTimer: ReturnType<typeof setTimeout> | undefined;
  protected observer: ResizeObserver | undefined;

  constructor() {
    super();
    Object.assign(this, {
      options: [],
      value: undefined,
      defaultValue: undefined,
      placeholder: '',
      label: '',
      hint: '',
      error: '',
      name: '',
      size: 'md',
      disabled: false,
      readonly: false,
      required: false,
      invalid: false,
      optionValue: undefined,
      optionLabel: 'label',
      optionKey: undefined,
      optionDisabled: 'disabled',
      groupBy: 'group',
      showGroupInValue: false,
      clearable: false,
      clearValue: null,
      allowDeselect: false,
      searchable: false,
      matchMode: 'contains',
      caseSensitive: false,
      accentSensitive: false,
      searchFields: [],
      fuzzyThreshold: 0.3,
      noHighlight: false,
      minQueryLength: 0,
      searchDebounce: 0,
      keepQuery: false,
      loading: false,
      cacheResults: false,
      staleAfter: 0,
      paged: false,
      restoreScroll: false,
      instrument: false,
      unstyled: false,
      partStyles: undefined,
      classNames: undefined,
      restoreState: true,
      asyncPolicy: 'block',
      asyncDebounce: 300,
      asyncValidators: [],
      lazyTemplates: false,
      preserveScrollOnUpdate: false,
      memoizeOptions: false,
      measureItems: false,
      estimatedItemHeight: 0,
      stickyGroupHeaders: false,
      filterIsMonotonic: false,
      incrementalFilter: false,
      normalizeSearch: undefined,
      indexSearch: false,
      loadMoreThreshold: 3,
      preload: 'none',
      preloadDelay: 150,
      loadRetries: 0,
      retryDelay: 500,
      loadTimeout: 0,
      open: false,
      placement: 'bottom-start',
      panelWidth: 'trigger',
      panelOffset: 4,
      wrap: false,
      pageSize: 10,
      typeaheadTimeout: 500,
      filterDuringComposition: false,
      validators: [],
      schema: undefined,
      dependsOn: [],
      createValidator: undefined,
      validateOn: 'submit',
      messages: {},
      variant: 'outlined',
      status: 'default',
      labelPosition: 'top',
      fullWidth: false,
      floatingLabel: false,
      reserveMessage: false,
      stickyGroups: false,
      multiple: false,
      maxSelected: 0,
      minSelected: 0,
      selectAll: false,
      groupSelect: false,
      selectionBehavior: 'toggle',
      optionLocked: 'locked',
      maxTags: 0,
      overflowPopover: false,
      overflowOpen: false,
      tagDisplay: 'chips',
      summaryThreshold: 0,
      tagOrder: 'selection',
      confirmSelection: false,
      creatable: false,
      freeText: false,
      createOnBlur: false,
      createdBadge: '',
      createdGroup: '',
      tokenSeparators: '',
      minCreateLength: 0,
      maxCreateLength: 0,
      virtual: false,
      virtualThreshold: 0,
      rowHeight: 32,
      overscan: 4,
      optionDescription: 'description',
      optionIcon: 'icon',
      optionBadge: 'badge',
      checkIndicator: false,
      sort: 'none',
      density: 'default',
      selectOn: 'click',
      mobileMode: 'dropdown',
      mobileBreakpoint: 640,
      scrollBehavior: 'reposition',
      outsideIgnore: [],
      returnFocus: true,
      loadOnOpen: 'always',
      hideWhenClipped: false,
      notice: '',
      expandedTags: false,
      created: [],
      draft: undefined,
      creating: false,
      scrolled: 0,
      vetoPending: false,
      pendingTimeout: 0,
      hostLabel: null,
      labelledBy: null,
      describedBy: null,
      hostInvalid: null,
      active: -1,
      typedQuery: '',
      appliedQuery: '',
      loaded: undefined,
      pending: false,
      loadFailed: false,
      announcement: '',
      reveal: false,
      resolved: undefined,
      formDisabled: false,
    });
    this.addEventListener('invalid', () => (this.reveal = true));
  }
}
