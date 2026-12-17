import { warnConverter } from './slider-model.js';
import { type PropertyDeclarations } from 'lit';
import { WarElement } from '../../base/war-element.js';

/** Declares the value, range, format, accessibility-name and validation properties of the slider. */
export class SliderValueValidationPropertiesBase extends WarElement {
  static override properties: PropertyDeclarations = {
    value: {},
    defaultValue: { attribute: 'default-value' },
    min: {},
    max: {},
    step: { type: Number },
    precision: { type: Number },
    type: { reflect: true },
    format: {},
    timeZone: { attribute: 'time-zone' },
    stops: { attribute: false },
    labelField: { attribute: 'label-field' },
    valueField: { attribute: 'value-field' },
    disabled: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    disabledReason: { attribute: 'disabled-reason' },
    readOnlyReason: { attribute: 'readonly-reason' },
    controlled: { type: Boolean, reflect: true },
    displayAs: { attribute: 'display-as', reflect: true },
    relativeBase: { type: Number, attribute: 'relative-base' },
    reverse: { type: Boolean, reflect: true },
    orientation: { reflect: true },
    syncWith: { attribute: 'sync-with' },
    showValue: { type: Boolean, attribute: 'show-value', reflect: true },
    name: { reflect: true },
    label: {},
    ariaLabel: { attribute: 'aria-label' },
    ariaLabelledby: { attribute: 'aria-labelledby' },
    ariaDescribedby: { attribute: 'aria-describedby' },
    ariaPosinset: { type: Number, attribute: 'aria-posinset' },
    ariaSetsize: { type: Number, attribute: 'aria-setsize' },
    submitAs: { attribute: 'submit-as', reflect: true },
    required: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    error: {},
    validateOn: { attribute: 'validate-on', reflect: true },
    validators: { attribute: false },
    presets: { attribute: false },
    debounce: { type: Number, reflect: true },
    commitOn: { attribute: 'commit-on', reflect: true },
    warn: { converter: warnConverter },
    warnMessage: { attribute: 'warn-message' },
    warnSuggestion: { attribute: 'warn-suggestion' },
    warnConfirmable: {
      type: Boolean,
      attribute: 'warn-confirmable',
      reflect: true,
    },
  };

  declare value: number | string | Date | null;

  declare defaultValue: number | string | Date | null;

  declare min: number | string | Date | null;

  declare max: number | string | Date | null;

  declare step: number | null;

  declare precision: number | null;

  declare type: 'number' | 'date' | 'time' | 'duration';

  declare format:
    | string
    | ((value: number | Date, locale: string) => string)
    | null;

  declare timeZone: string;

  declare stops: readonly (string | number | Record<string, unknown>)[] | null;

  declare labelField: string;

  declare valueField: string;

  declare disabled: boolean;

  declare readOnly: boolean;

  declare disabledReason: string;

  declare readOnlyReason: string;

  declare controlled: boolean;

  declare displayAs: 'value' | 'percentage' | 'relative';

  declare relativeBase: number | null;

  declare reverse: boolean;

  declare orientation: 'horizontal' | 'vertical';

  declare syncWith: HTMLElement | string | null;

  declare showValue: boolean;

  declare name: string;

  declare label: string;

  declare ariaLabel: string | null;

  declare ariaLabelledby: string | null;

  declare ariaDescribedby: string | null;

  declare ariaPosinset: number | null;

  declare ariaSetsize: number | null;

  declare submitAs: 'string' | 'number' | 'percentage' | 'json';

  declare required: boolean;

  declare invalid: boolean;

  declare error: string;

  declare validateOn: 'blur' | 'change' | 'input' | 'submit' | 'always';

  declare validators:
    | readonly ((
        value: number | string | Date,
        rawValue: number,
        element: HTMLElement,
      ) => unknown)[]
    | null;

  declare presets:
    | readonly {
        label: string;
        value: number | string | Date;
        description?: string;
        disabled?: boolean;
      }[]
    | null;

  declare debounce: number;

  declare commitOn: 'change' | 'release' | 'immediate';

  declare warn:
    | boolean
    | number
    | { min?: number; max?: number }
    | ((
        value: number | string | Date,
        rawValue: number,
      ) => boolean | string | null | undefined)
    | null;

  declare warnMessage: string;

  declare warnSuggestion: string;

  declare warnConfirmable: boolean;

  constructor() {
    super();
    this.value = null;
    this.defaultValue = null;
    this.min = null;
    this.max = null;
    this.step = null;
    this.precision = null;
    this.type = 'number';
    this.format = null;
    this.timeZone = '';
    this.stops = null;
    this.labelField = 'label';
    this.valueField = 'value';
    this.disabled = false;
    this.readOnly = false;
    this.disabledReason = '';
    this.readOnlyReason = '';
    this.controlled = false;
    this.displayAs = 'value';
    this.relativeBase = null;
    this.reverse = false;
    this.orientation = 'horizontal';
    this.syncWith = null;
    this.showValue = false;
    this.name = '';
    this.label = '';
    this.ariaLabel = null;
    this.ariaLabelledby = null;
    this.ariaDescribedby = null;
    this.ariaPosinset = null;
    this.ariaSetsize = null;
    this.submitAs = 'string';
    this.required = false;
    this.invalid = false;
    this.error = '';
    this.validateOn = 'blur';
    this.validators = null;
    this.presets = null;
    this.debounce = 0;
    this.commitOn = 'change';
    this.warn = false;
    this.warnMessage = '';
    this.warnSuggestion = '';
    this.warnConfirmable = false;
  }
}
