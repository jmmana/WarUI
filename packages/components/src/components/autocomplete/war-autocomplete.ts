import {
  css,
  html,
  nothing,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { styleMap } from 'lit/directives/style-map.js';
import {
  ActiveTracker,
  OptionModel,
  SearchEngine,
  AsyncSource,
  GroupModel,
  VirtualAxis,
  type GroupHeaderRow,
  type GroupRow,
  ValueModel,
  type OptionItem,
  type ValueChangeDetail,
} from '@warlockcode/warui-core';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';

let nextId = 0;

/**
 * Text field with a filtered list of suggestions (WAI-ARIA combobox with a listbox popup).
 * @tag war-autocomplete
 * @attr {string} value - Committed value (the option value, as a string).
 * @attr {string} placeholder - Placeholder text of the input.
 * @attr {string} label - Accessible name of the input.
 * @attr {string} name - Form field name.
 * @attr {boolean} disabled - Disable the control.
 * @attr {boolean} readonly - Show the value but block changes.
 * @attr {boolean} required - The control needs a value to be valid.
 * @attr {boolean} clearable - Show a clear button when there is a value.
 * @attr {boolean} allow-custom - Accept text that is not an option.
 * @attr {string} escape-behavior - What Escape does once the list is closed: close-only, revert (restore the committed text) or clear.
 * @attr {string} blur-behavior - What leaving the field does with uncommitted text: revert, keep, commit (needs allow-custom) or clear.
 * @attr {string} text-field - Field of an option object used as its label.
 * @attr {string} value-field - Field of an option object used as its value.
 * @attr {string} description-field - Field used as secondary text.
 * @attr {string} disabled-field - Field that disables an option.
 * @attr {number} min-length - Characters needed before the list opens while typing.
 * @attr {string} match - Matching strategy: substring, tokens, wordStart or fuzzy.
 * @attr {boolean} ignore-diacritics - Match "cafe" with "café".
 * @attr {boolean} auto-highlight - Highlight the first option when the list opens.
 * @attr {string} no-results-text - Text shown when nothing matches.

 * @attr {string} group-by - Option field that names each option's group; options are shown under group headings.
 * @attr {boolean} virtual-scroll - Render only the visible options (fixed height rows) so very long lists stay fast.
 * @attr {number} item-height - Height in pixels of each option when `virtual-scroll` is set. Default 32.
 * @attr {number} list-height - Height in pixels of the list when `virtual-scroll` is set. Default 320.
 * @attr {number} overscan - Extra options rendered above and below the visible ones. Default 5.
 * @fires {CustomEvent<{startIndex: number, endIndex: number}>} war-virtual-range - The rendered window changed (end is exclusive).
 * @attr {string} match-mode - Where the typed text may match: contains (default) or startsWith.
 * @attr {boolean} case-sensitive - Match upper and lower case as different letters.
 * @attr {boolean} ignore-width - Match full-width and half-width forms of the same character.
 * @attr {boolean} collapse-whitespace - Treat runs of spaces as one space. Default true.
 * @attr {boolean} no-trim-query - Keep leading and trailing spaces of the typed text.
 * @attr {string} locale - Locale used for case folding, for example `tr`.
 * @attr {number} fuzzy-threshold - Fuzzy matching: minimum score (0-100) to keep a match.
 * @attr {number} fuzzy-max-distance - Fuzzy matching: most typos tolerated.
 * @attr {number} max-results - Most options shown; the rest stay hidden (see `totalMatches`).
 * @attr {boolean} highlight - Mark the part of each option label that matches the typed text.
 * @attr {number} debounce - Milliseconds to wait after typing before calling `dataSource`.
 * @attr {string} loading-text - Text shown while `dataSource` is loading.
 * @attr {string} error-text - Text shown when `dataSource` fails.
 * @fires {CustomEvent<{value: unknown, reason: string}>} war-change - The committed value changed.
 * @fires {CustomEvent<{text: string, reason: string}>} war-input - The text changed.
 * @fires {CustomEvent<void>} war-open - The list opened.
 * @fires {CustomEvent<void>} war-close - The list closed.
 * @csspart base - Wrapper of the field.
 * @csspart input - Native input.
 * @csspart clear - Clear button.
 * @csspart listbox - The popup list.
 * @csspart option - One option.
 * @csspart option-active - The highlighted option.
 * @csspart description - Secondary text of an option.
 * @csspart empty - The no-results row.
 * @csspart match - The highlighted part of an option label.
 * @csspart group - Wrapper of one group of options.
 * @csspart group-label - Heading of a group.
 * @csspart status - Visually hidden live region.
 * @cssprop --war-autocomplete-max-height - Height of the popup before it scrolls.
 */
export class WarAutocomplete extends WarElement {
  static readonly formAssociated = true;
  static override properties = {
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
    textField: { attribute: 'text-field' },
    valueField: { attribute: 'value-field' },
    descriptionField: { attribute: 'description-field' },
    disabledField: { attribute: 'disabled-field' },
    minLength: { type: Number, attribute: 'min-length' },
    match: { reflect: true },
    ignoreDiacritics: { type: Boolean, attribute: 'ignore-diacritics' },
    autoHighlight: { type: Boolean, attribute: 'auto-highlight' },
    noResultsText: { attribute: 'no-results-text' },
    dataSource: { attribute: false },
    debounce: { type: Number },
    highlight: { type: Boolean },
    matchMode: { attribute: 'match-mode' },
    caseSensitive: { type: Boolean, attribute: 'case-sensitive' },
    ignoreWidth: { type: Boolean, attribute: 'ignore-width' },
    collapseWhitespace: { type: Boolean, attribute: 'collapse-whitespace' },
    noTrimQuery: { type: Boolean, attribute: 'no-trim-query' },
    locale: {},
    fuzzyThreshold: { type: Number, attribute: 'fuzzy-threshold' },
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
    itemHeight: { type: Number, attribute: 'item-height' },
    listHeight: { type: Number, attribute: 'list-height' },
    overscan: { type: Number },
    listScroll: { state: true },
    groupBy: { attribute: 'group-by' },
    loadingText: { attribute: 'loading-text' },
    errorText: { attribute: 'error-text' },
    open: { state: true },
    tick: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        display: inline-block;
        position: relative;
        min-inline-size: 12rem;
      }
      :host([hidden]) {
        display: none;
      }
      [part='base'] {
        display: flex;
        align-items: center;
        gap: var(--war-space-xs);
      }
      [part='input'] {
        flex: 1;
        min-inline-size: 0;
        min-block-size: var(--war-control-block-size);
        padding-inline: var(--war-control-padding-inline);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        color: inherit;
        font: inherit;
      }
      [part='input']:disabled {
        background: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
      }
      [part='clear'] {
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;
      }
      [part='listbox'] {
        position: absolute;
        inset-inline: 0;
        z-index: 10;
        margin-block-start: var(--war-space-xs);
        max-block-size: var(--war-autocomplete-max-height, 16rem);
        overflow-y: auto;
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        box-shadow: var(--war-elevation-md);
      }
      [part='listbox'][hidden] {
        display: none;
      }
      [part='spacer'] {
        inline-size: 100%;
      }
      [part~='option'] {
        padding: var(--war-space-xs) var(--war-control-padding-inline);
        cursor: pointer;
      }
      [part~='option-active'] {
        background: var(--war-color-primary);
        color: var(--war-color-on-primary);
      }
      [part~='option'][aria-selected='true'] {
        font-weight: var(--war-font-weight-semibold);
      }
      [part~='option'][aria-disabled='true'] {
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      [part='description'] {
        display: block;
        font-size: var(--war-font-size-sm);
        opacity: 0.8;
      }
      [part='match'] {
        background: transparent;
        color: inherit;
        font-weight: var(--war-font-weight-semibold);
        text-decoration: underline;
      }
      [part='group-label'] {
        padding: var(--war-space-xs) var(--war-control-padding-inline);
        font-size: var(--war-font-size-sm);
        font-weight: var(--war-font-weight-semibold);
        opacity: 0.8;
      }
      [part='empty'] {
        padding: var(--war-space-xs) var(--war-control-padding-inline);
        font-style: italic;
      }
      [part='status'] {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
    `,
  ];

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
  /** The value the field had when it was first connected; a form reset returns to it. */
  private initialValue: string | undefined;
  /** Function that loads options for the typed text. When set, `options` is ignored. */
  declare dataSource:
    import('@warlockcode/warui-core').DataSourceFn<unknown> | undefined;
  declare debounce: number;
  /** Wrap the matched part of each label in a `mark` element. */
  declare highlight: boolean;
  declare matchMode: 'contains' | 'startsWith';
  declare caseSensitive: boolean;
  declare ignoreWidth: boolean;
  declare collapseWhitespace: boolean;
  declare noTrimQuery: boolean;
  declare locale: string | undefined;
  declare fuzzyThreshold: number | undefined;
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
  declare filterFn:
    ((option: OptionItem<unknown>, query: string) => boolean) | undefined;
  declare normalizer:
    | import('@warlockcode/warui-core').Normalizer
    | readonly import('@warlockcode/warui-core').Normalizer[]
    | undefined;
  declare normalizerPosition: 'before' | 'after' | undefined;
  /** How many options matched the last typed text, before `maxResults` cut the list. */
  totalMatches = 0;
  declare virtualScroll: boolean;
  declare itemHeight: number;
  declare listHeight: number;
  declare overscan: number;
  declare private listScroll: number;
  /** Option field (or function) that names each option's group. Headers are not focusable. */
  declare groupBy:
    string | ((item: unknown) => string | null | undefined) | undefined;
  declare loadingText: string;
  declare errorText: string;
  declare protected open: boolean;
  declare private tick: number;

  private readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;
  private readonly uid = `war-autocomplete-${++nextId}`;
  protected optionModel = new OptionModel<unknown>([]);
  protected engine = new SearchEngine<unknown>(this.optionModel);
  protected results: readonly OptionItem<unknown>[] = [];
  protected readonly tracker = new ActiveTracker<unknown>({
    same: (a, b) => this.optionModel.sameOption(a, b),
  });
  protected typed = false;
  protected announcement = '';
  private lastRange = '';
  protected readonly matchRanges = new Map<string, [number, number][]>();
  private groupModel: GroupModel<unknown> | undefined;
  private groupRows: readonly GroupRow<unknown>[] | undefined;
  protected source: AsyncSource<unknown> | undefined;
  private unsubscribeSource: (() => void) | undefined;
  private sourceItems: readonly unknown[] | undefined;
  protected syncingValue = false;
  protected readonly model: ValueModel<unknown>;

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
    this.sortByScore = true;
    this.collapseWhitespace = true;
    this.escapeBehavior = 'close-only';
    this.blurBehavior = 'revert';
    this.match = 'substring';
    this.ignoreDiacritics = false;
    this.autoHighlight = false;
    this.noResultsText = 'No results';
    this.dataSource = undefined;
    this.debounce = 250;
    this.highlight = false;
    this.virtualScroll = false;
    this.itemHeight = 32;
    this.listHeight = 320;
    this.overscan = 5;
    this.listScroll = 0;
    this.groupBy = undefined;
    this.loadingText = 'Loading…';
    this.errorText = 'Could not load results';
    this.open = false;
    this.tick = 0;
    this.model = new ValueModel<unknown>({
      ...this.modelProps(),
      onValueChange: (value, detail) => this.handleValueChange(value, detail),
      onInputValueChange: (text, { reason }) => {
        this.emit('input', { text, reason });
      },
    });
    this.model.subscribe(() => {
      this.tick++;
      this.syncForm();
    });
  }

  /** The committed value, or `null` when empty. */
  get selectedValue(): unknown {
    return this.model.value;
  }

  /** Text currently in the input. */
  get inputValue(): string {
    return this.model.inputValue;
  }

  /** The option matching the committed value, if it is in the list. */
  get selectedOption(): unknown {
    return this.optionModel.selectedItem(this.model.value);
  }

  get form(): HTMLFormElement | null {
    return this.internals?.form ?? null;
  }

  /** Opens the list. */
  show(): void {
    this.setOpen(true);
  }

  /** Closes the list. */
  hide(): void {
    this.setOpen(false);
  }

  /** Clears the value and the text. */
  clear(): void {
    this.model.clear();
  }

  override focus(options?: FocusOptions): void {
    this.input?.focus(options);
  }

  formResetCallback(): void {
    this.model.reset();
    this.typed = false;
    if (this.initialValue) this.value = this.initialValue;
  }

  formDisabledCallback(disabled: boolean): void {
    this.model.update({ disabled: disabled || this.disabled });
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    if (typeof state === 'string') this.model.restore(state);
  }

  protected get input(): HTMLInputElement | null {
    return this.renderRoot.querySelector<HTMLInputElement>('[part=input]');
  }

  protected modelProps(): import('@warlockcode/warui-core').ValueModelProps<unknown> {
    return {
      getOptionLabel: (value: unknown) =>
        this.optionModel.find(value)?.label ??
        (typeof value === 'string' ? value : String(value)),
      allowCustomValue: this.allowCustom,
      escapeBehavior: this.escapeBehavior,
      blurBehavior: this.blurBehavior,
      clearable: this.clearable,
      readOnly: this.readonly,
      disabled: this.disabled,
      required: this.required,
      name: this.name,
      findOptionByLabel: (text: string) => {
        const folded = text.trim().toLowerCase();
        const hit = this.optionModel.options.find(
          (o) => o.label.toLowerCase() === folded && !o.disabled,
        );
        return hit ? this.optionModel.committedOf(hit) : undefined;
      },
    };
  }

  protected handleValueChange(
    value: unknown,
    detail: ValueChangeDetail<unknown>,
  ): void {
    this.syncingValue = true;
    this.value =
      typeof value === 'string' ||
      typeof value === 'number' ||
      typeof value === 'boolean'
        ? String(value)
        : '';
    this.syncingValue = false;
    this.typed = false;
    this.emit('change', { value, reason: detail.reason });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.initialValue ??= this.value;
    if (this.dataSource && !this.source) this.setupSource();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.teardownSource();
  }

  private setupSource(): void {
    this.teardownSource();
    if (!this.dataSource) return;
    const source = new AsyncSource<unknown>({
      dataSource: this.dataSource,
      debounceMs: this.debounce,
      minLength: this.minLength,
      ...this.sourceOptionsOverride(),
    });
    this.source = source;
    this.unsubscribeSource = source.subscribe(() => this.requestUpdate());
  }

  private teardownSource(): void {
    this.unsubscribeSource?.();
    this.unsubscribeSource = undefined;
    this.source?.dispose();
    this.source = undefined;
    this.sourceItems = undefined;
  }

  /** More options for the async source. */
  protected sourceOptionsOverride(): Partial<
    import('@warlockcode/warui-core').AsyncSourceOptions<unknown>
  > {
    return {};
  }

  /** Content at the top and bottom of the list. */
  protected renderListStart(): unknown {
    return nothing;
  }

  protected renderListEnd(): unknown {
    return nothing;
  }

  /** Shown when nothing matches. */
  protected renderEmpty(): unknown {
    return this.noResultsText;
  }

  /** Extra part names of one option. */
  protected optionParts(option: OptionItem<unknown>): string {
    void option;
    return '';
  }

  protected renderGroupHeader(header: GroupHeaderRow): unknown {
    return header.label;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (
      changed.has('dataSource') ||
      changed.has('debounce') ||
      changed.has('minLength')
    ) {
      if (this.dataSource) this.setupSource();
      else this.teardownSource();
    }
    const asyncItems = this.source?.results;
    const asyncChanged =
      this.source !== undefined && asyncItems !== this.sourceItems;
    if (asyncChanged) this.sourceItems = asyncItems;
    const rebuild =
      asyncChanged ||
      changed.has('options') ||
      changed.has('textField') ||
      changed.has('valueField') ||
      changed.has('descriptionField') ||
      changed.has('disabledField') ||
      changed.has('searchFields');
    if (rebuild) {
      this.optionModel = new OptionModel<unknown>(
        this.source ? (asyncItems ?? []) : this.options,
        this.optionConfig(),
      );
      this.engine = new SearchEngine<unknown>(this.optionModel);
    }
    if (
      rebuild ||
      changed.has('match') ||
      changed.has('ignoreDiacritics') ||
      changed.has('minLength') ||
      changed.has('matchMode') ||
      changed.has('caseSensitive') ||
      changed.has('ignoreWidth') ||
      changed.has('collapseWhitespace') ||
      changed.has('noTrimQuery') ||
      changed.has('locale') ||
      changed.has('fuzzyThreshold') ||
      changed.has('fuzzyMaxDistance') ||
      changed.has('fieldWeights') ||
      changed.has('sortByScore') ||
      changed.has('sortComparer') ||
      changed.has('normalizer') ||
      changed.has('normalizerPosition')
    ) {
      this.engine.update({
        strategy: this.match,
        ignoreDiacritics: this.ignoreDiacritics,
        minQueryLength: 0,
        matchMode: this.matchMode === 'startsWith' ? 'startsWith' : 'contains',
        caseSensitive: this.caseSensitive,
        ignoreWidth: this.ignoreWidth,
        collapseWhitespace: this.collapseWhitespace,
        trim: !this.noTrimQuery,
        rank: this.sortByScore,
        ...(this.locale ? { locale: this.locale } : {}),
        ...(this.fuzzyThreshold !== undefined
          ? { fuzzyThreshold: this.fuzzyThreshold }
          : {}),
        ...(this.fuzzyMaxDistance !== undefined
          ? { maxDistance: this.fuzzyMaxDistance }
          : {}),
        ...(this.fieldWeights ? { fieldWeights: this.fieldWeights } : {}),
        ...(this.sortComparer ? { sortComparer: this.sortComparer } : {}),
        ...(this.normalizer ? { normalizer: this.normalizer } : {}),
        ...(this.normalizerPosition
          ? { normalizerPosition: this.normalizerPosition }
          : {}),
      });
    }
    this.model.update(this.modelProps());
    if (changed.has('value') && !this.syncingValue) {
      const next = this.optionModel.options.find(
        (o) => String(o.value) === this.value,
      );
      this.model.setValue(
        this.value === ''
          ? null
          : next
            ? this.optionModel.committedOf(next)
            : this.value,
        { emitEvent: false },
      );
    } else if (rebuild && this.value !== '') {
      const next = this.optionModel.options.find(
        (o) => String(o.value) === this.value,
      );
      if (next)
        this.model.setValue(this.optionModel.committedOf(next), {
          emitEvent: false,
        });
    }
    this.results = this.computeResults();
    this.tracker.update(this.results);
    if (
      this.open &&
      this.autoHighlight &&
      this.tracker.index < 0 &&
      this.results.length > 0
    ) {
      this.tracker.setActiveIndex(0);
    }
    const asyncState = this.source?.state;
    this.announcement = this.open
      ? asyncState === 'loading'
        ? this.loadingText
        : asyncState === 'error'
          ? this.errorText
          : this.results.length === 0
            ? this.noResultsText
            : `${this.results.length} ${this.results.length === 1 ? 'result' : 'results'} available`
      : '';
  }

  /** How raw items become options. */
  protected optionConfig(): import('@warlockcode/warui-core').OptionModelConfig<unknown> {
    return {
      ...(this.textField ? { textField: this.textField } : {}),
      ...(this.valueField ? { valueField: this.valueField } : {}),
      ...(this.descriptionField
        ? { descriptionField: this.descriptionField }
        : {}),
      ...(this.disabledField ? { disabledField: this.disabledField } : {}),
      ...(this.searchFields ? { filterFields: this.searchFields } : {}),
    };
  }

  /** Whether the option is part of the committed value. */
  protected isSelected(option: OptionItem<unknown>): boolean {
    return this.optionModel.isSelected(option, this.model.value);
  }

  /** The inside of one option row. */
  protected renderOptionContent(option: OptionItem<unknown>): unknown {
    return html`${this.renderLabel(option)}
    ${option.description ? html`<span part="description">${option.description}</span>` : nothing}`;
  }

  /** Content before the input, inside the field row. */
  protected renderPrefix(): unknown {
    return nothing;
  }

  /** Content below the field row. */
  protected renderAfter(): unknown {
    return nothing;
  }

  protected get clearLabel(): string {
    return 'Clear';
  }

  protected renderClearIcon(): unknown {
    return '×';
  }

  /** Whether the option rows are in the DOM. */
  protected get listMounted(): boolean {
    return true;
  }

  protected get showClear(): boolean {
    return this.model.showClearButton;
  }

  protected get listMultiselectable(): boolean {
    return false;
  }

  protected get inputReadOnly(): boolean {
    return this.readonly;
  }

  protected get inputInvalid(): boolean {
    return false;
  }

  protected get inputDescription(): string {
    return '';
  }

  protected get ariaAutocomplete(): string {
    return 'list';
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (this.virtualActive && this.open) {
      const { visible } = this.axis().visibleRange(
        this.listScroll,
        this.listHeight,
      );
      const key = `${visible.start}:${visible.end}`;
      if (key !== this.lastRange) {
        this.lastRange = key;
        this.emit('virtual-range', {
          startIndex: visible.start,
          endIndex: visible.end,
        });
      }
    }
    if (
      changed.has('name') ||
      changed.has('required') ||
      changed.has('disabled')
    )
      this.syncForm();
  }

  protected computeResults(): readonly OptionItem<unknown>[] {
    const query = this.typed ? this.model.inputValue : '';
    this.matchRanges.clear();
    const flat = this.filterOptions(query);
    if (!this.groupBy) {
      this.groupModel = undefined;
      this.groupRows = undefined;
      return flat;
    }
    this.groupModel ??= new GroupModel<unknown>({ groupBy: this.groupBy });
    this.groupModel.update({ groupBy: this.groupBy, fallbackGroup: 'Other' });
    this.groupRows = this.groupModel.setItems(flat, query);
    return this.groupModel.options;
  }

  /** The options that match the query, before grouping. Subclasses may filter differently. */
  protected filterOptions(query: string): readonly OptionItem<unknown>[] {
    if (this.source) return this.optionModel.options;
    if (this.filterFn) {
      const fn = this.filterFn;
      const all = this.optionModel.options.filter((o) => fn(o, query));
      this.totalMatches = all.length;
      return this.maxResults !== undefined
        ? all.slice(0, this.maxResults)
        : all;
    }
    let hits = this.engine.search(query).hits;
    this.totalMatches = hits.length;
    if (this.maxResults !== undefined) hits = hits.slice(0, this.maxResults);
    const labelField = (this.searchFields ?? ['label']).indexOf('label');
    for (const hit of hits)
      if (labelField >= 0 && hit.field === labelField && hit.ranges.length > 0)
        this.matchRanges.set(hit.option.id, hit.ranges);
    return hits.map((h) => h.option);
  }

  /** Extra controls after the clear button. */
  protected renderSuffix(): unknown {
    return nothing;
  }

  protected syncForm(): void {
    if (!this.internals) return;
    const disabled = this.disabled;
    const entries =
      disabled || this.name === '' ? [] : this.model.formEntries();
    if (entries.length === 0) this.internals.setFormValue(null);
    else this.internals.setFormValue(entries[0]?.[1] ?? '');
    const validity = this.model.validity;
    if (validity.valueMissing) {
      this.internals.setValidity(
        { valueMissing: true },
        this.model.validationMessage || 'Please fill in this field.',
        this.input ?? undefined,
      );
    } else this.internals.setValidity({});
  }

  protected setOpen(open: boolean): void {
    if (open === this.open) return;
    if (open && (this.disabled || this.readonly)) return;
    this.open = open;
    if (open) {
      const selected = this.optionModel.find(this.model.value);
      const at = selected ? this.results.indexOf(selected) : -1;
      this.tracker.setActiveIndex(this.autoHighlight && at < 0 ? 0 : at);
      this.emit('open', undefined);
    } else {
      this.tracker.setActiveIndex(-1);
      this.emit('close', undefined);
    }
  }

  private readonly onInput = (event: Event): void => {
    const text = (event.target as HTMLInputElement).value;
    this.typed = true;
    this.model.input(text);
    this.source?.input(text);
    this.results = this.computeResults();
    this.tracker.update(this.results);
    this.tracker.setActiveIndex(
      this.autoHighlight && this.results.length > 0 ? 0 : -1,
    );
    const long = text.trim().length >= this.minLength;
    this.setOpen(long);
    this.requestUpdate();
  };

  protected choose(option: OptionItem<unknown>): void {
    if (option.disabled) return;
    this.model.select(this.optionModel.committedOf(option));
    this.setOpen(false);
    this.input?.focus();
  }

  protected move(direction: 1 | -1): void {
    const count = this.results.length;
    if (count === 0) return;
    let next = this.tracker.index + direction;
    for (let i = 0; i < count; i++) {
      if (next < 0) next = count - 1;
      if (next >= count) next = 0;
      if (!this.results[next]?.disabled) break;
      next += direction;
    }
    this.tracker.setActiveIndex(next);
    this.revealActive();
    this.requestUpdate();
  }

  protected onKeydown = (event: KeyboardEvent): void => {
    if (
      this.disabled ||
      this.readonly ||
      this.model.isComposing ||
      event.isComposing
    )
      return;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!this.open) {
          this.setOpen(true);
          if (!event.altKey) this.move(1);
        } else this.move(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (!this.open) {
          this.setOpen(true);
          this.move(-1);
        } else this.move(-1);
        break;
      case 'Home':
      case 'End':
        if (this.open && this.tracker.index >= 0) {
          event.preventDefault();
          this.tracker.setActiveIndex(
            event.key === 'Home' ? 0 : this.results.length - 1,
          );
          this.revealActive();
          this.requestUpdate();
        }
        break;
      case 'Enter': {
        const active = this.tracker.active;
        if (this.open && active) {
          event.preventDefault();
          this.choose(active);
        } else {
          this.model.commit();
          this.setOpen(false);
        }
        break;
      }
      case 'Escape': {
        const result = this.model.escape(this.open);
        if (this.open) {
          event.preventDefault();
          this.setOpen(false);
        } else if (result === 'cleared') event.preventDefault();
        break;
      }
      case 'Tab':
        this.setOpen(false);
        break;
    }
  };

  protected onFocusout = (event: FocusEvent): void => {
    if (this.renderRoot.contains(event.relatedTarget as Node | null)) return;
    this.model.blur();
    this.setOpen(false);
  };

  private get virtualActive(): boolean {
    return this.virtualScroll && !this.groupRows;
  }

  private axis(): VirtualAxis {
    const height = Math.max(1, Math.floor(this.itemHeight) || 32);
    const overscan = Math.max(0, Math.floor(this.overscan) || 0);
    return new VirtualAxis({
      count: this.results.length,
      estimate: height,
      overscan: overscan * height,
    });
  }

  private readonly onScroll = (event: Event): void => {
    if (!this.virtualActive) return;
    this.listScroll = (event.target as HTMLElement).scrollTop;
  };

  protected revealActive(): void {
    if (!this.virtualActive || this.tracker.index < 0) return;
    const list = this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
    if (!list) return;
    const top = this.axis().scrollToIndex(
      this.tracker.index,
      'nearest',
      list.scrollTop,
      this.listHeight,
    );
    if (top !== list.scrollTop) list.scrollTop = top;
    this.listScroll = top;
  }

  private renderVirtual(
    results: readonly OptionItem<unknown>[],
    active: OptionItem<unknown> | undefined,
  ) {
    const axis = this.axis();
    const { visible } = axis.visibleRange(this.listScroll, this.listHeight);
    const height = Math.max(1, Math.floor(this.itemHeight) || 32);
    const slice = results.slice(visible.start, visible.end);
    return html`<div
      part="spacer"
      role="presentation"
      style=${styleMap({
        position: 'relative',
        blockSize: `${axis.totalSize}px`,
      })}
    >
      <div
        part="window"
        role="presentation"
        style=${styleMap({
          position: 'absolute',
          insetInline: '0',
          insetBlockStart: `${axis.offset(visible.start)}px`,
        })}
      >
        ${slice.map((option, i) =>
          this.renderOption(option, results, active, {
            index: visible.start + i,
            total: results.length,
            height,
          }),
        )}
      </div>
    </div>`;
  }

  protected renderLabel(option: OptionItem<unknown>): unknown {
    const ranges = this.highlight ? this.matchRanges.get(option.id) : undefined;
    if (!ranges || ranges.length === 0) return option.label;
    const parts: unknown[] = [];
    let at = 0;
    for (const [start, end] of [...ranges].sort((a, b) => a[0] - b[0])) {
      if (start < at || end <= start) continue;
      parts.push(option.label.slice(at, start));
      parts.push(
        html`<mark part="match">${option.label.slice(start, end)}</mark>`,
      );
      at = end;
    }
    parts.push(option.label.slice(at));
    return parts;
  }

  private renderOption(
    option: OptionItem<unknown>,
    results: readonly OptionItem<unknown>[],
    active: OptionItem<unknown> | undefined,
    position?: { index: number; total: number; height: number },
  ) {
    const isActive = active?.id === option.id;
    return html`<div
      style=${ifDefined(
        position
          ? `block-size:${position.height}px;box-sizing:border-box;overflow:hidden`
          : undefined,
      )}
      aria-setsize=${ifDefined(position ? String(position.total) : undefined)}
      aria-posinset=${ifDefined(position ? String(position.index + 1) : undefined)}
      part=${`${isActive ? 'option option-active' : 'option'}${this.optionParts(option)}`}
      role="option"
      id="${this.uid}-opt-${option.id}"
      aria-selected=${String(this.isSelected(option))}
      aria-disabled=${ifDefined(option.disabled ? 'true' : undefined)}
      @mousedown=${(e: Event) => e.preventDefault()}
      @click=${() => this.choose(option)}
      @mousemove=${() => {
        if (!isActive && !option.disabled) {
          this.tracker.setActiveIndex(results.indexOf(option));
          this.requestUpdate();
        }
      }}
    >
      ${this.renderOptionContent(option)}
    </div>`;
  }

  protected renderGroups(
    results: readonly OptionItem<unknown>[],
    active: OptionItem<unknown> | undefined,
  ) {
    const groups: { header: GroupHeaderRow; options: OptionItem<unknown>[] }[] =
      [];
    for (const row of this.groupRows ?? []) {
      if (row.type === 'header') groups.push({ header: row, options: [] });
      else if (row.type === 'option') groups.at(-1)?.options.push(row.option);
    }
    return groups.map(
      ({ header, options }, index) =>
        html`<div
          part="group"
          role="group"
          aria-labelledby="${this.uid}-group-${index}"
        >
          <div
            part="group-label"
            role="presentation"
            id="${this.uid}-group-${index}"
          >
            ${this.renderGroupHeader(header)}
          </div>
          ${options.map((option) => this.renderOption(option, results, active))}
        </div>`,
    );
  }

  override render() {
    const listId = `${this.uid}-list`;
    const active = this.tracker.active;
    const showClear = this.showClear;
    const results = this.listMounted ? this.results : [];
    return html`
      <div part="base" @focusout=${this.onFocusout}>
        ${this.renderPrefix()}
        <input
          part="input"
          type="text"
          role="combobox"
          autocomplete="off"
          aria-autocomplete=${this.ariaAutocomplete}
          aria-haspopup="listbox"
          aria-expanded=${String(this.open)}
          aria-controls=${listId}
          aria-activedescendant=${ifDefined(this.open && active ? `${this.uid}-opt-${active.id}` : undefined)}
          aria-label=${ifDefined(this.label || undefined)}
          aria-required=${ifDefined(this.required ? 'true' : undefined)}
          .value=${this.model.inputValue}
          placeholder=${this.placeholder}
          ?disabled=${this.disabled}
          ?readonly=${this.inputReadOnly}
          aria-invalid=${ifDefined(this.inputInvalid ? 'true' : undefined)}
          aria-description=${ifDefined(this.inputDescription || undefined)}
          @input=${this.onInput}
          @keydown=${this.onKeydown}
          @compositionstart=${() => this.model.compositionStart()}
          @compositionend=${(e: CompositionEvent) => this.model.compositionEnd((e.target as HTMLInputElement).value)}
          @click=${() => this.setOpen(true)}
        />
        ${
          showClear
            ? html`<button
                part="clear"
                type="button"
                aria-label=${this.clearLabel}
                tabindex="-1"
                @click=${() => {
                  this.clear();
                  this.input?.focus();
                }}
              >
                ${this.renderClearIcon()}
              </button>`
            : nothing
        }
        ${this.renderSuffix()}
        <div
          part="listbox"
          role="listbox"
          id=${listId}
          aria-multiselectable=${ifDefined(this.listMultiselectable ? 'true' : undefined)}
          ?hidden=${!this.open}
          style=${styleMap(
            this.virtualScroll && !this.groupRows
              ? { blockSize: `${this.listHeight}px`, maxBlockSize: 'none' }
              : {},
          )}
          @scroll=${this.onScroll}
          aria-label=${ifDefined(this.label || undefined)}
        >
          ${this.renderListStart()}
          ${
            results.length === 0
              ? this.source?.state === 'loading'
                ? html`<div part="empty loading" role="presentation">
                    ${this.loadingText}
                  </div>`
                : this.source?.state === 'error'
                  ? html`<div part="empty error" role="presentation">
                      ${this.errorText}
                    </div>`
                  : this.source && this.source.state !== 'empty'
                    ? nothing
                    : html`<div part="empty" role="presentation">
                        ${this.renderEmpty()}
                      </div>`
              : this.virtualActive
                ? this.renderVirtual(results, active)
                : this.groupRows
                  ? this.renderGroups(results, active)
                  : results.map((option) =>
                      this.renderOption(option, results, active),
                    )
          }
          ${this.renderListEnd()}
        </div>
        <span part="status" role="status" aria-live="polite"
          >${this.announcement}</span
        >
      </div>
      ${this.renderAfter()}
    `;
  }
}

defineWarElement('autocomplete', WarAutocomplete);
