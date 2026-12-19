import { RadioGroupBaseApi } from './radio-group-base-api.js';
import type { WarRadioGroupOption, WarRadioGroupValidator } from './types.js';
import { text, items, touched } from './radio-group-items.js';
import { choose, select, focus } from './radio-group-state.js';
import type { PropertyDeclarations } from 'lit';

/** Propiedades reactivas de valor, opciones, plantilla, presentación, orientación y validación de `WarRadioGroup`. */
export class RadioGroupBaseOptionsProperties extends RadioGroupBaseApi {
  static override properties: PropertyDeclarations = {
    options: { attribute: false },
    label: { type: String },
    hint: { type: String },
    orientation: { type: String, reflect: true },
    variant: { type: String, reflect: true },
    layout: { type: String, reflect: true },
    controlled: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, reflect: true, attribute: 'readonly' },
    clearable: { type: Boolean },
    noneLabel: { type: String, attribute: 'none-label' },
    allowOther: { type: Boolean, attribute: 'allow-other' },
    otherText: { type: String, attribute: 'other-text' },
    itemTemplate: { attribute: false },
    optionId: { attribute: false },
    enterToSelect: { type: Boolean, attribute: 'enter-to-select' },
    typeahead: { type: Boolean },
    typeaheadDelay: { type: Number, attribute: 'typeahead-delay' },
    selectOnFocus: { attribute: false },
    confirmSelection: { type: Boolean, attribute: 'confirm-selection' },
    allowDeselect: { type: Boolean, attribute: 'allow-deselect' },
    confirmChange: { type: Boolean, attribute: 'confirm-change' },
    shortcuts: { type: Boolean },
    showHints: { type: Boolean, attribute: 'show-hints' },
    touchTargets: { type: Boolean, reflect: true, attribute: 'touch-targets' },
    columns: { type: Number },
    density: { type: String, reflect: true },
    size: { type: String, reflect: true },
    indicatorPosition: {
      type: String,
      reflect: true,
      attribute: 'indicator-position',
    },
    indicatorStyle: {
      type: String,
      reflect: true,
      attribute: 'indicator-style',
    },
    alignItems: { type: String, reflect: true, attribute: 'align-items' },
    equalHeight: { type: Boolean, reflect: true, attribute: 'equal-height' },
    breakpoint: { type: Number },
    labelPosition: { type: String, reflect: true, attribute: 'label-position' },
    truncate: { type: Boolean, reflect: true },
    billing: { type: String },
    lowLabel: { type: String, attribute: 'low-label' },
    highLabel: { type: String, attribute: 'high-label' },
    preset: { type: String },
    unknownOption: { type: Boolean, attribute: 'unknown-option' },
    preview: { type: Boolean },
    previewTemplate: { attribute: false },
    invalid: { type: Boolean, reflect: true },
    error: { type: String },
    showError: { type: String, attribute: 'show-error' },
    validators: { attribute: false },
    asyncValidator: { attribute: false },
    warn: { attribute: false },
    parent: { type: String },
  };

  /** Options as data; takes precedence over children. */
  declare options: readonly WarRadioGroupOption[] | undefined;

  /** Visible group label and accessible name. */
  declare label: string;

  declare hint: string;

  declare orientation: 'vertical' | 'horizontal';

  declare variant:
    | 'radio'
    | 'segmented'
    | 'button'
    | 'card'
    | 'swatch'
    | 'plan'
    | 'tile'
    | 'scale';

  declare layout: 'list' | 'grid' | 'inline';

  /** The selection only changes when `value` is assigned. */
  declare controlled: boolean;

  /** Shows the choice, focusable, without allowing changes. */
  declare readOnly: boolean;

  /** Adds a "None" option unless the group is required. */
  declare clearable: boolean;

  declare noneLabel: string;

  declare allowOther: boolean;

  declare otherText: string;

  declare itemTemplate:
    | ((
        option: WarRadioGroupOption,
        state: { checked: boolean; disabled: boolean },
      ) => unknown)
    | undefined;

  declare optionId: ((option: WarRadioGroupOption) => string) | undefined;

  declare enterToSelect: boolean;

  declare typeahead: boolean;

  declare typeaheadDelay: number;

  /** Set to false to move with arrows and choose with Space or Enter. */
  declare selectOnFocus: boolean;

  declare confirmSelection: boolean;

  declare allowDeselect: boolean;

  declare confirmChange: boolean;

  /** Digits 1 to 9 choose the matching option while the group has focus. */
  declare shortcuts: boolean;

  declare showHints: boolean;

  declare touchTargets: boolean;

  declare columns: number;

  declare density: 'comfortable' | 'compact' | 'spacious';

  declare size: 'sm' | 'md' | 'lg';

  declare indicatorPosition: 'start' | 'end' | 'top';

  declare indicatorStyle: 'dot' | 'check';

  declare alignItems: 'start' | 'center';

  declare equalHeight: boolean;

  /** Width in pixels under which the group becomes a single column. */
  declare breakpoint: number;

  declare labelPosition: 'end' | 'start' | 'below';

  declare truncate: boolean;

  declare billing: 'monthly' | 'yearly';

  declare lowLabel: string;

  declare highLabel: string;

  declare preset: '' | 'boolean';

  declare unknownOption: boolean;

  declare preview: boolean;

  declare previewTemplate:
    ((option: WarRadioGroupOption) => unknown) | undefined;

  declare invalid: boolean;

  declare error: string;

  declare showError: 'touched' | 'always' | 'submit';

  declare validators: readonly WarRadioGroupValidator[] | undefined;

  declare asyncValidator: ((value: string) => Promise<string>) | undefined;

  declare warn: WarRadioGroupValidator | undefined;

  /** Id of a group whose value filters options through `option.when`. */
  declare parent: string;
}
