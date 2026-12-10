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
  AsyncSource,
  BulkSelection,
  GroupModel,
  VirtualAxis,
  type GroupHeaderRow,
  type GroupRow,
  MultiValueModel,
  OptionModel,
  SearchEngine,
  type MultiChange,
  type OptionItem,
} from '@warlockcode/warui-core';
import { MsI18n } from './ms-i18n.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';

let nextId = 0;

/**
 * Select that holds several values, shown as removable chips, with a searchable listbox.
 * @tag war-multi-select
 * @attr {string} placeholder - Placeholder of the search input.
 * @attr {string} label - Accessible name of the control.
 * @attr {string} name - Form field name; one entry is submitted per value.
 * @attr {boolean} disabled - Disable the control.
 * @attr {boolean} readonly - Show the values but block changes.
 * @attr {boolean} required - At least one value is needed to be valid.
 * @attr {number} max-selected - Maximum number of values.
 * @attr {number} min-selected - Values the user cannot remove below.
 * @attr {string} text-field - Field of an option object used as its label.
 * @attr {string} value-field - Field of an option object used as its value.
 * @attr {string} description-field - Field used as secondary text.
 * @attr {string} disabled-field - Field that disables an option.
 * @attr {string} match - Matching strategy: substring, tokens, wordStart or fuzzy.
 * @attr {boolean} ignore-diacritics - Match "cafe" with "café".
 * @attr {boolean} close-on-select - Close the list after each choice.
 * @attr {boolean} hide-selected - Remove selected options from the list.
 * @attr {string} serialize-mode - Form encoding: multiple, delimited or json.
 * @attr {string} delimiter - Separator for the delimited encoding.
 * @attr {string} no-results-text - Text shown when nothing matches.
 * @attr {boolean} allow-create - Enter or comma turns the typed text into a new value.
 * @fires {CustomEvent<{value: string}>} war-create - A value was created from typed text.
 * @attr {boolean} select-all - Show a button that selects or clears every visible option.
 * @attr {string} select-all-text - Label of the select-all button.
 * @attr {string} clear-all-text - Label of the button when everything visible is selected.
 * @attr {string} group-by - Option field that names each option's group.
 * @attr {boolean} virtual-scroll - Render only the visible options (fixed height rows) so very long lists stay fast.
 * @attr {number} item-height - Height in pixels of each option when `virtual-scroll` is set. Default 32.
 * @attr {number} list-height - Height in pixels of the list when `virtual-scroll` is set. Default 320.
 * @attr {number} overscan - Extra options rendered above and below the visible ones. Default 5.
 * @fires {CustomEvent<{startIndex: number, endIndex: number}>} war-virtual-range - The rendered window changed (end is exclusive).
 * @attr {boolean} highlight - Mark the part of each option label that matches the typed text.
 * @attr {number} debounce - Milliseconds to wait after typing before calling `dataSource`.
 * @attr {string} loading-text - Text shown while `dataSource` is loading.
 * @attr {string} error-text - Text shown when `dataSource` fails.
 * @fires {CustomEvent<{value: unknown[], added: unknown[], removed: unknown[], reason: string}>} war-change - The selection changed.
 * @fires {CustomEvent<{text: string}>} war-input - The search text changed.
 * @fires {CustomEvent<{kind: string, limit: number}>} war-limit - A limit blocked a change.
 * @fires {CustomEvent<void>} war-open - The list opened.
 * @fires {CustomEvent<void>} war-close - The list closed.
 * @csspart base - Wrapper of chips and input.
 * @csspart chip - One selected value.
 * @csspart chip-label - Text of a chip.
 * @csspart chip-remove - Button that removes a chip.
 * @csspart input - Search input.
 * @csspart listbox - The popup list.
 * @csspart option - One option.
 * @csspart option-active - The highlighted option.
 * @csspart description - Secondary text of an option.
 * @csspart empty - The no-results row.
 * @csspart bulk - The select-all / clear-all button.
 * @csspart match - The highlighted part of an option label.
 * @csspart group - Wrapper of one group of options.
 * @csspart group-label - Heading of a group.
 * @csspart status - Visually hidden live region.
 * @cssprop --war-multi-select-max-height - Height of the popup before it scrolls.
 */
export class WarMultiSelect extends WarElement {
  static readonly formAssociated = true;
  static override properties = {
    options: { attribute: false },
    value: { attribute: false },
    placeholder: { reflect: true },
    label: { reflect: true },
    name: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    maxSelected: { type: Number, attribute: 'max-selected' },
    minSelected: { type: Number, attribute: 'min-selected' },
    textField: { attribute: 'text-field' },
    valueField: { attribute: 'value-field' },
    descriptionField: { attribute: 'description-field' },
    disabledField: { attribute: 'disabled-field' },
    match: { reflect: true },
    ignoreDiacritics: { type: Boolean, attribute: 'ignore-diacritics' },
    closeOnSelect: { type: Boolean, attribute: 'close-on-select' },
    hideSelected: { type: Boolean, attribute: 'hide-selected' },
    serializeMode: { attribute: 'serialize-mode' },
    delimiter: {},
    noResultsText: { attribute: 'no-results-text' },
    groupBy: { attribute: 'group-by' },
    selectAll: { type: Boolean, attribute: 'select-all' },
    allowCreate: { type: Boolean, attribute: 'allow-create' },
    selectAllText: { attribute: 'select-all-text' },
    clearAllText: { attribute: 'clear-all-text' },
    highlight: { type: Boolean },
    virtualScroll: { type: Boolean, attribute: 'virtual-scroll' },
    itemHeight: { type: Number, attribute: 'item-height' },
    listHeight: { type: Number, attribute: 'list-height' },
    overscan: { type: Number },
    listScroll: { state: true },
    dataSource: { attribute: false },
    debounce: { type: Number },
    loadingText: { attribute: 'loading-text' },
    errorText: { attribute: 'error-text' },
    locale: { reflect: true },
    open: { state: true },
    query: { state: true },
    tick: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        display: inline-block;
        position: relative;
        min-inline-size: 16rem;
      }
      :host([hidden]) {
        display: none;
      }
      [part='base'] {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-xs);
        min-block-size: var(--war-control-block-size);
        padding: var(--war-space-xs) var(--war-control-padding-inline);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
      }
      :host([disabled]) [part='base'] {
        background: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
      }
      [part='chip'] {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-xs);
        padding-inline: var(--war-space-xs);
        border-radius: var(--war-radius-md);
        background: var(--war-color-secondary);
        color: var(--war-color-on-secondary);
      }
      [part='chip-remove'] {
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;
      }
      [part='input'] {
        flex: 1;
        min-inline-size: 6rem;
        border: 0;
        outline: none;
        background: transparent;
        color: inherit;
        font: inherit;
      }
      [part='listbox'] {
        position: absolute;
        inset-inline: 0;
        z-index: 10;
        margin-block-start: var(--war-space-xs);
        max-block-size: var(--war-multi-select-max-height, 16rem);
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
  declare value: readonly unknown[];
  declare placeholder: string;
  declare label: string;
  declare name: string;
  declare disabled: boolean;
  declare readonly: boolean;
  declare required: boolean;
  declare maxSelected: number | undefined;
  declare minSelected: number | undefined;
  declare textField: string | undefined;
  declare valueField: string | undefined;
  declare descriptionField: string | undefined;
  declare disabledField: string | undefined;
  declare match: import('@warlockcode/warui-core').SearchStrategy;
  declare ignoreDiacritics: boolean;
  declare closeOnSelect: boolean;
  declare hideSelected: boolean;
  declare serializeMode: import('@warlockcode/warui-core').MultiSerializeMode;
  declare delimiter: string;
  declare noResultsText: string;
  declare groupBy:
    string | ((item: unknown) => string | null | undefined) | undefined;
  declare highlight: boolean;
  declare virtualScroll: boolean;
  declare itemHeight: number;
  declare listHeight: number;
  declare overscan: number;
  declare private listScroll: number;
  declare selectAll: boolean;
  declare allowCreate: boolean;
  declare selectAllText: string;
  declare clearAllText: string;
  /** Function that loads options for the typed text. When set, `options` is ignored. */
  declare dataSource:
    import('@warlockcode/warui-core').DataSourceFn<unknown> | undefined;
  declare debounce: number;
  declare loadingText: string;
  declare errorText: string;
  /** Locale of the built-in texts (es, en); other locales fall back to English. */
  declare locale: string;
  declare private open: boolean;
  declare private query: string;
  declare private tick: number;

  private readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;
  private readonly uid = `war-multi-select-${++nextId}`;
  private optionModel = new OptionModel<unknown>([]);
  private engine = new SearchEngine<unknown>(this.optionModel);
  private results: readonly OptionItem<unknown>[] = [];
  private readonly tracker = new ActiveTracker<unknown>({
    same: (a, b) => this.optionModel.sameOption(a, b),
  });
  private announcement = '';
  private lastRange = '';
  private bulkMessage = '';
  private source: AsyncSource<unknown> | undefined;
  private unsubscribeSource: (() => void) | undefined;
  private sourceItems: readonly unknown[] | undefined;
  private groupModel: GroupModel<unknown> | undefined;
  private groupRows: readonly GroupRow<unknown>[] | undefined;
  private readonly matchRanges = new Map<string, [number, number][]>();
  private model: MultiValueModel<unknown>;
  private syncing = false;
  private initial: readonly unknown[] = [];
  private initialised = false;

  constructor() {
    super();
    this.options = [];
    this.value = [];
    this.placeholder = '';
    this.label = '';
    this.name = '';
    this.disabled = false;
    this.readonly = false;
    this.required = false;
    this.maxSelected = undefined;
    this.minSelected = undefined;
    this.match = 'substring';
    this.ignoreDiacritics = false;
    this.closeOnSelect = false;
    this.hideSelected = false;
    this.serializeMode = 'multiple';
    this.delimiter = ',';
    this.noResultsText = 'No results';
    this.groupBy = undefined;
    this.highlight = false;
    this.virtualScroll = false;
    this.itemHeight = 32;
    this.listHeight = 320;
    this.overscan = 5;
    this.listScroll = 0;
    this.selectAll = false;
    this.allowCreate = false;
    this.selectAllText = 'Select all';
    this.clearAllText = 'Clear all';
    this.dataSource = undefined;
    this.debounce = 250;
    this.loadingText = 'Loading…';
    this.errorText = 'Could not load results';
    this.locale = '';
    this.open = false;
    this.query = '';
    this.tick = 0;
    this.model = this.createModel();
  }

  /** The selected values. */
  get selectedValues(): readonly unknown[] {
    return this.model.values;
  }

  get form(): HTMLFormElement | null {
    return this.internals?.form ?? null;
  }

  show(): void {
    this.setOpen(true);
  }

  hide(): void {
    this.setOpen(false);
  }

  /** Adds a value by code. Returns whether the selection changed. */
  select(value: unknown): boolean {
    return this.model.select(value, 'api');
  }

  deselect(value: unknown): boolean {
    return this.model.deselect(value, 'api');
  }

  clear(): boolean {
    return this.model.clear();
  }

  override focus(options?: FocusOptions): void {
    this.input?.focus(options);
  }

  formResetCallback(): void {
    this.model.setValue(this.initial, { force: true, reason: 'reset' });
  }

  formDisabledCallback(disabled: boolean): void {
    this.disabled = disabled || this.disabled;
  }

  private get input(): HTMLInputElement | null {
    return this.renderRoot.querySelector<HTMLInputElement>('[part=input]');
  }

  private get locked(): boolean {
    return this.disabled || this.readonly;
  }

  private createModel(): MultiValueModel<unknown> {
    return new MultiValueModel<unknown>({
      ...(this.maxSelected !== undefined
        ? { maxSelected: this.maxSelected }
        : {}),
      ...(this.minSelected !== undefined
        ? { minSelected: this.minSelected }
        : {}),
      serializeMode: this.serializeMode,
      delimiter: this.delimiter,
      onChange: (change) => this.handleChange(change),
      onLimitReached: ({ kind, limit }) => {
        this.emit('limit', { kind, limit });
      },
    });
  }

  private handleChange(change: MultiChange<unknown>): void {
    this.syncing = true;
    this.value = change.value;
    this.syncing = false;
    this.tick++;
    this.syncForm();
    this.emit('change', {
      value: [...change.value],
      added: [...change.added],
      removed: [...change.removed],
      reason: change.reason,
    });
  }

  private readonly labelCache = new Map<unknown, string>();

  private labelOf(value: unknown): string {
    return (
      this.optionModel.find(value)?.label ??
      this.labelCache.get(value) ??
      (typeof value === 'string' || typeof value === 'number'
        ? String(value)
        : '')
    );
  }

  override connectedCallback(): void {
    super.connectedCallback();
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

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('locale') && this.locale) {
      const i18n = new MsI18n(this.locale);
      this.noResultsText = i18n.t('noResults');
      this.loadingText = i18n.t('loading');
      this.errorText = i18n.t('error');
      this.selectAllText = i18n.t('selectAll');
      this.clearAllText = i18n.t('clearAll');
      this.dir =
        this.dir ||
        (this.locale.startsWith('ar') || this.locale.startsWith('he')
          ? 'rtl'
          : '');
    }
    if (changed.has('dataSource') || changed.has('debounce')) {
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
      changed.has('disabledField');
    if (rebuild) {
      this.optionModel = new OptionModel<unknown>(
        this.source ? (asyncItems ?? []) : this.options,
        {
          ...(this.textField ? { textField: this.textField } : {}),
          ...(this.valueField ? { valueField: this.valueField } : {}),
          ...(this.descriptionField
            ? { descriptionField: this.descriptionField }
            : {}),
          ...(this.disabledField ? { disabledField: this.disabledField } : {}),
        },
      );
      this.engine = new SearchEngine<unknown>(this.optionModel);
    }
    if (rebuild || changed.has('match') || changed.has('ignoreDiacritics')) {
      this.engine.update({
        strategy: this.match,
        ignoreDiacritics: this.ignoreDiacritics,
      });
    }
    if (
      changed.has('maxSelected') ||
      changed.has('minSelected') ||
      changed.has('serializeMode') ||
      changed.has('delimiter')
    ) {
      const current = this.model.values;
      this.model = this.createModel();
      this.model.setValue(current, { force: true });
    }
    if (changed.has('value') && !this.syncing) {
      const wanted = this.value;
      const same =
        wanted.length === this.model.values.length &&
        wanted.every((v, i) => Object.is(v, this.model.values[i]));
      if (!this.initialised) {
        this.initial = wanted;
        this.initialised = true;
      }
      if (!same) this.model.setValue(wanted, { force: true });
    }
    this.results = this.computeResults();
    this.tracker.update(this.results);
    this.announcement = this.bulkMessage
      ? this.bulkMessage
      : this.open
        ? this.results.length === 0
          ? this.noResultsText
          : `${this.results.length} ${this.results.length === 1 ? 'result' : 'results'} available`
        : '';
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
      changed.has('disabled') ||
      changed.has('value')
    ) {
      this.syncForm();
    }
  }

  private computeResults(): readonly OptionItem<unknown>[] {
    this.matchRanges.clear();
    let found: readonly OptionItem<unknown>[];
    if (this.source) found = this.optionModel.options;
    else {
      const hits = this.engine.search(this.query).hits;
      for (const hit of hits)
        if (hit.field === 0 && hit.ranges.length > 0)
          this.matchRanges.set(hit.option.id, hit.ranges);
      found = hits.map((h) => h.option);
    }
    const flat = this.hideSelected
      ? found.filter((o) => !this.model.has(this.optionModel.committedOf(o)))
      : found;
    if (!this.groupBy) {
      this.groupModel = undefined;
      this.groupRows = undefined;
      return flat;
    }
    this.groupModel ??= new GroupModel<unknown>({ groupBy: this.groupBy });
    this.groupModel.update({ groupBy: this.groupBy, fallbackGroup: 'Other' });
    this.groupRows = this.groupModel.setItems(flat, this.query);
    return this.groupModel.options;
  }

  private syncForm(): void {
    if (!this.internals) return;
    if (this.disabled || this.name === '') this.internals.setFormValue(null);
    else {
      const data = new FormData();
      for (const [key, text] of this.model.formEntries(this.name))
        data.append(key, text);
      this.internals.setFormValue(data);
    }
    if (this.required && this.model.size === 0) {
      this.internals.setValidity(
        { valueMissing: true },
        'Please select at least one option.',
        this.input ?? undefined,
      );
    } else this.internals.setValidity({});
  }

  private setOpen(open: boolean): void {
    if (open === this.open) return;
    if (open && this.locked) return;
    this.open = open;
    if (!open) {
      this.tracker.setActiveIndex(-1);
      this.query = '';
    }
    this.emit(open ? 'open' : 'close', undefined);
  }

  /** Turns typed text into a value: an existing option with the same label, or the text itself. */
  private create(text: string): boolean {
    const label = text.trim();
    if (label === '' || this.locked) return false;
    const match = this.optionModel.options.find(
      (o) => o.label.toLowerCase() === label.toLowerCase(),
    );
    const value = match ? this.optionModel.committedOf(match) : label;
    this.labelCache.set(value, match?.label ?? label);
    const added = this.model.has(value)
      ? false
      : this.model.select(value, 'api');
    this.query = '';
    this.results = this.computeResults();
    this.tracker.update(this.results);
    this.tracker.setActiveIndex(-1);
    if (added && !match) this.emit('create', { value: label });
    this.requestUpdate();
    return added;
  }

  private bulk(): BulkSelection<unknown> {
    const toBulk = (list: readonly OptionItem<unknown>[]) =>
      list.map((o) => ({
        value: this.optionModel.committedOf(o),
        disabled: o.disabled,
      }));
    return new BulkSelection<unknown>({
      model: this.model,
      options: () => toBulk(this.optionModel.options),
      visible: () => toBulk(this.results),
      onAnnounce: (message) => {
        this.bulkMessage = message;
      },
    });
  }

  private readonly onBulk = (): void => {
    if (this.locked) return;
    const bulk = this.bulk();
    for (const o of this.results)
      this.labelCache.set(this.optionModel.committedOf(o), o.label);
    if (bulk.state('visible') === 'all') bulk.clearAll('visible');
    else bulk.selectAll('visible');
    this.requestUpdate();
  };

  private toggle(option: OptionItem<unknown>): void {
    if (option.disabled || this.locked) return;
    const committed = this.optionModel.committedOf(option);
    this.labelCache.set(committed, option.label);
    this.model.toggle(committed);
    if (this.closeOnSelect) this.setOpen(false);
    this.input?.focus();
    this.requestUpdate();
  }

  private move(direction: 1 | -1): void {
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

  private readonly onInput = (event: Event): void => {
    this.query = (event.target as HTMLInputElement).value;
    this.source?.input(this.query);
    this.bulkMessage = '';
    this.setOpen(true);
    this.results = this.computeResults();
    this.tracker.update(this.results);
    this.tracker.setActiveIndex(-1);
    this.emit('input', { text: this.query });
  };

  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (this.locked || event.isComposing) return;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!this.open) this.setOpen(true);
        this.move(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (!this.open) this.setOpen(true);
        this.move(-1);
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
      case ',':
        if (this.allowCreate && this.query.trim() !== '') {
          event.preventDefault();
          this.create(this.query);
        }
        break;
      case 'Enter':
      case ' ': {
        if (
          event.key === 'Enter' &&
          this.allowCreate &&
          this.query.trim() !== '' &&
          !this.tracker.active
        ) {
          event.preventDefault();
          this.create(this.query);
          break;
        }
        const active = this.tracker.active;
        if (
          this.open &&
          active &&
          (event.key === 'Enter' || this.query === '')
        ) {
          event.preventDefault();
          this.toggle(active);
        }
        break;
      }
      case 'Backspace':
        if (
          (event.target as HTMLInputElement).value === '' &&
          this.model.size > 0
        ) {
          const last = this.model.values[this.model.size - 1];
          this.model.deselect(last, 'backspace');
        }
        break;
      case 'Escape':
        if (this.open) {
          event.preventDefault();
          this.setOpen(false);
        }
        break;
      case 'Tab':
        this.setOpen(false);
        break;
    }
  };

  private readonly onFocusout = (event: FocusEvent): void => {
    if (this.renderRoot.contains(event.relatedTarget as Node | null)) return;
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

  private revealActive(): void {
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

  private renderVirtual() {
    const axis = this.axis();
    const { visible } = axis.visibleRange(this.listScroll, this.listHeight);
    const height = Math.max(1, Math.floor(this.itemHeight) || 32);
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
        ${this.results.slice(visible.start, visible.end).map((option, i) =>
          this.renderOption(option, {
            index: visible.start + i,
            total: this.results.length,
            height,
          }),
        )}
      </div>
    </div>`;
  }

  private renderLabel(option: OptionItem<unknown>) {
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
    position?: { index: number; total: number; height: number },
  ) {
    const active = this.tracker.active;
    const isActive = active?.id === option.id;
    const selected = this.model.has(this.optionModel.committedOf(option));
    return html`<div
      style=${ifDefined(
        position
          ? `block-size:${position.height}px;box-sizing:border-box;overflow:hidden`
          : undefined,
      )}
      aria-setsize=${ifDefined(position ? String(position.total) : undefined)}
      aria-posinset=${ifDefined(position ? String(position.index + 1) : undefined)}
      part=${isActive ? 'option option-active' : 'option'}
      role="option"
      id="${this.uid}-opt-${option.id}"
      aria-selected=${String(selected)}
      aria-disabled=${ifDefined(option.disabled ? 'true' : undefined)}
      @mousedown=${(e: Event) => e.preventDefault()}
      @click=${() => this.toggle(option)}
    >
      ${this.renderLabel(option)}
      ${option.description ? html`<span part="description">${option.description}</span>` : nothing}
    </div>`;
  }

  private renderGroups() {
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
            ${header.label}
          </div>
          ${options.map((option) => this.renderOption(option))}
        </div>`,
    );
  }

  override render() {
    const listId = `${this.uid}-list`;
    const active = this.tracker.active;
    const values = this.model.values;
    return html`
      <div part="base" @focusout=${this.onFocusout}>
        ${values.map(
          (value) =>
            html`<span part="chip">
              <span part="chip-label">${this.labelOf(value)}</span>
              ${
                this.locked || this.model.isLocked(value)
                  ? nothing
                  : html`<button
                      part="chip-remove"
                      type="button"
                      tabindex="-1"
                      aria-label="Remove ${this.labelOf(value)}"
                      @click=${() => this.model.deselect(value)}
                    >
                      ×
                    </button>`
              }
            </span>`,
        )}
        <input
          part="input"
          type="text"
          role="combobox"
          autocomplete="off"
          aria-autocomplete="list"
          aria-haspopup="listbox"
          aria-expanded=${String(this.open)}
          aria-controls=${listId}
          aria-activedescendant=${ifDefined(this.open && active ? `${this.uid}-opt-${active.id}` : undefined)}
          aria-label=${ifDefined(this.label || undefined)}
          aria-required=${ifDefined(this.required ? 'true' : undefined)}
          .value=${this.query}
          placeholder=${values.length === 0 ? this.placeholder : ''}
          ?disabled=${this.disabled}
          ?readonly=${this.readonly}
          @input=${this.onInput}
          @keydown=${this.onKeydown}
          @click=${() => this.setOpen(true)}
        />
        ${
          this.selectAll && !this.locked && this.results.length > 0
            ? html`<button part="bulk" type="button" @click=${this.onBulk}>
                ${
                  this.bulk().state('visible') === 'all'
                    ? this.clearAllText
                    : this.selectAllText
                }
              </button>`
            : nothing
        }
        <div
          part="listbox"
          role="listbox"
          id=${listId}
          aria-multiselectable="true"
          aria-label=${ifDefined(this.label || undefined)}
          ?hidden=${!this.open}
          style=${styleMap(
            this.virtualActive
              ? { blockSize: `${this.listHeight}px`, maxBlockSize: 'none' }
              : {},
          )}
          @scroll=${this.onScroll}
        >
          ${
            this.results.length === 0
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
                        ${this.noResultsText}
                      </div>`
              : this.virtualActive
                ? this.renderVirtual()
                : this.groupRows
                  ? this.renderGroups()
                  : this.results.map((option) => this.renderOption(option))
          }
        </div>
        <span part="status" role="status" aria-live="polite"
          >${this.announcement}</span
        >
      </div>
    `;
  }
}

defineWarElement('multi-select', WarMultiSelect);
