import { css, html, nothing, type PropertyValues } from 'lit';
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
 * A single line native text field with label, helper text, validation and
 * native form participation. A `value` assigned before the first render makes
 * the field controlled; otherwise `defaultValue` seeds an uncontrolled field.
 * @tag war-text-box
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
    hostLabel: { attribute: 'aria-label' },
    hostLabelledBy: { attribute: 'aria-labelledby' },
    hostDescribedBy: { attribute: 'aria-describedby' },
    hostInvalid: { attribute: 'aria-invalid' },
    showErrors: { state: true },
    formDisabled: { state: true },
  };

  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: inline-block;
        min-inline-size: 0;
      }
      :host([theme='light']) {
        color-scheme: light;
      }
      :host([theme='dark']) {
        color-scheme: dark;
      }
      .root {
        display: grid;
        gap: var(--war-space-xs, 4px);
      }
      label {
        unicode-bidi: isolate;
      }
      .hidden {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      .field {
        display: flex;
        align-items: center;
        gap: var(--war-space-xs, 4px);
        min-block-size: 2.5rem;
        padding-inline: var(--war-space-sm, 8px);
        background: var(--war-color-surface, Canvas);
        color: var(--war-color-on-surface, CanvasText);
        border: 1px solid var(--war-color-border, GrayText);
        border-radius: var(--war-radius-sm, 4px);
      }
      .field:focus-within {
        outline: var(--war-focus-width, 2px) solid
          var(--war-color-focus-ring, Highlight);
        outline-offset: 2px;
      }
      .field[data-invalid] {
        border-color: var(--war-color-danger, Mark);
        border-width: 2px;
      }
      input {
        flex: 1;
        min-inline-size: 0;
        font: inherit;
        color: inherit;
        background: transparent;
        border: 0;
        outline: 0;
      }
      input::placeholder,
      .helper {
        color: var(--war-color-on-surface-muted, GrayText);
        opacity: 1;
      }
      input:disabled {
        cursor: not-allowed;
      }
      .field[data-disabled] {
        opacity: 0.6;
      }
      .affix {
        color: var(--war-color-on-surface-muted, GrayText);
        white-space: nowrap;
      }
      .optional,
      .counter {
        color: var(--war-color-on-surface-muted, GrayText);
        font-size: var(--war-font-size-sm, 0.875rem);
      }
      .counter {
        text-align: end;
      }
      .counter[data-state='warning'] {
        color: var(--war-color-warning, Mark);
      }
      .counter[data-state='over'] {
        color: var(--war-color-danger, Mark);
        font-weight: 600;
      }
      .action {
        font: inherit;
        color: inherit;
        background: transparent;
        border: 0;
        min-inline-size: 1.5rem;
        min-block-size: 1.5rem;
        cursor: pointer;
        border-radius: var(--war-radius-sm, 4px);
      }
      .action:focus-visible {
        outline: var(--war-focus-width, 2px) solid
          var(--war-color-focus-ring, Highlight);
      }
      .spinner {
        inline-size: 1em;
        block-size: 1em;
        border: 2px solid var(--war-color-border, GrayText);
        border-top-color: var(--war-color-focus-ring, Highlight);
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
      }
      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .spinner {
          animation-duration: 3s;
        }
      }
      :host([full-width]) {
        display: block;
      }
      :host([variant='filled']) .field {
        background: var(--war-color-surface-muted, ButtonFace);
        border-color: transparent;
      }
      :host([variant='underlined']) .field,
      :host([variant='borderless']) .field {
        border-color: transparent;
        border-radius: 0;
      }
      :host([variant='underlined']) .field {
        border-block-end: 2px solid var(--war-color-border, GrayText);
      }
      :host([size='xs']) .field {
        min-block-size: 1.5rem;
        font-size: 0.75rem;
      }
      :host([size='sm']) .field {
        min-block-size: 2rem;
        font-size: 0.875rem;
      }
      :host([size='lg']) .field {
        min-block-size: 3rem;
        font-size: 1.125rem;
      }
      :host([size='xl']) .field {
        min-block-size: 3.5rem;
        font-size: 1.25rem;
      }
      .helper,
      .error {
        font-size: var(--war-font-size-sm, 0.875rem);
      }
      .error {
        color: var(--war-color-danger, CanvasText);
      }
    `,
  ];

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
  declare labelPlacement: 'top' | 'hidden';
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
  declare theme: 'light' | 'dark' | 'auto';
  declare private hostLabel: string | null;
  declare private hostLabelledBy: string | null;
  declare private hostDescribedBy: string | null;
  declare private hostInvalid: string | null;
  declare private showErrors: boolean;
  declare private formDisabled: boolean;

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
    this.showErrors = false;
    this.formDisabled = false;
    // A form submission attempt reveals the message of every invalid field.
    this.addEventListener('invalid', () => {
      this.showErrors = true;
    });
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
    return this.renderRoot?.querySelector('input') ?? null;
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
    this.internals.setFormValue(
      this.blocked ? null : this.unmask ? this.rawValue : this.text,
    );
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

  private readonly handleKey = (event: KeyboardEvent): void => {
    if (event.key !== 'Enter' || event.isComposing || this.composing) return;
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
      if (!this.assigned) this.text = this.defaultValue ?? '';
      this.committed = this.text;
    }
    if (changed.has('type') && !types.includes(this.type))
      warn(`unsupported type "${this.type}", using "text".`);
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

  protected override updated(): void {
    this.sync();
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
    return html`<div class="root">
      ${
        this.label
          ? html`<label
              id=${`${id}-label`}
              part="label"
              class=${hidden ? 'hidden' : ''}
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
            >`
          : nothing
      }
      <div
        class="field"
        part="field"
        ?data-invalid=${invalid}
        ?data-disabled=${this.blocked}
      >
        ${this.prefixText ? html`<span class="affix" part="prefix-text">${this.prefixText}</span>` : nothing}
        <slot name="prefix"></slot>
        <input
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
        />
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
