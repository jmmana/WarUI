import type { WarAlertDialogStep } from './alert-dialog-types.js';
import type { PropertyDeclarations } from 'lit';
import { AlertDialogBaseRender } from './alert-dialog-base-render.js';

/** Error, test mode, coordination and animation properties of the alert dialog. */
export abstract class AlertDialogBaseStateProperties extends AlertDialogBaseRender {
  static override properties: PropertyDeclarations = {
    errorMessage: { type: String, attribute: 'error-message' },

    testMode: { type: Boolean, attribute: 'test-mode' },

    guardUnload: { type: Boolean, attribute: 'guard-unload' },

    cooldownMs: { type: Number, attribute: 'cooldown-ms' },

    animationDuration: { type: Number, attribute: 'animation-duration' },

    steps: { attribute: false },

    step: { type: Number },

    crossTabKey: { type: String, attribute: 'cross-tab-key' },
  };

  /** Shown when `confirmAction` fails. Defaults to the error text. */
  declare errorMessage: string;

  /** Removes animation and delays. */
  declare testMode: boolean;

  declare guardUnload: boolean;

  declare cooldownMs: number;

  /**
   * Milliseconds of the Web Animations entrance and exit of `motionPreset`.
   * 0 keeps the CSS entrance. Reduced motion and test mode make it instant.
   */
  declare animationDuration: number;

  declare steps: WarAlertDialogStep[];

  declare step: number;

  /** Closing in one tab closes the same key in the others. */
  declare crossTabKey: string;

  constructor() {
    super();
    Object.assign(this, {
      errorMessage: '',
      testMode: false,
      guardUnload: false,
      cooldownMs: 0,
      animationDuration: 0,
      steps: [],
      step: 0,
      crossTabKey: '',
    });
  }

}
