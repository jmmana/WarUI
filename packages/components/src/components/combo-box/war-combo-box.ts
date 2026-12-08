import { css, html, type CSSResultGroup, type PropertyValues } from 'lit';
import type { OptionItem } from '@warlockcode/warui-core';
import { defineWarElement } from '../../base/registration.js';
import { WarAutocomplete } from '../autocomplete/war-autocomplete.js';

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
 * @fires {CustomEvent<{value: unknown, reason: string}>} war-change - The committed value changed.
 * @fires {CustomEvent<{text: string, reason: string}>} war-input - The text changed.
 * @fires {CustomEvent<{query: string, count: number}>} war-filter-change - The typed text filtered the list.
 * @fires {CustomEvent<void>} war-open - The list opened.
 * @fires {CustomEvent<void>} war-close - The list closed.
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
  };

  static override styles: CSSResultGroup = [
    WarAutocomplete.styles,
    css`
      [part='toggle'] {
        min-block-size: var(--war-control-block-size);
        min-inline-size: var(--war-control-block-size);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        color: inherit;
        font: inherit;
        cursor: pointer;
      }
      [part='toggle']:disabled {
        background: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      [part='listbox'] {
        inset-block-start: 100%;
        inset-inline: 0;
      }
    `,
  ];

  declare defaultValue: string;
  declare filterMode: WarComboBoxFilterMode;
  declare caseSensitive: boolean;
  /** Replaces the built-in matching while the user types. */
  declare filterPredicate: WarComboBoxPredicate | undefined;
  declare maxResults: number;
  declare openOnFocus: boolean;
  declare toggleLabel: string;

  private reportedQuery: string | undefined;

  constructor() {
    super();
    this.defaultValue = '';
    this.filterMode = 'contains';
    this.caseSensitive = false;
    this.filterPredicate = undefined;
    this.maxResults = 0;
    this.openOnFocus = false;
    this.toggleLabel = 'Show options';
    this.addEventListener('focusin', () => {
      if (this.openOnFocus) this.setOpen(true);
    });
    this.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowUp' && event.altKey) this.setOpen(false);
    });
  }

  /** `true` when the value satisfies `required`. */
  checkValidity(): boolean {
    return !(this.required && !this.disabled && this.selectedValue == null);
  }

  override formResetCallback(): void {
    super.formResetCallback();
    this.value = this.defaultValue;
    const option = this.optionModel.options.find(
      (o) => String(o.value) === this.defaultValue,
    );
    this.model.setValue(
      option ? this.optionModel.committedOf(option) : this.defaultValue || null,
      { emitEvent: false },
    );
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (!this.hasUpdated && this.value === '' && this.defaultValue !== '') {
      this.value = this.defaultValue;
      (changed as Map<string, unknown>).set('value', '');
    }
    this.match = STRATEGY[this.filterMode] ?? 'substring';
    super.willUpdate(changed);
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    const query = this.typed ? this.inputValue : undefined;
    if (query !== undefined && query !== this.reportedQuery)
      this.emit('filter-change', { query, count: this.results.length });
    this.reportedQuery = query;
  }

  protected override filterOptions(
    query: string,
  ): readonly OptionItem<unknown>[] {
    const found = this.matching(query);
    const max = Math.floor(this.maxResults);
    return max > 0 ? found.slice(0, max) : found;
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

  protected override renderSuffix(): unknown {
    return html`<button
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
}

defineWarElement('combo-box', WarComboBox);
