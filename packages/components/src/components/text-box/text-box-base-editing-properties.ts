import { type WarTextBoxRule, type WarTextBoxAsyncValidator } from './text-box-validation.js';
import { type PropertyDeclarations } from 'lit';
import { TextBoxValidationPropertiesBase } from './text-box-base-validation-properties.js';

/** Declares the multiline, performance, async validation and private state properties of the text box. */
export class TextBoxEditingPropertiesBase extends TextBoxValidationPropertiesBase {
  static override properties: PropertyDeclarations = {
    multiline: { type: Boolean, reflect: true },
    rows: { type: Number },
    autoGrow: { type: Boolean, attribute: 'auto-grow' },
    noShrink: { type: Boolean, attribute: 'no-shrink' },
    minRows: { type: Number, attribute: 'min-rows' },
    maxRows: { type: Number, attribute: 'max-rows' },
    resize: {},
    resizeStep: { type: Number, attribute: 'resize-step' },
    wrap: {},
    wrapColumn: { type: Number, attribute: 'wrap-column' },
    tabBehavior: { attribute: 'tab-behavior' },
    tabSize: { type: Number, attribute: 'tab-size' },
    insertSpaces: { type: Boolean, attribute: 'insert-spaces' },
    enterBehavior: { attribute: 'enter-behavior' },
    sizeToPlaceholder: { type: Boolean, attribute: 'size-to-placeholder' },
    debounceMs: { type: Number, attribute: 'debounce-ms' },
    throttleMs: { type: Number, attribute: 'throttle-ms' },
    noThrottleTrailing: { type: Boolean, attribute: 'no-throttle-trailing' },
    coalesce: { type: Boolean },
    answerWait: { attribute: false },
    perfMarks: { type: Boolean, attribute: 'perf-marks' },
    testMode: { type: Boolean, attribute: 'test-mode' },
    testId: { attribute: 'data-testid' },
    rules: { attribute: false },
    dependsOn: { attribute: 'depends-on' },
    asyncValidator: { attribute: false },
    asyncDebounce: { type: Number, attribute: 'async-debounce' },
    messageDisplay: { attribute: 'message-display' },
    purpose: {},
    detectAutofill: { type: Boolean, attribute: 'detect-autofill' },
    announceAutofill: { type: Boolean, attribute: 'announce-autofill' },
    autofilled: { state: true },
    suggestionProvider: { attribute: false },
    ariaDelegate: { attribute: false },
    beforeKey: { attribute: false },
    inlineHint: { attribute: 'inline-hint' },
    announcement: { state: true },
    formDisabled: { state: true },
  };

  declare protected announcement: string;

  declare protected formDisabled: boolean;

  declare multiline: boolean;

  /** Milliseconds a controlled field keeps the typed text while the app answers; 0 (default) reverts at once. */
  declare answerWait: number;

  declare rows: number;

  declare autoGrow: boolean;

  declare noShrink: boolean;

  declare minRows: number | undefined;

  declare maxRows: number | undefined;

  declare resize: 'none' | 'vertical' | 'horizontal' | 'both';

  declare resizeStep: number;

  declare wrap: 'soft' | 'off' | 'anywhere';

  /** Column at which the submitted value is hard wrapped; 0 disables it. */
  declare wrapColumn: number;

  declare tabBehavior: 'focus' | 'insert';

  declare tabSize: number;

  declare insertSpaces: boolean;

  declare enterBehavior: 'newline' | 'send';

  declare sizeToPlaceholder: boolean;

  declare debounceMs: number;

  declare throttleMs: number;

  declare noThrottleTrailing: boolean;

  /** Writes at most one external value to the DOM per frame. */
  declare coalesce: boolean;

  declare perfMarks: boolean;

  /** No debounce, throttle, async delay or motion, for deterministic tests. */
  declare testMode: boolean;

  declare testId: string;

  declare rules: readonly WarTextBoxRule[] | undefined;

  /** Space separated names of fields the rules read. */
  declare dependsOn: string;

  declare asyncValidator: WarTextBoxAsyncValidator | undefined;

  declare asyncDebounce: number;

  declare messageDisplay: 'first' | 'all';

  declare purpose: string;

  declare detectAutofill: boolean;

  declare announceAutofill: boolean;

  declare protected autofilled: boolean;

  declare suggestionProvider:
    ((query: string, signal: AbortSignal) => Promise<string[]>) | undefined;

  /** ARIA attributes a combobox puts on the native input. */
  declare ariaDelegate: Readonly<Record<string, string>> | undefined;

  /** Sees keys first; returning true consumes them. */
  declare beforeKey: ((event: KeyboardEvent) => boolean) | undefined;

  /** Suggested completion, accepted with Tab or ArrowRight at the end. */
  declare inlineHint: string;

  constructor() {
    super();
    this.debounceMs = 0;
    this.throttleMs = 0;
    this.noThrottleTrailing = false;
    this.coalesce = false;
    this.perfMarks = false;
    this.answerWait = 0;
    this.testMode = false;
    this.testId = '';
    this.dependsOn = '';
    this.asyncDebounce = 300;
    this.messageDisplay = 'first';
    this.purpose = '';
    this.detectAutofill = false;
    this.announceAutofill = false;
    this.autofilled = false;
    this.inlineHint = '';
    this.multiline = false;
    this.rows = 3;
    this.autoGrow = false;
    this.noShrink = false;
    this.resize = 'none';
    this.resizeStep = 16;
    this.wrap = 'soft';
    this.wrapColumn = 0;
    this.tabBehavior = 'focus';
    this.tabSize = 2;
    this.insertSpaces = true;
    this.enterBehavior = 'newline';
    this.sizeToPlaceholder = false;
    this.formDisabled = false;
    this.announcement = '';
  }
}
