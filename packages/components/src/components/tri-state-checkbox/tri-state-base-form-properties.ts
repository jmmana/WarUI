import type { PropertyDeclarations } from 'lit';
import { TriStateBaseLookProperties } from './tri-state-base-look-properties.js';

/** Validation, form and history properties of the tri-state checkbox. */
export abstract class TriStateBaseFormProperties extends TriStateBaseLookProperties {
  static override properties: PropertyDeclarations = {
    readOnly: { type: Boolean, attribute: 'readonly' },

    invalid: { type: Boolean, reflect: true },

    required: { type: Boolean, reflect: true },

    allowIndeterminateAsValid: {
      type: Boolean,
      attribute: 'allow-indeterminate-as-valid',
    },

    submitWhenIndeterminate: {
      type: Boolean,
      attribute: 'submit-when-indeterminate',
    },

    submitWhenUnchecked: { type: Boolean, attribute: 'submit-when-unchecked' },

    validator: { attribute: false },

    errorMessage: { type: String, attribute: 'error-message' },

    validationTiming: { type: String, attribute: 'validation-timing' },

    description: { type: String },

    showRequiredIndicator: {
      type: Boolean,
      attribute: 'show-required-indicator',
    },

    animated: { type: Boolean },

    transitionDuration: { type: Number, attribute: 'transition-duration' },

    showStateBadge: { type: Boolean, attribute: 'show-state-badge' },

    trackHistory: { type: Boolean, attribute: 'track-history' },

    announceChanges: { type: Boolean, attribute: 'announce-changes' },
  };


  declare readOnly: boolean;

  declare invalid: boolean;

  declare required: boolean;

  declare allowIndeterminateAsValid: boolean;

  declare submitWhenIndeterminate: boolean;

  declare submitWhenUnchecked: boolean;

  declare validator:
    | ((
        state: 'unchecked' | 'indeterminate' | 'checked',
      ) => boolean | string | null | undefined)
    | undefined;

  declare errorMessage: string;

  declare validationTiming: 'onChange' | 'onBlur' | 'onSubmit';

  declare description: string;

  declare showRequiredIndicator: boolean;

  declare animated: boolean;

  declare transitionDuration: number;

  declare showStateBadge: boolean;

  declare trackHistory: boolean;

  declare announceChanges: boolean;

  constructor() {
    super();
    this.readOnly = false;
    this.invalid = false;
    this.required = false;
    this.allowIndeterminateAsValid = false;
    this.submitWhenIndeterminate = true;
    this.submitWhenUnchecked = true;
    this.validator = undefined;
    this.errorMessage = '';
    this.validationTiming = 'onChange';
    this.description = '';
    this.showRequiredIndicator = false;
    this.animated = true;
    this.transitionDuration = 150;
    this.showStateBadge = false;
    this.trackHistory = false;
    this.announceChanges = true;
  }

}
