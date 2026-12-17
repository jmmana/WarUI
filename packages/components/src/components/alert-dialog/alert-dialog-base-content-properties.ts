import type { PropertyDeclarations } from 'lit';
import { AlertDialogBaseBehaviorProperties } from './alert-dialog-base-behavior-properties.js';

/** Open state, intent, labels and button variants of the alert dialog.
 *
 * @attr {boolean} open - Shows the dialog. The element updates it when the user closes.
 * @attr {boolean} default-open - Initial open state for uncontrolled use.
 * @attr {string} intent - `neutral | info | success | warning | danger`.
 * @attr {string} heading - Title and accessible name.
 * @attr {boolean} close-on-backdrop - Lets a backdrop click cancel. Off by default.
 */
export abstract class AlertDialogBaseContentProperties extends AlertDialogBaseBehaviorProperties {
  static override properties: PropertyDeclarations = {
    open: { type: Boolean, reflect: true },

    defaultOpen: { type: Boolean, attribute: 'default-open' },

    intent: { type: String, reflect: true },

    heading: { type: String },

    subtitle: { type: String },

    description: { type: String },

    confirmLabel: { type: String, attribute: 'confirm-label' },

    cancelLabel: { type: String, attribute: 'cancel-label' },

    secondaryLabel: { type: String, attribute: 'secondary-label' },

    confirmVariant: { type: String, attribute: 'confirm-variant' },

    cancelVariant: { type: String, attribute: 'cancel-variant' },

    closeOnBackdrop: { type: Boolean, attribute: 'close-on-backdrop' },
  };

  declare open: boolean;

  declare defaultOpen: boolean;

  declare intent: 'neutral' | 'info' | 'success' | 'warning' | 'danger';

  declare heading: string;

  declare subtitle: string;

  declare description: string;

  /** Empty uses the localised default. */
  declare confirmLabel: string;

  /** Empty uses the localised default. */
  declare cancelLabel: string;

  /** Adds a third action. */
  declare secondaryLabel: string;

  declare confirmVariant: 'solid' | 'outlined' | 'ghost';

  declare cancelVariant: 'solid' | 'outlined' | 'ghost';

  declare closeOnBackdrop: boolean;

  constructor() {
    super();
    this.open = false;
    this.defaultOpen = false;
    this.intent = 'neutral';
    this.heading = '';
    this.subtitle = '';
    this.description = '';
    this.confirmLabel = '';
    this.cancelLabel = '';
    this.secondaryLabel = '';
    this.confirmVariant = 'solid';
    this.cancelVariant = 'outlined';
    this.closeOnBackdrop = false;
  }

}
