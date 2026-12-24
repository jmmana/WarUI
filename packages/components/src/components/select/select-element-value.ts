import type { WarSelectOptionState } from './select-types.js';
import type { WarSelectAccessor } from './select-model.js';
import type { WarSelectSearchField } from './select-rank.js';
import type { WarSelectFilter } from './select-search.js';
import type { WarSelectLoader, WarSelectRequestCache } from './select-load-cache.js';
import type { PropertyDeclarations } from 'lit';
import { SelectElementLoading } from './select-element-loading.js';


/** Value, option mapping and search properties of the select. */
export abstract class SelectElementValue extends SelectElementLoading {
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
  };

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

  declare requestCache: WarSelectRequestCache | undefined;

  /** Sets the value and form properties to their defaults. */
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
      paged: false,
    });
  }
}
