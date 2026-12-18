import type { WarSignaturePadTool } from './signature-model.js';
import { SignaturePadBaseLookProperties } from './signature-pad-base-look-properties.js';

/** Value, form, pen and pad size properties of the signature pad. */
export abstract class SignaturePadBaseInkProperties extends SignaturePadBaseLookProperties {
  static override properties = {
    ...SignaturePadBaseLookProperties.properties,
    value: {},

    name: { reflect: true },

    disabled: { type: Boolean, reflect: true },

    required: { type: Boolean, reflect: true },

    formDisabled: { state: true },

    readonly: { type: Boolean, reflect: true },

    tool: { reflect: true },

    penColor: { attribute: 'pen-color' },

    penWidth: { type: Number, attribute: 'pen-width' },

    colors: {},

    widths: {},

    smoothing: { type: Number },

    velocity: { type: Boolean },

    pressure: { type: Boolean },

    minWidth: { type: Number, attribute: 'min-width' },

    maxWidth: { type: Number, attribute: 'max-width' },

    historyLimit: { type: Number, attribute: 'history-limit' },

    confirmClear: { type: Boolean, attribute: 'confirm-clear' },

    penOnly: { type: Boolean, attribute: 'pen-only' },
  };



  /** Stroke JSON, a typed name or an uploaded image, as the form sends it. */
  declare value: string;

  declare name: string;

  declare disabled: boolean;

  declare required: boolean;

  declare private formDisabled: boolean;

  declare readonly: boolean;

  declare tool: WarSignaturePadTool;

  declare penColor: string;

  declare penWidth: number;

  /** Ink colours offered in the toolbar, separated by spaces. */
  declare colors: string;

  declare widths: string;

  declare smoothing: number;

  declare velocity: boolean;

  declare pressure: boolean;

  declare minWidth: number;

  declare maxWidth: number;

  declare historyLimit: number;

  declare confirmClear: boolean;

  /** Ignores touch contacts, so a resting palm does not draw. */
  declare penOnly: boolean;

  constructor() {
    super();
    this.value = '';
    this.name = '';
    this.disabled = false;
    this.required = false;
    this.formDisabled = false;
    this.readonly = false;
    this.tool = 'pen';
    this.penColor = 'currentColor';
    this.penWidth = 2.5;
    this.colors = '';
    this.widths = '';
    this.smoothing = 0.8;
    this.velocity = false;
    this.pressure = true;
    this.minWidth = 1;
    this.maxWidth = 5;
    this.historyLimit = 100;
    this.confirmClear = false;
    this.penOnly = false;
  }

}
