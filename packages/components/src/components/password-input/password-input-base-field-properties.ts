import type { PropertyDeclarations } from 'lit';
import { PasswordInputBaseStrengthProperties } from './password-input-base-strength-properties.js';

/** Field, value and reveal properties of the password input. */
export abstract class PasswordInputBaseFieldProperties extends PasswordInputBaseStrengthProperties {
  static override properties: PropertyDeclarations = {
    name: { reflect: true },

    required: { type: Boolean, reflect: true },

    minLength: { type: Number, attribute: 'minlength' },

    maxLength: { type: Number, attribute: 'maxlength' },

    hint: {},

    error: {},

    accessibleName: { attribute: 'aria-label' },

    value: { attribute: false },

    label: {},

    autocomplete: {},

    revealable: { type: Boolean },

    visible: { type: Boolean },

    revealMode: { attribute: 'reveal-mode' },

    autoHide: { type: Number, attribute: 'auto-hide' },

    showLastChar: { type: Number, attribute: 'show-last-char' },

    maskChar: { attribute: 'mask-char' },

    showLabel: { attribute: 'show-label' },

    hideLabel: { attribute: 'hide-label' },

    revealOnFocus: { type: Boolean, attribute: 'reveal-on-focus' },

    revealShortcut: { attribute: 'reveal-shortcut' },
  };


  declare name: string;

  declare required: boolean;

  declare minLength: number;

  declare maxLength: number;

  declare hint: string;

  declare error: string;

  declare accessibleName: string;


  declare value: string;

  declare label: string;

  declare autocomplete: string;

  declare revealable: boolean;

  declare visible: boolean;

  declare revealMode: 'toggle' | 'hold';

  declare autoHide: number;

  declare showLastChar: number;

  declare maskChar: string;

  declare showLabel: string;

  declare hideLabel: string;

  declare revealOnFocus: boolean;

  declare revealShortcut: string;

  constructor() {
    super();
    this.name = '';
    this.required = false;
    this.minLength = 0;
    this.maxLength = 0;
    this.hint = '';
    this.error = '';
    this.accessibleName = '';
    this.value = '';
    this.label = '';
    this.autocomplete = 'current-password';
    this.revealable = false;
    this.visible = false;
    this.revealMode = 'toggle';
    this.autoHide = 0;
    this.showLastChar = 0;
    this.maskChar = '';
    this.showLabel = '';
    this.hideLabel = '';
    this.revealOnFocus = false;
    this.revealShortcut = '';
  }

}
