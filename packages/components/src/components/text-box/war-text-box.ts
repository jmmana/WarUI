import { html, nothing, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import {
  applyMask,
  count,
  counterState,
  counterText,
  filterCharacters,
  maskPlaceholder,
  transformCase,
  type CounterFormat,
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
import { textBoxStyles } from './text-box-styles.js';
import { themeTokens } from './text-box-theme.js';
import { alignLabels, inherited, resolvePlacement } from './text-box-layout.js';
import { LocalizeController } from '../../controllers/localize-controller.js';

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
 * @fires war-line-count-change - Detail: `{ lines }`.
 * @fires war-height-change - Detail: `{ height }`.
 * @fires war-overflow-change - Detail: `{ overflowing }`.
 * @fires war-size-change - The user resized the field. Detail: `{ width, height }`.
 * @csspart resize-handle - Keyboard resize handle.
 * @slot prefix - Content before the input.
 * @slot suffix - Content after the input.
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
    hostLabel: { attribute: 'aria-label' },
    hostLabelledBy: { attribute: 'aria-labelledby' },
    hostDescribedBy: { attribute: 'aria-describedby' },
    hostInvalid: { attribute: 'aria-invalid' },
    showErrors: { state: true },
    formDisabled: { state: true },
  };

  static override styles = [WarElement.styles, textBoxStyles];

  declare defaultValue: string | undefined;
  declare autofocus: boolean;
  declare mask: string;
  declare unmask: boolean;
  declare allowedChars: string;
  declare textCase: 'none' | 'upper' | 'lower';
  declare trim: 'none' | 'blur' | 'input';
  declare counter: '' | 'used' | 'remaining';
  declare countMode: 'character' | 'word' | 'byte';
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
  declare private revealed: boolean;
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
  private composing = false;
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
    // A form submission attempt reveals the message of every invalid field.
    this.addEventListener('invalid', () => {
      this.showErrors = true;
    });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    inherited(this);
    if (typeof ResizeObserver !== 'function') return;
    this.observer = new ResizeObserver(([entry]) => {
      const width = entry?.contentRect.width ?? 0;
      this.narrow = width > 0 && width < this.placementBreakpoint;
    });
    this.observer.observe(this);
  }

  override disconnectedCallback(): void {
    this.observer?.disconnect();
    cancelAnimationFrame(this.frame);
    this.frame = 0;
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
    };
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
    this.hostSet = true;
    this.committed = this.hostValue;
    this.write(this.hostValue);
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
    const length = graphemes(this.text).length;
    const words =
      this.maxWords !== undefined && count(this.text, 'word') > this.maxWords;
    const flags = {
      valueMissing: this.required && !this.text,
      typeMismatch: Boolean(native?.typeMismatch),
      patternMismatch:
        Boolean(native?.patternMismatch) || (length > 0 && !this.maskComplete),
      tooShort: length > 0 && length < (this.minLength ?? 0),
      tooLong: length > (this.maxLength ?? Infinity) || words,
      customError: Boolean(this.errorText || this.validate?.(this.text)),
    };
    return { ...flags, valid: !Object.values(flags).some(Boolean) };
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
    if (problem === 'customError') return this.validate?.(this.text) ?? '';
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

  private write(next: string): void {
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
    this.text = value;
    this.sync();
    this.requestUpdate();
    this.scheduleMeasure();
    this.emit<WarTextBoxValueDetail>('input', { value });
    if (this.composing || !changed) return;
    this.emit<WarTextBoxValueDetail>('value-change', { value });
    this.revertUnlessAccepted();
  }

  /** Applies case, filter, trim and mask to what the user typed. */
  private shape(input: HTMLInputElement): string {
    const typed = input.value;
    let next = typed;
    if (!this.composing) {
      next = transformCase(next, this.textCase);
      if (this.allowedChars) next = filterCharacters(next, this.allowedChars);
      if (this.trim === 'input') next = next.trim();
      if (this.mask) {
        const before = Array.from(
          applyMask(
            typed.slice(0, input.selectionStart ?? typed.length),
            this.mask,
          ).raw,
        ).length;
        const result = applyMask(next, this.mask, { caretRaw: before });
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
      const caret = Math.min(input.selectionStart ?? next.length, next.length);
      input.value = next;
      if (this.inputType !== 'email') input.setSelectionRange(caret, caret);
    }
    return next;
  }

  private get formValue(): string {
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
    return this.mask ? applyMask(this.text, this.mask).raw : this.text;
  }

  /** Every slot of the mask is filled. */
  get maskComplete(): boolean {
    return !this.mask || applyMask(this.text, this.mask).complete;
  }

  private commit(): void {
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
    if (this.validationTrigger === 'input') this.showErrors = true;
    this.edit(event.currentTarget as HTMLInputElement);
  };

  private readonly compositionEnd = (event: Event): void => {
    this.composing = false;
    const input = event.currentTarget as HTMLInputElement;
    this.text = '\0';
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

  private readonly handleBlur = (): void => {
    this.touched = true;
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
    if (this.invalid !== undefined) return this.invalid;
    if (this.errorText) return true;
    if (this.hostInvalid !== null && this.hostInvalid !== undefined)
      return this.hostInvalid !== 'false';
    return this.showErrors && !this.blocked && !this.validity.valid;
  }

  protected override updated(changed: PropertyValues): void {
    this.sync();
    this.reflectStates(this.showsInvalid);
    this.applyPartClasses();
    if (changed.has('unstyled') && this.shadowRoot)
      this.shadowRoot.adoptedStyleSheets = this.unstyled
        ? []
        : (this.constructor as typeof WarTextBox).elementStyles.map(
            (style) => (style as { styleSheet: CSSStyleSheet }).styleSheet,
          );
    alignLabels(this);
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
    const mode = this.countMode;
    const used = count(this.text, mode);
    const max = mode === 'word' ? this.maxWords : this.maxLength;
    const format = this.counter as CounterFormat;
    const state = counterState(used, max);
    return html`<div
      id=${`${id}-counter`}
      class="counter"
      part="counter"
      data-state=${state}
      aria-live=${state === 'ok' ? 'off' : 'polite'}
    >
      ${counterText(used, max, format)}
    </div>`;
  }

  protected override firstUpdated(): void {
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
      .value=${this.composing ? (this.inputElement?.value ?? '') : this.text}
      placeholder=${ifDefined(this.placeholder || (this.mask ? maskPlaceholder(this.mask, 0) : undefined))}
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
      @input=${this.handleInput}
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
        @input=${this.handleInput}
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
      <div
        class="field"
        part="field"
        ?data-invalid=${invalid}
        ?data-disabled=${this.blocked}
        ?data-readonly=${this.readonly}
      >
        ${this.prefixText ? html`<span class="affix" part="prefix-text">${this.prefixText}</span>` : nothing}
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
        ${this.suffixText ? html`<span class="affix" part="suffix-text">${this.suffixText}</span>` : nothing}
        <slot name="suffix"></slot>
      </div>
      <div id=${`${id}-error`} class="error" part="error" role="alert">
        ${message ? html`<span aria-hidden="true">⚠ </span>${message}` : nothing}
      </div>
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
