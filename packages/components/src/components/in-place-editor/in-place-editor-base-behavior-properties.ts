import { WarKitElement } from '../../base/war-kit-element.js';
import type { WarInPlaceEditorValidator } from './in-place-editor-model.js';
import type { WarInPlaceEditorField } from './in-place-editor-types.js';
import { InPlaceEditorBaseField } from './in-place-editor-base-field.js';

/** Save, history, draft, display and group properties of the in-place editor. */
export abstract class InPlaceEditorBaseBehaviorProperties extends InPlaceEditorBaseField {
  static override properties = {
    ...WarKitElement.properties,
    allowedChars: { attribute: 'allowed-chars' },

    warningRules: { attribute: false },

    relatedTo: { attribute: false },

    counter: { type: Boolean },

    countBy: { attribute: 'count-by' },

    fields: { attribute: false },

    combine: { attribute: false },

    protocols: { attribute: false },

    normalizeUrl: { type: Boolean, attribute: 'normalize-url' },

    units: { attribute: false },

    unitFactors: { attribute: false },

    reveal: { type: Boolean },

    maxItems: { type: Number, attribute: 'max-items' },

    maxTags: { type: Number, attribute: 'max-tags' },

    suggestions: { attribute: false },

    loadOptions: { attribute: false },

    debounce: { type: Number },

    sanitize: { type: Boolean },

    preview: { type: Boolean },

    previewTemplate: { attribute: false },

    cellMode: { type: Boolean, attribute: 'cell-mode' },

    commitOn: { attribute: 'commit-on' },

    moveOnSave: { attribute: 'move-on-save' },

    historyLimit: { type: Number, attribute: 'history-limit' },

    lockedBy: { attribute: 'locked-by' },

    presence: { attribute: false },

    tooltip: {},

    showOnFocus: { type: Boolean, attribute: 'show-on-focus' },

    ariaPosinset: { type: Number, attribute: 'aria-posinset' },

    ariaSetsize: { type: Number, attribute: 'aria-setsize' },

    registerForm: { attribute: false },

    online: { attribute: false },

    resizeMode: { attribute: 'resize-mode' },

    mentions: { attribute: false },

    triggerChars: { attribute: false },
  };


  declare allowedChars: string;

  declare warningRules: WarInPlaceEditorValidator[];

  declare relatedTo: (() => unknown) | null;

  declare counter: boolean;

  declare countBy: 'chars' | 'words';

  declare fields: WarInPlaceEditorField[];

  declare combine: ((values: Record<string, unknown>) => string) | null;

  declare protocols: string[];

  declare normalizeUrl: boolean;

  declare units: string[];

  declare unitFactors: Record<string, number>;

  declare reveal: boolean;

  declare maxItems: number | undefined;

  declare maxTags: number | undefined;

  declare suggestions: string[];

  declare loadOptions: ((query: string) => Promise<string[]>) | null;

  declare debounce: number;

  declare sanitize: boolean;

  declare preview: boolean;

  declare previewTemplate: ((draft: unknown) => string) | null;

  declare cellMode: boolean;

  declare commitOn: 'blur' | 'enter';

  declare moveOnSave: 'none' | 'next' | 'down';

  declare historyLimit: number;

  declare lockedBy: string;

  declare presence: string[];

  declare tooltip: string;

  declare showOnFocus: boolean;

  declare ariaPosinset: number;

  declare ariaSetsize: number;

  declare registerForm: ((editor: HTMLElement) => void) | null;

  declare online: boolean | null;

  declare resizeMode: 'fluid' | 'fit' | 'fixed';

  declare mentions: string[];

  declare triggerChars: string[];

  /** Sets the validation and behaviour properties to their defaults. */
  constructor() {
    super();
    this.allowedChars = '';
    this.warningRules = [];
    this.relatedTo = null;
    this.counter = false;
    this.countBy = 'chars';
    this.fields = [];
    this.combine = null;
    this.protocols = ['https', 'http'];
    this.normalizeUrl = false;
    this.units = [];
    this.unitFactors = {};
    this.reveal = false;
    this.maxItems = undefined;
    this.maxTags = undefined;
    this.suggestions = [];
    this.loadOptions = null;
    this.debounce = 200;
    this.sanitize = true;
    this.preview = false;
    this.previewTemplate = null;
    this.cellMode = false;
    this.commitOn = 'enter';
    this.moveOnSave = 'none';
    this.historyLimit = 20;
    this.lockedBy = '';
    this.presence = [];
    this.tooltip = '';
    this.showOnFocus = false;
    this.ariaPosinset = 0;
    this.ariaSetsize = 0;
    this.registerForm = null;
    this.online = null;
    this.resizeMode = 'fluid';
    this.mentions = [];
    this.triggerChars = ['@'];
  }

}
