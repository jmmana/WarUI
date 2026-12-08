import { html, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { forcedColors, reducedMotion } from '../../base/styles.js';
import { WarElement } from '../../base/war-element.js';
import { renderChips, type Chip } from './select-chips.js';
import { duplicate, isThenable, tokens } from './select-create.js';
import { SelectRequests, type WarSelectLoader } from './select-loader.js';
import {
  collectItems,
  isRecord,
  read,
  same,
  str,
  type Item,
  type WarSelectAccessor,
} from './select-model.js';
import {
  format,
  type WarSelectMessageOverrides,
  type WarSelectMessages,
} from './select-messages.js';
import { selectMultiStyles } from './select-multi-styles.js';
import { add, has, toList, triState, without } from './select-multi.js';
import { position } from './select-position.js';
import {
  filterItems,
  highlight,
  type SearchSettings,
  type WarSelectFilter,
} from './select-search.js';
import { selectStyles } from './select-styles.js';
import { reveal as revealRow, windowOf } from './select-virtual.js';

export type {
  WarSelectAccessor,
  WarSelectFilter,
  WarSelectLoader,
  WarSelectMessageOverrides,
  WarSelectMessages,
};

/** Detail of `war-change` and `war-before-change`. */
export interface WarSelectChangeDetail {
  value: unknown;
  previousValue: unknown;
  option: unknown;
  previousOption: unknown;
  reason: 'select' | 'reset' | 'clear' | 'deselect' | 'api';
  source: 'pointer' | 'keyboard' | 'programmatic';
  /** Values added by a multiple selection change. */
  added?: unknown[];
  /** Values removed by a multiple selection change. */
  removed?: unknown[];
}

/** Why the list is closing. */
export interface WarSelectCloseDetail {
  reason:
    | 'select'
    | 'escape'
    | 'outside'
    | 'tab'
    | 'blur'
    | 'trigger'
    | 'api'
    | 'locked';
}

/** Returns an error message, or nothing when the value is acceptable. */
export type WarSelectValidator = (
  value: unknown,
  option: unknown,
) => string | null | undefined;

/** State handed to `renderOption`. */
export interface WarSelectOptionState {
  label: string;
  selected: boolean;
  query: string;
  ranges: readonly (readonly [number, number])[];
}

/** Value of the row that creates an option from the query. */
const CREATE = Symbol('create');

let nextId = 0;

/**
 * Single or multiple dropdown select with tags, creatable options, virtual scrolling, search, async loading, validation, native form participation and full keyboard support.
 *
 * `options` accepts strings, numbers, objects, or groups shaped `{ label, options }`.
 * Like a native select, `value` always holds the current selection and `default-value` sets the initial one
 * (the React adapter keeps a controlled `value` until the app changes it). `null` means no selection unless an option has that value.
 *
 * @tag war-select
 * @slot prefix - Content before the selected value.
 * @slot suffix - Content or actions after the trigger.
 * @slot header - Content above the list.
 * @slot footer - Content below the list.
 * @fires {CustomEvent<{ value: unknown, option: unknown }>} war-before-remove - Cancelable, before a tag is removed.
 * @fires {CustomEvent<{ text: string }>} war-before-create - Cancelable, before an option is created.
 * @fires {CustomEvent<{ value: unknown, option: unknown }>} war-create - An option was created.
 * @csspart tags - Chips of a multiple selection.
 * @csspart tag - One chip.
 * @csspart tag-remove - Remove button of a chip.
 * @csspart more - The `+N` button.
 * @csspart select-all - Tri-state select-all checkbox.
 * @csspart notice - Limit and creation messages.
 * @csspart description - Secondary text of an option.
 * @csspart icon - Icon of an option.
 * @csspart badge - Badge of an option.
 * @csspart footer - Done and cancel buttons.
 * @fires {CustomEvent<WarSelectChangeDetail>} war-change - The value changed through the user, `clear()`, `setValue()` or reset.
 * @fires {CustomEvent<WarSelectChangeDetail>} war-before-change - Cancelable, before the value changes.
 * @fires {CustomEvent<void>} war-before-open - Cancelable, before the list opens.
 * @fires {CustomEvent<void>} war-open - The list opened.
 * @fires {CustomEvent<WarSelectCloseDetail>} war-before-close - Cancelable, before the list closes.
 * @fires {CustomEvent<WarSelectCloseDetail>} war-close - The list closed.
 * @fires {CustomEvent<{ query: string }>} war-search - The search query changed.
 * @fires {CustomEvent<{ query: string, count: number }>} war-load - The loader resolved.
 * @fires {CustomEvent<{ query: string, error: unknown }>} war-load-error - The loader failed.
 * @csspart label - Visible label.
 * @csspart trigger - The combobox button.
 * @csspart value - Text of the selected option.
 * @csspart placeholder - Text shown while nothing is selected.
 * @csspart clear - Button that clears the selection.
 * @csspart panel - The popup.
 * @csspart search - Search field inside the popup.
 * @csspart listbox - The option list.
 * @csspart group-label - Heading of a group.
 * @csspart option - One option.
 * @csspart message - Loading, empty and error text.
 * @csspart retry - Button that repeats a failed load.
 * @csspart hint - Helper text.
 * @csspart error - Error message.
 */
export class WarSelect extends WarElement {
  static readonly formAssociated = true;
  static override shadowRootOptions: ShadowRootInit = {
    mode: 'open',
    delegatesFocus: true,
  };
  static override properties = {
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
    validators: { attribute: false },
    validateOn: { attribute: 'validate-on' },
    messages: { attribute: false },
    variant: { reflect: true },
    status: { reflect: true },
    labelPosition: { attribute: 'label-position', reflect: true },
    fullWidth: { type: Boolean, attribute: 'full-width', reflect: true },
    stickyGroups: { type: Boolean, attribute: 'sticky-groups', reflect: true },
    multiple: { type: Boolean, reflect: true },
    maxSelected: { type: Number, attribute: 'max-selected' },
    minSelected: { type: Number, attribute: 'min-selected' },
    selectAll: { type: Boolean, attribute: 'select-all' },
    groupSelect: { type: Boolean, attribute: 'group-select' },
    selectionBehavior: { attribute: 'selection-behavior' },
    optionLocked: { attribute: 'option-locked' },
    maxTags: { type: Number, attribute: 'max-tags' },
    tagDisplay: { attribute: 'tag-display' },
    summaryThreshold: { type: Number, attribute: 'summary-threshold' },
    tagOrder: { attribute: 'tag-order' },
    tagLabel: { attribute: false },
    renderTag: { attribute: false },
    confirmSelection: { type: Boolean, attribute: 'confirm-selection' },
    creatable: { type: Boolean, reflect: true },
    freeText: { type: Boolean, attribute: 'free-text' },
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
    mobileMode: { attribute: 'mobile-mode' },
    mobileBreakpoint: { type: Number, attribute: 'mobile-breakpoint' },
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
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    reducedMotion,
    forcedColors,
    selectStyles,
    selectMultiStyles,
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
  declare searchFields: readonly WarSelectAccessor[];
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
  declare validators: readonly WarSelectValidator[];
  declare validateOn: 'submit' | 'blur' | 'change' | 'always';
  declare messages: WarSelectMessageOverrides;
  declare variant: 'outlined' | 'filled' | 'borderless';
  declare status: 'default' | 'warning' | 'success';
  declare labelPosition: 'top' | 'inline';
  declare fullWidth: boolean;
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
  declare tagDisplay: 'chips' | 'summary';
  /** Switches to the summary above this many values. */
  declare summaryThreshold: number;
  declare tagOrder: 'selection' | 'list';
  declare tagLabel: ((option: unknown, label: string) => string) | undefined;
  declare renderTag: ((option: unknown, label: string) => unknown) | undefined;
  /** Multiple choices apply with Done and are dropped by Cancel or Escape. */
  declare confirmSelection: boolean;
  declare creatable: boolean;
  /** The typed text becomes the value without being an option. */
  declare freeText: boolean;
  declare createOnBlur: boolean;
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
  declare renderGroup: ((group: string, count: number) => unknown) | undefined;
  declare renderEmpty: ((query: string) => unknown) | undefined;
  declare sort: 'none' | 'asc' | 'desc';
  declare collation: Intl.CollatorOptions | undefined;
  declare density: 'default' | 'compact' | 'comfortable';
  /** Presentation on viewports narrower than `mobileBreakpoint`. */
  declare mobileMode: 'dropdown' | 'sheet' | 'fullscreen';
  declare mobileBreakpoint: number;
  declare private notice: string;
  declare private expandedTags: boolean;
  declare private created: readonly unknown[];
  declare private draft: unknown[] | undefined;
  declare private creating: boolean;
  declare private scrolled: number;
  declare private hostLabel: string | null;
  declare private labelledBy: string | null;
  declare private describedBy: string | null;
  declare private hostInvalid: string | null;
  declare private active: number;
  declare private typedQuery: string;
  declare private appliedQuery: string;
  declare private loaded: readonly unknown[] | undefined;
  declare private pending: boolean;
  declare private loadFailed: boolean;
  declare private announcement: string;
  declare private reveal: boolean;
  declare private resolved: unknown;
  declare private formDisabled: boolean;

  private readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;
  private readonly uid = `war-select-${++nextId}`;
  private items: Item[] = [];
  private anchor: unknown;
  private known: Item[] = [];
  private view: Item[] = [];
  private remembered: Item | undefined;
  private shown = false;
  private composing = false;
  private touchedState = false;
  private resolving: unknown;
  private typed = '';
  private typedTimer: ReturnType<typeof setTimeout> | undefined;
  private searchTimer: ReturnType<typeof setTimeout> | undefined;
  private observer: ResizeObserver | undefined;
  private readonly requests = new SelectRequests({
    start: () => {
      this.pending = true;
      this.loadFailed = false;
      this.announcement = this.text('loading');
    },
    done: (query, options) => {
      this.pending = false;
      this.loadFailed = false;
      this.loaded = options;
      this.emit('load', { query, count: options.length });
      void this.updateComplete.then(() => this.resetActive(true));
    },
    fail: (query, error) => {
      this.pending = false;
      this.loadFailed = true;
      this.loaded = [];
      this.announcement = this.text('loadError');
      this.emit('load-error', { query, error });
    },
  });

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
      loadRetries: 0,
      retryDelay: 500,
      loadTimeout: 0,
      open: false,
      placement: 'bottom-start',
      panelWidth: 'trigger',
      panelOffset: 4,
      wrap: false,
      pageSize: 10,
      validators: [],
      validateOn: 'submit',
      messages: {},
      variant: 'outlined',
      status: 'default',
      labelPosition: 'top',
      fullWidth: false,
      stickyGroups: false,
      multiple: false,
      maxSelected: 0,
      minSelected: 0,
      selectAll: false,
      groupSelect: false,
      selectionBehavior: 'toggle',
      optionLocked: 'locked',
      maxTags: 0,
      tagDisplay: 'chips',
      summaryThreshold: 0,
      tagOrder: 'selection',
      confirmSelection: false,
      creatable: false,
      freeText: false,
      createOnBlur: false,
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
      mobileMode: 'dropdown',
      mobileBreakpoint: 640,
      notice: '',
      expandedTags: false,
      created: [],
      draft: undefined,
      creating: false,
      scrolled: 0,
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

  /** The selected value, or `null`. */
  getValue(): unknown {
    const value =
      this.value === undefined ? (this.defaultValue ?? null) : this.value;
    return this.multiple ? toList(value) : value;
  }

  /** Adds values to a multiple selection, up to `maxSelected`. */
  selectValues(values: readonly unknown[]): void {
    this.setValue(add(this.list, values, this.maxSelected, this.equal));
  }

  /** Removes values from a multiple selection; locked ones stay. */
  deselectValues(values: readonly unknown[]): void {
    this.setValue(without(this.list, this.removable(values), this.equal));
  }

  /** Selects every listed option that is enabled. */
  selectAllOptions(): void {
    this.selectValues(this.scope());
  }

  /** Scrolls the open list to a value and makes it active. */
  scrollToValue(value: unknown): void {
    const index = this.view.findIndex((item) => this.isSame(item.value, value));
    if (index >= 0) this.active = index;
  }

  /** Applies a pending multiple selection and closes. */
  done(): void {
    const draft = this.draft;
    this.draft = undefined;
    this.hide('select');
    if (draft) this.setList(draft, 'select', 'pointer');
    this.focusTrigger();
  }

  /** Drops a pending multiple selection and closes. */
  cancel(): void {
    this.draft = undefined;
    this.hide('escape');
    this.focusTrigger();
  }

  /** Changes the value and reports it with reason `api`. */
  setValue(value: unknown): void {
    if (!this.isSame(value, this.getValue()))
      this.commit(value, 'api', 'programmatic');
  }

  /** Clears the selection to `clearValue`. */
  clear(): void {
    const next = this.cleared;
    if (!this.isSame(next, this.getValue()))
      this.commit(next, 'clear', 'programmatic');
  }

  /** Restores the default value and the pristine validation state. */
  reset(): void {
    this.formResetCallback();
  }

  /** Whether the value differs from the default one. */
  get dirty(): boolean {
    return !this.isSame(this.getValue(), this.initial);
  }

  /** Whether focus has entered and left the control. */
  get touched(): boolean {
    return this.touchedState;
  }

  /** The option object of the current value, or `null`. */
  get selectedOption(): unknown {
    return this.selected?.option ?? null;
  }

  get form(): HTMLFormElement | null {
    return this.internals?.form ?? null;
  }

  get validity(): ValidityState | undefined {
    return this.internals?.validity;
  }

  get validationMessage(): string {
    return this.internals?.validationMessage ?? '';
  }

  checkValidity(): boolean {
    this.syncForm();
    return this.internals?.checkValidity?.() ?? !this.problem;
  }

  reportValidity(): boolean {
    this.syncForm();
    return this.internals?.reportValidity?.() ?? !this.problem;
  }

  /** Opens the list unless disabled, read-only or vetoed. */
  show(): void {
    if (this.locked || this.shown) return;
    if (!this.emit('before-open', undefined, { cancelable: true })) {
      this.open = false;
      return;
    }
    this.open = true;
    this.apply(true);
    this.emit('open', undefined);
  }

  /** Closes the list unless vetoed. */
  hide(reason: WarSelectCloseDetail['reason'] = 'api'): void {
    if (!this.shown) return;
    const allowed = this.emit(
      'before-close',
      { reason },
      { cancelable: reason !== 'locked' },
    );
    if (!allowed) return;
    this.open = false;
    this.takeQuery(reason);
    this.apply(false);
    this.emit('close', { reason });
  }

  toggle(): void {
    if (this.shown) this.hide();
    else this.show();
  }

  /** Sets the search query, opening the list. */
  search(query: string): void {
    this.show();
    this.setQuery(query);
  }

  /** Drops cached results and loads again. */
  reload(): void {
    this.requests.clear();
    this.load(this.appliedQuery);
  }

  formResetCallback(): void {
    const next = this.initial;
    if (!this.isSame(next, this.getValue()))
      this.commit(next, 'reset', 'programmatic');
    this.reveal = false;
    this.touchedState = false;
  }

  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
  }

  formStateRestoreCallback(state: unknown): void {
    this.value =
      this.items.find((item) => this.formText(item.value) === state)?.value ??
      state;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(() => {
      clearTimeout(this.typedTimer);
      clearTimeout(this.searchTimer);
      this.requests.cancel();
      this.unlisten();
      this.shown = false;
      this.open = false;
    });
  }

  private text(
    key: keyof WarSelectMessages,
    data: string | number = '',
  ): string {
    return format(key, this.messages, this.locale, data);
  }

  private get initial(): unknown {
    return this.multiple
      ? toList(this.defaultValue)
      : (this.defaultValue ?? null);
  }

  /** Value after clearing; locked and minimum entries cannot be dropped. */
  private get cleared(): unknown {
    if (!this.multiple) return this.clearValue;
    const kept = this.list.filter((value) => !this.removable([value]).length);
    return add(
      kept,
      this.list,
      this.minSelected || kept.length,
      this.equal,
    ).slice(0, Math.max(kept.length, this.minSelected));
  }

  private readonly equal = (a: unknown, b: unknown): boolean =>
    same(a, b) ||
    (Boolean(this.isValueEqual) &&
      a !== null &&
      b !== null &&
      a !== undefined &&
      this.isValueEqual!(a, b));

  /** The committed values of a multiple selection. */
  private get list(): unknown[] {
    return toList(this.getValue());
  }

  /** What the open list shows as chosen: the draft while one is pending. */
  private get working(): unknown[] {
    return this.draft ?? this.list;
  }

  private chosen(value: unknown): boolean {
    return this.multiple
      ? has(this.working, value, this.equal)
      : this.isSame(value, this.getValue());
  }

  private itemOf(value: unknown): Item | undefined {
    return (
      this.items.find((item) => this.equal(item.value, value)) ??
      this.known.find((item) => this.equal(item.value, value))
    );
  }

  private removable(values: readonly unknown[]): unknown[] {
    return values.filter((value) => {
      const item = this.itemOf(value);
      return !item || !read(item.option, this.optionLocked, 0);
    });
  }

  /** Listed values that bulk actions may change. */
  private scope(group?: string): unknown[] {
    return this.view
      .filter(
        (item) =>
          !item.disabled &&
          item.value !== CREATE &&
          (group === undefined || item.group === group),
      )
      .map((item) => item.value);
  }

  private say(message: string): void {
    this.notice = message;
    this.announcement = message;
  }

  private setList(
    next: unknown[],
    reason: WarSelectChangeDetail['reason'],
    source: WarSelectChangeDetail['source'],
  ): void {
    if (!this.isSame(next, this.list)) this.commit(next, reason, source);
  }

  /** Applies a user's multiple choice, to the draft when confirmation is on. */
  private pick(
    next: unknown[],
    reason: WarSelectChangeDetail['reason'],
    source: 'pointer' | 'keyboard',
  ): void {
    const before = this.working;
    this.notice = '';
    if (
      this.minSelected > 0 &&
      next.length < this.minSelected &&
      next.length < before.length
    ) {
      this.say(this.text('minReached', this.minSelected));
      return;
    }
    if (this.confirmSelection && this.shown) {
      this.draft = next;
      this.announcement = this.text('summary', next.length);
    } else this.setList(next, reason, source);
    if (this.maxSelected > 0 && next.length >= this.maxSelected)
      this.say(this.text('maxReached', this.maxSelected));
  }

  private toggleValues(
    values: unknown[],
    source: 'pointer' | 'keyboard',
  ): void {
    const current = this.working;
    if (triState(current, values, this.equal) === 'true')
      this.pick(
        without(current, this.removable(values), this.equal),
        'deselect',
        source,
      );
    else {
      const next = add(current, values, this.maxSelected, this.equal);
      if (next.length === current.length)
        this.say(this.text('maxReached', this.maxSelected));
      else this.pick(next, 'select', source);
    }
  }

  /** Shift selects from the last toggled option to this one. */
  private chooseMany(
    index: number,
    source: 'pointer' | 'keyboard',
    event?: MouseEvent | KeyboardEvent,
  ): void {
    const item = this.view[index]!;
    const from = this.view.findIndex((entry) =>
      this.equal(entry.value, this.anchor),
    );
    if (event?.shiftKey && from >= 0) {
      const values = this.view
        .slice(Math.min(from, index), Math.max(from, index) + 1)
        .filter((entry) => !entry.disabled && entry.value !== CREATE)
        .map((entry) => entry.value);
      this.pick(
        add(this.working, values, this.maxSelected, this.equal),
        'select',
        source,
      );
      return;
    }
    this.anchor = item.value;
    if (
      this.selectionBehavior === 'replace' &&
      source === 'pointer' &&
      !event?.ctrlKey &&
      !event?.metaKey
    )
      this.pick([item.value], 'select', source);
    else this.toggleValues([item.value], source);
  }

  private removeTag(value: unknown, source: 'pointer' | 'keyboard'): void {
    if (this.locked || !this.removable([value]).length) return;
    const detail = { value, option: this.itemOf(value)?.option ?? null };
    if (!this.emit('before-remove', detail, { cancelable: true })) return;
    this.pick(without(this.working, [value], this.equal), 'deselect', source);
  }

  private get searching(): boolean {
    return this.searchable || this.creatable || this.freeText;
  }

  private createFrom(raw: string, source: 'pointer' | 'keyboard'): void {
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
    if (!this.emit('before-create', { text }, { cancelable: true })) return;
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
      const option = this.createOption ? this.createOption(text) : text;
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
  private onType(text: string, paste = false): void {
    const parts = this.creatable ? tokens(text, this.tokenSeparators) : [text];
    const rest = paste || parts.length === 1 ? '' : parts.pop()!;
    if (parts.length === 1 && !paste) return this.setQuery(text);
    for (const part of parts) this.createFrom(part, 'keyboard');
    this.setQuery(rest);
  }

  /** Free text and create-on-blur take the query when the list is left. */
  private takeQuery(reason: WarSelectCloseDetail['reason']): void {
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

  private isSame(a: unknown, b: unknown): boolean {
    if (Array.isArray(a) && Array.isArray(b) && this.multiple)
      return a.length === b.length && a.every((v, i) => this.equal(v, b[i]));
    return this.equal(a, b);
  }

  private get locked(): boolean {
    return this.disabled || this.formDisabled || this.readonly;
  }

  private get selected(): Item | undefined {
    const value = this.getValue();
    const found = this.items.find((item) => this.isSame(item.value, value));
    if (found) return (this.remembered = found);
    // Remote results change with the query; the selection keeps its label.
    return this.remembered && this.isSame(this.remembered.value, value)
      ? this.remembered
      : undefined;
  }

  private get empty(): boolean {
    if (this.multiple) return !this.list.length;
    const value = this.getValue();
    return (
      !this.selected &&
      (value === null || value === '' || same(value, this.clearValue))
    );
  }

  /** Validation message of the current state, empty when valid. */
  private get problem(): string {
    if (this.error) return this.error;
    const value = this.getValue();
    if (this.required && this.empty) return this.text('required');
    if (this.multiple && this.list.length < this.minSelected)
      return this.text('minReached', this.minSelected);
    for (const validator of this.validators) {
      const message = validator(value, this.selected?.option ?? null);
      if (message) return message;
    }
    return '';
  }

  private formText(value: unknown): string {
    if (this.serialize) return this.serialize(value);
    if (value === null || value === undefined) return '';
    return isRecord(value) ? JSON.stringify(value) : str(value);
  }

  private submission(disabled: boolean): string | FormData | null {
    if (disabled) return null;
    if (!this.multiple) return this.formText(this.getValue());
    const data = new FormData();
    for (const value of this.list) data.append(this.name, this.formText(value));
    return data;
  }

  private syncForm(): void {
    const disabled = this.disabled || this.formDisabled;
    this.internals?.setFormValue?.(this.submission(disabled));
    const message = this.problem;
    const anchor =
      this.renderRoot?.querySelector<HTMLElement>('[part=trigger]') ??
      undefined;
    if (!message) this.internals?.setValidity?.({});
    else
      this.internals?.setValidity?.(
        !this.error && this.required && this.empty
          ? { valueMissing: true }
          : { customError: true },
        message,
        anchor,
      );
  }

  private commit(
    next: unknown,
    reason: WarSelectChangeDetail['reason'],
    source: WarSelectChangeDetail['source'],
  ): void {
    const previousValue = this.getValue();
    const find = (value: unknown) =>
      this.items.find((item) => this.isSame(item.value, value));
    const nextItem = find(next);
    const detail: WarSelectChangeDetail = {
      value: next,
      previousValue,
      option: nextItem?.option ?? null,
      previousOption: this.selected?.option ?? null,
      reason,
      source,
    };
    if (
      reason !== 'reset' &&
      !this.emit('before-change', detail, { cancelable: true })
    )
      return;
    if (this.multiple) {
      const values = toList(next);
      detail.added = without(values, toList(previousValue), this.equal);
      detail.removed = without(toList(previousValue), values, this.equal);
    }
    this.value = next;
    this.announcement = this.multiple
      ? this.text('summary', toList(next).length)
      : nextItem
        ? this.text('selected', nextItem.label)
        : this.text('cleared');
    if (source !== 'programmatic' && this.validateOn === 'change')
      this.reveal = true;
    this.emit('change', detail);
  }

  private choose(
    index: number,
    source: 'pointer' | 'keyboard',
    event?: MouseEvent | KeyboardEvent,
  ): void {
    const item = this.view[index];
    if (!item || item.disabled || this.locked) return;
    if (item.value === CREATE) return this.createFrom(this.typedQuery, source);
    if (this.multiple) return this.chooseMany(index, source, event);
    const again = this.isSame(item.value, this.getValue());
    this.remembered = item;
    this.hide('select');
    this.focusTrigger();
    if (!again) this.commit(item.value, 'select', source);
    else if (this.allowDeselect)
      this.commit(this.clearValue, 'deselect', source);
  }

  private userClear(source: 'pointer' | 'keyboard'): void {
    if (this.locked || this.empty) return;
    this.setValueFrom(this.cleared, source);
    this.focusTrigger();
  }

  private setValueFrom(next: unknown, source: 'pointer' | 'keyboard'): void {
    if (!this.isSame(next, this.getValue())) this.commit(next, 'clear', source);
  }

  private focusTrigger(): void {
    this.renderRoot.querySelector<HTMLElement>('[part=trigger]')?.focus();
  }

  private apply(open: boolean): void {
    if (open === this.shown) return;
    this.shown = open;
    if (!open) {
      const panel = this.renderRoot.querySelector<HTMLElement>('[part=panel]');
      if (panel?.popover && panel.matches(':popover-open')) panel.hidePopover();
      this.unlisten();
      clearTimeout(this.searchTimer);
      this.composing = false;
      this.draft = undefined;
      return;
    }
    this.notice = '';
    this.scrolled = 0;
    this.draft = this.multiple && this.confirmSelection ? this.list : undefined;
    if (!this.keepQuery) this.typedQuery = this.appliedQuery = '';
    this.computeView();
    this.resetActive(false);
    document.addEventListener('pointerdown', this.onOutside, true);
    window.addEventListener('blur', this.onWindowBlur);
    window.addEventListener('resize', this.place);
    window.addEventListener('scroll', this.place, true);
    if (this.loader) this.load(this.appliedQuery);
    if (this.searching)
      void this.updateComplete.then(() =>
        this.renderRoot
          .querySelector<HTMLInputElement>('[part=search]')
          ?.focus({ preventScroll: true }),
      );
  }

  private unlisten(): void {
    document.removeEventListener('pointerdown', this.onOutside, true);
    window.removeEventListener('blur', this.onWindowBlur);
    window.removeEventListener('resize', this.place);
    window.removeEventListener('scroll', this.place, true);
    this.observer?.disconnect();
    this.observer = undefined;
  }

  private load(query: string, wait = 0): void {
    if (!this.loader) return;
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
      },
      wait,
    );
  }

  private setQuery(query: string): void {
    this.typedQuery = query;
    clearTimeout(this.searchTimer);
    const run = () => {
      this.appliedQuery = query;
      this.emit('search', { query });
      if (this.loader) this.load(query);
      else {
        this.computeView();
        this.resetActive(true);
        this.announcement = this.view.length
          ? this.text('results', this.view.length)
          : this.text('empty');
      }
    };
    if (this.searchDebounce > 0)
      this.searchTimer = setTimeout(run, this.searchDebounce);
    else run();
  }

  private get settings(): SearchSettings {
    return {
      mode: this.matchMode,
      caseSensitive: this.caseSensitive,
      accentSensitive: this.accentSensitive,
      locale: this.locale,
      fields: this.searchFields,
      threshold: this.fuzzyThreshold,
      filter: this.filter,
    };
  }

  private computeView(): void {
    const source =
      (this.loader ? (this.loaded ?? this.options) : this.options) ?? [];
    this.items = this.sorted(
      collectItems(
        this.created.length ? [...source, ...this.created] : source,
        this,
      ),
    );
    if (this.multiple)
      this.known = this.list
        .map((value) => this.itemOf(value))
        .filter((item): item is Item => Boolean(item));
    if (this.resolved !== undefined) {
      const [item] = collectItems([this.resolved], this);
      if (item) this.remembered = item;
    }
    if (!this.searching || this.loader) this.view = this.items;
    else if (this.appliedQuery.length < this.minQueryLength) this.view = [];
    else this.view = filterItems(this.items, this.appliedQuery, this.settings);
    const text = this.appliedQuery.trim();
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
  }

  /** Orders options and groups with the locale's collation. */
  private sorted(items: Item[]): Item[] {
    if (this.sort === 'none') return items;
    const collator = new Intl.Collator(this.locale, this.collation);
    const way = this.sort === 'desc' ? -1 : 1;
    return [...items].sort(
      (a, b) =>
        way *
        (collator.compare(a.group, b.group) ||
          collator.compare(a.label, b.label)),
    );
  }

  private resetActive(first: boolean): void {
    const selected = first
      ? -1
      : this.view.findIndex((item) => this.chosen(item.value));
    this.active =
      selected >= 0 && !this.view[selected]!.disabled ? selected : this.edge(1);
  }

  private edge(step: 1 | -1): number {
    return this.next(step === 1 ? -1 : this.view.length, step, false);
  }

  private next(from: number, step: 1 | -1, wrap = this.wrap): number {
    for (let i = from + step; i >= 0 && i < this.view.length; i += step)
      if (!this.view[i]!.disabled) return i;
    if (wrap) return this.edge(step);
    return from >= 0 && from < this.view.length ? from : -1;
  }

  private page(step: 1 | -1): void {
    for (let i = 0; i < this.pageSize; i++)
      this.active = this.next(this.active, step, false);
  }

  private typeahead(char: string): void {
    clearTimeout(this.typedTimer);
    this.typedTimer = setTimeout(() => (this.typed = ''), 500);
    this.typed += char.toLocaleLowerCase();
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
      if (item.disabled || !item.label.toLocaleLowerCase().startsWith(query))
        continue;
      this.show();
      this.active = index;
      return;
    }
  }

  private readonly onOutside = (event: Event): void => {
    if (!event.composedPath().includes(this)) this.hide('outside');
  };

  private readonly onWindowBlur = (): void => this.hide('blur');

  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (this.locked || event.isComposing || this.composing) return;
    const { key } = event;
    const inSearch = (event.target as Element).matches('[part=search]');
    if (this.multiple && this.multipleKey(event, inSearch)) {
      event.preventDefault();
      return;
    }
    if (
      key === 'Tab' &&
      this.creatable &&
      this.tokenSeparators.includes('\t') &&
      this.typedQuery
    ) {
      event.preventDefault();
      this.createFrom(this.typedQuery, 'keyboard');
      return;
    }
    const printable =
      key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;
    if (!inSearch && printable && (key !== ' ' || this.typed)) {
      event.preventDefault();
      if (this.searching) {
        this.show();
        this.setQuery(key);
      } else this.typeahead(key);
      return;
    }
    if (!this.shown) {
      if (this.clearable && (key === 'Delete' || key === 'Backspace')) {
        event.preventDefault();
        this.userClear('keyboard');
        return;
      }
      if (!['ArrowDown', 'ArrowUp', 'Enter', ' ', 'Home', 'End'].includes(key))
        return;
      event.preventDefault();
      this.show();
      if (key === 'Home') this.active = this.edge(1);
      if (key === 'End') this.active = this.edge(-1);
      return;
    }
    if (key === 'Tab') {
      if (inSearch) this.focusTrigger();
      this.hide('tab');
      return;
    }
    if (inSearch && ['Home', 'End', ' '].includes(key)) return;
    if (key === 'Escape') {
      event.stopPropagation();
      this.hide('escape');
      this.focusTrigger();
    } else if (key === 'ArrowDown') this.active = this.next(this.active, 1);
    else if (key === 'ArrowUp') this.active = this.next(this.active, -1);
    else if (key === 'PageDown') this.page(1);
    else if (key === 'PageUp') this.page(-1);
    else if (key === 'Home') this.active = this.edge(1);
    else if (key === 'End') this.active = this.edge(-1);
    else if (key === 'Enter' && this.freeText && !this.view[this.active]) {
      this.takeQuery('tab');
      this.hide('select');
      this.focusTrigger();
    } else if (key === 'Enter' || key === ' ')
      this.choose(this.active, 'keyboard', event);
    else return;
    event.preventDefault();
  };

  /** Chip and bulk shortcuts; returns whether the key was used. */
  private multipleKey(event: KeyboardEvent, inSearch: boolean): boolean {
    const { key } = event;
    const idle = !inSearch || !this.typedQuery;
    if (key === 'Backspace' && idle) {
      const last = this.removable(this.working).at(-1);
      if (last !== undefined) this.removeTag(last, 'keyboard');
      return true;
    }
    const rtl = getComputedStyle(this).direction === 'rtl';
    if (key === (rtl ? 'ArrowRight' : 'ArrowLeft') && idle) {
      const chips =
        this.renderRoot.querySelectorAll<HTMLElement>('[part=tag-remove]');
      chips[chips.length - 1]?.focus();
      return chips.length > 0;
    }
    if (!this.shown) return false;
    if ((event.ctrlKey || event.metaKey) && key.toLowerCase() === 'a') {
      if (inSearch && this.typedQuery) return false;
      this.toggleValues(this.scope(), 'keyboard');
      return true;
    }
    if (event.shiftKey && (key === 'ArrowDown' || key === 'ArrowUp')) {
      const from = this.view[this.active];
      this.active = this.next(this.active, key === 'ArrowDown' ? 1 : -1);
      const values = [from, this.view[this.active]]
        .filter((item) => item && item.value !== CREATE)
        .map((item) => item!.value);
      this.pick(
        add(this.working, values, this.maxSelected, this.equal),
        'select',
        'keyboard',
      );
      return true;
    }
    return false;
  }

  private readonly onFocusOut = (event: FocusEvent): void => {
    const next = event.relatedTarget as Node | null;
    if (next && (this.contains(next) || this.renderRoot.contains(next))) return;
    this.touchedState = true;
    if (this.validateOn === 'blur') this.reveal = true;
    if (next) this.hide('blur');
  };

  private get presentation(): 'dropdown' | 'sheet' | 'fullscreen' {
    return window.innerWidth <= this.mobileBreakpoint
      ? this.mobileMode
      : 'dropdown';
  }

  private get virtualised(): boolean {
    return (
      (this.virtual ||
        (this.virtualThreshold > 0 &&
          this.view.length > this.virtualThreshold)) &&
      !this.view.some((item) => item.group)
    );
  }

  private get listHeight(): number {
    return (
      this.renderRoot?.querySelector<HTMLElement>('[part=listbox]')
        ?.clientHeight || 256
    );
  }

  /** Places the popup below or above, within the viewport. */
  private readonly place = (event?: Event): void => {
    if (!this.shown || (event && event.composedPath().includes(this))) return;
    const panel = this.renderRoot.querySelector<HTMLElement>('[part=panel]');
    const list = this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
    const box = this.renderRoot.querySelector<HTMLElement>('.box');
    if (!panel || !list || !box) return;
    const mode = this.presentation;
    if (mode !== 'dropdown') {
      panel.style.cssText = '';
      list.style.maxBlockSize = '';
      if (typeof panel.showPopover === 'function') {
        panel.popover = 'manual';
        if (!panel.matches(':popover-open')) panel.showPopover();
      }
      return;
    }
    list.style.maxBlockSize = '';
    panel.style.translate = '';
    // The top layer keeps scrolling or clipping ancestors from cutting the list.
    const layered = typeof panel.showPopover === 'function';
    if (layered) {
      panel.popover = 'manual';
      if (!panel.matches(':popover-open')) panel.showPopover();
      const width = `${box.getBoundingClientRect().width}px`;
      panel.style.inlineSize = this.panelWidth === 'auto' ? '' : width;
      panel.style.minInlineSize = width;
    }
    const [side, align] = this.placement.split('-') as [
      'top' | 'bottom',
      'start' | 'end',
    ];
    const view = document.documentElement;
    const anchor = box.getBoundingClientRect();
    const rtl = getComputedStyle(this).direction === 'rtl';
    const result = position({
      anchor,
      panel: { width: panel.offsetWidth, height: panel.offsetHeight },
      viewport: {
        width: view.clientWidth || window.innerWidth,
        height: view.clientHeight || window.innerHeight,
      },
      side,
      align,
      offset: this.panelOffset,
      rtl,
    });
    panel.dataset.side = result.side;
    if (panel.offsetHeight > result.available) {
      const chrome = panel.offsetHeight - list.offsetHeight;
      list.style.maxBlockSize = `${Math.max(48, result.available - chrome)}px`;
    }
    if (!layered) {
      if (result.shift) panel.style.translate = `${result.shift}px 0`;
      return;
    }
    const left =
      (align === 'start') !== rtl
        ? anchor.left
        : anchor.right - panel.offsetWidth;
    const top =
      result.side === 'bottom'
        ? anchor.bottom + this.panelOffset
        : anchor.top - this.panelOffset - panel.offsetHeight;
    panel.style.inset = `${top}px auto auto ${left + result.shift}px`;
  };

  /** Text of light-DOM elements referenced by id, which shadow ARIA cannot point at. */
  private textOf(ids: string | null): string {
    const root = this.getRootNode() as Document | ShadowRoot;
    return (ids ?? '')
      .split(/\s+/)
      .map((id) => (id ? root.getElementById?.(id)?.textContent : ''))
      .join(' ')
      .trim();
  }

  private get accessibleName(): string {
    const labels = [...(this.internals?.labels ?? [])];
    return (
      this.textOf(this.labelledBy) ||
      this.hostLabel ||
      this.label ||
      labels.map((node) => node.textContent?.trim()).join(' ')
    );
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (!this.hasUpdated && this.value === undefined) this.value = this.initial;
    if (changed.has('loader') && this.hasUpdated) {
      this.requests.clear();
      this.loaded = undefined;
      this.pending = false;
      if (this.shown) this.load(this.appliedQuery);
    }
    this.computeView();
    this.toggleAttribute('virtual-active', this.virtualised);
    if (this.locked) {
      this.hide('locked');
      this.open = false;
    } else if (this.open !== this.shown) this.apply(this.open);
    this.resolveMissing();
  }

  private resolveMissing(): void {
    const value = this.getValue();
    if (!this.resolveValue || this.empty || this.selected) return;
    if (same(this.resolving, value)) return;
    this.resolving = value;
    void this.resolveValue(value).then(
      (option) => (this.resolved = option),
      () => undefined,
    );
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    this.syncForm();
    if (!this.shown) return;
    this.place();
    const panel = this.renderRoot.querySelector('[part=panel]');
    if (!this.observer && panel && typeof ResizeObserver === 'function') {
      this.observer = new ResizeObserver(() => this.place());
      this.observer.observe(this);
    }
    if (this.active < 0) return;
    if (!this.virtualised) {
      this.renderRoot
        .querySelector(`#${this.uid}-option-${this.active}`)
        ?.scrollIntoView?.({ block: 'nearest' });
    } else if (changed.has('active')) {
      const list = this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
      const next = revealRow(
        this.active,
        this.scrolled,
        this.listHeight,
        this.rowHeight,
      );
      if (!list || next === this.scrolled) return;
      list.scrollTop = next;
      this.scrolled = next;
    }
  }

  private renderLabel(item: Item) {
    const ranges =
      this.searching && !this.noHighlight
        ? highlight(item.label, this.appliedQuery, this.settings)
        : [];
    if (this.renderOption)
      return this.renderOption(item.option, {
        label: item.label,
        selected: this.chosen(item.value),
        query: this.appliedQuery,
        ranges,
      });
    const parts: unknown[] = [];
    let from = 0;
    for (const [start, end] of ranges) {
      parts.push(
        item.label.slice(from, start),
        html`<mark>${item.label.slice(start, end)}</mark>`,
      );
      from = end;
    }
    parts.push(item.label.slice(from));
    const extra = (accessor: WarSelectAccessor) =>
      isRecord(item.option) ? read(item.option, accessor, 0) : undefined;
    const icon = extra(this.optionIcon);
    const description = extra(this.optionDescription);
    const badge = extra(this.optionBadge);
    return html`${
        icon
          ? html`<span part="icon" aria-hidden="true">${icon}</span>`
          : nothing
      }<span class="text" dir="auto"
        >${parts}${
          description
            ? html`<span part="description">${description}</span>`
            : nothing
        }</span
      >${
        badge !== undefined && badge !== ''
          ? html`<span part="badge">${badge}</span>`
          : nothing
      }`;
  }

  private renderItem(item: Item, index: number) {
    const selected = this.chosen(item.value);
    const full =
      this.multiple &&
      !selected &&
      this.maxSelected > 0 &&
      this.working.length >= this.maxSelected;
    const virtual = this.virtualised;
    const check = this.multiple || this.checkIndicator;
    return html`<div
      part="option"
      role="option"
      id="${this.uid}-option-${index}"
      aria-selected=${selected ? 'true' : 'false'}
      aria-disabled=${item.disabled || full ? 'true' : nothing}
      aria-setsize=${virtual ? this.view.length : nothing}
      aria-posinset=${virtual ? index + 1 : nothing}
      style=${virtual ? `block-size: ${this.rowHeight}px` : nothing}
      ?data-selected=${selected}
      ?data-disabled=${item.disabled || full}
      ?data-active=${index === this.active}
      ?data-create=${item.value === CREATE}
      @pointermove=${() => !item.disabled && (this.active = index)}
      @mousedown=${(event: Event) => event.preventDefault()}
      @click=${(event: MouseEvent) => this.choose(index, 'pointer', event)}
    >
      ${
        check && item.value !== CREATE
          ? html`<span class="check" aria-hidden="true"
              >${selected ? '✓' : ''}</span
            >`
          : nothing
      }
      ${this.renderLabel(item)}
    </div>`;
  }

  private renderList() {
    if (this.virtualised) {
      const { start, end } = windowOf(
        this.view.length,
        this.scrolled,
        this.listHeight,
        this.rowHeight,
        this.overscan,
      );
      const space = (rows: number) =>
        html`<div
          role="presentation"
          style="block-size: ${rows * this.rowHeight}px"
        ></div>`;
      return [
        space(start),
        ...this.view
          .slice(start, end)
          .map((item, i) => this.renderItem(item, start + i)),
        space(this.view.length - end),
      ];
    }
    const groups = [...new Set(this.view.map((item) => item.group))];
    return groups.map((group, g) => {
      const rows = this.view.map((item, index) =>
        item.group === group ? this.renderItem(item, index) : nothing,
      );
      if (!group) return rows;
      const id = `${this.uid}-group-${g}`;
      const count = this.view.filter((item) => item.group === group).length;
      const title = this.renderGroup?.(group, count) ?? group;
      const state = triState(this.working, this.scope(group), this.equal);
      return html`<div role="group" aria-labelledby=${id}>
        ${
          this.multiple && this.groupSelect
            ? html`<button
                part="group-label"
                type="button"
                id=${id}
                tabindex="-1"
                data-state=${state}
                @mousedown=${(event: Event) => event.preventDefault()}
                @click=${() => this.toggleValues(this.scope(group), 'pointer')}
              >
                <span class="check" aria-hidden="true"
                  >${state === 'true' ? '✓' : state === 'mixed' ? '–' : ''}</span
                >${title}
              </button>`
            : // prettier-ignore
              html`<div part="group-label" role="presentation" id=${id}>${title}</div>`
        }
        ${rows}
      </div>`;
    });
  }

  private get statusText(): string {
    if (this.creating) return this.text('creating');
    if (this.pending || this.loading) return this.text('loading');
    if (this.loadFailed) return this.text('loadError');
    if (this.typedQuery.length < this.minQueryLength)
      return this.text('minQuery', this.minQueryLength);
    if (this.view.length) return '';
    const bare = !this.items.length && !this.typedQuery && !this.loader;
    return this.text(bare ? 'noOptions' : 'empty');
  }

  private renderSelected(selected: Item | undefined, value: unknown) {
    if (this.renderValue)
      return this.renderValue(selected?.option ?? null, value);
    // A value without a matching option stays visible instead of being dropped.
    if (!selected) return isRecord(value) ? '' : str(value);
    return this.showGroupInValue && selected.group
      ? `${selected.group} / ${selected.label}`
      : selected.label;
  }

  private get chips(): Chip[] {
    let values = this.list;
    if (this.tagOrder === 'list') {
      const at = (v: unknown) =>
        this.items.findIndex((item) => this.equal(item.value, v));
      values = [...values].sort((a, b) => at(a) - at(b));
    }
    return values.map((value) => {
      const item = this.itemOf(value);
      const option = item?.option ?? value;
      const label = item?.label ?? str(value);
      return {
        value,
        option,
        label: this.tagLabel?.(option, label) ?? label,
        locked: !this.removable([value]).length,
      };
    });
  }

  private get summarised(): boolean {
    return (
      this.tagDisplay === 'summary' ||
      (this.summaryThreshold > 0 && this.list.length > this.summaryThreshold)
    );
  }

  private renderTags() {
    if (!this.multiple || this.summarised || this.empty) return nothing;
    return renderChips({
      chips: this.chips,
      max: this.maxTags,
      expanded: this.expandedTags,
      readonly: this.locked,
      rtl: getComputedStyle(this).direction === 'rtl',
      removeLabel: (label) => this.text('remove', label),
      moreLabel: (count) => this.text('more', count),
      render: this.renderTag,
      remove: (value, source) => this.removeTag(value, source),
      expand: () => (this.expandedTags = true),
      focusTrigger: () => this.focusTrigger(),
    });
  }

  private renderSelectAll() {
    if (!this.multiple || !this.selectAll) return nothing;
    const state = triState(this.working, this.scope(), this.equal);
    return html`<button
      part="select-all"
      type="button"
      role="checkbox"
      aria-checked=${state}
      @mousedown=${(event: Event) => event.preventDefault()}
      @click=${() => this.toggleValues(this.scope(), 'pointer')}
    >
      <span class="check" aria-hidden="true"
        >${state === 'true' ? '✓' : state === 'mixed' ? '–' : '☐'}</span
      >${this.text('selectAll')}
    </button>`;
  }

  override render() {
    const selected = this.selected;
    const value = this.getValue();
    const empty = this.empty;
    const message =
      this.error ||
      (this.reveal || this.validateOn === 'always' ? this.problem : '');
    const invalid =
      this.invalid ||
      Boolean(message) ||
      (this.hostInvalid !== null && this.hostInvalid !== 'false');
    const description = [this.textOf(this.describedBy), this.hint]
      .filter(Boolean)
      .join(' ');
    const name = this.accessibleName;
    const busy = this.pending || this.loading;
    const status = this.shown ? this.statusText : '';
    const descendant =
      this.shown && this.active >= 0 && this.view[this.active]
        ? `${this.uid}-option-${this.active}`
        : nothing;
    return html`
      ${
        this.label
          ? html`<span part="label" @click=${() => this.focusTrigger()}
              >${this.label}</span
            >`
          : nothing
      }
      <div class="control" @focusout=${this.onFocusOut}>
        <div class="box">
          ${this.renderTags()}
          <button
            part="trigger"
            type="button"
            role="combobox"
            aria-haspopup="listbox"
            aria-expanded=${this.shown ? 'true' : 'false'}
            aria-controls="${this.uid}-listbox"
            aria-activedescendant=${this.searching ? nothing : descendant}
            ?data-open=${this.shown}
            aria-label=${name || nothing}
            aria-describedby=${description ? `${this.uid}-hint` : nothing}
            aria-invalid=${invalid ? 'true' : nothing}
            aria-errormessage=${message ? `${this.uid}-error` : nothing}
            aria-required=${this.required ? 'true' : nothing}
            aria-readonly=${this.readonly ? 'true' : nothing}
            aria-busy=${busy ? 'true' : nothing}
            ?disabled=${this.disabled || this.formDisabled}
            ?data-empty=${empty}
            ?data-unresolved=${!empty && !selected}
            @click=${() => (this.shown ? this.hide('trigger') : this.show())}
            @keydown=${this.onKeydown}
          >
            <slot name="prefix"></slot>
            ${
              empty
                ? html`<span part="placeholder">${this.placeholder}</span>`
                : this.multiple
                  ? html`<span
                      part="value"
                      class=${this.summarised ? '' : 'announce'}
                      >${this.text('summary', this.list.length)}</span
                    >`
                  : html`<span part="value"
                      >${this.renderSelected(selected, value)}</span
                    >`
            }
            <span aria-hidden="true">${busy ? '…' : '▾'}</span>
          </button>
          ${
            this.clearable && !empty && !this.locked
              ? html`<button
                  part="clear"
                  type="button"
                  aria-label=${this.text('clear')}
                  @click=${() => this.userClear('pointer')}
                >
                  ×
                </button>`
              : nothing
          }
          <slot name="suffix"></slot>
        </div>
        <div
          part="panel"
          data-align=${this.placement.endsWith('end') ? 'end' : 'start'}
          data-width=${this.panelWidth}
          data-mode=${this.presentation}
          style="--war-select-offset: ${this.panelOffset}px"
          ?hidden=${!this.shown}
        >
          <slot name="header"></slot>
          ${
            this.searching
              ? html`<input
                  part="search"
                  type="text"
                  role="combobox"
                  autocomplete="off"
                  autocapitalize="off"
                  spellcheck="false"
                  inputmode="search"
                  enterkeyhint=${this.creatable ? 'enter' : 'done'}
                  dir="auto"
                  aria-autocomplete="list"
                  aria-expanded="true"
                  aria-controls="${this.uid}-listbox"
                  aria-activedescendant=${descendant}
                  aria-label=${this.text('search')}
                  .value=${this.typedQuery}
                  @keydown=${this.onKeydown}
                  @compositionstart=${() => (this.composing = true)}
                  @compositionend=${(event: Event) => {
                    this.composing = false;
                    this.onType((event.target as HTMLInputElement).value);
                  }}
                  @paste=${(event: ClipboardEvent) => {
                    const text = event.clipboardData?.getData('text') ?? '';
                    if (
                      !this.creatable ||
                      tokens(text, this.tokenSeparators).length < 2
                    )
                      return;
                    event.preventDefault();
                    this.onType(this.typedQuery + text, true);
                  }}
                  @input=${(event: Event) => {
                    if (!this.composing)
                      this.onType((event.target as HTMLInputElement).value);
                  }}
                />`
              : nothing
          }
          ${this.renderSelectAll()}
          ${
            this.notice
              ? html`<div part="notice">${this.notice}</div>`
              : nothing
          }
          ${
            status
              ? html`<div part="message">
                  ${
                    !busy && !this.loadFailed && this.renderEmpty
                      ? this.renderEmpty(this.typedQuery)
                      : status
                  }
                  ${
                    this.loadFailed && !busy
                      ? html`<button
                          part="retry"
                          type="button"
                          @click=${() => this.reload()}
                        >
                          ${this.text('retry')}
                        </button>`
                      : nothing
                  }
                </div>`
              : nothing
          }
          <div
            part="listbox"
            role="listbox"
            tabindex="-1"
            id="${this.uid}-listbox"
            aria-label=${name || nothing}
            aria-busy=${busy ? 'true' : nothing}
            aria-multiselectable=${this.multiple ? 'true' : nothing}
            ?hidden=${!this.shown}
            @scroll=${(event: Event) => {
              if (this.virtualised)
                this.scrolled = (event.target as HTMLElement).scrollTop;
            }}
          >
            ${this.renderList()}
          </div>
          <slot name="footer"></slot>
          ${
            this.multiple && this.confirmSelection
              ? html`<div part="footer">
                  <button type="button" @click=${() => this.cancel()}>
                    ${this.text('cancel')}
                  </button>
                  <button type="button" @click=${() => this.done()}>
                    ${this.text('done')}
                  </button>
                </div>`
              : nothing
          }
        </div>
      </div>
      <div part="hint" id="${this.uid}-hint" ?hidden=${!this.hint}>
        ${description}
      </div>
      <div part="error" id="${this.uid}-error" ?hidden=${!message}>
        ${message}
      </div>
      <div class="announce" role="status">${this.announcement}</div>
    `;
  }
}

defineWarElement('select', WarSelect);
