import { html, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import {
  MultiValueModel,
  tokenize,
  type BlurBehavior,
  type EscapeBehavior,
  type MultiChange,
  type MultiChangeReason,
  type OptionItem,
  type OptionModelConfig,
  type ValueChangeDetail,
  type ValueModelProps,
} from '@warlockcode/warui-core';
import { defineWarElement } from '../../base/registration.js';
import { WarAutocomplete } from '../autocomplete/war-autocomplete.js';
import { comboBoxStyles } from './combo-box-styles.js';

/** How the typed text is matched against option labels. */
export type WarComboBoxFilterMode =
  'contains' | 'startsWith' | 'wordStart' | 'fuzzy' | 'none';

/** Custom filter: return `true` to keep the option. */
export type WarComboBoxPredicate = (option: unknown, query: string) => boolean;

const STRATEGY = {
  contains: 'substring',
  startsWith: 'substring',
  wordStart: 'wordStart',
  fuzzy: 'fuzzy',
  none: 'substring',
} as const;

type Accessor = (item: unknown) => unknown;

/** Texts shown by the validation messages; `{count}` is replaced. */
export interface WarComboBoxMessages {
  required: string;
  min: string;
  max: string;
  strict: string;
  checking: string;
}

const MESSAGES: WarComboBoxMessages = {
  required: 'Please fill in this field.',
  min: 'Select at least {count}.',
  max: 'Select at most {count}.',
  strict: 'Pick a value from the list.',
  checking: 'Checking…',
};

const CREATE = 'war-create';
const ALL = 'war-select-all';

const action = (id: string, label: string): OptionItem<unknown> =>
  ({
    id,
    label,
    value: id,
    item: id,
    index: -1,
    disabled: false,
  }) as unknown as OptionItem<unknown>;

const fold = (text: string, caseSensitive: boolean, plain: boolean): string => {
  const base = plain ? text.normalize('NFD').replace(/\p{M}/gu, '') : text;
  return caseSensitive ? base : base.toLowerCase();
};

/**
 * Editable field with a drop-down button: type to filter the list, or open it and pick.
 * It shares the properties, events and form behaviour of `war-autocomplete`.
 * @tag war-combo-box
 * @attr {string} value - Committed value (the option value, as a string).
 * @attr {string} default-value - Initial value, restored by a form reset. Read once.
 * @attr {string} filter-mode - contains, startsWith, wordStart, fuzzy or none.
 * @attr {boolean} case-sensitive - Match upper and lower case exactly (contains and startsWith).
 * @attr {number} max-results - Show at most this many options; 0 shows all.
 * @attr {boolean} open-on-focus - Open the list when the field receives focus.
 * @attr {string} toggle-label - Accessible name of the drop-down button.
 * @attr {boolean} multiple - Select several values, shown as removable chips.
 * @attr {boolean} creatable - Offer to create a value from the typed text.
 * @attr {string} delimiters - Characters that split typed or pasted text into several values.
 * @attr {number} max-selected - Most values that can be selected; 0 means no limit.
 * @attr {number} min-selected - Fewest values for the field to be valid.
 * @attr {string} chip-layout - wrap, single-line or summary.
 * @attr {number} max-chips - Chips shown before the "+N more" button; 0 shows all.
 * @attr {boolean} collapse-on-blur - Show the summary while the field is not focused.
 * @attr {string} summary-text - Summary template; `{count}` is replaced.
 * @attr {boolean} reorderable - Reorder chips by dragging or with Alt and the arrow keys.
 * @attr {string} backspace - remove, highlight or none: Backspace on an empty input.
 * @attr {boolean} checkboxes - Show a check box on each option of a multiple selection.
 * @attr {boolean} select-all - Add a "Select all" row to a multiple selection.
 * @attr {string} close-on-select - "true" or "false"; single selection closes by default.
 * @attr {string} blur-behavior - revert, keep, commit or clear uncommitted text.
 * @attr {string} escape-behavior - close-only, revert or clear on a second Escape.
 * @attr {boolean} commit-on-tab - Tab selects the highlighted option.
 * @attr {boolean} no-wrap - Arrow keys stop at both ends of the list.
 * @attr {boolean} select-only - The text cannot be edited; typing jumps to a matching option.
 * @attr {boolean} inline-complete - Complete the text with the first option that starts with it.
 * @attr {boolean} show-label - Show the label above the field, with the required mark.
 * @attr {string} helper-text - Help shown below the field.
 * @attr {string} error-message - Error set by the application.
 * @attr {string} validate-on - change, blur or submit: when errors become visible.
 * @attr {string} serialize-mode - multiple, delimited or json: how several values are submitted.
 * @attr {boolean} strict - Typed text that matches no option makes the field invalid.
 * @attr {boolean} loading - Mark the options as loading.
 * @fires {CustomEvent<{value: unknown, reason: string}>} war-change - The committed value changed.
 * @fires {CustomEvent<{text: string, reason: string}>} war-input - The text changed.
 * @fires {CustomEvent<{query: string, count: number}>} war-filter-change - The typed text filtered the list.
 * @fires {CustomEvent<void>} war-open - The list opened.
 * @fires {CustomEvent<void>} war-close - The list closed.
 * @fires {CustomEvent<{kind: string, limit: number}>} war-limit - A selection limit blocked a change.
 * @fires {CustomEvent<{text: string, message: string}>} war-reject - A new value was refused.
 * @fires {CustomEvent<{dirty: boolean, touched: boolean}>} war-state-change - Dirty or touched changed.
 * @slot prefix - Content before the input.
 * @slot suffix - Content after the input.
 * @csspart label - Visible label.
 * @csspart chips - List of selected values.
 * @csspart chip - One selected value.
 * @csspart chip-remove - Remove button of a chip.
 * @csspart more - The "+N more" button.
 * @csspart helper - Help text.
 * @csspart error - Error text.
 * @csspart base - Wrapper of the field.
 * @csspart input - Native input.
 * @csspart toggle - Drop-down button.
 * @csspart listbox - The popup list.
 * @csspart option - One option.
 */
export class WarComboBox extends WarAutocomplete {
  static override properties = {
    ...WarAutocomplete.properties,
    defaultValue: { attribute: 'default-value' },
    filterMode: { attribute: 'filter-mode', reflect: true },
    caseSensitive: { type: Boolean, attribute: 'case-sensitive' },
    filterPredicate: { attribute: false },
    maxResults: { type: Number, attribute: 'max-results' },
    openOnFocus: { type: Boolean, attribute: 'open-on-focus' },
    toggleLabel: { attribute: 'toggle-label' },
    multiple: { type: Boolean, reflect: true },
    values: { attribute: false },
    defaultValues: { attribute: false },
    textAccessor: { attribute: false },
    valueAccessor: { attribute: false },
    disabledAccessor: { attribute: false },
    descriptionAccessor: { attribute: false },
    compareWith: { attribute: false },
    inputText: { attribute: false },
    blurBehavior: { attribute: 'blur-behavior' },
    escapeBehavior: { attribute: 'escape-behavior' },
    creatable: { type: Boolean },
    createLabel: { attribute: 'create-label' },
    createValue: { attribute: false },
    validateTag: { attribute: false },
    delimiters: {},
    maxSelected: { type: Number, attribute: 'max-selected' },
    minSelected: { type: Number, attribute: 'min-selected' },
    lockedValues: { attribute: false },
    chipLayout: { attribute: 'chip-layout', reflect: true },
    maxChips: { type: Number, attribute: 'max-chips' },
    collapseOnBlur: { type: Boolean, attribute: 'collapse-on-blur' },
    summaryText: { attribute: 'summary-text' },
    chipTemplate: { attribute: false },
    chipColor: { attribute: false },
    reorderable: { type: Boolean },
    backspace: {},
    checkboxes: { type: Boolean },
    selectAll: { type: Boolean, attribute: 'select-all' },
    closeOnSelect: { attribute: 'close-on-select' },
    commitOnTab: { type: Boolean, attribute: 'commit-on-tab' },
    noWrap: { type: Boolean, attribute: 'no-wrap' },
    selectOnly: { type: Boolean, attribute: 'select-only' },
    inlineComplete: { type: Boolean, attribute: 'inline-complete' },
    showLabel: { type: Boolean, attribute: 'show-label' },
    helperText: { attribute: 'helper-text' },
    errorMessage: { attribute: 'error-message' },
    validateOn: { attribute: 'validate-on' },
    validator: { attribute: false },
    messages: { attribute: false },
    serializeMode: { attribute: 'serialize-mode' },
    strict: { type: Boolean },
    loading: { type: Boolean, reflect: true },
    expanded: { state: true },
    focused: { state: true },
    validatorMessage: { state: true },
    pending: { state: true },
    showErrors: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarAutocomplete.styles,
    comboBoxStyles,
  ];

  declare defaultValue: string;
  declare filterMode: WarComboBoxFilterMode;
  declare caseSensitive: boolean;
  /** Replaces the built-in matching while the user types. */
  declare filterPredicate: WarComboBoxPredicate | undefined;
  declare maxResults: number;
  declare openOnFocus: boolean;
  declare toggleLabel: string;
  declare multiple: boolean;
  /** Selected values of a multiple selection. */
  declare values: readonly unknown[] | undefined;
  declare defaultValues: readonly unknown[] | undefined;
  declare textAccessor: Accessor | undefined;
  declare valueAccessor: Accessor | undefined;
  declare disabledAccessor: ((item: unknown) => boolean) | undefined;
  declare descriptionAccessor: Accessor | undefined;
  declare compareWith: ((a: unknown, b: unknown) => boolean) | undefined;
  /** Controlled input text; `undefined` leaves the field in charge. */
  declare inputText: string | undefined;
  declare blurBehavior: BlurBehavior;
  declare escapeBehavior: EscapeBehavior;
  declare creatable: boolean;
  declare createLabel: string;
  declare createValue: ((text: string) => unknown) | undefined;
  /** Return a message to refuse a new value. */
  declare validateTag:
    ((text: string) => string | null | undefined) | undefined;
  declare delimiters: string;
  declare maxSelected: number;
  declare minSelected: number;
  declare lockedValues: readonly unknown[] | undefined;
  declare chipLayout: 'wrap' | 'single-line' | 'summary';
  declare maxChips: number;
  declare collapseOnBlur: boolean;
  declare summaryText: string;
  declare chipTemplate:
    ((value: unknown, label: string) => unknown) | undefined;
  /** `primary`, `success`, `warning` or `danger`. */
  declare chipColor: ((value: unknown) => string | undefined) | undefined;
  declare reorderable: boolean;
  declare backspace: 'remove' | 'highlight' | 'none';
  declare checkboxes: boolean;
  declare selectAll: boolean;
  declare closeOnSelect: string | undefined;
  declare commitOnTab: boolean;
  declare noWrap: boolean;
  declare selectOnly: boolean;
  declare inlineComplete: boolean;
  declare showLabel: boolean;
  declare helperText: string;
  declare errorMessage: string;
  declare validateOn: 'change' | 'blur' | 'submit';
  declare validator:
    ((value: unknown) => string | null | Promise<string | null>) | undefined;
  declare messages: Partial<WarComboBoxMessages> | undefined;
  declare serializeMode: 'multiple' | 'delimited' | 'json';
  declare strict: boolean;
  declare loading: boolean;
  declare private expanded: boolean;
  declare private focused: boolean;
  declare private validatorMessage: string;
  declare private pending: boolean;
  declare private showErrors: boolean;

  private reportedQuery: string | undefined;
  private multi: MultiValueModel<unknown> | undefined;
  private baseline: string | undefined;
  private reportedState = '';
  private touchedFlag = false;
  private validation = 0;
  private validated: string | undefined;
  private typeahead = '';
  private typeaheadAt = 0;
  private completion: string | undefined;
  private dragged = -1;
  private matchCount = 0;
  private lastQuery: string | undefined;
  private spoken = '';
  private spokenTimer: ReturnType<typeof setTimeout> | undefined;
  private syncingValues = false;
  private silent = false;

  constructor() {
    super();
    this.defaultValue = '';
    this.filterMode = 'contains';
    this.caseSensitive = false;
    this.filterPredicate = undefined;
    this.maxResults = 0;
    this.openOnFocus = false;
    this.toggleLabel = 'Show options';
    this.multiple = false;
    this.values = undefined;
    this.defaultValues = undefined;
    this.textAccessor = undefined;
    this.valueAccessor = undefined;
    this.disabledAccessor = undefined;
    this.descriptionAccessor = undefined;
    this.compareWith = undefined;
    this.inputText = undefined;
    this.blurBehavior = 'revert';
    this.escapeBehavior = 'revert';
    this.creatable = false;
    this.createLabel = 'Create "{text}"';
    this.createValue = undefined;
    this.validateTag = undefined;
    this.delimiters = '';
    this.maxSelected = 0;
    this.minSelected = 0;
    this.lockedValues = undefined;
    this.chipLayout = 'wrap';
    this.maxChips = 0;
    this.collapseOnBlur = false;
    this.summaryText = '{count} selected';
    this.chipTemplate = undefined;
    this.chipColor = undefined;
    this.reorderable = false;
    this.backspace = 'remove';
    this.checkboxes = false;
    this.selectAll = false;
    this.closeOnSelect = undefined;
    this.commitOnTab = false;
    this.noWrap = false;
    this.selectOnly = false;
    this.inlineComplete = false;
    this.showLabel = false;
    this.helperText = '';
    this.errorMessage = '';
    this.validateOn = 'blur';
    this.validator = undefined;
    this.messages = undefined;
    this.serializeMode = 'multiple';
    this.strict = false;
    this.loading = false;
    this.expanded = false;
    this.focused = false;
    this.validatorMessage = '';
    this.pending = false;
    this.showErrors = false;
    const baseKeydown = this.onKeydown;
    this.onKeydown = (event) => {
      if (!this.handleKey(event)) baseKeydown(event);
    };
    const baseFocusout = this.onFocusout;
    this.onFocusout = (event) => {
      if (this.renderRoot.contains(event.relatedTarget as Node | null)) return;
      this.focused = false;
      this.expanded = false;
      this.touchedFlag = true;
      if (this.multiple && this.blurBehavior === 'commit' && this.creatable)
        this.createFrom(this.model.inputValue);
      baseFocusout(event);
      if (this.validateOn === 'blur') this.showErrors = true;
      this.requestUpdate();
    };
    this.addEventListener('invalid', () => {
      this.showErrors = true;
    });
    this.addEventListener('paste', (event) => this.handlePaste(event));
    this.addEventListener('focusin', () => {
      this.focused = true;
      if (this.openOnFocus) this.setOpen(true);
    });
    this.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowUp' && event.altKey) this.setOpen(false);
    });
  }

  /** `true` when no validation rule fails. */
  checkValidity(): boolean {
    const valid = this.validationMessage === '';
    if (!valid) this.dispatchEvent(new Event('invalid', { cancelable: true }));
    return valid;
  }

  /** The message of the first failing rule, or an empty string. */
  get validationMessage(): string {
    if (this.disabled || this.readonly) return '';
    const text = { ...MESSAGES, ...this.messages };
    const count = this.multiple
      ? this.selectedValues.length
      : this.selectedValue == null
        ? 0
        : 1;
    if (this.errorMessage) return this.errorMessage;
    if (this.required && count === 0) return text.required;
    if (this.multiple && this.minSelected > count && (count || this.required))
      return text.min.replace('{count}', String(this.minSelected));
    if (this.multiple && this.maxSelected > 0 && count > this.maxSelected)
      return text.max.replace('{count}', String(this.maxSelected));
    if (this.strict && this.strayText) return text.strict;
    return this.validatorMessage;
  }

  /** Values of a multiple selection. */
  get selectedValues(): readonly unknown[] {
    return this.multi?.values ?? [];
  }

  /** `true` once the value differs from the initial one. */
  get dirty(): boolean {
    return this.baseline !== undefined && this.snapshot() !== this.baseline;
  }

  /** `true` once focus has left the field. */
  get touched(): boolean {
    return this.touchedFlag;
  }

  get pristine(): boolean {
    return !this.dirty;
  }

  /** Makes the current value the new initial one and hides errors. */
  markAsPristine(): void {
    this.baseline = this.snapshot();
    this.touchedFlag = false;
    this.showErrors = false;
    this.requestUpdate();
  }

  override clear(): void {
    if (!this.multiple) {
      super.clear();
      return;
    }
    this.multi?.clear();
    this.resetText();
  }

  /** Adds a value to a multiple selection. */
  addValue(value: unknown): boolean {
    return this.multi?.select(value, 'api') ?? false;
  }

  /** Removes a value from a multiple selection. */
  removeValue(value: unknown): boolean {
    return this.multi?.deselect(value, 'api') ?? false;
  }

  override formResetCallback(): void {
    super.formResetCallback();
    this.touchedFlag = false;
    this.showErrors = false;
    if (this.multiple) {
      this.multi?.reset();
      this.resetText();
      return;
    }
    this.value = this.defaultValue;
    const option = this.optionModel.options.find(
      (o) => String(o.value) === this.defaultValue,
    );
    this.model.setValue(
      option ? this.optionModel.committedOf(option) : this.defaultValue || null,
      { emitEvent: false },
    );
  }

  override formStateRestoreCallback(
    state: string | File | FormData | null,
  ): void {
    if (this.multiple && typeof state === 'string')
      this.multi?.setValue(JSON.parse(state) as unknown[]);
    else super.formStateRestoreCallback(state);
  }

  protected override optionConfig(): OptionModelConfig<unknown> {
    return {
      ...super.optionConfig(),
      ...(this.textAccessor ? { textAccessor: this.textAccessor } : {}),
      ...(this.valueAccessor ? { valueAccessor: this.valueAccessor } : {}),
      ...(this.disabledAccessor
        ? { disabledAccessor: this.disabledAccessor }
        : {}),
      ...(this.descriptionAccessor
        ? { descriptionAccessor: this.descriptionAccessor }
        : {}),
      ...(this.compareWith ? { compareWith: this.compareWith } : {}),
    };
  }

  // Also called by the base constructor, before the fields here exist.
  protected override modelProps(): ValueModelProps<unknown> {
    return {
      ...super.modelProps(),
      blurBehavior: this.blurBehavior ?? 'revert',
      escapeBehavior: this.escapeBehavior ?? 'revert',
      ...(this.compareWith ? { compareWith: this.compareWith } : {}),
      ...(this.inputText === undefined ? {} : { inputValue: this.inputText }),
      ...(this.creatable ? { allowCustomValue: !this.multiple } : {}),
      ...(this.createValue ? { createCustomValue: this.createValue } : {}),
    };
  }

  protected override handleValueChange(
    value: unknown,
    detail: ValueChangeDetail<unknown>,
  ): void {
    super.handleValueChange(value, detail);
    const option = this.optionModel?.find(value);
    this.say(
      value == null
        ? 'Selection cleared'
        : `${option?.label ?? value} selected`,
    );
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (!this.hasUpdated && this.value === '' && this.defaultValue !== '') {
      this.value = this.defaultValue;
      (changed as Map<string, unknown>).set('value', '');
    }
    this.match = STRATEGY[this.filterMode] ?? 'substring';
    this.syncMulti(changed);
    const rebuilt = [
      'textAccessor',
      'valueAccessor',
      'disabledAccessor',
      'descriptionAccessor',
      'compareWith',
    ].some((key) => changed.has(key as keyof WarComboBox));
    if (rebuilt) (changed as Map<string, unknown>).set('options', []);
    super.willUpdate(changed);
    this.baseline ??= this.snapshot();
    if (this.spoken) this.announcement = this.spoken;
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    const query = this.typed ? this.inputValue : undefined;
    if (query !== undefined && query !== this.reportedQuery)
      this.emit('filter-change', { query, count: this.matchCount });
    this.reportedQuery = query;
    this.runValidator();
    const state = { dirty: this.dirty, touched: this.touched };
    const key = `${state.dirty}:${state.touched}`;
    if (this.reportedState && key !== this.reportedState)
      this.emit('state-change', state);
    this.reportedState = key;
    this.toggleAttribute('data-invalid', this.inputInvalid);
    this.toggleAttribute('data-dirty', state.dirty);
    this.toggleAttribute('data-touched', state.touched);
    this.syncForm();
    if (this.completion !== undefined && this.input) {
      const typed = this.inputValue.length;
      this.input.value = this.completion;
      this.input.setSelectionRange(typed, this.completion.length);
      this.completion = undefined;
    }
  }

  protected override computeResults(): readonly OptionItem<unknown>[] {
    const found = super.computeResults();
    this.matchCount = found.length;
    const extra: OptionItem<unknown>[] = [];
    const text = this.typed ? this.inputValue.trim() : '';
    if (
      this.creatable &&
      text &&
      !this.optionModel.options.some(
        (o) => o.label.toLowerCase() === text.toLowerCase(),
      )
    )
      extra.push(action(CREATE, this.createLabel.replace('{text}', text)));
    if (this.multiple && this.selectAll && !this.groupBy && found.length)
      return [
        action(
          ALL,
          found.every((o) => o.disabled || this.isSelected(o))
            ? 'Deselect all'
            : 'Select all',
        ),
        ...found,
        ...extra,
      ];
    return extra.length ? [...found, ...extra] : found;
  }

  protected override filterOptions(
    query: string,
  ): readonly OptionItem<unknown>[] {
    if (this.inlineComplete) this.complete(query);
    const found = this.matching(query);
    const max = Math.floor(this.maxResults);
    return max > 0 ? found.slice(0, max) : found;
  }

  private complete(query: string): void {
    if (!query || query.length <= (this.lastQuery?.length ?? 0)) {
      this.lastQuery = query;
      return;
    }
    this.lastQuery = query;
    const hit = this.optionModel.options.find((o) =>
      o.label.toLowerCase().startsWith(query.toLowerCase()),
    );
    if (hit) this.completion = query + hit.label.slice(query.length);
  }

  private matching(query: string): readonly OptionItem<unknown>[] {
    const all = this.optionModel.options;
    if (this.dataSource || this.filterMode === 'none') return all;
    const text = query.trim();
    if (this.filterPredicate) {
      const keep = this.filterPredicate;
      return text ? all.filter((o) => keep(this.rawOf(o), text)) : all;
    }
    const own = this.filterMode === 'startsWith' || this.caseSensitive;
    if (!own || !text) return super.filterOptions(text);
    const plain = this.ignoreDiacritics;
    const needle = fold(text, this.caseSensitive, plain);
    return all.filter((option) => {
      const label = fold(option.label, this.caseSensitive, plain);
      const at =
        this.filterMode === 'startsWith'
          ? label.startsWith(needle)
            ? 0
            : -1
          : label.indexOf(needle);
      if (at >= 0 && label.length === option.label.length)
        this.matchRanges.set(option.id, [[at, at + needle.length]]);
      return at >= 0;
    });
  }

  private rawOf(option: OptionItem<unknown>): unknown {
    return this.options[this.optionModel.options.indexOf(option)];
  }

  protected override isSelected(option: OptionItem<unknown>): boolean {
    if (!this.multiple) return super.isSelected(option);
    return this.multi?.has(this.optionModel.committedOf(option)) ?? false;
  }

  protected override get showClear(): boolean {
    if (!this.multiple) return super.showClear;
    return (
      this.clearable &&
      !this.disabled &&
      !this.readonly &&
      this.selectedValues.some((v) => !this.multi?.isLocked(v))
    );
  }

  protected override get listMultiselectable(): boolean {
    return this.multiple;
  }

  protected override get inputReadOnly(): boolean {
    return this.readonly || this.selectOnly;
  }

  protected override get inputInvalid(): boolean {
    return (
      (this.showErrors ||
        this.validateOn === 'change' ||
        !!this.errorMessage) &&
      this.validationMessage !== ''
    );
  }

  protected override get inputDescription(): string {
    return [this.helperText, this.inputInvalid ? this.validationMessage : '']
      .filter(Boolean)
      .join(' ');
  }

  protected override get ariaAutocomplete(): string {
    if (this.selectOnly || this.filterMode === 'none') return 'none';
    return this.inlineComplete ? 'both' : 'list';
  }

  protected override choose(option: OptionItem<unknown>): void {
    if (option.id === CREATE) {
      this.createFrom(this.inputValue);
    } else if (option.id === ALL) {
      const rows = this.results.filter(
        (o) => o.id !== ALL && o.id !== CREATE && !o.disabled,
      );
      const values = rows.map((o) => this.optionModel.committedOf(o));
      if (rows.every((o) => this.isSelected(o)))
        this.multi?.setValue(
          this.selectedValues.filter(
            (v) => this.multi?.isLocked(v) || !values.includes(v),
          ),
          { reason: 'clear' },
        );
      else this.multi?.selectMany(values, 'selectAll');
    } else if (!this.multiple) {
      super.choose(option);
      if (this.closeOnSelect === 'false') this.setOpen(true);
      return;
    } else if (!option.disabled) {
      this.multi?.toggle(this.optionModel.committedOf(option));
      this.resetText();
    }
    if (
      this.closeOnSelect === 'true' ||
      (!this.multiple && option.id === CREATE)
    )
      this.setOpen(false);
    this.input?.focus();
    this.requestUpdate();
  }

  protected override syncForm(): void {
    const internals = (this as unknown as { internals?: ElementInternals })
      .internals;
    if (!internals) return;
    if (!this.multiple) super.syncForm();
    else {
      const entries =
        this.disabled || !this.name
          ? []
          : (this.multi?.formEntries(this.name) ?? []);
      if (!entries.length) internals.setFormValue(null);
      else {
        const data = new FormData();
        for (const [key, value] of entries) data.append(key, value);
        internals.setFormValue(data, JSON.stringify(this.selectedValues));
      }
    }
    // The base constructor syncs before these fields exist.
    if (this.validateOn === undefined) return;
    const message = this.validationMessage;
    if (message)
      internals.setValidity(
        { customError: true },
        message,
        this.input ?? undefined,
      );
    else internals.setValidity({});
  }

  protected override renderPrefix(): unknown {
    return html`${
        this.showLabel && this.label
          ? html`<span part="label" @click=${() => this.focus()}
              >${this.label}${
                this.required
                  ? html`<span part="required" aria-hidden="true"> *</span>`
                  : nothing
              }</span
            >`
          : nothing
      }<slot name="prefix"></slot
      >${this.multiple ? this.renderChips() : nothing}`;
  }

  protected override renderSuffix(): unknown {
    return html`${
        this.loading || this.pending
          ? html`<span part="busy" role="status"
              >${this.pending ? { ...MESSAGES, ...this.messages }.checking : this.loadingText}</span
            >`
          : nothing
      }<slot name="suffix"></slot
      ><button
        part="toggle"
        type="button"
        tabindex="-1"
        aria-label=${this.toggleLabel}
        aria-expanded=${String(this.open)}
        ?disabled=${this.disabled || this.readonly}
        @mousedown=${(e: Event) => e.preventDefault()}
        @click=${() => {
          this.setOpen(!this.open);
          this.input?.focus();
        }}
      >
        ▾
      </button>`;
  }

  protected override renderAfter(): unknown {
    return html`${
      this.helperText
        ? html`<span part="helper">${this.helperText}</span>`
        : nothing
    }${
      this.inputInvalid
        ? html`<span part="error" role="alert">${this.validationMessage}</span>`
        : nothing
    }`;
  }

  protected override renderOptionContent(option: OptionItem<unknown>): unknown {
    const box =
      this.multiple && this.checkboxes && option.id !== CREATE
        ? html`<span part="checkbox" aria-hidden="true"
            >${
              (
                option.id === ALL
                  ? option.label === 'Deselect all'
                  : this.isSelected(option)
              )
                ? '☑'
                : '☐'
            }</span
          >`
        : nothing;
    return html`${box}${super.renderOptionContent(option)}`;
  }

  /** Label of a selected value; unknown values show themselves. */
  labelOf(value: unknown): string {
    return this.optionModel.find(value)?.label ?? String(value);
  }

  private renderChip(value: unknown, index: number): unknown {
    const label = this.labelOf(value);
    const locked =
      this.disabled || this.readonly || !!this.multi?.isLocked(value);
    return html`<span
      part="chip"
      role="listitem"
      tabindex="-1"
      title=${label}
      data-index=${index}
      data-color=${this.chipColor?.(value) ?? nothing}
      ?data-locked=${locked}
      ?data-unresolved=${!this.optionModel.find(value)}
      draggable=${this.reorderable && !locked ? 'true' : 'false'}
      @keydown=${(e: KeyboardEvent) => this.chipKey(e, index)}
      @dragstart=${(e: DragEvent) => {
        this.dragged = index;
        e.dataTransfer?.setData('text/plain', label);
      }}
      @dragover=${(e: Event) => this.reorderable && e.preventDefault()}
      @drop=${(e: Event) => {
        e.preventDefault();
        if (this.reorderable && this.dragged >= 0)
          this.multi?.reorder(this.dragged, index);
        this.dragged = -1;
      }}
    >
      <span part="chip-label"
        >${this.chipTemplate?.(value, label) ?? label}</span
      >
      ${
        locked
          ? html`<span aria-label="locked">🔒</span>`
          : html`<button
              part="chip-remove"
              type="button"
              tabindex="-1"
              aria-label="Remove ${label}"
              @mousedown=${(e: Event) => e.preventDefault()}
              @click=${() => {
                this.multi?.deselect(value);
                this.input?.focus();
              }}
            >
              ×
            </button>`
      }
    </span>`;
  }

  private renderChips(): unknown {
    const values = this.selectedValues;
    if (!values.length) return nothing;
    const summary =
      this.chipLayout === 'summary' || (this.collapseOnBlur && !this.focused);
    if (summary)
      return html`<span part="summary"
        >${this.summaryText.replace('{count}', String(values.length))}</span
      >`;
    const max =
      this.maxChips > 0
        ? this.maxChips
        : this.chipLayout === 'single-line'
          ? 2
          : values.length;
    const hidden = values.length - max;
    return html`<span part="chips" role="list" aria-label="Selected values"
        >${values.slice(0, max).map((v, i) => this.renderChip(v, i))}</span
      >${
        hidden > 0
          ? html`<button
              part="more"
              type="button"
              aria-expanded=${String(this.expanded)}
              @click=${() => (this.expanded = !this.expanded)}
            >
              +${hidden} more
            </button>`
          : nothing
      }${
        hidden > 0 && this.expanded
          ? html`<span part="overflow" role="list"
              >${values.slice(max).map((v, i) => this.renderChip(v, max + i))}</span
            >`
          : nothing
      }`;
  }

  private chips(): HTMLElement[] {
    return [...this.renderRoot.querySelectorAll<HTMLElement>('[part~=chip]')];
  }

  private chipKey(event: KeyboardEvent, index: number): void {
    const forward = this.direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const back = this.direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
    const step = event.key === forward ? 1 : event.key === back ? -1 : 0;
    let next: number | undefined;
    if (step && event.altKey && this.reorderable) {
      if (this.multi?.reorder(index, index + step)) next = index + step;
    } else if (step) next = index + step;
    else if (event.key === 'Delete' || event.key === 'Backspace') {
      const value = this.selectedValues[index];
      if (this.multi?.deselect(value, 'backspace'))
        next = Math.max(0, index - (event.key === 'Backspace' ? 1 : 0));
    } else if (event.key === 'Escape') next = Infinity;
    else return;
    event.preventDefault();
    if (next === undefined) return;
    void this.updateComplete.then(() => {
      const chip = this.chips()[Math.max(0, next)];
      if (chip) chip.focus();
      else this.input?.focus();
    });
  }

  /** Keys handled here; `false` leaves them to the base field. */
  private handleKey(event: KeyboardEvent): boolean {
    if (this.disabled || this.readonly || event.isComposing) return false;
    const input = this.input;
    const empty = !input?.value;
    const last = this.results.length - 1;
    const key = event.key;
    if (this.multiple && this.selectedValues.length) {
      const atStart = (input?.selectionStart ?? 0) === 0;
      const back = this.direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
      if (key === back && atStart) {
        event.preventDefault();
        this.chips().at(-1)?.focus();
        return true;
      }
      if (key === 'Backspace' && empty && this.backspace !== 'none') {
        event.preventDefault();
        if (this.backspace === 'highlight') this.chips().at(-1)?.focus();
        else {
          const value = [...this.selectedValues]
            .reverse()
            .find((v) => !this.multi?.isLocked(v));
          if (value !== undefined) this.multi?.deselect(value, 'backspace');
        }
        return true;
      }
    }
    if (this.noWrap && this.open) {
      const at = this.tracker.index;
      if (
        (key === 'ArrowDown' && at === last) ||
        (key === 'ArrowUp' && at <= 0)
      ) {
        event.preventDefault();
        return true;
      }
    }
    if (this.open && (key === 'PageDown' || key === 'PageUp')) {
      event.preventDefault();
      const to = this.tracker.index + (key === 'PageDown' ? 10 : -10);
      this.tracker.setActiveIndex(Math.min(last, Math.max(0, to)));
      this.revealActive();
      this.requestUpdate();
      return true;
    }
    if (key === 'Tab' && this.commitOnTab && this.open && this.tracker.active)
      this.choose(this.tracker.active);
    if (
      key === 'Enter' &&
      this.multiple &&
      this.creatable &&
      !this.tracker.active &&
      !empty
    ) {
      event.preventDefault();
      this.createFrom(this.inputValue);
      return true;
    }
    if (
      this.multiple &&
      this.creatable &&
      this.delimiters.includes(key) &&
      !empty
    ) {
      event.preventDefault();
      this.createFrom(this.inputValue);
      return true;
    }
    if (
      this.selectOnly &&
      key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      event.preventDefault();
      this.jump(key);
      return true;
    }
    return false;
  }

  private jump(key: string): void {
    const now = Date.now();
    this.typeahead =
      (now - this.typeaheadAt > 700 ? '' : this.typeahead) + key.toLowerCase();
    this.typeaheadAt = now;
    const at = this.results.findIndex(
      (o) => !o.disabled && o.label.toLowerCase().startsWith(this.typeahead),
    );
    if (at < 0) return;
    this.setOpen(true);
    this.tracker.setActiveIndex(at);
    this.revealActive();
    this.requestUpdate();
  }

  private createFrom(text: string): boolean {
    const value = text.trim();
    if (!value) return false;
    const refused = this.validateTag?.(value);
    if (refused) {
      this.say(refused);
      this.emit('reject', { text: value, message: refused });
      return false;
    }
    const existing = this.optionModel.options.find(
      (o) => o.label.toLowerCase() === value.toLowerCase(),
    );
    const next = existing
      ? this.optionModel.committedOf(existing)
      : (this.createValue?.(value) ?? value);
    if (!this.multiple) {
      this.model.select(next);
      return true;
    }
    if (this.multi?.has(next)) {
      this.say(`${value} is already selected`);
      this.emit('reject', { text: value, message: 'duplicate' });
      this.resetText();
      return false;
    }
    const added = this.multi?.select(next, 'create') ?? false;
    if (added) this.resetText();
    return added;
  }

  private handlePaste(event: ClipboardEvent): void {
    if (!this.multiple || !this.delimiters) return;
    const text = event.clipboardData?.getData('text') ?? '';
    const separators = [...this.delimiters, '\n', '\t'];
    if (!separators.some((d) => text.includes(d))) return;
    event.preventDefault();
    for (const token of tokenize(text, { delimiters: separators }, true)
      .tokens) {
      const known = this.optionModel.options.find(
        (o) => o.label.toLowerCase() === token.trim().toLowerCase(),
      );
      if (known) this.multi?.select(this.optionModel.committedOf(known));
      else if (this.creatable) this.createFrom(token);
      else this.emit('reject', { text: token, message: 'unknown' });
    }
    this.resetText();
  }

  private resetText(): void {
    this.typed = false;
    this.model.setInputValue('', { emitEvent: false });
    if (this.input) this.input.value = '';
    this.requestUpdate();
  }

  private get strayText(): boolean {
    const text = this.inputValue.trim().toLowerCase();
    return (
      !!text &&
      !this.optionModel.options.some((o) => o.label.toLowerCase() === text)
    );
  }

  private snapshot(): string {
    return JSON.stringify(
      this.multiple ? this.selectedValues : (this.selectedValue ?? null),
    );
  }

  private say(text: string): void {
    this.spoken = text;
    this.announcement = text;
    this.requestUpdate();
    clearTimeout(this.spokenTimer);
    this.spokenTimer = setTimeout(() => (this.spoken = ''), 1000);
  }

  private syncMulti(changed: PropertyValues<this>): void {
    if (!this.multiple) return;
    this.multi ??= new MultiValueModel<unknown>({
      defaultValue: this.values ?? this.defaultValues ?? [],
      onChange: (change) => this.multiChanged(change),
      onLimitReached: (detail) => {
        const text = { ...MESSAGES, ...this.messages }.max;
        this.say(text.replace('{count}', String(detail.limit)));
        this.emit('limit', { kind: detail.kind, limit: detail.limit });
      },
      onWarn: (message) => console.warn(message),
    });
    this.multi.update({
      ...(this.maxSelected > 0 ? { maxSelected: this.maxSelected } : {}),
      ...(this.lockedValues ? { locked: this.lockedValues } : {}),
      ...(this.compareWith ? { compareWith: this.compareWith } : {}),
      reorderable: this.reorderable,
      serializeMode: this.serializeMode,
    });
    if (changed.has('values') && this.values && !this.syncingValues) {
      this.silent = true;
      this.multi.setValue(this.values);
      this.silent = false;
    }
  }

  private multiChanged(change: MultiChange<unknown>): void {
    const reason: MultiChangeReason = change.reason;
    this.syncingValues = true;
    this.values = [...change.value];
    this.syncingValues = false;
    if (this.silent) return;
    if (reason !== 'api')
      this.say(
        change.added.length
          ? `${change.added.map((v) => this.labelOf(v)).join(', ')} selected`
          : change.removed.length
            ? `${change.removed.map((v) => this.labelOf(v)).join(', ')} removed`
            : 'Selection reordered',
      );
    this.emit('change', {
      value: [...change.value],
      added: [...change.added],
      removed: [...change.removed],
      reason,
    });
    this.syncForm();
    this.requestUpdate();
  }

  private runValidator(): void {
    if (!this.validator) return;
    const key = this.snapshot();
    if (key === this.validated) return;
    this.validated = key;
    const run = ++this.validation;
    const result = this.validator(
      this.multiple ? this.selectedValues : this.selectedValue,
    );
    const done = (message: string | null) => {
      if (run !== this.validation) return;
      this.pending = false;
      this.validatorMessage = message ?? '';
    };
    if (result instanceof Promise) {
      this.pending = true;
      void result.then(done, () => done('Validation failed'));
    } else done(result);
  }
}

defineWarElement('combo-box', WarComboBox);
