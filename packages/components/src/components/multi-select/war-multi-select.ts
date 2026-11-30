import {
  css,
  html,
  nothing,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import {
  ActiveTracker,
  MultiValueModel,
  OptionModel,
  SearchEngine,
  type MultiChange,
  type MultiSerializeMode,
  type OptionItem,
  type SearchStrategy,
} from '@warlockcode/warui-core';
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
  declare match: SearchStrategy;
  declare ignoreDiacritics: boolean;
  declare closeOnSelect: boolean;
  declare hideSelected: boolean;
  declare serializeMode: MultiSerializeMode;
  declare delimiter: string;
  declare noResultsText: string;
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

  private labelOf(value: unknown): string {
    return (
      this.optionModel.find(value)?.label ??
      (typeof value === 'string' || typeof value === 'number'
        ? String(value)
        : '')
    );
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    const rebuild =
      changed.has('options') ||
      changed.has('textField') ||
      changed.has('valueField') ||
      changed.has('descriptionField') ||
      changed.has('disabledField');
    if (rebuild) {
      this.optionModel = new OptionModel<unknown>(this.options, {
        ...(this.textField ? { textField: this.textField } : {}),
        ...(this.valueField ? { valueField: this.valueField } : {}),
        ...(this.descriptionField
          ? { descriptionField: this.descriptionField }
          : {}),
        ...(this.disabledField ? { disabledField: this.disabledField } : {}),
      });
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
    this.announcement = this.open
      ? this.results.length === 0
        ? this.noResultsText
        : `${this.results.length} ${this.results.length === 1 ? 'result' : 'results'} available`
      : '';
  }

  protected override updated(changed: PropertyValues<this>): void {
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
    const hits = this.engine.search(this.query).hits.map((h) => h.option);
    return this.hideSelected
      ? hits.filter((o) => !this.model.has(this.optionModel.committedOf(o)))
      : hits;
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

  private toggle(option: OptionItem<unknown>): void {
    if (option.disabled || this.locked) return;
    const committed = this.optionModel.committedOf(option);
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
    this.requestUpdate();
  }

  private readonly onInput = (event: Event): void => {
    this.query = (event.target as HTMLInputElement).value;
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
          this.requestUpdate();
        }
        break;
      case 'Enter':
      case ' ': {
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
        <div
          part="listbox"
          role="listbox"
          id=${listId}
          aria-multiselectable="true"
          aria-label=${ifDefined(this.label || undefined)}
          ?hidden=${!this.open}
        >
          ${
            this.results.length === 0
              ? html`<div part="empty" role="presentation">
                  ${this.noResultsText}
                </div>`
              : this.results.map((option) => {
                  const isActive = active?.id === option.id;
                  const selected = this.model.has(
                    this.optionModel.committedOf(option),
                  );
                  return html`<div
                    part=${isActive ? 'option option-active' : 'option'}
                    role="option"
                    id="${this.uid}-opt-${option.id}"
                    aria-selected=${String(selected)}
                    aria-disabled=${ifDefined(option.disabled ? 'true' : undefined)}
                    @mousedown=${(e: Event) => e.preventDefault()}
                    @click=${() => this.toggle(option)}
                  >
                    ${option.label}
                    ${option.description ? html`<span part="description">${option.description}</span>` : nothing}
                  </div>`;
                })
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
