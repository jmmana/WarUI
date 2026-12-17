import type { PropertyDeclarations } from 'lit';

import type * as History from './features/history.js';

import { booleanFalseAware } from './toggle-button-converters.js';
import { WarToggleButtonBaseAppearanceProperties } from './toggle-button-base-appearance-properties.js';

/** Pressed state, form value and disabled properties of the toggle button. */
export abstract class WarToggleButtonBaseValueProperties extends WarToggleButtonBaseAppearanceProperties {
  static override properties: PropertyDeclarations = {
    pressed: { converter: booleanFalseAware, reflect: true, noAccessor: true },
    defaultPressed: {
      attribute: 'default-pressed',
      converter: booleanFalseAware,
    },
    pressedValue: { attribute: 'pressed-value' },
    unpressedValue: { attribute: 'unpressed-value' },
    value: { type: String, noAccessor: true },
    name: { reflect: true },
    submitWhenUnpressed: {
      attribute: 'submit-when-unpressed',
      type: Boolean,
    },
    disabled: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'read-only', reflect: true },
    trackHistory: { type: Boolean, attribute: 'track-history' },
    label: { reflect: true },
  };

  declare defaultPressed: boolean;
  declare pressedValue: string | undefined;
  declare unpressedValue: string | undefined;
  declare name: string;
  declare submitWhenUnpressed: boolean;
  declare disabled: boolean;
  declare readOnly: boolean;
  declare trackHistory: boolean;
  declare label: string;

  constructor() {
    super();
    this.defaultPressed = false;
    this.name = '';
    this.submitWhenUnpressed = false;
    this.disabled = false;
    this.readOnly = false;
    this.trackHistory = false;
    this.label = '';
  }
}
