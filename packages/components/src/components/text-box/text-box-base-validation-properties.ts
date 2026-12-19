import type { WarTextBoxMessageFormatter } from './war-text-box.js';
import { type WarTextBoxMessages } from './text-box-types.js';
import { type WarTextBoxAction, type WarTextBoxMaskType } from './text-box-extras.js';
import { type WarTextBoxMaskTokens } from './text-box-logic.js';
import { type PropertyDeclarations } from 'lit';
import { TextBoxDisplayPropertiesBase } from './text-box-base-display-properties.js';

/** Declares the validation, constraint and assistive properties of the text box. */
export class TextBoxValidationPropertiesBase extends TextBoxDisplayPropertiesBase {
  static override properties: PropertyDeclarations = {
    visuallyHiddenLabel: {
      type: Boolean,
      attribute: 'visually-hidden-label',
    },
    inputId: { attribute: 'input-id' },
    placeholder: {},
    helperText: { attribute: 'helper-text' },
    errorText: { attribute: 'error-text' },
    invalid: { attribute: false },
    validate: { attribute: false },
    validationTrigger: { attribute: 'validation-trigger' },
    messages: { attribute: false },
    messageFormatter: { attribute: false },
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    name: { reflect: true },
    pattern: {},
    minLength: { type: Number, attribute: 'minlength' },
    maxLength: { type: Number, attribute: 'maxlength' },
    maxLengthMode: { attribute: 'max-length-mode' },
    autocomplete: {},
    inputMode: { attribute: 'inputmode' },
    theme: { reflect: true },
    hostLabel: { attribute: 'aria-label' },
    hostLabelledBy: { attribute: 'aria-labelledby' },
    hostDescribedBy: { attribute: 'aria-describedby' },
    hostInvalid: { attribute: 'aria-invalid' },
    cols: { type: Number },
    actions: { attribute: false },
    searchable: { type: Boolean },
    statusIcons: { type: Boolean, attribute: 'status-icons' },
    escapeClears: { type: Boolean, attribute: 'escape-clears' },
    maskType: { attribute: 'mask-type' },
    maskTokens: { attribute: false },
    masks: { attribute: false },
    formatOnBlur: { attribute: false },
    parseOnFocus: { attribute: false },
    cleanPaste: { type: Boolean, attribute: 'clean-paste' },
    pasteTransform: { attribute: false },
    rejectFeedback: { type: Boolean, attribute: 'reject-feedback' },
    counterFormatter: { attribute: false },
    counterThreshold: { type: Number, attribute: 'counter-threshold' },
    unicodeForm: { attribute: 'unicode-form' },
    ignoreWhitespace: { type: Boolean, attribute: 'ignore-whitespace' },
    announceDelay: { type: Number, attribute: 'announce-delay' },
    localizedCounter: { type: Boolean, attribute: 'localized-counter' },
    textDirection: { attribute: 'text-direction' },
    normalizeDigits: { type: Boolean, attribute: 'normalize-digits' },
    showErrors: { state: true },
  };

  declare visuallyHiddenLabel: boolean;

  declare inputId: string;

  declare placeholder: string;

  declare helperText: string;

  declare errorText: string;

  declare invalid: boolean | undefined;

  declare validate: ((value: string) => string) | undefined;

  declare validationTrigger: 'blur' | 'input' | 'submit';

  declare messages: WarTextBoxMessages | undefined;

  declare messageFormatter: WarTextBoxMessageFormatter | undefined;

  declare required: boolean;

  declare disabled: boolean;

  declare readonly: boolean;

  declare name: string;

  declare pattern: string;

  declare minLength: number | undefined;

  declare maxLength: number | undefined;

  declare maxLengthMode: 'block' | 'flag';

  declare autocomplete: string;

  declare inputMode: string;

  declare theme: 'light' | 'dark' | 'auto' | 'high-contrast' | (string & {});

  declare protected hostLabel: string | null;

  declare protected hostLabelledBy: string | null;

  declare protected hostDescribedBy: string | null;

  declare protected hostInvalid: string | null;

  declare protected showErrors: boolean;

  declare cols: number | undefined;

  declare actions: readonly WarTextBoxAction[] | undefined;

  declare searchable: boolean;

  declare statusIcons: boolean;

  declare escapeClears: boolean;

  declare maskType: WarTextBoxMaskType;

  declare maskTokens: WarTextBoxMaskTokens | undefined;

  declare masks: readonly string[] | undefined;

  declare formatOnBlur: ((value: string) => string) | undefined;

  declare parseOnFocus: ((value: string) => string) | undefined;

  declare cleanPaste: boolean;

  declare pasteTransform: ((text: string) => string) | undefined;

  declare rejectFeedback: boolean;

  declare counterFormatter:
    ((used: number, max: number | undefined) => string) | undefined;

  declare counterThreshold: number;

  declare unicodeForm: '' | 'NFC' | 'NFD' | 'NFKC';

  declare ignoreWhitespace: boolean;

  declare announceDelay: number;

  declare localizedCounter: boolean;

  declare textDirection: '' | 'auto' | 'ltr' | 'rtl';

  declare normalizeDigits: boolean;

  constructor() {
    super();
    this.visuallyHiddenLabel = false;
    this.inputId = '';
    this.placeholder = '';
    this.helperText = '';
    this.errorText = '';
    this.validationTrigger = 'blur';
    this.required = false;
    this.disabled = false;
    this.readonly = false;
    this.name = '';
    this.pattern = '';
    this.maxLengthMode = 'block';
    this.autocomplete = '';
    this.inputMode = '';
    this.theme = 'auto';
    this.showErrors = false;
    this.searchable = false;
    this.statusIcons = false;
    this.escapeClears = false;
    this.maskType = '';
    this.cleanPaste = false;
    this.rejectFeedback = false;
    this.counterThreshold = 0;
    this.unicodeForm = '';
    this.ignoreWhitespace = false;
    this.announceDelay = 1000;
    this.localizedCounter = false;
    this.textDirection = '';
    this.normalizeDigits = false;
  }
}
