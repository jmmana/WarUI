import type { PropertyDeclarations } from 'lit';
import { parseList } from './group-selection.js';
import { ButtonGroupLayoutPropertiesBase } from './button-group-base-layout-properties.js';

/** Declares the mode, value, limits, form, disabled and loading properties of the button group. */
export class ButtonGroupSelectionPropertiesBase extends ButtonGroupLayoutPropertiesBase {
  static override properties: PropertyDeclarations = {
    floating: { type: Boolean, reflect: true },
    mode: { reflect: true },
    value: {},
    values: {
      converter: { fromAttribute: (value: string | null) => parseList(value) },
    },
    defaultValue: { attribute: 'default-value' },
    defaultValues: {
      attribute: 'default-values',
      converter: { fromAttribute: (value: string | null) => parseList(value) },
    },
    controlled: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    min: { type: Number },
    max: { type: Number },
    indicator: { reflect: true },
    clearable: { type: Boolean, reflect: true },
    name: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    disabledReason: { attribute: 'disabled-reason' },
    loading: { type: Boolean, reflect: true },
  };

  declare floating: boolean;

  declare mode: 'action' | 'single' | 'multiple';

  declare value: unknown;

  declare values: unknown[] | undefined;

  declare defaultValue: unknown;

  declare defaultValues: unknown[] | undefined;

  declare controlled: boolean;

  declare required: boolean;

  declare min: number;

  declare max: number;

  declare indicator: 'fill' | 'check' | 'slider' | 'none';

  declare clearable: boolean;

  declare name: string;

  declare disabled: boolean;

  declare readOnly: boolean;

  declare disabledReason: string | undefined;

  declare loading: boolean;

  constructor() {
    super();
    this.floating = false;
    this.mode = 'action';
    this.controlled = false;
    this.required = false;
    this.min = 0;
    this.max = 0;
    this.indicator = 'fill';
    this.clearable = false;
    this.name = '';
    this.disabled = false;
    this.readOnly = false;
    this.loading = false;
  }
}
