import type { PropertyDeclarations } from 'lit';


import { getToggleButtonHost } from './toggle-button-host.js';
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

  /** Current pressed state. Assigning it makes the button controlled; `undefined` makes it uncontrolled again. @exception default-path */
  get pressed(): boolean {
    const host = getToggleButtonHost(this);
    return host.pressedState;
  }
  /** Sets the pressed state, normalizing undefined and null to the default and firing no event. @exception default-path */
  set pressed(next: boolean | undefined) {
    const host = getToggleButtonHost(this);
    const previous = host.pressedState;
    if (next === undefined || next === null) {
      if (!host.writing) host.controlled = false;
      return;
    }
    if (!host.writing) host.controlled = true;
    host.pressedState = Boolean(next);
    this.requestUpdate('pressed', previous);
  }
  /** Resolved form/event value: `pressedValue` while pressed, `unpressedValue` otherwise. @exception default-path */
  get value(): string {
    const host = getToggleButtonHost(this);
    return host.valueFor(host.pressedState);
  }
  /**
   * Alias that sets `pressedValue` (so `value="yes"` works like a native button).
   * @exception sync-public-contract: public property WarToggleButton.value is read synchronously by forms.
   */
  set value(next: string | undefined) {
    this.pressedValue = next ?? undefined;
  }
}
