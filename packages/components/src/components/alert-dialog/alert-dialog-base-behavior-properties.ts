import type { WarAlertDialogContext, WarAlertDialogResult } from './alert-dialog-types.js';
import type { PropertyDeclarations } from 'lit';
import { AlertDialogBaseAppearanceProperties } from './alert-dialog-base-appearance-properties.js';

/** Dismissal, focus, action and trigger properties of the alert dialog.
 *
 * @attr {boolean} close-on-escape - Set `close-on-escape="false"` to ignore Escape.
 */
export abstract class AlertDialogBaseBehaviorProperties extends AlertDialogBaseAppearanceProperties {
  static override properties: PropertyDeclarations = {
    closeOnEscape: {
      attribute: 'close-on-escape',
      converter: (value: string | null) => value !== 'false',
    },

    initialFocus: { type: String, attribute: 'initial-focus' },

    fallbackFocus: { type: String, attribute: 'fallback-focus' },

    loading: { type: Boolean, reflect: true },

    elevated: { type: Boolean, reflect: true },

    confirmAction: { attribute: false },

    secondaryAction: { attribute: false },

    afterConfirmAction: { attribute: false },

    trigger: { type: String },

    scrollable: { type: Boolean, attribute: 'no-scroll-lock' },

    backdropVariant: { type: String, attribute: 'backdrop-variant' },

    backdropOpacity: { type: Number, attribute: 'backdrop-opacity' },

    motionPreset: { type: String, attribute: 'motion-preset' },
  };

  declare closeOnEscape: boolean;

  declare initialFocus:
    'auto' | 'cancel' | 'confirm' | 'content' | 'input' | 'close';

  declare fallbackFocus: string;

  declare loading: boolean;

  declare elevated: boolean;

  /** Runs on Confirm. While its promise is pending the dialog is locked. */
  declare confirmAction:
    ((context: WarAlertDialogContext) => unknown) | undefined;

  /** Runs on the third button. */
  declare secondaryAction: (() => unknown) | undefined;

  /** Runs after a successful confirmation has closed the dialog. */
  declare afterConfirmAction:
    ((result: WarAlertDialogResult) => unknown) | undefined;

  /** CSS selector of elements that open the dialog when clicked. */
  declare trigger: string;

  /** Keeps the page scrollable while open. */
  declare scrollable: boolean;

  declare backdropVariant: 'dim' | 'blur' | 'solid' | 'none';

  declare backdropOpacity: number;

  declare motionPreset: 'scale' | 'fade' | 'slide-up' | 'none';

  constructor() {
    super();
    this.closeOnEscape = true;
    this.initialFocus = 'auto';
    this.fallbackFocus = '';
    this.loading = false;
    this.elevated = false;
    this.trigger = '';
    this.scrollable = false;
    this.backdropVariant = 'dim';
    this.backdropOpacity = 0.5;
    this.motionPreset = 'fade';
  }

}
