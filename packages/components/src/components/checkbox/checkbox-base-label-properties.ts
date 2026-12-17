import type { PropertyDeclarations } from 'lit';
import { CheckboxBaseMessageProperties } from './checkbox-base-message-properties.js';

/** Checked state, value, label and description properties of the checkbox. */
export abstract class CheckboxBaseLabelProperties extends CheckboxBaseMessageProperties {
  static override properties: PropertyDeclarations = {
    checked: { type: Boolean, noAccessor: true, reflect: true },

    defaultChecked: { type: Boolean, attribute: 'default-checked' },

    indeterminate: { type: Boolean, noAccessor: true, reflect: true },

    controlled: { type: Boolean, reflect: true },

    value: {
      converter: { fromAttribute: (value: string | null) => value ?? 'on' },
    },

    name: { type: String, reflect: true },

    label: { type: String },

    labelPosition: { type: String, attribute: 'label-position', reflect: true },

    description: { type: String },

    required: { type: Boolean, reflect: true },
  };

  declare defaultChecked: boolean;

  declare controlled: boolean;

  declare value: string;

  declare name: string;

  declare label: string;

  declare labelPosition: 'start' | 'end';

  declare description: string;

  declare required: boolean;

  constructor() {
    super();
    this.defaultChecked = false;
    this.controlled = false;
    this.value = 'on';
    this.name = '';
    this.label = '';
    this.labelPosition = 'end';
    this.description = '';
    this.required = false;
  }

}
