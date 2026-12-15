import { html, nothing, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import {
  applyMask,
  type CountMode as WarTextBoxCountMode,
  type WarTextBoxMaskTokens,
  normaliseLineEndings,
  count,
  counterState,
  filterCharacters,
  maskPlaceholder,
  transformCase,
} from './text-box-logic.js';
import {
  grow,
  hardWrap,
  indentText,
  lineAt,
  lineCount,
  type WarTextBoxMetrics,
  type WarTextBoxSize,
} from './text-box-multiline.js';
import {
  cleanPaste,
  dateOrder,
  filterNumber,
  formatIban,
  formatNumber,
  isoDate,
  parseNumber,
  pickMask,
  validIban,
  visibleActions,
  westernDigits,
  type WarTextBoxAction,
  type WarTextBoxActionDetail,
  type WarTextBoxLengthDetail,
  type WarTextBoxMaskType,
} from './text-box-extras.js';
import { textBoxStyles } from './text-box-styles.js';
import { themeTokens } from './text-box-theme.js';
import { alignLabels, inherited, resolvePlacement } from './text-box-layout.js';
import { TextBoxEmitter } from './text-box-emit.js';
import {
  runRules,
  TextBoxAsyncRun,
  type WarTextBoxAsyncValidator,
  type WarTextBoxMessage,
  type WarTextBoxRule,
} from './text-box-validation.js';
import {
  textBoxPurposes,
  type WarTextBoxInputAdapter,
} from './text-box-assist.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { en as textBoxEnglish } from '@warlockcode/warui-core/i18n/messages/text-box';
import { registerMessages } from '../../base/messages.js';

registerMessages('text-box', 'en', textBoxEnglish);

export interface WarTextBoxValueDetail {
  value: string;
}

export interface WarTextBoxValidationDetail {
  invalid: boolean;
  message: string;
}

export interface WarTextBoxValidity {
  valid: boolean;
  valueMissing: boolean;
  typeMismatch: boolean;
  patternMismatch: boolean;
  tooShort: boolean;
  tooLong: boolean;
  customError: boolean;
}

export type WarTextBoxProblem = Exclude<keyof WarTextBoxValidity, 'valid'>;

export type WarTextBoxMessages = Partial<Record<WarTextBoxProblem, string>>;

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

const types = ['text', 'password', 'email', 'url', 'tel', 'search'];
const messageKeys = {
  valueMissing: 'textBoxValueMissing',
  typeMismatch: 'textBoxTypeMismatch',
  patternMismatch: 'textBoxPatternMismatch',
  tooShort: 'textBoxTooShort',
  tooLong: 'textBoxTooLong',
} as const;

let sequence = 0;
const warnedLocales = new Set<string>();

function warn(message: string): void {
  const env = (globalThis as { process?: { env?: { NODE_ENV?: string } } })
    .process?.env;
  if (env?.NODE_ENV !== 'production') console.warn(`WarTextBox: ${message}`);
}

function graphemes(text: string): string[] {
  return Array.from(new Intl.Segmenter().segment(text), (part) => part.segment);
}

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
  private tabEscaped = false;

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
  private suggestionRun?: AbortController;
  private readonly asyncRun = new TextBoxAsyncRun(() => {
    this.sync();
    this.requestUpdate();
  });
  private readonly emitter = new TextBoxEmitter(
    (value) => this.emit('debounced-value-change', { value }),
    (value) => this.emit('throttled-value-change', { value }),
  );
  private readonly dependency = (event: Event): void => {
    const source = event.target as { name?: string };
    if (
      source !== this &&
      source.name &&
      this.dependsOn.split(' ').includes(source.name)
    ) {
      this.sync();
      this.requestUpdate();
    }
  };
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
    this.emitter.cancel();
    this.asyncRun.cancel();
    this.suggestionRun?.abort();
    cancelAnimationFrame(this.writeFrame);
    this.writeFrame = 0;
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    clearTimeout(this.announceTimer);
    super.disconnectedCallback();
  }

  /** Reflects state as `data-*` attributes and custom states for styling. */
  private reflectStates(invalid: boolean): void {
    const states = {
      invalid,
      filled: Boolean(this.text),
      focused: this.focused,
      readonly: this.readonly,
      disabled: this.blocked,
      dirty: this.dirty,
      touched: this.touched,
      pristine: !this.dirty,
      pending: this.pending,
    };
    this.dataset['validationState'] = this.validationState;
    for (const [name, on] of Object.entries(states)) {
      this.toggleAttribute(`data-${name}`, on);
      try {
        if (on) this.internals?.states?.add(name);
        else this.internals?.states?.delete(name);
      } catch {
        // Older engines require dashed idents; the attributes still work.
      }
    }
  }

  private applyTheme(): void {
    for (const token of this.themed) this.style.removeProperty(token);
    const tokens = themeTokens(this.theme);
    this.themed = Object.keys(tokens);
    for (const [token, value] of Object.entries(tokens))
      this.style.setProperty(token, value);
  }

  /** Purpose presets, delegated ARIA and test ids on the rendered nodes. */
  private applyAssist(): void {
    const input = this.inputElement;
    if (!input) return;
    const preset = textBoxPurposes[this.purpose];
    const set = (name: string, own: string, value?: string) => {
      if (!own && value) input.setAttribute(name, value);
    };
    if (preset) {
      set('autocomplete', this.autocomplete, preset.autocomplete);
      set('inputmode', this.inputMode, preset.inputmode);
      set('enterkeyhint', this.enterKeyHint, preset.enterkeyhint);
      set('autocapitalize', this.autocapitalize, preset.autocapitalize);
      set('spellcheck', this.spellCheck, preset.spellcheck);
    }
    for (const name of this.delegated) input.removeAttribute(name);
    const aria = this.ariaDelegate ?? {};
    this.delegated = Object.keys(aria);
    for (const [name, value] of Object.entries(aria))
      input.setAttribute(name, value);
    // A custom popup and the browser's own must not both open.
    if (aria['role'] === 'combobox' && !this.autocomplete && !preset)
      input.setAttribute('autocomplete', 'off');
    if (this.testMode) this.style.setProperty('--war-motion-scale', '0');
    if (this.testId)
      for (const node of this.renderRoot.querySelectorAll('[part]'))
        node.setAttribute(
          'data-testid',
          `${this.testId}-${node.getAttribute('part')!.split(' ').pop()}`,
        );
  }

  private applyPartClasses(): void {
    for (const [part, classes] of Object.entries(this.partClasses ?? {}))
      this.renderRoot
        .querySelector(`[part~="${part}"]`)
        ?.classList.add(...classes.split(' ').filter(Boolean));
  }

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
  protected get shownText(): string {
    return this.text;
  }

  /** Placeholder derived from the mask when none is set. */
  protected get maskHint(): string | undefined {
    return this.mask
      ? maskPlaceholder(this.mask, 0, '_', this.maskTokens)
      : undefined;
  }

  /** Native input element inside the shadow root. */
  get inputElement(): HTMLInputElement | null {
    // A textarea shares the text selection API this class relies on.
    return (
      this.renderRoot?.querySelector<HTMLInputElement>('input, textarea') ??
      null
    );
  }

  get form(): HTMLFormElement | null {
    return this.internals?.form ?? null;
  }

  get validity(): WarTextBoxValidity {
    const input = this.inputElement;
    const native = input?.validity;
    // Segmenting is only paid for when a length limit needs it.
    const length =
      this.minLength === undefined && this.maxLength === undefined
        ? this.text.length
        : graphemes(this.text).length;
    const words =
      this.maxWords !== undefined && count(this.text, 'word') > this.maxWords;
    const flags = {
      valueMissing: this.required && !this.text,
      typeMismatch: Boolean(native?.typeMismatch),
      patternMismatch:
        Boolean(native?.patternMismatch) || (length > 0 && !this.maskComplete),
      tooShort: length > 0 && length < (this.minLength ?? 0),
      tooLong: length > (this.maxLength ?? Infinity) || words,
      customError: Boolean(this.errorText || this.customMessage),
    };
    return { ...flags, valid: !Object.values(flags).some(Boolean) };
  }

  /** Results of `rules` for the current value, most severe first. */
  get messagesBySeverity(): WarTextBoxMessage[] {
    return runRules(this.rules ?? [], this.text, (name) => this.other(name));
  }

  /** Every error message, whatever `messageDisplay` shows. */
  get errors(): string[] {
    const own = this.messagesBySeverity
      .filter((item) => item.severity === 'error')
      .map((item) => item.message);
    return [this.validate?.(this.text), ...own, this.asyncRun.error].filter(
      (item): item is string => Boolean(item),
    );
  }

  get pending(): boolean {
    return this.asyncRun.pending;
  }

  get validationState():
    'error' | 'warning' | 'info' | 'success' | 'pending' | 'none' {
    if (!this.validity.valid) return 'error';
    if (this.pending) return 'pending';
    return this.messagesBySeverity[0]?.severity ?? 'none';
  }

  private get customMessage(): string {
    return this.errors[0] ?? '';
  }

  private other(name: string): string {
    const root = this.form ?? (this.getRootNode() as ParentNode);
    const field = root.querySelector<HTMLInputElement>(`[name="${name}"]`);
    return field?.value ?? '';
  }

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

  checkValidity(): boolean {
    this.sync();
    return this.internals?.checkValidity() ?? this.validity.valid;
  }

  reportValidity(): boolean {
    this.sync();
    this.showErrors = true;
    return this.internals?.reportValidity() ?? this.validity.valid;
  }

  override focus(options?: FocusOptions): void {
    if (!this.blocked) this.inputElement?.focus(options);
  }

  override blur(): void {
    this.inputElement?.blur();
  }

  select(): void {
    if (this.blocked) return;
    this.focus();
    this.inputElement?.select();
  }

  setSelectionRange(
    start: number,
    end: number,
    direction?: 'forward' | 'backward' | 'none',
  ): void {
    if (this.selectable())
      this.inputElement?.setSelectionRange(start, end, direction);
  }

  getSelection(): { start: number; end: number } {
    const input = this.inputElement;
    return {
      start: input?.selectionStart ?? 0,
      end: input?.selectionEnd ?? 0,
    };
  }

  setRangeText(
    replacement: string,
    start?: number,
    end?: number,
    selectMode: 'select' | 'start' | 'end' | 'preserve' = 'preserve',
  ): void {
    const input = this.inputElement;
    if (this.readonly || this.blocked) {
      warn('setRangeText does nothing on a readonly or disabled field.');
      return;
    }
    if (!input || !this.selectable()) return;
    const selection = this.getSelection();
    input.setRangeText(
      replacement,
      start ?? selection.start,
      end ?? selection.end,
      selectMode,
    );
    this.edit(input);
  }

  getValue(): string {
    return this.text;
  }

  /** Sets the text; events are emitted only with `emit: true`. */
  setValue(next: string, options: { emit?: boolean } = {}): void {
    if (this.controlled && !options.emit) {
      warn('setValue is ignored on a controlled field; update value instead.');
      return;
    }
    this.write(next);
    if (options.emit) {
      this.emit<WarTextBoxValueDetail>('input', { value: next });
      this.emit<WarTextBoxValueDetail>('value-change', { value: next });
      this.revertUnlessAccepted();
    } else this.committed = next;
  }

  clear(): void {
    if (!this.readonly && !this.blocked) this.setValue('', { emit: true });
  }

  formResetCallback(): void {
    this.showErrors = false;
    this.dirty = false;
    this.touched = false;
    const next = this.defaultValue ?? '';
    if (this.controlled) {
      this.emit<WarTextBoxValueDetail>('value-change', { value: next });
      return;
    }
    this.committed = next;
    this.write(next);
  }

  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
  }

  private get blocked(): boolean {
    return this.disabled || this.formDisabled;
  }

  private get inputType(): string {
    if (this.revealed && this.type === 'password') return 'text';
    return types.includes(this.type) ? this.type : 'text';
  }

  private selectable(): boolean {
    if (this.inputType !== 'email') return true;
    warn('selection is not supported by type="email".');
    return false;
  }

  protected write(next: string): void {
    this.text = next;
    const input = this.inputElement;
    if (input && !this.composing && input.value !== next) {
      // Keeps the caret where the user was when a host transforms the text.
      const caret = input.selectionStart;
      input.value = next;
      if (caret !== null && this.inputType !== 'email') {
        const position = Math.min(caret, next.length);
        input.setSelectionRange(position, position);
      }
    }
    this.sync();
    this.requestUpdate();
  }

  private sync(): void {
    if (!this.internals) return;
    this.internals.setFormValue(this.blocked ? null : this.formValue);
    const validity = this.validity;
    if (validity.valid) this.internals.setValidity({});
    else {
      const flags: Partial<WarTextBoxValidity> = { ...validity };
      delete flags.valid;
      this.internals.setValidity(
        flags,
        this.validationMessage || ' ',
        this.inputElement ?? undefined,
      );
    }
  }

  private revertUnlessAccepted(): void {
    if (!this.controlled) return;
    this.hostSet = false;
    // Hosts answer synchronously or in a microtask queued by their listener.
    queueMicrotask(() => {
      if (!this.hostSet && !this.composing) this.write(this.hostValue);
    });
  }

  private edit(input: HTMLInputElement): void {
    const max = this.maxLength;
    if (
      !this.composing &&
      this.maxLengthMode === 'block' &&
      max !== undefined
    ) {
      const parts = graphemes(input.value);
      if (parts.length > max) input.value = parts.slice(0, max).join('');
    }
    const value = this.shape(input);
    const changed = value !== this.text;
    if (changed) this.dirty = true;
    if (changed && !this.composing && this.text !== '\0') {
      this.history.push(this.text);
      if (this.history.length > 100) this.history.shift();
      this.future = [];
    }
    this.text = value;
    this.sync();
    this.requestUpdate();
    this.scheduleMeasure();
    this.emit<WarTextBoxValueDetail>('input', { value });
    if (this.composing || !changed) return;
    this.emit<WarTextBoxValueDetail>('value-change', { value });
    this.revertUnlessAccepted();
    if (this.testMode) {
      if (this.debounceMs) this.emit('debounced-value-change', { value });
      if (this.throttleMs) this.emit('throttled-value-change', { value });
    } else
      this.emitter.push(
        value,
        this.debounceMs,
        this.throttleMs,
        !this.noThrottleTrailing,
      );
    void this.suggest(value);
    if (this.perfMarks) performance.mark('war-text-box:input');
  }

  get hasPending(): boolean {
    return this.emitter.pending;
  }

  flushPending(): void {
    this.emitter.flush();
  }

  cancelPending(): void {
    this.emitter.cancel();
  }

  private async suggest(query: string): Promise<void> {
    if (!this.suggestionProvider) return;
    this.suggestionRun?.abort();
    const run = (this.suggestionRun = new AbortController());
    try {
      const found = await this.suggestionProvider(query, run.signal);
      if (!run.signal.aborted) this.suggestions = found;
    } catch {
      if (!run.signal.aborted) this.suggestions = [];
    }
  }

  getInputAdapter(): WarTextBoxInputAdapter {
    return {
      anchor: this,
      getValue: () => this.text,
      setValue: (value) => this.setValue(value, { emit: true }),
      focus: () => this.focus(),
      getSelection: () => this.getSelection(),
    };
  }

  /** Accepts the inline completion hint. */
  acceptHint(): void {
    if (!this.hintRest) return;
    this.setValue(this.inlineHint, { emit: true });
  }

  private get hintRest(): string {
    return this.text && this.inlineHint.startsWith(this.text)
      ? this.inlineHint.slice(this.text.length)
      : '';
  }

  private readonly autofillStart = (event: AnimationEvent): void => {
    if (!this.detectAutofill) return;
    const filled = event.animationName === 'war-autofill-start';
    if (!filled && event.animationName !== 'war-autofill-end') return;
    this.autofilled = filled;
    this.toggleAttribute('data-autofilled', filled);
    if (!filled) return;
    const input = this.inputElement;
    if (input && input.value !== this.text) this.edit(input);
    this.showErrors = true;
    this.emit<WarTextBoxValueDetail>('autofill', { value: this.text });
  };

  /** Applies case, filter, trim and mask to what the user typed. */
  protected shape(input: HTMLInputElement): string {
    const typed = input.value;
    let next = typed;
    if (!this.composing) {
      next = transformCase(next, this.textCase);
      if (this.allowedChars) next = filterCharacters(next, this.allowedChars);
      if (this.trim === 'input') next = next.trim();
      if (this.normalizeDigits) next = westernDigits(next);
      if (this.unicodeForm) next = next.normalize(this.unicodeForm);
      if (this.maskType === 'number')
        next = filterNumber(next, this.localize.locale);
      if (this.maskType === 'iban') next = formatIban(next);
      const mask =
        this.maskType === 'date'
          ? dateOrder(this.localize.locale).mask
          : this.masks
            ? pickMask(next, this.masks)
            : this.mask;
      if (mask) {
        const before = Array.from(
          applyMask(
            typed.slice(0, input.selectionStart ?? typed.length),
            mask,
            { tokens: this.maskTokens },
          ).raw,
        ).length;
        const result = applyMask(westernDigits(next), mask, {
          caretRaw: before,
          tokens: this.maskTokens,
        });
        if (result.rejected) this.reject(result.rejected);
        next = result.display;
        if (next !== typed) {
          input.value = next;
          if (this.inputType !== 'email')
            input.setSelectionRange(result.caret, result.caret);
        }
        return next;
      }
    }
    if (next !== typed) {
      if (next.length < typed.length && this.trim !== 'input')
        this.reject(typed.length - next.length);
      let caret = Math.min(input.selectionStart ?? next.length, next.length);
      if (this.maskType === 'iban') {
        // Keeps the caret after the same typed character, past new spaces.
        const before = typed.slice(0, input.selectionStart ?? typed.length);
        caret = formatIban(before).length;
      }
      input.value = next;
      if (this.inputType !== 'email') input.setSelectionRange(caret, caret);
    }
    return next;
  }

  protected reject(rejected: number): void {
    this.emit('reject', { rejected });
    if (this.rejectFeedback)
      this.announcement = this.localize.message('textBoxRejected');
  }

  protected get formValue(): string {
    if (this.multiline && this.wrapColumn) return this.getWrappedValue();
    return this.unmask ? this.rawValue : this.text;
  }

  /** Text hard wrapped at `wrapColumn`, as it is submitted. */
  getWrappedValue(): string {
    return hardWrap(this.text, this.wrapColumn);
  }

  getLineCount(): number {
    return lineCount(this.text);
  }

  getCaretLine(): number {
    return lineAt(this.text, this.getSelection().start);
  }

  getVisualRowCount(): number {
    return this.metrics?.rows ?? this.getLineCount();
  }

  getSize(): WarTextBoxSize {
    const area = this.inputElement;
    return {
      width: parseFloat(area?.style.width ?? '') || (area?.offsetWidth ?? 0),
      height: parseFloat(area?.style.height ?? '') || (area?.offsetHeight ?? 0),
    };
  }

  /** Sizes the textarea in pixels, e.g. to restore a stored size. */
  setSize(size: Partial<WarTextBoxSize>): void {
    const area = this.inputElement;
    if (!area || !this.multiline) return;
    if (size.width !== undefined) {
      area.style.flex = 'none';
      area.style.width = `${Math.max(48, size.width)}px`;
    }
    if (size.height !== undefined)
      area.style.height = `${Math.max(24, size.height)}px`;
  }

  resetSize(): void {
    this.inputElement?.removeAttribute('style');
    this.measure();
  }

  /** Recomputes the auto grown height now. */
  measure(): void {
    const area = this.inputElement as unknown as HTMLTextAreaElement | null;
    if (!area || !this.multiline || !this.autoGrow) return;
    const next = grow(area, {
      minRows: this.minRows ?? this.rows,
      maxRows: this.maxRows,
      autoShrink: !this.noShrink,
      sizeToPlaceholder: this.sizeToPlaceholder,
    });
    const last = this.metrics;
    this.metrics = next;
    if (next.height !== last?.height)
      this.emit('height-change', { height: next.height });
    if (next.overflowing !== Boolean(last?.overflowing))
      this.emit('overflow-change', { overflowing: next.overflowing });
    if (next.lines !== (last?.lines ?? 1))
      this.emit('line-count-change', { lines: next.lines });
  }

  /** At most one measurement per animation frame. */
  private scheduleMeasure(): void {
    if (this.frame || !this.multiline || !this.autoGrow) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.measure();
    });
  }

  private resizeKey(event: KeyboardEvent): void {
    const rtl = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
    const step = this.resizeStep;
    const size = this.getSize();
    const vertical = this.resize === 'vertical' || this.resize === 'both';
    const horizontal = this.resize === 'horizontal' || this.resize === 'both';
    if (vertical && event.key === 'ArrowDown') size.height += step;
    else if (vertical && event.key === 'ArrowUp') size.height -= step;
    else if (horizontal && event.key === 'ArrowRight') size.width += step * rtl;
    else if (horizontal && event.key === 'ArrowLeft') size.width -= step * rtl;
    else if (event.key === 'Home') return this.resetSize();
    else return;
    event.preventDefault();
    this.setSize({
      ...(vertical && { height: size.height }),
      ...(horizontal && { width: size.width }),
    });
    this.emit('size-change', this.getSize());
  }

  /** Text without the mask literals. */
  get rawValue(): string {
    if (this.maskType === 'number')
      return parseNumber(this.text, this.localize.locale);
    if (this.maskType === 'date')
      return isoDate(this.text, this.localize.locale);
    if (this.maskType === 'iban') return this.text.replace(/\s/g, '');
    return this.mask ? this.masked(this.text).raw : this.text;
  }

  private masked(text: string, caretRaw?: number) {
    const mask = this.masks ? pickMask(text, this.masks) : this.mask;
    return applyMask(text, mask, { caretRaw, tokens: this.maskTokens });
  }

  /** Length as the counter and the limit see it. */
  get length(): number {
    return count(this.counted(this.text), this.countMode);
  }

  /** Characters (or words) left, or undefined without a limit. */
  get remaining(): number | undefined {
    const max = this.countMode === 'word' ? this.maxWords : this.maxLength;
    return max === undefined ? undefined : max - this.length;
  }

  private counted(text: string): string {
    return this.ignoreWhitespace ? text.replace(/\s/g, '') : text;
  }

  /** Cuts the value to `limit` characters, never splitting a grapheme. */
  truncate(limit = this.maxLength ?? Infinity): void {
    const parts = graphemes(this.text);
    if (parts.length > limit)
      this.setValue(parts.slice(0, limit).join(''), { emit: true });
  }

  /** Every slot of the mask is filled. */
  get maskComplete(): boolean {
    if (!this.text) return true;
    if (this.maskType === 'iban') return validIban(this.text);
    if (this.maskType === 'date')
      return Boolean(isoDate(this.text, this.localize.locale));
    return (!this.mask && !this.masks) || this.masked(this.text).complete;
  }

  private commit(): void {
    if (this.composing) return;
    if (this.trim === 'blur' && this.text !== this.text.trim())
      this.setValue(this.text.trim(), { emit: true });
    if (this.text === this.committed) return;
    this.committed = this.text;
    this.emit<WarTextBoxValueDetail>('change', { value: this.text });
  }

  private readonly handleInput = (event: Event): void => {
    // The native event would otherwise reach hosts next to war-input.
    event.stopPropagation();
    if (this.readonly || this.blocked) return;
    if (this.validationTrigger === 'input' && !this.composing)
      this.showErrors = true;
    this.edit(event.currentTarget as HTMLInputElement);
  };

  private readonly compositionEnd = (event: Event): void => {
    this.composing = false;
    const input = event.currentTarget as HTMLInputElement;
    this.text = '\0';
    if (this.validationTrigger === 'input') this.showErrors = true;
    this.edit(input);
  };

  private multilineKey(event: KeyboardEvent): void {
    const area = event.currentTarget as HTMLInputElement;
    if (event.key === 'Escape') this.tabEscaped = true;
    if (event.key === 'Tab' && this.tabBehavior === 'insert') {
      // Escape then Tab always leaves the field.
      if (this.tabEscaped || this.readonly || this.blocked) {
        this.tabEscaped = false;
        return;
      }
      event.preventDefault();
      const result = indentText(
        area.value,
        area.selectionStart ?? 0,
        area.selectionEnd ?? 0,
        this.insertSpaces ? ' '.repeat(this.tabSize) : '\t',
        event.shiftKey,
      );
      area.value = result.text;
      area.setSelectionRange(result.start, result.end);
      this.edit(area);
      return;
    }
    if (event.key !== 'Escape') this.tabEscaped = false;
    if (event.key !== 'Enter') return;
    const send =
      event.ctrlKey ||
      event.metaKey ||
      (this.enterBehavior === 'send' && !event.shiftKey);
    if (!send) return;
    event.preventDefault();
    if (event.repeat || this.blocked) return;
    this.commit();
    this.emit<WarTextBoxValueDetail>('submit', { value: this.text });
    this.form?.requestSubmit();
  }

  private readonly handleKey = (event: KeyboardEvent): void => {
    if (event.isComposing || this.composing) return;
    if (this.beforeKey?.(event)) {
      event.preventDefault();
      return;
    }
    const input = event.currentTarget as HTMLInputElement;
    if (
      this.hintRest &&
      (event.key === 'Tab' || event.key === 'ArrowRight') &&
      !event.shiftKey &&
      input.selectionStart === this.text.length
    ) {
      event.preventDefault();
      this.acceptHint();
      return;
    }
    if (this.rewrites && (event.ctrlKey || event.metaKey)) {
      const key = event.key.toLowerCase();
      if (key === 'z' || key === 'y') {
        event.preventDefault();
        this.step(key === 'y' || event.shiftKey);
        return;
      }
    }
    if (this.escapeClears && event.key === 'Escape' && this.text) {
      event.preventDefault();
      this.clearAction();
      return;
    }
    if (this.multiline) return this.multilineKey(event);
    if (event.key !== 'Enter') return;
    this.commit();
    if (this.type === 'search')
      this.emit<WarTextBoxValueDetail>('search', { value: this.text });
    // Native implicit submission does not cross the shadow root.
    queueMicrotask(() => {
      if (!event.defaultPrevented && !this.blocked) this.form?.requestSubmit();
    });
  };

  /** The value is rewritten while typing, which drops the native undo stack. */
  protected get rewrites(): boolean {
    return Boolean(this.mask || this.masks || this.maskType);
  }

  protected step(redo: boolean): void {
    if (this.readonly || this.blocked) return;
    const next = (redo ? this.future : this.history).pop();
    if (next === undefined) return;
    (redo ? this.history : this.future).push(this.text);
    this.setValue(next, { emit: true });
  }

  private readonly handleFocus = (): void => {
    if (this.readonly) return;
    const next =
      this.parseOnFocus?.(this.text) ??
      (this.maskType === 'number' && this.text
        ? parseNumber(this.text, this.localize.locale).replace(
            '.',
            formatNumber('0.5', this.localize.locale).charAt(1),
          )
        : undefined);
    if (next !== undefined && next !== this.text) this.write(next);
  };

  private readonly handlePaste = (event: ClipboardEvent): void => {
    if (!this.cleanPaste && !this.pasteTransform) return;
    if (this.readonly || this.blocked) return;
    event.preventDefault();
    const input = event.currentTarget as HTMLInputElement;
    let pasted = event.clipboardData?.getData('text/plain') ?? '';
    if (this.cleanPaste) pasted = cleanPaste(pasted, this.multiline);
    if (this.pasteTransform) pasted = this.pasteTransform(pasted);
    input.setRangeText(
      pasted,
      input.selectionStart ?? input.value.length,
      input.selectionEnd ?? input.value.length,
      'end',
    );
    this.edit(input);
  };

  private readonly focusFromArea = (event: Event): void => {
    const interactive = event
      .composedPath()
      .some(
        (node) =>
          node instanceof Element &&
          node.matches('input, textarea, button, a, select, war-button'),
      );
    if (!interactive) this.focus();
  };

  private readonly handleBlur = (): void => {
    this.touched = true;
    if (this.formatOnBlur) this.write(this.formatOnBlur(this.text));
    else if (this.maskType === 'number')
      this.write(
        formatNumber(
          parseNumber(this.text, this.localize.locale),
          this.localize.locale,
        ),
      );
    this.commit();
    if (this.validationTrigger === 'blur') this.showErrors = true;
  };

  protected override willUpdate(changed: PropertyValues): void {
    if (this.controlled === undefined) {
      this.controlled = this.assigned;
      if (this.assigned && this.defaultValue !== undefined)
        warn('received both value and defaultValue; value wins.');
      // setValue() may already have run before the first render.
      if (!this.assigned) this.text ||= this.defaultValue ?? '';
      this.committed = this.text;
      this.adoptServerText();
    }
    if (changed.has('type') && !types.includes(this.type))
      warn(`unsupported type "${this.type}", using "text".`);
    if (changed.has('theme')) this.applyTheme();
    if (changed.has('theme') && this.theme !== 'auto')
      this.setAttribute('data-war-theme', this.theme);
    else if (changed.get('theme') && this.theme === 'auto')
      this.removeAttribute('data-war-theme');
    const lang = this.localize.locale.split('-')[0] ?? 'en';
    if (!['en', 'es'].includes(lang) && !warnedLocales.has(lang)) {
      warnedLocales.add(lang);
      warn(`no messages for locale "${lang}", using "en".`);
    }
  }

  /**
   * Before the first client render the shadow root only holds an input when the
   * server rendered it; text differing from its markup was typed by the user.
   */
  private adoptServerText(): void {
    const input = this.inputElement;
    if (!input || this.hydrationPolicy === 'prefer-state') return;
    if (input.value === input.defaultValue || input.value === this.text) return;
    this.text = input.value;
    this.adopted = input.value;
    this.dirty = true;
  }

  private referencedText(ids: string | null): string {
    const root = this.getRootNode() as Document | ShadowRoot;
    return (ids ?? '')
      .split(/\s+/)
      .filter(Boolean)
      .map((id) => {
        const target = root.getElementById(id);
        if (!target) warn(`no element with id "${id}".`);
        return target?.textContent?.trim() ?? '';
      })
      .filter(Boolean)
      .join(' ');
  }

  private get showsInvalid(): boolean {
    // Nothing new is reported while an input method is composing.
    if (this.composing) return this.reportedInvalid;
    if (this.invalid !== undefined) return this.invalid;
    if (this.errorText) return true;
    if (this.hostInvalid !== null && this.hostInvalid !== undefined)
      return this.hostInvalid !== 'false';
    return this.showErrors && !this.blocked && !this.validity.valid;
  }

  protected override updated(changed: PropertyValues): void {
    this.sync();
    if (this.counter && this.lastCount !== this.length) {
      this.lastCount = this.length;
      this.emit('count-change', {
        count: this.length,
        max: this.countMode === 'word' ? this.maxWords : this.maxLength,
        mode: this.countMode,
      });
    }
    this.asyncRun.update(
      this.text,
      this.asyncValidator,
      this.testMode ? 0 : this.asyncDebounce,
      !this.errorText && !this.validate?.(this.text),
    );
    this.reflectStates(this.showsInvalid);
    this.announceLength();
    this.applyPartClasses();
    if (changed.has('unstyled') && this.shadowRoot)
      this.shadowRoot.adoptedStyleSheets = this.unstyled
        ? []
        : (this.constructor as typeof WarTextBox).elementStyles.map(
            (style) => (style as { styleSheet: CSSStyleSheet }).styleSheet,
          );
    alignLabels(this);
    this.applyAssist();
    if (this.multiline) {
      if (changed.has('autoGrow') || changed.has('maxRows')) this.measure();
      else this.scheduleMeasure();
    }
    const invalid = this.showsInvalid;
    if (invalid !== this.reportedInvalid) {
      this.reportedInvalid = invalid;
      this.emit<WarTextBoxValidationDetail>('validation-change', {
        invalid,
        message: invalid ? this.validationMessage : '',
      });
    }
  }

  private action(
    name: string,
    label: string,
    glyph: string,
    run: () => void,
    pressed?: boolean,
  ) {
    return html`<button
      type="button"
      class="action"
      part=${`action action-${name}`}
      aria-label=${label}
      aria-pressed=${ifDefined(pressed === undefined ? undefined : String(pressed))}
      ?disabled=${this.blocked}
      @mousedown=${(event: Event) => event.preventDefault()}
      @click=${run}
    >
      <span aria-hidden="true">${glyph}</span>
    </button>`;
  }

  private clearAction(): void {
    const event = new CustomEvent('war-clear', {
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    if (!this.dispatchEvent(event)) return;
    this.clear();
    this.focus();
  }

  private async copyAction(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.text);
      this.copied = true;
      this.emit<WarTextBoxValueDetail>('copy', { value: this.text });
      setTimeout(() => {
        this.copied = false;
      }, 1500);
    } catch {
      warn('the clipboard is not available.');
    }
  }

  private renderCounter(id: string) {
    const used = this.length;
    const max = this.countMode === 'word' ? this.maxWords : this.maxLength;
    const state = counterState(used, max);
    const hidden =
      max !== undefined && used < max * this.counterThreshold ? true : false;
    const number = (value: number) =>
      this.localizedCounter
        ? new Intl.NumberFormat(this.localize.locale).format(value)
        : String(value);
    const text =
      this.counterFormatter?.(used, max) ??
      (max === undefined
        ? number(used)
        : this.counter === 'remaining'
          ? number(max - used)
          : `${number(used)} / ${number(max)}`);
    return html`<div
      id=${`${id}-counter`}
      class="counter"
      part="counter"
      data-state=${state}
      ?hidden=${hidden}
    >
      <bdi>${text}</bdi>
    </div>`;
  }

  /** Announces the room left near the limit, once typing pauses. */
  private announceLength(): void {
    const length = this.length;
    if (length === this.lengthSeen) return;
    const first = this.lengthSeen === undefined;
    this.lengthSeen = length;
    if (first) return;
    const remaining = this.remaining;
    const max = this.countMode === 'word' ? this.maxWords : this.maxLength;
    this.emit<WarTextBoxLengthDetail>('length-change', {
      length,
      remaining,
      max,
    });
    clearTimeout(this.announceTimer);
    if (!this.counter || remaining === undefined || max === undefined) return;
    if (counterState(length, max) === 'ok') {
      this.announcement = '';
      return;
    }
    this.announceTimer = setTimeout(
      () => {
        const locale = this.localize.locale;
        const amount = Math.abs(remaining);
        const one = new Intl.PluralRules(locale).select(amount) === 'one';
        const key =
          remaining < 0
            ? one
              ? 'textBoxOverOne'
              : 'textBoxOverOther'
            : one
              ? 'textBoxRemainingOne'
              : 'textBoxRemainingOther';
        this.announcement = this.localize.message(key, {
          count: new Intl.NumberFormat(locale).format(amount),
        });
      },
      this.testMode ? 0 : this.announceDelay,
    );
  }

  protected override firstUpdated(): void {
    if (this.adopted !== undefined) {
      this.emit<WarTextBoxValueDetail>('input', { value: this.adopted });
      this.adopted = undefined;
    }
    if (this.autofocus) this.inputElement?.focus();
  }

  private renderInput(
    id: string,
    name: string | null,
    invalid: boolean,
    message: string,
    describedBy: string,
  ) {
    return html`<input
      id=${id}
      part="input"
      type=${this.inputType}
      .value=${this.composing ? (this.inputElement?.value ?? '') : this.shownText}
      placeholder=${ifDefined(this.placeholder || this.maskHint)}
      enterkeyhint=${ifDefined((this.enterKeyHint || undefined) as 'enter' | undefined)}
      spellcheck=${ifDefined(this.spellCheck || undefined)}
      autocapitalize=${ifDefined(this.autocapitalize || undefined)}
      ?autofocus=${this.autofocus}
      list=${ifDefined(this.suggestions ? `${id}-list` : undefined)}
      autocomplete=${ifDefined((this.autocomplete || undefined) as AutoFill | undefined)}
      inputmode=${ifDefined((this.inputMode || undefined) as 'text' | undefined)}
      pattern=${ifDefined(this.pattern || undefined)}
      ?required=${this.required}
      ?disabled=${this.blocked}
      ?readonly=${this.readonly}
      aria-label=${ifDefined(name || undefined)}
      aria-invalid=${ifDefined(invalid ? 'true' : undefined)}
      aria-errormessage=${ifDefined(message ? `${id}-error` : undefined)}
      aria-describedby=${ifDefined(describedBy || undefined)}
      @animationstart=${this.autofillStart}
      @input=${this.handleInput}
      @focus=${this.handleFocus}
      @paste=${this.handlePaste}
      dir=${ifDefined(this.textDirection || (this.rewrites && this.maskType !== 'number' ? 'ltr' : undefined))}
      @keydown=${this.handleKey}
      @blur=${this.handleBlur}
      @compositionstart=${() => {
        this.composing = true;
      }}
      @compositionend=${this.compositionEnd}
    />`;
  }

  private renderArea(
    id: string,
    name: string | null,
    invalid: boolean,
    message: string,
    describedBy: string,
  ) {
    return html`<textarea
        id=${id}
        part="input"
        rows=${this.autoGrow ? (this.minRows ?? this.rows) : this.rows}
        wrap=${this.wrap === 'off' ? 'off' : 'soft'}
        data-wrap=${this.wrap}
        cols=${ifDefined(this.cols)}
        data-resize=${this.resize}
        .value=${this.composing ? (this.inputElement?.value ?? '') : this.text}
        placeholder=${ifDefined(this.placeholder || undefined)}
        enterkeyhint=${ifDefined((this.enterKeyHint || (this.enterBehavior === 'send' ? 'send' : undefined)) as 'enter' | undefined)}
        spellcheck=${ifDefined(this.spellCheck || undefined)}
        autocapitalize=${ifDefined(this.autocapitalize || undefined)}
        autocomplete=${ifDefined((this.autocomplete || undefined) as AutoFill | undefined)}
        inputmode=${ifDefined((this.inputMode || undefined) as 'text' | undefined)}
        ?autofocus=${this.autofocus}
        ?required=${this.required}
        ?disabled=${this.blocked}
        ?readonly=${this.readonly}
        aria-label=${ifDefined(name || undefined)}
        aria-invalid=${ifDefined(invalid ? 'true' : undefined)}
        aria-errormessage=${ifDefined(message ? `${id}-error` : undefined)}
        aria-describedby=${ifDefined(describedBy || undefined)}
        @animationstart=${this.autofillStart}
        @input=${this.handleInput}
        @focus=${this.handleFocus}
        @paste=${this.handlePaste}
        dir=${ifDefined(this.textDirection || undefined)}
        @keydown=${this.handleKey}
        @blur=${this.handleBlur}
        @compositionstart=${() => {
          this.composing = true;
        }}
        @compositionend=${this.compositionEnd}
      ></textarea
      >${
        this.resize === 'none'
          ? nothing
          : html`<button
              type="button"
              class="action grip"
              part="resize-handle"
              aria-label=${`${this.label || 'Field'}: resize with arrow keys, Home resets`}
              @keydown=${(event: KeyboardEvent) => this.resizeKey(event)}
            >
              <span aria-hidden="true">⇲</span>
            </button>`
      }`;
  }

  override render() {
    const id = this.inputId || this.uid;
    // aria-labelledby and aria-describedby cannot cross the shadow root.
    const name = this.referencedText(this.hostLabelledBy) || this.hostLabel;
    const external = this.referencedText(this.hostDescribedBy);
    if (!name && !this.label && !this.warnedName) {
      this.warnedName = true;
      warn('needs a label or aria-label; a placeholder is not a name.');
    }
    const invalid = this.showsInvalid;
    const message = invalid ? this.validationMessage : '';
    const describedBy = [
      message && `${id}-error`,
      this.helperText && `${id}-helper`,
      external && `${id}-external`,
    ]
      .filter(Boolean)
      .join(' ');
    const hidden = this.labelPlacement === 'hidden' || this.visuallyHiddenLabel;
    const placement = resolvePlacement(this.labelPlacement, this.narrow);
    const floated =
      placement === 'floating' && (this.focused || Boolean(this.text));
    const status = !this.statusIcons
      ? ''
      : invalid
        ? '⚠'
        : this.touched && this.text && this.validity.valid
          ? '✓'
          : '';
    return html`<div
      class="root"
      data-placement=${placement}
      ?data-floated=${floated}
      style=${ifDefined(this.labelWidth ? `--war-textbox-label-width:${this.labelWidth}` : undefined)}
    >
      ${
        this.label
          ? html`<div class="label-row">
                <label
                  class=${hidden ? 'hidden' : ''}
                  id=${`${id}-label`}
                  part="label"
                  for=${id}
                  >${this.label}${
                    this.required
                      ? html`<span aria-hidden="true"> *</span>`
                      : this.showOptional
                        ? html`<span class="optional">
                            ${this.localize.message('textBoxOptional')}</span
                          >`
                        : nothing
                  }</label
                >${
                  this.infoHint
                    ? html`<button
                        type="button"
                        class="action"
                        part="info-hint"
                        style="pointer-events:auto"
                        aria-label=${`About ${this.label}`}
                        aria-expanded=${String(this.hintOpen)}
                        @click=${() => {
                          this.hintOpen = !this.hintOpen;
                        }}
                        @keydown=${(event: KeyboardEvent) => {
                          if (event.key === 'Escape') this.hintOpen = false;
                        }}
                      >
                        <span aria-hidden="true">ⓘ</span>
                      </button>`
                    : nothing
                }
              </div>
              ${this.hintOpen ? html`<div class="hint-text" part="info-text" role="note">${this.infoHint}</div>` : nothing}`
          : nothing
      }
      <div class="group" part="group">
        <slot name="before"></slot>
        <div
          class="field"
          @click=${this.focusFromArea}
          part="field"
          ?data-invalid=${invalid}
          ?data-disabled=${this.blocked}
          ?data-readonly=${this.readonly}
        >
          ${this.prefixText ? html`<bdi class="affix" part="prefix-text">${this.prefixText}</bdi>` : nothing}
          <slot name="prefix"></slot>
          ${this.multiline ? this.renderArea(id, name, invalid, message, describedBy) : this.renderInput(id, name, invalid, message, describedBy)}
          ${this.loading ? html`<span class="spinner" part="spinner" role="status" aria-label=${this.localize.message('textBoxLoading')}></span>` : nothing}
          ${this.clearable && this.text && !this.readonly && !this.blocked ? this.action('clear', this.localize.message('textBoxClear'), '×', () => this.clearAction()) : nothing}
          ${
            this.revealable && this.type === 'password'
              ? this.action(
                  'reveal',
                  this.localize.message(
                    this.revealed ? 'textBoxHide' : 'textBoxShow',
                  ),
                  this.revealed ? '◉' : '○',
                  () => {
                    this.revealed = !this.revealed;
                  },
                  this.revealed,
                )
              : nothing
          }
          ${this.copyable ? this.action('copy', this.localize.message(this.copied ? 'textBoxCopied' : 'textBoxCopy'), '⧉', () => void this.copyAction()) : nothing}
          ${this.suffixText ? html`<bdi class="affix" part="suffix-text">${this.suffixText}</bdi>` : nothing}
          ${this.searchable ? this.action('search', this.localize.message('textBoxSearch'), '⌕', () => this.emit<WarTextBoxValueDetail>('search', { value: this.text })) : nothing}
          ${visibleActions(
            this.actions ?? [],
            Boolean(this.text),
            this.focused,
          ).map((item) =>
            this.action(item.name, item.label, item.glyph, () =>
              this.emit<WarTextBoxActionDetail>('action', {
                name: item.name,
                value: this.text,
              }),
            ),
          )}
          ${status ? html`<span class="status" part="status-icon" aria-hidden="true">${status}</span>` : nothing}
          <slot name="suffix"></slot>
        </div>
        <slot name="after"></slot>
      </div>
      <span class="hidden" part="announcer" role="status"
        >${this.announcement}</span
      >
      <div id=${`${id}-error`} class="error" part="error" role="alert">
        ${
          message && this.messageDisplay === 'all' && this.errors.length > 1
            ? html`<ul role="list">
                ${this.errors.map((item) => html`<li>${item}</li>`)}
              </ul>`
            : message
              ? html`<span aria-hidden="true">⚠ </span>${message}`
              : nothing
        }
      </div>
      ${this.messagesBySeverity
        .filter((item) => item.severity !== 'error')
        .map(
          (item) =>
            html`<div
              class="note"
              part=${`message message-${item.severity}`}
              data-severity=${item.severity}
              role="status"
            >
              ${item.message}
            </div>`,
        )}
      ${this.pending ? html`<div class="note" part="pending" role="status">Checking…</div>` : nothing}
      ${this.hintRest ? html`<div class="note" part="inline-hint" aria-hidden="true">${this.text}<b>${this.hintRest}</b> ⇥</div>` : nothing}
      ${this.autofilled && this.announceAutofill ? html`<span class="hidden" role="status">${this.label} filled automatically</span>` : nothing}
      ${this.suggestions ? html`<datalist id=${`${id}-list`}>${this.suggestions.map((item) => html`<option value=${item}></option>`)}</datalist>` : nothing}
      ${this.counter ? this.renderCounter(id) : nothing}
      ${
        this.helperText
          ? html`<div id=${`${id}-helper`} class="helper" part="helper">
              ${this.helperText}
            </div>`
          : nothing
      }
      ${
        external
          ? html`<span id=${`${id}-external`} class="hidden">${external}</span>`
          : nothing
      }
    </div>`;
  }
}

defineWarElement('text-box', WarTextBox);

declare global {
  interface HTMLElementTagNameMap {
    'war-text-box': WarTextBox;
  }
}
