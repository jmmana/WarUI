import { SignaturePadBaseModeProperties } from './signature-pad-base-mode-properties.js';

/** Background, toolbar, signer and consent properties of the signature pad. */
export abstract class SignaturePadBaseLookProperties extends SignaturePadBaseModeProperties {
  static override properties = {
    ...SignaturePadBaseModeProperties.properties,
    minStrokeLength: { type: Number, attribute: 'min-stroke-length' },

    noDots: { type: Boolean, attribute: 'no-dots' },

    padWidth: { type: Number, attribute: 'pad-width' },

    padHeight: { type: Number, attribute: 'pad-height' },

    background: {},

    backgroundImage: { attribute: 'background-image' },

    signatureLine: { type: Boolean, attribute: 'signature-line' },

    placeholder: {},

    ruling: {},

    toolbar: { reflect: true },

    tools: {},

    expandable: { type: Boolean },

    expanded: { type: Boolean, reflect: true },

    signer: {},

    role_: { attribute: 'signer-role' },

    signedAt: { attribute: 'signed-at' },

    location_: { attribute: 'location' },

    consent: {},

    consented: { type: Boolean, reflect: true },
  };


  declare minStrokeLength: number;

  declare noDots: boolean;

  declare padWidth: number;

  declare padHeight: number;

  declare background: string;

  declare backgroundImage: string;

  declare signatureLine: boolean;

  declare placeholder: string;

  declare ruling: '' | 'grid' | 'ruled';

  declare toolbar: 'top' | 'bottom' | 'none';

  declare tools: string;

  declare expandable: boolean;

  declare expanded: boolean;

  declare signer: string;

  declare role_: string;

  declare signedAt: string;

  declare location_: string;

  /** Statement that must be ticked before signing. */
  declare consent: string;

  declare consented: boolean;

  constructor() {
    super();
    this.minStrokeLength = 0;
    this.noDots = false;
    this.padWidth = 600;
    this.padHeight = 200;
    this.background = '';
    this.backgroundImage = '';
    this.signatureLine = false;
    this.placeholder = '';
    this.ruling = '';
    this.toolbar = 'bottom';
    this.tools = 'pen undo redo clear';
    this.expandable = false;
    this.expanded = false;
    this.signer = '';
    this.role_ = '';
    this.signedAt = '';
    this.location_ = '';
    this.consent = '';
    this.consented = false;
  }

}
