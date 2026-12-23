import type { WarSignaturePadStylusButtons } from './signature-extras.js';
import { SignaturePadBaseStateProperties } from './signature-pad-base-state-properties.js';

/** Validation, review, mode, trace and stylus properties of the signature pad. */
export abstract class SignaturePadBaseModeProperties extends SignaturePadBaseStateProperties {
  static override properties = {
    ...SignaturePadBaseStateProperties.properties,
    minLength: { type: Number, attribute: 'min-length' },

    minStrokes: { type: Number, attribute: 'min-strokes' },

    busy: { type: Boolean, reflect: true },

    expiresAt: { attribute: 'expires-at' },

    review: { type: Boolean },

    accepted: { type: Boolean, reflect: true },

    mode: { reflect: true },

    typedName: { attribute: 'typed-name' },

    font: {},

    trace: {},

    traceOpacity: { type: Number, attribute: 'trace-opacity' },

    zoom: { type: Number },

    hand: { reflect: true },

    lowVision: { type: Boolean, attribute: 'low-vision', reflect: true },

    onboarding: { type: Boolean },

    stylusButtons: { attribute: false },

    noStylusButtons: { type: Boolean, attribute: 'no-stylus-buttons' },

    stylusHint: { type: Boolean, attribute: 'stylus-hint' },

    assisted: { type: Boolean },
  };


  declare minLength: number;

  declare minStrokes: number;

  declare busy: boolean;

  declare expiresAt: string;

  declare review: boolean;

  declare accepted: boolean;

  declare mode: 'draw' | 'type' | 'upload';

  declare typedName: string;

  declare font: string;

  /** Path data shown faintly to trace over. */
  declare trace: string;

  declare traceOpacity: number;

  declare zoom: number;

  declare hand: '' | 'left' | 'right';

  declare lowVision: boolean;

  declare onboarding: boolean;

  /** What the pen buttons and a double tap do; the default erases with both buttons. */
  declare stylusButtons: Partial<WarSignaturePadStylusButtons> | undefined;

  /** Turns the pen button mapping off, so every button draws. */
  declare noStylusButtons: boolean;

  /** Shows what the pen buttons do. */
  declare stylusHint: boolean;

  /** Offers a typed or spoken name, with a statement and an audit note. */
  declare assisted: boolean;

  constructor() {
    super();
    this.minLength = 0;
    this.minStrokes = 0;
    this.busy = false;
    this.expiresAt = '';
    this.review = false;
    this.accepted = false;
    this.mode = 'draw';
    this.typedName = '';
    this.font = 'cursive';
    this.trace = '';
    this.traceOpacity = 0.2;
    this.zoom = 1;
    this.hand = '';
    this.lowVision = false;
    this.onboarding = false;
    this.stylusButtons = undefined;
    this.noStylusButtons = false;
    this.stylusHint = false;
    this.assisted = false;
  }

}
