import type { PropertyDeclarations } from 'lit';
import { AlertDialogBaseGuardProperties } from './alert-dialog-base-guard-properties.js';

/** Auto close, icon, size, placement and detail properties of the alert dialog. */
export abstract class AlertDialogBaseAppearanceProperties extends AlertDialogBaseGuardProperties {
  static override properties: PropertyDeclarations = {
    autoCloseMs: { type: Number, attribute: 'auto-close-ms' },

    autoCloseAction: { type: String, attribute: 'auto-close-action' },

    hideIcon: { type: Boolean, attribute: 'hide-icon' },

    showCloseButton: { type: Boolean, attribute: 'show-close-button' },

    size: { type: String, reflect: true },

    dividers: { type: Boolean },

    callout: { type: String },

    items: { attribute: false },

    placement: { type: String },

    errorCode: { type: String, attribute: 'error-code' },

    details: { type: String },

    draggableHeader: { type: Boolean, attribute: 'draggable-header' },

    buttonOrder: { type: String, attribute: 'button-order', reflect: true },

    confirmDelay: { type: Number, attribute: 'confirm-delay' },
  };

  declare autoCloseMs: number;

  /** Outcome applied when the countdown ends. */
  declare autoCloseAction: 'cancel' | 'confirm';

  declare hideIcon: boolean;

  declare showCloseButton: boolean;

  declare size: 'sm' | 'md' | 'lg' | 'auto';

  declare dividers: boolean;

  declare callout: string;

  /** Names of the affected items. */
  declare items: string[];

  declare placement: 'center' | 'top' | 'bottom-sheet';

  declare errorCode: string;

  declare details: string;

  declare draggableHeader: boolean;

  declare buttonOrder: 'end' | 'start' | 'split' | 'stacked';

  /** Milliseconds before Confirm can be used. */
  declare confirmDelay: number;

  constructor() {
    super();
    this.autoCloseMs = 0;
    this.autoCloseAction = 'cancel';
    this.hideIcon = false;
    this.showCloseButton = false;
    this.size = 'sm';
    this.dividers = false;
    this.callout = '';
    this.items = [];
    this.placement = 'center';
    this.errorCode = '';
    this.details = '';
    this.draggableHeader = false;
    this.buttonOrder = 'end';
    this.confirmDelay = 0;
  }

}
