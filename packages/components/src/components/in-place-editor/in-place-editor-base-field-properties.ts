import type { WarInPlaceEditorSaveContext } from './in-place-editor-types.js';
import type { WarInPlaceEditorValidator } from './in-place-editor-model.js';
import { InPlaceEditorBaseBehaviorProperties } from './in-place-editor-base-behavior-properties.js';

/** Field, validation, lookup and format properties of the in-place editor. */
export abstract class InPlaceEditorBaseFieldProperties extends InPlaceEditorBaseBehaviorProperties {
  static override properties = {
    ...InPlaceEditorBaseBehaviorProperties.properties,
    formatValue: { attribute: false },

    parseValue: { attribute: false },

    displayTemplate: { attribute: false },

    truncate: { type: Boolean, reflect: true },

    inherit: { type: Boolean, reflect: true },

    autoWidth: { type: Boolean, attribute: 'auto-width' },

    minWidth: { type: Number, attribute: 'min-width' },

    showButtons: { type: Boolean, attribute: 'show-buttons' },

    buttonPosition: { attribute: 'button-position', reflect: true },

    saveLabel: { attribute: 'save-label' },

    cancelLabel: { attribute: 'cancel-label' },

    saveHandler: { attribute: false },

    saving: { type: Boolean, reflect: true },

    errorMessage: { attribute: 'error-message' },

    successFeedback: { attribute: 'success-feedback' },

    optimistic: { type: Boolean },

    skipUnchanged: { type: Boolean, attribute: 'skip-unchanged' },

    valueEquals: { attribute: false },

    undoWindow: { type: Number, attribute: 'undo-window' },

    confirm: { type: Boolean },

    confirmMessage: { attribute: 'confirm-message' },

    draftKey: { attribute: 'draft-key' },

    version: { type: Number },

    conflictHandler: { attribute: false },

    autoSave: { type: Boolean, attribute: 'auto-save' },

    autoSaveDelay: { type: Number, attribute: 'auto-save-delay' },

    offlineQueue: { type: Boolean, attribute: 'offline-queue' },

    mapResponse: { attribute: false },

    mapError: { attribute: false },

    validators: { attribute: false },

    asyncValidator: { attribute: false },

    validateOn: { attribute: 'validate-on' },

    errorPosition: { attribute: 'error-position' },

    blockInvalid: { type: Boolean, attribute: 'block-invalid' },

    focusOnError: { type: Boolean, attribute: 'focus-on-error' },

    mask: {},
  };


  declare formatValue: ((value: unknown) => string) | null;

  declare parseValue: ((text: string) => unknown) | null;

  declare displayTemplate: ((value: unknown) => string) | null;

  declare truncate: boolean;

  declare inherit: boolean;

  declare autoWidth: boolean;

  declare minWidth: number;

  declare showButtons: boolean;

  declare buttonPosition: 'end' | 'below';

  declare saveLabel: string;

  declare cancelLabel: string;

  declare saveHandler:
    ((value: unknown, context: WarInPlaceEditorSaveContext) => unknown) | null;

  declare saving: boolean;

  declare errorMessage: string;

  declare successFeedback: 'none' | 'text' | 'flash';

  declare optimistic: boolean;

  declare skipUnchanged: boolean;

  declare valueEquals: ((a: unknown, b: unknown) => boolean) | null;

  declare undoWindow: number;

  declare confirm: boolean;

  declare confirmMessage: string;

  declare draftKey: string;

  declare version: number;

  declare conflictHandler:
    ((local: unknown, remote: unknown) => 'keep' | 'take' | 'merge') | null;

  declare autoSave: boolean;

  declare autoSaveDelay: number;

  declare offlineQueue: boolean;

  declare mapResponse: ((response: unknown) => unknown) | null;

  declare mapError: ((error: unknown) => string) | null;

  declare validators: WarInPlaceEditorValidator[];

  declare asyncValidator:
    ((value: unknown, signal: AbortSignal) => Promise<string | null>) | null;

  declare validateOn: 'input' | 'blur' | 'save';

  declare errorPosition: 'below' | 'above' | 'tooltip';

  declare blockInvalid: boolean;

  declare focusOnError: boolean;

  declare mask: string;

  constructor() {
    super();
    this.formatValue = null;
    this.parseValue = null;
    this.displayTemplate = null;
    this.truncate = false;
    this.inherit = false;
    this.autoWidth = false;
    this.minWidth = 0;
    this.showButtons = false;
    this.buttonPosition = 'end';
    this.saveLabel = '';
    this.cancelLabel = '';
    this.saveHandler = null;
    this.saving = false;
    this.errorMessage = '';
    this.successFeedback = 'none';
    this.optimistic = false;
    this.skipUnchanged = true;
    this.valueEquals = null;
    this.undoWindow = 0;
    this.confirm = false;
    this.confirmMessage = '';
    this.draftKey = '';
    this.version = 0;
    this.conflictHandler = null;
    this.autoSave = false;
    this.autoSaveDelay = 800;
    this.offlineQueue = false;
    this.mapResponse = null;
    this.mapError = null;
    this.validators = [];
    this.asyncValidator = null;
    this.validateOn = 'save';
    this.errorPosition = 'below';
    this.blockInvalid = true;
    this.focusOnError = true;
    this.mask = '';
  }

}
