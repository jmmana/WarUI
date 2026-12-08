import { html, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { forcedColors, reducedMotion } from '../../base/styles.js';
import { WarElement } from '../../base/war-element.js';
import { SelectRequests, type WarSelectLoader } from './select-loader.js';
import {
  collectItems,
  isRecord,
  same,
  str,
  type Item,
  type WarSelectAccessor,
} from './select-model.js';
import { position } from './select-position.js';
import {
  filterItems,
  highlight,
  type SearchSettings,
  type WarSelectFilter,
} from './select-search.js';
import { selectStyles } from './select-styles.js';

export type { WarSelectAccessor, WarSelectFilter, WarSelectLoader };

/** Detail of `war-change` and `war-before-change`. */
export interface WarSelectChangeDetail {
  value: unknown;
  previousValue: unknown;
  option: unknown;
  previousOption: unknown;
  reason: 'select' | 'reset' | 'clear' | 'deselect' | 'api';
  source: 'pointer' | 'keyboard' | 'programmatic';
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

/** Every built-in text; `{count}`, `{label}` are replaced. */
export interface WarSelectMessages {
  required: string;
  clear: string;
  search: string;
  loading: string;
  empty: string;
  minQuery: string;
  loadError: string;
  retry: string;
  results: string;
  selected: string;
  cleared: string;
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

const defaultMessages: WarSelectMessages = {
  required: 'Please select an option.',
  clear: 'Clear selection',
  search: 'Search options',
  loading: 'Loading…',
  empty: 'No results',
  minQuery: 'Type at least {count} characters',
  loadError: 'Could not load options',
  retry: 'Retry',
  results: '{count} results available',
  selected: '{label} selected',
  cleared: 'Selection cleared',
};

let nextId = 0;

/**
 * Single-value dropdown select with search, async loading, validation, native form participation and full keyboard support.
 *
 * `options` accepts strings, numbers, objects, or groups shaped `{ label, options }`.
 * Like a native select, `value` always holds the current selection and `default-value` sets the initial one
 * (the React adapter keeps a controlled `value` until the app changes it). `null` means no selection unless an option has that value.
 *
 * @tag war-select
 * @slot prefix - Content before the selected value.
 * @slot suffix - Content or actions after the trigger.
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
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    reducedMotion,
    forcedColors,
    selectStyles,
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
  declare messages: Partial<WarSelectMessages>;
  declare variant: 'outlined' | 'filled' | 'borderless';
  declare status: 'default' | 'warning' | 'success';
  declare labelPosition: 'top' | 'inline';
  declare fullWidth: boolean;
  declare stickyGroups: boolean;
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
    return this.value === undefined ? (this.defaultValue ?? null) : this.value;
  }

  /** Changes the value and reports it with reason `api`. */
  setValue(value: unknown): void {
    if (!this.isSame(value, this.getValue()))
      this.commit(value, 'api', 'programmatic');
  }

  /** Clears the selection to `clearValue`. */
  clear(): void {
    if (!this.isSame(this.clearValue, this.getValue()))
      this.commit(this.clearValue, 'clear', 'programmatic');
  }

  /** Restores the default value and the pristine validation state. */
  reset(): void {
    this.formResetCallback();
  }

  /** Whether the value differs from the default one. */
  get dirty(): boolean {
    return !this.isSame(this.getValue(), this.defaultValue ?? null);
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
    const next = this.defaultValue ?? null;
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

  private text(key: keyof WarSelectMessages, data = ''): string {
    return (this.messages[key] ?? defaultMessages[key]).replace(
      /\{(count|label)\}/,
      data,
    );
  }

  private isSame(a: unknown, b: unknown): boolean {
    if (same(a, b)) return true;
    return this.isValueEqual && a !== null && b !== null && a !== undefined
      ? this.isValueEqual(a, b)
      : false;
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

  private syncForm(): void {
    const disabled = this.disabled || this.formDisabled;
    this.internals?.setFormValue?.(
      disabled ? null : this.formText(this.getValue()),
    );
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
    this.value = next;
    this.announcement = nextItem
      ? this.text('selected', nextItem.label)
      : this.text('cleared');
    if (source !== 'programmatic' && this.validateOn === 'change')
      this.reveal = true;
    this.emit('change', detail);
  }

  private choose(index: number, source: 'pointer' | 'keyboard'): void {
    const item = this.view[index];
    if (!item || item.disabled || this.locked) return;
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
    this.commit(this.clearValue, 'clear', source);
    this.focusTrigger();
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
      return;
    }
    if (!this.keepQuery) this.typedQuery = this.appliedQuery = '';
    this.computeView();
    this.resetActive(false);
    document.addEventListener('pointerdown', this.onOutside, true);
    window.addEventListener('blur', this.onWindowBlur);
    window.addEventListener('resize', this.place);
    window.addEventListener('scroll', this.place, true);
    if (this.loader) this.load(this.appliedQuery);
    if (this.searchable)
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
          ? this.text('results', str(this.view.length))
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
    this.items = collectItems(
      (this.loader ? (this.loaded ?? this.options) : this.options) ?? [],
      this,
    );
    if (this.resolved !== undefined) {
      const [item] = collectItems([this.resolved], this);
      if (item) this.remembered = item;
    }
    if (!this.searchable || this.loader) this.view = this.items;
    else if (this.appliedQuery.length < this.minQueryLength) this.view = [];
    else this.view = filterItems(this.items, this.appliedQuery, this.settings);
  }

  private resetActive(first: boolean): void {
    const selected = first
      ? -1
      : this.view.findIndex((item) => this.isSame(item.value, this.getValue()));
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
    const printable =
      key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;
    if (!inSearch && printable && (key !== ' ' || this.typed)) {
      event.preventDefault();
      if (this.searchable) {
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
    else if (key === 'Enter' || key === ' ')
      this.choose(this.active, 'keyboard');
    else return;
    event.preventDefault();
  };

  private readonly onFocusOut = (event: FocusEvent): void => {
    const next = event.relatedTarget as Node | null;
    if (next && (next === (this as Node) || this.renderRoot.contains(next)))
      return;
    this.touchedState = true;
    if (this.validateOn === 'blur') this.reveal = true;
    if (next) this.hide('blur');
  };

  /** Places the popup below or above, within the viewport. */
  private readonly place = (event?: Event): void => {
    if (!this.shown || (event && event.composedPath().includes(this))) return;
    const panel = this.renderRoot.querySelector<HTMLElement>('[part=panel]');
    const list = this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
    const box = this.renderRoot.querySelector<HTMLElement>('.box');
    if (!panel || !list || !box) return;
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
    if (!this.hasUpdated && this.value === undefined)
      this.value = this.defaultValue ?? null;
    if (changed.has('loader') && this.hasUpdated) {
      this.requests.clear();
      this.loaded = undefined;
      this.pending = false;
      if (this.shown) this.load(this.appliedQuery);
    }
    this.computeView();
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
    if (this.active >= 0)
      this.renderRoot
        .querySelector(`#${this.uid}-option-${this.active}`)
        ?.scrollIntoView?.({ block: 'nearest' });
  }

  private renderLabel(item: Item) {
    const ranges =
      this.searchable && !this.noHighlight
        ? highlight(item.label, this.appliedQuery, this.settings)
        : [];
    if (this.renderOption)
      return this.renderOption(item.option, {
        label: item.label,
        selected: this.isSame(item.value, this.getValue()),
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
    return html`<span class="text">${parts}</span>`;
  }

  private renderItem(item: Item, index: number) {
    return html`<div
      part="option"
      role="option"
      id="${this.uid}-option-${index}"
      aria-selected=${
        this.isSame(item.value, this.getValue()) ? 'true' : 'false'
      }
      aria-disabled=${item.disabled ? 'true' : nothing}
      ?data-active=${index === this.active}
      @pointermove=${() => !item.disabled && (this.active = index)}
      @mousedown=${(event: Event) => event.preventDefault()}
      @click=${() => this.choose(index, 'pointer')}
    >
      ${this.renderLabel(item)}
    </div>`;
  }

  private renderList() {
    const groups = [...new Set(this.view.map((item) => item.group))];
    return groups.map((group, g) => {
      const rows = this.view.map((item, index) =>
        item.group === group ? this.renderItem(item, index) : nothing,
      );
      if (!group) return rows;
      const id = `${this.uid}-group-${g}`;
      return html`<div role="group" aria-labelledby=${id}>
        <div part="group-label" role="presentation" id=${id}>${group}</div>
        ${rows}
      </div>`;
    });
  }

  private get statusText(): string {
    if (this.pending || this.loading) return this.text('loading');
    if (this.loadFailed) return this.text('loadError');
    if (this.typedQuery.length < this.minQueryLength)
      return this.text('minQuery', str(this.minQueryLength));
    return this.view.length ? '' : this.text('empty');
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
          <button
            part="trigger"
            type="button"
            role="combobox"
            aria-haspopup="listbox"
            aria-expanded=${this.shown ? 'true' : 'false'}
            aria-controls="${this.uid}-listbox"
            aria-activedescendant=${this.searchable ? nothing : descendant}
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
          style="--war-select-offset: ${this.panelOffset}px"
          ?hidden=${!this.shown}
        >
          ${
            this.searchable
              ? html`<input
                  part="search"
                  type="text"
                  role="combobox"
                  autocomplete="off"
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
                    this.setQuery((event.target as HTMLInputElement).value);
                  }}
                  @input=${(event: Event) => {
                    if (!this.composing)
                      this.setQuery((event.target as HTMLInputElement).value);
                  }}
                />`
              : nothing
          }
          ${
            status
              ? html`<div part="message">
                  ${status}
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
            ?hidden=${!this.shown}
          >
            ${this.renderList()}
          </div>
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
