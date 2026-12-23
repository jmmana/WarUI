import type { PropertyDeclarations } from 'lit';
import type { WarCheckboxGroupFields } from './checkbox-group-types.js';
import { CheckboxGroupBaseLayoutProperties } from './checkbox-group-base-layout-properties.js';

/** Options, value, name and label properties of the checkbox group. */
export abstract class CheckboxGroupBaseOptionProperties extends CheckboxGroupBaseLayoutProperties {
  static override properties: PropertyDeclarations = {
    options: { attribute: false },

    fields: { attribute: false },

    value: { attribute: false },

    defaultValue: { attribute: false },

    label: { type: String },

    name: { type: String },

    filterable: { type: Boolean, reflect: true },

    query: { type: String },

    loading: { type: Boolean, reflect: true },

    disabled: { type: Boolean, reflect: true },

    orientation: { type: String, reflect: true },

    columns: { type: Number, reflect: true },

    variant: { type: String, reflect: true },

    labelPosition: { type: String, attribute: 'label-position', reflect: true },

    size: { type: String, reflect: true },

    legend: { type: String },

    caption: { type: String },

    error: { type: String },

    warning: { type: String },

    success: { type: String },

    maxVisible: { type: Number, attribute: 'max-visible' },

    maxHeight: { type: Number, attribute: 'max-height' },

    indicator: { type: String, reflect: true },

    validateOn: { type: String, attribute: 'validate-on' },
  };



  declare options: readonly unknown[];

  declare fields: WarCheckboxGroupFields;

  declare value?: readonly unknown[];

  declare defaultValue: readonly unknown[];

  declare label: string;

  declare name: string;

  declare filterable: boolean;

  declare query: string;

  declare loading: boolean;

  declare disabled: boolean;

  declare orientation: 'vertical' | 'horizontal' | 'wrap';

  declare columns: number;

  declare variant: 'checkbox' | 'card' | 'button' | 'switch';

  declare labelPosition: 'before' | 'after';

  declare size: 'small' | 'medium' | 'large';

  declare legend: string;

  declare caption: string;

  declare error: string;

  declare warning: string;

  declare success: string;

  declare maxVisible: number;

  declare maxHeight: number;

  declare indicator: 'checkbox' | 'circle' | 'square';

  declare validateOn: 'change' | 'blur' | 'submit' | 'manual';

  constructor() {
    super();
    this.options = [];
    this.fields = {};
    this.defaultValue = [];
    this.label = '';
    this.name = '';
    this.filterable = false;
    this.query = '';
    this.loading = false;
    this.disabled = false;
    this.orientation = 'vertical';
    this.columns = 0;
    this.variant = 'checkbox';
    this.labelPosition = 'after';
    this.size = 'medium';
    this.legend = '';
    this.caption = '';
    this.error = '';
    this.warning = '';
    this.success = '';
    this.maxVisible = 0;
    this.maxHeight = 0;
    this.indicator = 'checkbox';
    this.validateOn = 'change';
  }

}
