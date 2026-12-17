import type { WarAlertDialogStore } from './alert-dialog-types.js';
import type { PropertyDeclarations } from 'lit';
import { AlertDialogBaseTimingProperties } from './alert-dialog-base-timing-properties.js';

/** Confirm delay, shortcut, guard and prompt properties of the alert dialog. */
export abstract class AlertDialogBaseGuardProperties extends AlertDialogBaseTimingProperties {
  static override properties: PropertyDeclarations = {
    shortcut: { type: String },

    confirmDisabled: { type: Boolean, attribute: 'confirm-disabled' },

    cancelDisabled: { type: Boolean, attribute: 'cancel-disabled' },

    hideCancel: { type: Boolean, attribute: 'hide-cancel' },

    confirmText: { type: String, attribute: 'confirm-text' },

    preventPaste: { type: Boolean, attribute: 'prevent-paste' },

    requireCheckbox: { type: String, attribute: 'require-checkbox' },

    promptLabel: { type: String, attribute: 'prompt-label' },

    promptType: { type: String, attribute: 'prompt-type' },

    value: { type: String },

    checklist: { attribute: false },

    rememberLabel: { type: String, attribute: 'remember-label' },

    rememberKey: { type: String, attribute: 'remember-key' },

    storage: { attribute: false },
  };

  declare shortcut: '' | 'enter' | 'mod-enter';

  declare confirmDisabled: boolean;

  declare cancelDisabled: boolean;

  /** Acknowledge-only dialog. */
  declare hideCancel: boolean;

  /** Phrase the user must type before confirming. */
  declare confirmText: string;

  declare preventPaste: boolean;

  /** Label of a box that must be ticked before confirming. */
  declare requireCheckbox: string;

  /** Shows a single input. */
  declare promptLabel: string;

  declare promptType: 'text' | 'password' | 'pin';

  /** Value of the prompt input. */
  declare value: string;

  /** Entries the user can include or leave out. */
  declare checklist: string[];

  declare rememberLabel: string;

  /** Storage key; a remembered choice makes `show()` confirm at once. */
  declare rememberKey: string;

  declare storage: WarAlertDialogStore | undefined;

  constructor() {
    super();
    this.shortcut = '';
    this.confirmDisabled = false;
    this.cancelDisabled = false;
    this.hideCancel = false;
    this.confirmText = '';
    this.preventPaste = false;
    this.requireCheckbox = '';
    this.promptLabel = '';
    this.promptType = 'text';
    this.value = '';
    this.checklist = [];
    this.rememberLabel = '';
    this.rememberKey = '';
  }

}
