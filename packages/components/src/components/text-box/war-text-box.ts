import type * as Suggestions from './features/suggestions.js';
import type * as Timing from './features/timing.js';
import type * as Validation from './features/validation.js';
import type { PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { type CountMode as WarTextBoxCountMode, type WarTextBoxMaskTokens, normaliseLineEndings } from './text-box-logic.js';
import type { WarTextBoxMetrics, WarTextBoxSize } from './text-box-multiline.js';
import type { WarTextBoxAction, WarTextBoxMaskType } from './text-box-extras.js';
import { textBoxStyles } from './text-box-styles.js';
import { inherited } from './text-box-layout.js';
import type { WarTextBoxAsyncValidator, WarTextBoxMessage, WarTextBoxRule } from './text-box-validation.js';
import type { WarTextBoxInputAdapter } from './text-box-assist.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { en as textBoxEnglish } from '@warlockcode/warui-core/i18n/messages/text-box';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import type { WarTextBoxValidity, WarTextBoxProblem, WarTextBoxMessages } from './text-box-types.js';
import { messageKeys, graphemes } from './text-box-constants.js';

import { getTextBoxHost } from './text-box-host.js';
import { dependency, reflectStates, applyTheme, applyAssist, applyPartClasses, shownText, maskHint, inputElement, inputType, showsInvalid } from './text-box-appearance.js';
import { form, validity, messagesBySeverity, errors, pending, validationState, customMessage, checkValidity, reportValidity, blocked, hasPending } from './text-box-validity.js';
import { focus, blur, select, setSelectionRange, getSelection, setRangeText, getValue, setValue, clear, formResetCallback, formDisabledCallback, formValue, rawValue, length, remaining, maskComplete } from './text-box-selection.js';
import { autofillStart, handleInput, compositionEnd, handleKey, rewrites, handleFocus, handlePaste, focusFromArea, handleBlur } from './text-box-events.js';
import { selectable, write, sync, revertUnlessAccepted, edit, flushPending, cancelPending, getInputAdapter, acceptHint, shape, reject, truncate, commit, step } from './text-box-editing.js';
import { getWrappedValue, getLineCount, getCaretLine, getVisualRowCount, getSize, setSize, resetSize, measure, scheduleMeasure } from './text-box-sizing.js';
import { willUpdate, adoptServerText, referencedText, updated, announceLength, firstUpdated } from './text-box-lifecycle.js';
import { renderInput, render } from './text-box-render.js';

export type { WarTextBoxValueDetail, WarTextBoxValidationDetail, WarTextBoxValidity, WarTextBoxProblem, WarTextBoxMessages } from './text-box-types.js';

registerMessages('text-box', 'en', textBoxEnglish);

export type WarTextBoxMessageFormatter = (
  problem: WarTextBoxProblem,
  values: { label: string; min: number; max: number; length: number },
) => string | undefined;

let globalMessages: WarTextBoxMessages = {};

/** Application wide validation messages, used when a field defines none. */
export const WarValidation = {
  setGlobalMessages(messages: WarTextBoxMessages): void {
    globalMessages = { ...messages };
  },
};

let sequence = 0;

import { warn } from './text-box-warnings.js';

/**
 * A native text field, single or multiline, with label, helper text, validation and
 * native form participation. A `value` assigned before the first render makes
 * the field controlled; otherwise `defaultValue` seeds an uncontrolled field.
 * @tag war-text-box
 * @fires war-submit - Ctrl or Cmd plus Enter, or Enter when `enter-behavior` is `send`. Detail: `{ value }`.
 * @fires war-count-change - Detail: `{ count, max, mode }`; once per update, so a burst of edits reports once.
 * @fires war-line-count-change - Detail: `{ lines }`.
 * @fires war-height-change - Detail: `{ height }`.
 * @fires war-overflow-change - Detail: `{ overflowing }`.
 * @fires war-size-change - The user resized the field. Detail: `{ width, height }`.
 * @csspart resize-handle - Keyboard resize handle.
 * @fires war-debounced-value-change - After a typing pause of `debounce-ms`. Detail: `{ value }`.
 * @fires war-throttled-value-change - At most once per `throttle-ms`. Detail: `{ value }`.
 * @fires war-autofill - The browser autofilled the field. Detail: `{ value }`.
 * @slot prefix - Content before the input.
 * @slot suffix - Content after the input.
 * @slot before - A button attached before the field.
 * @slot after - A button attached after the field.
 * @fires war-action - A button of `actions` was used. Detail: `{ name, value }`.
 * @fires war-reject - Typed characters were refused. Detail: `{ rejected }`.
 * @fires war-length-change - Detail: `{ length, remaining, max }`.
 * @fires war-input - The user changed the text. Detail: `{ value }`.
 * @fires war-value-change - The proposed value; controlled hosts assign it back. Detail: `{ value }`.
 * @fires war-change - The edit was committed by Enter or blur. Detail: `{ value }`.
 * @fires war-validation-change - The visible invalid state changed. Detail: `{ invalid, message }`.
 * @csspart label - Native label.
 * @csspart field - Bordered container.
 * @csspart input - Native input.
 * @csspart helper - Helper text.
 * @csspart error - Error message.
 */
export class WarTextBox extends WarElement {
  static readonly formAssociated = true;

  static override properties = {
    value: { attribute: false, noAccessor: true },
    defaultValue: { attribute: 'default-value' },
    hydrationPolicy: { attribute: 'hydration-policy' },
    type: {},
    label: {},
    labelPlacement: { attribute: 'label-placement' },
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
    autofocus: { type: Boolean },
    mask: {},
    unmask: { type: Boolean },
    allowedChars: { attribute: 'allowed-chars' },
    textCase: { attribute: 'text-case' },
    trim: {},
    counter: {},
    countMode: { attribute: 'count-mode' },
    maxWords: { type: Number, attribute: 'max-words' },
    clearable: { type: Boolean },
    revealable: { type: Boolean },
    copyable: { type: Boolean },
    loading: { type: Boolean },
    prefixText: { attribute: 'prefix-text' },
    suffixText: { attribute: 'suffix-text' },
    variant: { reflect: true },
    size: { reflect: true },
    fullWidth: { type: Boolean, attribute: 'full-width', reflect: true },
    showOptional: { type: Boolean, attribute: 'show-optional' },
    enterKeyHint: { attribute: 'enterkeyhint' },
    spellCheck: { attribute: 'spellcheck' },
    autocapitalize: {},
    suggestions: { attribute: false },
    dirty: { type: Boolean, reflect: true },
    touched: { type: Boolean, reflect: true },
    revealed: { state: true },
    copied: { state: true },
    inputMode: { attribute: 'inputmode' },
    theme: { reflect: true },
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
    labelWidth: { attribute: 'label-width' },
    placementBreakpoint: { type: Number, attribute: 'placement-breakpoint' },
    density: { reflect: true },
    infoHint: { attribute: 'info-hint' },
    unstyled: { type: Boolean, reflect: true },
    partClasses: { attribute: false },
    hintOpen: { state: true },
    narrow: { state: true },
    focused: { state: true },
    debounceMs: { type: Number, attribute: 'debounce-ms' },
    throttleMs: { type: Number, attribute: 'throttle-ms' },
    noThrottleTrailing: { type: Boolean, attribute: 'no-throttle-trailing' },
    coalesce: { type: Boolean },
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
    announcement: { state: true },
    showErrors: { state: true },
    formDisabled: { state: true },
  };

  static override styles = [WarElement.styles, textBoxStyles];

  /**
   * Loaded when one of their properties leaves the default listed here (the
   * constructor's value); `text-box/full` loads all.
   */
  static override features = defineFeatures({
    mask: {
      props: {
        mask: '',
        unmask: false,
        maskType: '',
        maskTokens: undefined,
        masks: undefined,
        formatOnBlur: undefined,
        parseOnFocus: undefined,
      },
      load: () => import('./features/mask.js'),
    },
    paste: {
      props: {
        cleanPaste: false,
        pasteTransform: undefined,
        allowedChars: '',
        textCase: 'none',
        trim: 'none',
        unicodeForm: '',
        normalizeDigits: false,
      },
      load: () => import('./features/paste.js'),
    },
    counter: {
      props: {
        counter: '',
        countMode: 'character',
        maxWords: undefined,
        counterFormatter: undefined,
        counterThreshold: 0,
        localizedCounter: false,
        ignoreWhitespace: false,
      },
      load: () => import('./features/counter.js'),
    },
    multiline: {
      props: {
        multiline: false,
        rows: 3,
        autoGrow: false,
        noShrink: false,
        minRows: undefined,
        maxRows: undefined,
        resize: 'none',
        resizeStep: 16,
        wrap: 'soft',
        wrapColumn: 0,
        tabBehavior: 'focus',
        tabSize: 2,
        insertSpaces: true,
        enterBehavior: 'newline',
        sizeToPlaceholder: false,
        cols: undefined,
      },
      load: () => import('./features/multiline.js'),
    },
    actions: {
      props: {
        clearable: false,
        revealable: false,
        copyable: false,
        searchable: false,
        actions: undefined,
        escapeClears: false,
        statusIcons: false,
      },
      load: () => import('./features/actions.js'),
    },
    suggestions: {
      props: {
        suggestions: undefined,
        suggestionProvider: undefined,
        inlineHint: '',
      },
      load: () => import('./features/suggestions.js'),
    },
    validation: {
      props: {
        rules: undefined,
        dependsOn: '',
        asyncValidator: undefined,
        asyncDebounce: 300,
      },
      load: () => import('./features/validation.js'),
    },
    autofill: {
      props: { detectAutofill: false, announceAutofill: false },
      load: () => import('./features/autofill.js'),
    },
    timing: {
      props: {
        debounceMs: 0,
        throttleMs: 0,
        noThrottleTrailing: false,
        coalesce: false,
        perfMarks: false,
      },
      load: () => import('./features/timing.js'),
    },
    testing: {
      props: { testMode: false, testId: '' },
      load: () => import('./features/testing.js'),
    },
  });

  declare defaultValue: string | undefined;

  /**
   * What wins when a server rendered field was edited before the element
   * upgraded: the typed text (`adopt-dom`, the default) or `prefer-state`.
   */
  declare hydrationPolicy: 'adopt-dom' | 'prefer-state';

  /** Text typed before hydration, until it has been reported. */
  private adopted: string | undefined;

  declare autofocus: boolean;

  declare mask: string;

  declare unmask: boolean;

  declare allowedChars: string;

  declare textCase: 'none' | 'upper' | 'lower';

  declare trim: 'none' | 'blur' | 'input';

  declare counter: '' | 'used' | 'remaining';

  /** Unit of the counter and the limit; `character` and `grapheme` count what a person sees as one. */
  declare countMode: WarTextBoxCountMode;

  private lastCount = -1;

  declare maxWords: number | undefined;

  declare clearable: boolean;

  declare revealable: boolean;

  declare copyable: boolean;

  declare loading: boolean;

  declare prefixText: string;

  declare suffixText: string;

  declare variant: 'outlined' | 'filled' | 'underlined' | 'borderless';

  declare size: 'xs' | 'sm' | 'md' | 'lg' | 'xl';

  declare fullWidth: boolean;

  declare showOptional: boolean;

  declare enterKeyHint: string;

  declare spellCheck: string;

  declare autocapitalize: string;

  declare suggestions: readonly string[] | undefined;

  /** True once the user changed the text. */
  declare dirty: boolean;

  /** True once the field lost focus. */
  declare touched: boolean;

  declare protected revealed: boolean;

  declare private copied: boolean;

  declare type: 'text' | 'password' | 'email' | 'url' | 'tel' | 'search';

  declare label: string;

  declare labelPlacement: 'top' | 'hidden' | 'floating' | 'inline' | 'left';

  /** CSS length of the label column when the label is on the left. */
  declare labelWidth: string;

  /** Below this width in pixels a side label moves to the top. */
  declare placementBreakpoint: number;

  declare density: 'compact' | 'standard' | 'comfortable';

  declare infoHint: string;

  declare unstyled: boolean;

  /** Extra classes per part, for utility CSS frameworks. */
  declare partClasses: Readonly<Record<string, string>> | undefined;

  declare private hintOpen: boolean;

  declare private narrow: boolean;

  declare private focused: boolean;

  private observer?: ResizeObserver;

  private themed: string[] = [];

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

  declare private hostLabel: string | null;

  declare private hostLabelledBy: string | null;

  declare private hostDescribedBy: string | null;

  declare private hostInvalid: string | null;

  declare private showErrors: boolean;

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

  declare private announcement: string;

  private announceTimer?: ReturnType<typeof setTimeout>;

  private lengthSeen?: number;

  protected history: string[] = [];

  protected future: string[] = [];

  declare private formDisabled: boolean;

  declare multiline: boolean;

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

  private metrics?: WarTextBoxMetrics;

  private frame = 0;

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

  declare private autofilled: boolean;

  declare suggestionProvider:
    ((query: string, signal: AbortSignal) => Promise<string[]>) | undefined;

  /** ARIA attributes a combobox puts on the native input. */
  declare ariaDelegate: Readonly<Record<string, string>> | undefined;

  /** Sees keys first; returning true consumes them. */
  declare beforeKey: ((event: KeyboardEvent) => boolean) | undefined;

  /** Suggested completion, accepted with Tab or ArrowRight at the end. */
  declare inlineHint: string;

  private writeFrame = 0;

  private delegated: string[] = [];

  private readonly dependency = (event: Event): void => dependency(getTextBoxHost(this), event);

  private listening?: Node;

  private readonly localize = new LocalizeController(this);

  private readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;

  private readonly uid = `war-text-box-${++sequence}`;

  private text = '';

  private hostValue = '';

  private controlled?: boolean;

  private assigned = false;

  private hostSet = false;

  private committed = '';

  protected composing = false;

  private warnedSwitch = false;

  private warnedName = false;

  private reportedInvalid = false;

  /** Autofocus waits for a textarea whose feature was still loading. */
  private focusLater = false;

  constructor() {
    super();
    this.type = 'text';
    this.label = '';
    this.labelPlacement = 'top';
    this.labelWidth = '';
    this.placementBreakpoint = 0;
    this.density = 'standard';
    this.infoHint = '';
    this.unstyled = false;
    this.hintOpen = false;
    this.debounceMs = 0;
    this.throttleMs = 0;
    this.noThrottleTrailing = false;
    this.coalesce = false;
    this.perfMarks = false;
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
    this.narrow = false;
    this.focused = false;
    this.addEventListener('focusin', () => {
      this.focused = true;
    });
    this.addEventListener('focusout', () => {
      this.focused = false;
    });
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
    this.autofocus = false;
    this.mask = '';
    this.unmask = false;
    this.allowedChars = '';
    this.textCase = 'none';
    this.trim = 'none';
    this.counter = '';
    this.countMode = 'character';
    this.clearable = false;
    this.revealable = false;
    this.copyable = false;
    this.loading = false;
    this.prefixText = '';
    this.suffixText = '';
    this.variant = 'outlined';
    this.size = 'md';
    this.fullWidth = false;
    this.showOptional = false;
    this.enterKeyHint = '';
    this.spellCheck = '';
    this.autocapitalize = '';
    this.dirty = false;
    this.touched = false;
    this.revealed = false;
    this.copied = false;
    this.inputMode = '';
    this.theme = 'auto';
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
    this.showErrors = false;
    this.formDisabled = false;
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
    this.hydrationPolicy = 'adopt-dom';
    this.announcement = '';
    // A form submission attempt reveals the message of every invalid field.
    this.addEventListener('invalid', () => {
      this.showErrors = true;
    });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    inherited(this);
    this.listening = this.getRootNode();
    this.listening.addEventListener('war-input', this.dependency);
    if (typeof ResizeObserver !== 'function') return;
    this.observer = new ResizeObserver(([entry]) => {
      const width = entry?.contentRect.width ?? 0;
      this.narrow = width > 0 && width < this.placementBreakpoint;
    });
    this.observer.observe(this);
  }

  override disconnectedCallback(): void {
    this.observer?.disconnect();
    this.listening?.removeEventListener('war-input', this.dependency);
    // Nothing may be emitted after the field leaves the page.
    this.feature<typeof Timing>('timing')?.cancel(this);
    this.feature<typeof Validation>('validation')?.cancel(this);
    this.feature<typeof Suggestions>('suggestions')?.stop(this);
    cancelAnimationFrame(this.writeFrame);
    this.writeFrame = 0;
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    clearTimeout(this.announceTimer);
    super.disconnectedCallback();
  }

  /** Reflects state as `data-*` attributes and custom states for styling. */
  private reflectStates(invalid: boolean): void { reflectStates(getTextBoxHost(this), invalid); }

  private applyTheme(): void { applyTheme(getTextBoxHost(this)); }

  /** Purpose presets, delegated ARIA and test ids on the rendered nodes. */
  private applyAssist(): void { applyAssist(getTextBoxHost(this)); }

  private applyPartClasses(): void { applyPartClasses(getTextBoxHost(this)); }

  /** Current text. Assigning it before the first render selects controlled mode. */
  get value(): string {
    return this.text;
  }

  set value(next: string | undefined) {
    if (this.controlled === undefined) {
      this.assigned = next !== undefined;
    } else if (
      (this.controlled ? next === undefined : next !== undefined) &&
      !this.warnedSwitch
    ) {
      this.warnedSwitch = true;
      warn(
        'switched between controlled and uncontrolled mode. Pass value from the first render, or never.',
      );
    }
    if (next === undefined) return;
    this.hostValue = String(next ?? '');
    if (this.multiline) this.hostValue = normaliseLineEndings(this.hostValue);
    this.hostSet = true;
    this.committed = this.hostValue;
    if (!this.coalesce || !this.inputElement) {
      this.write(this.hostValue);
      return;
    }
    this.text = this.hostValue;
    this.writeFrame ||= requestAnimationFrame(() => {
      this.writeFrame = 0;
      this.write(this.text);
    });
  }

  /** Text the single line input displays; subclasses may redact it. */
  protected get shownText(): string { return shownText(getTextBoxHost(this)); }

  /** Placeholder derived from the mask when none is set. */
  protected get maskHint(): string | undefined { return maskHint(getTextBoxHost(this)); }

  /** Native input element inside the shadow root. */
  get inputElement(): HTMLInputElement | null { return inputElement(getTextBoxHost(this)); }

  get form(): HTMLFormElement | null { return form(getTextBoxHost(this)); }

  get validity(): WarTextBoxValidity { return validity(getTextBoxHost(this)); }

  /** Results of `rules` for the current value, most severe first. */
  get messagesBySeverity(): WarTextBoxMessage[] { return messagesBySeverity(getTextBoxHost(this)); }

  /** Every error message, whatever `messageDisplay` shows. */
  get errors(): string[] { return errors(getTextBoxHost(this)); }

  get pending(): boolean { return pending(getTextBoxHost(this)); }

  get validationState(): 'error' | 'warning' | 'info' | 'success' | 'pending' | 'none' { return validationState(getTextBoxHost(this)); }

  private get customMessage(): string { return customMessage(getTextBoxHost(this)); }

  get validationMessage(): string {
    const validity = this.validity;
    if (this.errorText) return this.errorText;
    const problem = (
      Object.keys(validity) as (keyof WarTextBoxValidity)[]
    ).find((key) => key !== 'valid' && validity[key]) as
      WarTextBoxProblem | undefined;
    if (!problem) return '';
    const values = {
      label: this.label || this.hostLabel || '',
      min: this.minLength ?? 0,
      max: this.maxLength ?? 0,
      length: graphemes(this.text).length,
    };
    const custom =
      this.messageFormatter?.(problem, values) ??
      this.messages?.[problem] ??
      globalMessages[problem];
    if (custom !== undefined)
      return custom.replace(
        /\{(label|min|max|length)\}/g,
        (_, key: keyof typeof values) => String(values[key]),
      );
    if (problem === 'customError') return this.customMessage;
    return this.localize.message(messageKeys[problem], values);
  }

  checkValidity(): boolean { return checkValidity(getTextBoxHost(this)); }

  reportValidity(): boolean { return reportValidity(getTextBoxHost(this)); }

  override focus(options?: FocusOptions): void { focus(getTextBoxHost(this), options); }

  override blur(): void { blur(getTextBoxHost(this)); }

  select(): void { select(getTextBoxHost(this)); }

  setSelectionRange(start: number, end: number, direction?: 'forward' | 'backward' | 'none',): void { setSelectionRange(getTextBoxHost(this), start, end, direction); }

  getSelection(): { start: number; end: number } { return getSelection(getTextBoxHost(this)); }

  setRangeText(replacement: string, start?: number, end?: number, selectMode: 'select' | 'start' | 'end' | 'preserve' = 'preserve',): void { setRangeText(getTextBoxHost(this), replacement, start, end, selectMode); }

  getValue(): string { return getValue(getTextBoxHost(this)); }

  /** Sets the text; events are emitted only with `emit: true`. */
  setValue(next: string, options: { emit?: boolean } = {}): void { setValue(getTextBoxHost(this), next, options); }

  clear(): void { clear(getTextBoxHost(this)); }

  formResetCallback(): void { formResetCallback(getTextBoxHost(this)); }

  formDisabledCallback(disabled: boolean): void { formDisabledCallback(getTextBoxHost(this), disabled); }

  private get blocked(): boolean { return blocked(getTextBoxHost(this)); }

  private get inputType(): string { return inputType(getTextBoxHost(this)); }

  private selectable(): boolean { return selectable(getTextBoxHost(this)); }

  protected write(next: string): void { write(getTextBoxHost(this), next); }

  private sync(): void { sync(getTextBoxHost(this)); }

  private revertUnlessAccepted(): void { revertUnlessAccepted(getTextBoxHost(this)); }

  private edit(input: HTMLInputElement): void { edit(getTextBoxHost(this), input); }

  get hasPending(): boolean { return hasPending(getTextBoxHost(this)); }

  flushPending(): void { flushPending(getTextBoxHost(this)); }

  cancelPending(): void { cancelPending(getTextBoxHost(this)); }

  getInputAdapter(): WarTextBoxInputAdapter { return getInputAdapter(getTextBoxHost(this)); }

  /** Accepts the inline completion hint. */
  acceptHint(): void { acceptHint(getTextBoxHost(this)); }

  private readonly autofillStart = (event: AnimationEvent): void => autofillStart(getTextBoxHost(this), event);

  /** Applies case, filter, trim and mask to what the user typed. */
  protected shape(input: HTMLInputElement): string { return shape(getTextBoxHost(this), input); }

  protected reject(rejected: number): void { reject(getTextBoxHost(this), rejected); }

  protected get formValue(): string { return formValue(getTextBoxHost(this)); }

  /** Text hard wrapped at `wrapColumn`, as it is submitted. */
  getWrappedValue(): string { return getWrappedValue(getTextBoxHost(this)); }

  getLineCount(): number { return getLineCount(getTextBoxHost(this)); }

  getCaretLine(): number { return getCaretLine(getTextBoxHost(this)); }

  getVisualRowCount(): number { return getVisualRowCount(getTextBoxHost(this)); }

  getSize(): WarTextBoxSize { return getSize(getTextBoxHost(this)); }

  /** Sizes the textarea in pixels, e.g. to restore a stored size. */
  setSize(size: Partial<WarTextBoxSize>): void { setSize(getTextBoxHost(this), size); }

  resetSize(): void { resetSize(getTextBoxHost(this)); }

  /** Recomputes the auto grown height now. */
  measure(): void { measure(getTextBoxHost(this)); }

  /** At most one measurement per animation frame. */
  private scheduleMeasure(): void { scheduleMeasure(getTextBoxHost(this)); }

  /** Text without the mask literals. */
  get rawValue(): string { return rawValue(getTextBoxHost(this)); }

  /** Length as the counter and the limit see it. */
  get length(): number { return length(getTextBoxHost(this)); }

  /** Characters (or words) left, or undefined without a limit. */
  get remaining(): number | undefined { return remaining(getTextBoxHost(this)); }

  /** Cuts the value to `limit` characters, never splitting a grapheme. */
  truncate(limit = this.maxLength ?? Infinity): void { truncate(getTextBoxHost(this), limit); }

  /** Every slot of the mask is filled. */
  get maskComplete(): boolean { return maskComplete(getTextBoxHost(this)); }

  private commit(): void { commit(getTextBoxHost(this)); }

  private readonly handleInput = (event: Event): void => handleInput(getTextBoxHost(this), event);

  private readonly compositionEnd = (event: Event): void => compositionEnd(getTextBoxHost(this), event);

  private readonly handleKey = (event: KeyboardEvent): void => handleKey(getTextBoxHost(this), event);

  /** The value is rewritten while typing, which drops the native undo stack. */
  protected get rewrites(): boolean { return rewrites(getTextBoxHost(this)); }

  protected step(redo: boolean): void { step(getTextBoxHost(this), redo); }

  private readonly handleFocus = (): void => handleFocus(getTextBoxHost(this));

  private readonly handlePaste = (event: ClipboardEvent): void => handlePaste(getTextBoxHost(this), event);

  private readonly focusFromArea = (event: Event): void => focusFromArea(getTextBoxHost(this), event);

  private readonly handleBlur = (): void => handleBlur(getTextBoxHost(this));

  protected override willUpdate(changed: PropertyValues): void { willUpdate(getTextBoxHost(this), changed); }

  /**
   * Before the first client render the shadow root only holds an input when the
   * server rendered it; text differing from its markup was typed by the user.
   */
  private adoptServerText(): void { adoptServerText(getTextBoxHost(this)); }

  private referencedText(ids: string | null): string { return referencedText(getTextBoxHost(this), ids); }

  private get showsInvalid(): boolean { return showsInvalid(getTextBoxHost(this)); }

  protected override updated(changed: PropertyValues): void { updated(getTextBoxHost(this), changed); }

  /** Announces the room left near the limit, once typing pauses. */
  private announceLength(): void { announceLength(getTextBoxHost(this)); }

  protected override firstUpdated(): void { firstUpdated(getTextBoxHost(this)); }

  private renderInput(id: string, name: string | null, invalid: boolean, message: string, describedBy: string,) { return renderInput(getTextBoxHost(this), id, name, invalid, message, describedBy); }

  override render() { return render(getTextBoxHost(this)); }
}

defineWarElement('text-box', WarTextBox);

declare global {
  interface HTMLElementTagNameMap {
    'war-text-box': WarTextBox;
  }
}
