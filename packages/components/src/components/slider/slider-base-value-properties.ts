import { type PropertyDeclarations } from 'lit';
import { SliderLocalePropertiesBase } from './slider-base-locale-properties.js';

/** Declares the value, range, format and accessibility-name properties of the slider. */
export class SliderValuePropertiesBase extends SliderLocalePropertiesBase {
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
  }
}
