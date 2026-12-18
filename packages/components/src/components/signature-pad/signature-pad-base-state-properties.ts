import type { WarSignaturePadHandoff, WarSignaturePadHandoffState, WarSignaturePadAssistedNote } from './signature-extras.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { SignaturePadBaseSurface } from './signature-pad-base-surface.js';

/** Handoff, diagnostics and internal state properties of the signature pad. */
export abstract class SignaturePadBaseStateProperties extends SignaturePadBaseSurface {
  static override properties = {
    ...WarKitElement.properties,
    handoff: { attribute: false },

    handoffTimeout: { type: Number, attribute: 'handoff-timeout' },

    handoffState: { state: true },

    handoffCode: { state: true },

    assistedNote: { state: true },

    diagnosticsPanel: { type: Boolean, attribute: 'diagnostics-panel' },

    labelText: { attribute: 'annotation' },

    empty: { type: Boolean, reflect: true },

    dirty: { type: Boolean, reflect: true },

    touched: { type: Boolean, reflect: true },

    invalid: { type: Boolean, reflect: true },

    drawing: { type: Boolean, reflect: true },

    uploaded: { state: true },

    cursor: { state: true },

    confirming: { state: true },

    hintDismissed: { state: true },
  };


  /** Hands signing to another device; see `startHandoff()`. */
  declare handoff: WarSignaturePadHandoff | undefined;

  declare handoffTimeout: number;

  declare handoffState: WarSignaturePadHandoffState;

  declare private handoffCode: string;

  declare assistedNote: WarSignaturePadAssistedNote | null;

  /** Shows the local diagnostics panel; only in development mode. */
  declare diagnosticsPanel: boolean;

  /** Words placed by the text tool. */
  declare labelText: string;

  declare empty: boolean;

  declare dirty: boolean;

  declare touched: boolean;

  declare invalid: boolean;

  declare drawing: boolean;

  declare private uploaded: string;

  declare private cursor: { x: number; y: number; down: boolean } | null;

  declare private confirming: boolean;

  declare private hintDismissed: boolean;

  constructor() {
    super();
    this.handoff = undefined;
    this.handoffTimeout = 120_000;
    this.handoffState = 'idle';
    this.handoffCode = '';
    this.assistedNote = null;
    this.diagnosticsPanel = false;
    this.labelText = '';
    this.empty = true;
    this.dirty = false;
    this.touched = false;
    this.invalid = false;
    this.drawing = false;
    this.uploaded = '';
    this.cursor = null;
    this.confirming = false;
    this.hintDismissed = false;
  }

}
