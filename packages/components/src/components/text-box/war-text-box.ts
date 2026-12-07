import { css, html, nothing, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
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
    const flags = {
      valueMissing: this.required && !this.text,
      typeMismatch: Boolean(native?.typeMismatch),
      patternMismatch: Boolean(native?.patternMismatch),
      tooShort: length > 0 && length < (this.minLength ?? 0),
      tooLong: length > (this.maxLength ?? Infinity),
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
    this.internals.setFormValue(this.blocked ? null : this.text);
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
    const value = input.value;
    const changed = value !== this.text;
    this.text = value;
    this.sync();
    this.requestUpdate();
    this.emit<WarTextBoxValueDetail>('input', { value });
    if (this.composing || !changed) return;
    this.emit<WarTextBoxValueDetail>('value-change', { value });
    this.revertUnlessAccepted();
  }

  private commit(): void {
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
    // Native implicit submission does not cross the shadow root.
    queueMicrotask(() => {
      if (!event.defaultPrevented && !this.blocked) this.form?.requestSubmit();
    });
  };

  private readonly handleBlur = (): void => {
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
        <slot name="prefix"></slot>
        <input
          id=${id}
          part="input"
          type=${this.inputType}
          .value=${this.composing ? (this.inputElement?.value ?? '') : this.text}
          placeholder=${ifDefined(this.placeholder || undefined)}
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
        <slot name="suffix"></slot>
      </div>
      <div id=${`${id}-error`} class="error" part="error" role="alert">
        ${message ? html`<span aria-hidden="true">⚠ </span>${message}` : nothing}
      </div>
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
