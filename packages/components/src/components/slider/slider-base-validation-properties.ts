import { warnConverter } from './slider-model.js';
import { type PropertyDeclarations } from 'lit';
import { SliderMediaPropertiesBase } from './slider-base-media-properties.js';

/** Declares the submit, validation, warning, link and persistence properties of the slider. */
export class SliderValidationPropertiesBase extends SliderMediaPropertiesBase {
  static override properties: PropertyDeclarations = {
    submitAs: { attribute: 'submit-as', reflect: true },
    required: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    error: {},
    validateOn: { attribute: 'validate-on', reflect: true },
    validators: { attribute: false },
    presets: { attribute: false },
    debounce: { type: Number, reflect: true },
    commitOn: { attribute: 'commit-on', reflect: true },
    warn: { converter: warnConverter },
    warnMessage: { attribute: 'warn-message' },
    warnSuggestion: { attribute: 'warn-suggestion' },
    warnConfirmable: {
      type: Boolean,
      attribute: 'warn-confirmable',
      reflect: true,
    },
    link: { reflect: true },
    total: { type: Number, reflect: true },
    linkLocked: { type: Boolean, attribute: 'link-locked', reflect: true },
    busy: { type: Boolean, reflect: true },
    onSubmit: { attribute: false },
    persistKey: { attribute: 'persist-key', reflect: true },
    persistStorage: { attribute: 'persist-storage', reflect: true },
    persistTtl: { type: Number, attribute: 'persist-ttl' },
    persistVersion: { type: Number, attribute: 'persist-version' },
  };

  declare submitAs: 'string' | 'number' | 'percentage' | 'json';

  declare required: boolean;

  declare invalid: boolean;

  declare error: string;

  declare validateOn: 'blur' | 'change' | 'input' | 'submit' | 'always';

  declare validators:
    | readonly ((
        value: number | string | Date,
        rawValue: number,
        element: HTMLElement,
      ) => unknown)[]
    | null;

  declare presets:
    | readonly {
        label: string;
        value: number | string | Date;
        description?: string;
        disabled?: boolean;
      }[]
    | null;

  declare debounce: number;

  declare commitOn: 'change' | 'release' | 'immediate';

  declare warn:
    | boolean
    | number
    | { min?: number; max?: number }
    | ((
        value: number | string | Date,
        rawValue: number,
      ) => boolean | string | null | undefined)
    | null;

  declare warnMessage: string;

  declare warnSuggestion: string;

  declare warnConfirmable: boolean;

  declare link: string;

  declare total: number | null;

  declare linkLocked: boolean;

  declare busy: boolean;

  declare onSubmit:
    | ((
        value: number | string | Date,
        rawValue: number,
        element: HTMLElement,
      ) => unknown)
    | null;

  declare persistKey: string;

  declare persistStorage: 'local' | 'session' | 'none';

  declare persistTtl: number | null;

  declare persistVersion: number;

  constructor() {
    super();
    this.submitAs = 'string';
    this.required = false;
    this.invalid = false;
    this.error = '';
    this.validateOn = 'blur';
    this.validators = null;
    this.presets = null;
    this.debounce = 0;
    this.commitOn = 'change';
    this.warn = false;
    this.warnMessage = '';
    this.warnSuggestion = '';
    this.warnConfirmable = false;
    this.link = '';
    this.total = null;
    this.linkLocked = false;
    this.busy = false;
    this.onSubmit = null;
    this.persistKey = '';
    this.persistStorage = 'local';
    this.persistTtl = null;
    this.persistVersion = 1;
  }
}
