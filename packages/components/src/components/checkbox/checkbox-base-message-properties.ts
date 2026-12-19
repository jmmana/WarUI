import type { WarCheckbox } from './war-checkbox.js';
import type { WarCheckboxValidateOn } from './checkbox-types.js';
import type { PropertyDeclarations } from 'lit';
import { CheckboxBaseAppearanceProperties } from './checkbox-base-appearance-properties.js';

/** Label layout, helper text and validation message properties of the checkbox. */
export abstract class CheckboxBaseMessageProperties extends CheckboxBaseAppearanceProperties {
  static override properties: PropertyDeclarations = {
    hideLabel: { type: Boolean, attribute: 'hide-label', reflect: true },

    ariaLabel: { type: String, attribute: 'aria-label' },

    ariaDescribedBy: { type: String, attribute: 'aria-describedby' },

    labelWrap: { type: Boolean, attribute: 'label-wrap', reflect: true },

    align: { type: String, reflect: true },

    layout: { type: String, reflect: true },

    helperText: { type: String, attribute: 'helper-text' },

    error: { type: String },

    errorMessage: { type: String, attribute: 'error-message' },

    serverError: { type: String, attribute: 'server-error' },

    validMessage: { type: String, attribute: 'valid-message' },

    showValid: { type: Boolean, attribute: 'show-valid', reflect: true },

    validateOn: { type: String, attribute: 'validate-on', reflect: true },
  };

  declare hideLabel: boolean;

  declare ariaLabel: string;

  declare ariaDescribedBy: string;

  declare labelWrap: boolean;

  declare align: 'start' | 'center';

  declare layout: 'inline' | 'stacked';

  declare helperText: string;

  declare error: string;

  declare errorMessage: string;

  declare serverError: string;

  declare validMessage: string;

  declare showValid: boolean;

  declare validateOn: WarCheckboxValidateOn;

  constructor() {
    super();
    this.hideLabel = false;
    this.ariaLabel = '';
    this.ariaDescribedBy = '';
    this.labelWrap = true;
    this.align = 'start';
    this.layout = 'stacked';
    this.helperText = '';
    this.error = '';
    this.errorMessage = '';
    this.serverError = '';
    this.validMessage = '';
    this.showValid = false;
    this.validateOn = 'change';
  }

}
