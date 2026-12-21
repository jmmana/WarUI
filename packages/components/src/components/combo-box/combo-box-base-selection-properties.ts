import type { PropertyDeclarations } from 'lit';

import { WarAutocomplete } from '../autocomplete/war-autocomplete.js';

import type { WarComboBoxFilterMode, WarComboBoxPredicate } from './combo-box-types.js';
import { field, text } from './combo-box-values.js';
import { ComboBoxChipsProperties } from './combo-box-base-chips-properties.js';

/** Filter, accessor, selection and creation properties of the combo box. */
export abstract class ComboBoxSelectionProperties extends ComboBoxChipsProperties {
  static override properties: PropertyDeclarations = {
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
  };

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
  declare textAccessor: ((item: unknown) => unknown) | undefined;
  declare valueAccessor: ((item: unknown) => unknown) | undefined;
  declare disabledAccessor: ((item: unknown) => boolean) | undefined;
  declare descriptionAccessor: ((item: unknown) => unknown) | undefined;
  declare compareWith: ((a: unknown, b: unknown) => boolean) | undefined;
  /** Controlled input text; `undefined` leaves the field in charge. */
    declare inputText: string | undefined;
  declare blurBehavior: 'revert' | 'keep' | 'commit' | 'clear';
  declare escapeBehavior: 'close-only' | 'revert' | 'clear';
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

  constructor() {
    super();
    this.defaultValue = '';
    this.filterMode = 'contains';
    this.caseSensitive = false;
    this.filterPredicate = undefined;
    this.maxResults = 0;
    this.openOnFocus = false;
    this.toggleLabel = '';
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
    this.createLabel = '';
    this.createValue = undefined;
    this.validateTag = undefined;
    this.delimiters = '';
    this.maxSelected = 0;
    this.minSelected = 0;
    this.lockedValues = undefined;
    this.chipLayout = 'wrap';
  }
}
