import type { PropertyDeclarations } from 'lit';
import { PinInputBaseRender } from './pin-input-base-render.js';

/** Paste, loading, internal state and form properties of the pin input.
 *
 * @attr {boolean} revealable - With `mask`, shows a toggle that reveals the code.
 * @attr {boolean} revealed - Shows the real characters while masked.
 * @attr {string} label - Accessible name of the group (default "Verification code").
 * @attr {string} name - Form field name.
 * @attr {string} value - Initial code; partial codes are allowed, invalid ones are ignored.
 * @attr {boolean} required - The code must be complete.
 * @attr {boolean} disabled - Disables every box.
 * @attr {boolean} readonly - Shows the code without allowing edits.
 * @attr {number} max-paste - Longest text processed from a paste (default 256).
 * @attr {boolean} paused - Freezes countdowns and animation.
 * @attr {boolean} loading - Locks the boxes and marks the group busy.
 * @attr {boolean} invalid - Marks the code invalid without counting an attempt.
 * @attr {string} empty-text - Text shown while nothing is entered.
 * @attr {string} resize-mode - `fixed` (default) or `fit` (boxes shrink to the container).
 * @attr {string} test-id - Adds stable `data-testid` hooks.
 * @attr {boolean} log-events - Keeps a local, content-free event log.
 */
export abstract class PinInputBaseFormProperties extends PinInputBaseRender {
  static override properties: PropertyDeclarations = {
    maxPaste: { attribute: 'max-paste', type: Number, reflect: true },

    paused: { type: Boolean, reflect: true },

    loading: { type: Boolean, reflect: true },

    invalid: { type: Boolean, reflect: true },

    emptyText: { attribute: 'empty-text', reflect: true },

    resizeMode: { attribute: 'resize-mode', reflect: true },

    testId: { attribute: 'test-id', reflect: true },

    logEvents: { attribute: 'log-events', type: Boolean, reflect: true },

    allSelected: { state: true },

    used: { state: true },

    resendLeft: { state: true },

    expiresLeft: { state: true },

    gate: { state: true },

    revealable: { type: Boolean, reflect: true },

    revealed: { type: Boolean, reflect: true },

    label: { reflect: true },

    name: { reflect: true },

    value: {},

    required: { type: Boolean, reflect: true },

    disabled: { type: Boolean, reflect: true },

    readonly: { type: Boolean, reflect: true },

    disabledByForm: { state: true },
  };


  declare maxPaste: number;

  declare paused: boolean;

  declare loading: boolean;

  declare invalid: boolean;

  declare emptyText: string;

  declare resizeMode: 'fixed' | 'fit';

  declare testId: string;

  declare logEvents: boolean;

  declare private allSelected: boolean;

  declare private used: number;

  declare private resendLeft: number;

  declare private expiresLeft: number;

  declare private gate: boolean;

  declare revealable: boolean;

  declare revealed: boolean;

  declare label: string;

  declare name: string;

  declare value: string;

  declare required: boolean;

  declare disabled: boolean;

  declare readonly: boolean;

  declare private disabledByForm: boolean;

  constructor() {
    super();
    this.maxPaste = 256;
    this.paused = false;
    this.loading = false;
    this.invalid = false;
    this.emptyText = '';
    this.resizeMode = 'fixed';
    this.testId = '';
    this.logEvents = false;
    this.allSelected = false;
    this.used = 0;
    this.resendLeft = 0;
    this.expiresLeft = 0;
    this.gate = false;
    this.revealable = false;
    this.revealed = false;
    this.label = '';
    this.name = '';
    this.value = '';
    this.required = false;
    this.disabled = false;
    this.readonly = false;
    this.disabledByForm = false;
  }

}
