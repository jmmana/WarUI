import { css, html, nothing, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';

export interface WarNumericChangeDetail {
  value: number | null;
}

/**
 * A text field that holds a number or null, exposed as a spin button.
 * @tag war-numeric-text-box
 * @fires war-change - The committed value changed.
 * @csspart label - Field label.
 * @csspart input - Native field.
 * @csspart description - Helper text.
 */
export class WarNumericTextBox extends WarElement {
  static readonly formAssociated = true;

  static override shadowRootOptions: ShadowRootInit = {
    ...WarElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static override properties = {
    name: { reflect: true },
    value: {
      converter: (text: string | null) =>
        text === null || text.trim() === '' ? null : Number(text),
    },
    min: { type: Number },
    max: { type: Number },
    step: { type: Number },
    integer: { type: Boolean },
    label: {},
    description: {},
    accessibleName: { attribute: 'aria-label' },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    plaintext: { type: Boolean, reflect: true },
    clamp: { converter: (text: string | null) => text !== 'false' },
    allowNegative: {
      attribute: 'allow-negative',
      converter: (text: string | null) => text !== 'false',
    },
    decimals: { type: Number },
    roundingMode: { attribute: 'rounding-mode' },
    allowedValues: { attribute: false },
    defaultValue: {
      attribute: 'default-value',
      converter: (text: string | null) =>
        text === null || text.trim() === '' ? null : Number(text),
    },
    wheel: { type: Boolean },
    showSpinners: { type: Boolean, attribute: 'show-spinners' },
    clearable: { type: Boolean },
    locale: {},
    format: {},
    currency: {},
    currencyDisplay: { attribute: 'currency-display' },
    unit: {},
    unitDisplay: { attribute: 'unit-display' },
    notation: {},
    numberingSystem: { attribute: 'numbering-system' },
    prefix: {},
    suffix: {},
    parser: { attribute: false },
    formatter: { attribute: false },
    filterKeys: { type: Boolean, attribute: 'filter-keys' },
    liveUpdate: { type: Boolean, attribute: 'live-update' },
    debounce: { type: Number },
    selectOnFocus: { type: Boolean, attribute: 'select-on-focus' },
    shortcuts: { type: Boolean },
    inputMode: { attribute: 'inputmode' },
    enterKeyHint: { attribute: 'enterkeyhint' },
    placeholder: {},
    required: { type: Boolean, reflect: true },
    validators: { attribute: false },
    warnAbove: { type: Number, attribute: 'warn-above' },
    warnBelow: { type: Number, attribute: 'warn-below' },
    hint: {},
    error: {},
    messages: { attribute: false },
    size: { reflect: true },
    align: { reflect: true },
    tabularNums: { type: Boolean, attribute: 'tabular-nums', reflect: true },
    draft: { state: true },
    focused: { state: true },
    notice: { state: true },
    badInput: { state: true },
    dirty: { type: Boolean, reflect: true },
    touched: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    warning: { type: Boolean, reflect: true },
  };

  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: inline-block;
      }
      label {
        display: block;
      }
      input {
        font: inherit;
        color: inherit;
        background: var(--war-color-surface, Canvas);
        border: 1px solid var(--war-color-border, GrayText);
        border-radius: var(--war-radius-sm, 4px);
        padding: 0.4em 0.55em;
        inline-size: 100%;
        min-block-size: 44px;
      }
      input:disabled {
        opacity: 0.6;
      }
      :host([size='sm']) input {
        min-block-size: 32px;
        font-size: 0.875em;
      }
      :host([size='lg']) input {
        min-block-size: 56px;
        font-size: 1.2em;
      }
      :host([align='center']) input {
        text-align: center;
      }
      :host([align='end']) input {
        text-align: end;
      }
      :host([tabular-nums]) input {
        font-variant-numeric: tabular-nums;
      }
      :host([invalid]) input {
        border-color: var(--war-color-danger, currentColor);
      }
      :host([warning]) input {
        border-color: var(--war-color-warning, currentColor);
      }
      .row {
        display: flex;
        align-items: stretch;
        gap: 0.25em;
      }
      .row button {
        font: inherit;
        color: inherit;
        background: var(--war-color-surface, Canvas);
        border: 1px solid var(--war-color-border, GrayText);
        border-radius: var(--war-radius-sm, 4px);
        min-inline-size: 32px;
        cursor: pointer;
      }
      .note {
        font-size: 0.85em;
      }
      .note.error {
        color: var(--war-color-danger, currentColor);
      }
      .note.warning {
        color: var(--war-color-warning, currentColor);
      }
      .live {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
      :host([plaintext]) input {
        border-color: transparent;
        background: transparent;
        padding-inline: 0;
      }
    `,
  ];

  /** Key used in native form submission. */
  declare name: string;
  declare value: number | null;
  declare min: number | undefined;
  declare max: number | undefined;
  declare step: number;
  declare integer: boolean;
  declare label: string;
  declare description: string;
  declare accessibleName: string;
  declare disabled: boolean;
  declare readonly: boolean;
  declare plaintext: boolean;
  declare clamp: boolean;
  declare allowNegative: boolean;
  declare decimals: number | undefined;
  declare roundingMode: 'round' | 'floor' | 'ceil' | 'trunc';
  declare allowedValues: number[] | undefined;
  declare defaultValue: number | null;
  declare wheel: boolean;
  declare showSpinners: boolean;
  declare clearable: boolean;
  declare locale: string;
  declare format: '' | 'decimal' | 'currency' | 'percent' | 'unit';
  declare currency: string;
  declare currencyDisplay: 'symbol' | 'code' | 'name' | 'narrowSymbol';
  declare unit: string;
  declare unitDisplay: 'short' | 'long' | 'narrow';
  declare notation: '' | 'standard' | 'compact' | 'scientific';
  declare numberingSystem: string;
  declare prefix: string;
  declare suffix: string;
  declare parser: ((text: string) => number | null) | undefined;
  declare formatter: ((value: number) => string) | undefined;
  declare filterKeys: boolean;
  declare liveUpdate: boolean;
  declare debounce: number;
  declare selectOnFocus: boolean;
  declare shortcuts: boolean;
  declare inputMode: string;
  declare enterKeyHint: string;
  declare placeholder: string;
  declare required: boolean;
  declare validators: ((value: number | null) => string | null)[] | undefined;
  declare warnAbove: number | undefined;
  declare warnBelow: number | undefined;
  declare hint: string;
  declare error: string;
  declare messages: Record<string, string> | undefined;
  declare size: 'sm' | 'md' | 'lg';
  declare align: 'start' | 'center' | 'end';
  declare tabularNums: boolean;
  declare dirty: boolean;
  declare touched: boolean;
  declare invalid: boolean;
  declare warning: boolean;
  declare private draft: string | null;
  declare private focused: boolean;
  declare private notice: string;
  declare private badInput: boolean;

  private readonly internals: ElementInternals | undefined =
    this.attachInternals?.();
  private initialValue: number | null = null;
  private formDisabled = false;
  private keepDraft = false;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private past: (number | null)[] = [];
  private future: (number | null)[] = [];

  constructor() {
    super();
    this.name = '';
    this.value = null;
    this.step = 1;
    this.integer = false;
    this.label = '';
    this.description = '';
    this.accessibleName = '';
    this.disabled = false;
    this.readonly = false;
    this.plaintext = false;
    this.draft = null;
    this.clamp = true;
    this.allowNegative = true;
    this.roundingMode = 'round';
    this.defaultValue = null;
    this.wheel = false;
    this.showSpinners = false;
    this.clearable = false;
    this.locale = '';
    this.format = '';
    this.currency = 'USD';
    this.currencyDisplay = 'symbol';
    this.unit = '';
    this.unitDisplay = 'short';
    this.notation = '';
    this.numberingSystem = '';
    this.prefix = '';
    this.suffix = '';
    this.filterKeys = false;
    this.liveUpdate = false;
    this.debounce = 0;
    this.selectOnFocus = false;
    this.shortcuts = false;
    this.inputMode = '';
    this.enterKeyHint = '';
    this.placeholder = '';
    this.required = false;
    this.hint = '';
    this.error = '';
    this.size = 'md';
    this.align = 'start';
    this.tabularNums = false;
    this.focused = false;
    this.notice = '';
    this.badInput = false;
    this.dirty = false;
    this.touched = false;
    this.invalid = false;
    this.warning = false;
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (typeof this.value !== 'number' || !Number.isFinite(this.value))
      this.value = null;
    if (changed.has('value') && !this.keepDraft) this.draft = null;
    this.keepDraft = false;
    const message = this.validationMessage();
    this.invalid = message !== '';
    this.warning = !this.invalid && this.warningMessage() !== '';
    this.dirty = this.value !== this.initialValue;
  }

  protected override firstUpdated(): void {
    if (this.value === null && this.defaultValue !== null)
      this.value = this.defaultValue;
    this.initialValue = this.value;
    this.dirty = false;
  }

  override focus(options?: FocusOptions): void {
    this.shadowRoot?.querySelector('input')?.focus(options);
  }

  protected override updated(): void {
    this.syncForm();
    this.internals?.setValidity?.(
      this.invalid ? { customError: true } : {},
      this.validationMessage() || undefined,
    );
  }

  override disconnectedCallback(): void {
    clearTimeout(this.timer);
    super.disconnectedCallback();
  }

  private text(key: string, fallback: string): string {
    return this.messages?.[key] ?? fallback;
  }

  /** Validity flags of the current value, in the shape of ValidityState. */
  get validity() {
    const value = this.value;
    return {
      valueMissing: this.required && value === null,
      badInput: this.badInput,
      rangeUnderflow:
        value !== null && typeof this.min === 'number' && value < this.min,
      rangeOverflow:
        value !== null && typeof this.max === 'number' && value > this.max,
      customError: this.customMessage() !== '',
    };
  }

  private customMessage(): string {
    if (this.error) return this.error;
    for (const validator of this.validators ?? []) {
      const result = validator(this.value);
      if (result) return result;
    }
    return '';
  }

  private validationMessage(): string {
    const v = this.validity;
    if (v.valueMissing) return this.text('required', 'A value is required.');
    if (v.badInput) return this.text('badInput', 'Enter a valid number.');
    if (v.rangeUnderflow)
      return this.text('rangeUnderflow', `Must be at least ${this.min}.`);
    if (v.rangeOverflow)
      return this.text('rangeOverflow', `Must be at most ${this.max}.`);
    return this.customMessage();
  }

  private warningMessage(): string {
    const value = this.value;
    if (value === null) return '';
    if (typeof this.warnAbove === 'number' && value > this.warnAbove)
      return this.text('warnAbove', `Above ${this.warnAbove}.`);
    if (typeof this.warnBelow === 'number' && value < this.warnBelow)
      return this.text('warnBelow', `Below ${this.warnBelow}.`);
    return '';
  }

  /** Runs validation and returns whether the value is valid. */
  validate(): boolean {
    this.requestUpdate();
    return this.validationMessage() === '';
  }

  /** Message of the first failing check, or an empty string. */
  get validationText(): string {
    return this.validationMessage();
  }

  private syncForm(): void {
    const off = this.disabled || this.formDisabled || this.value === null;
    this.internals?.setFormValue?.(off ? null : String(this.value));
  }

  formResetCallback(): void {
    this.draft = null;
    this.value = this.initialValue;
    this.requestUpdate();
  }

  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
    this.requestUpdate();
  }

  private separators(): { decimal: string; group: string } {
    try {
      const parts = new Intl.NumberFormat(this.locale || undefined, {
        useGrouping: true,
      }).formatToParts(11111.1);
      return {
        decimal: parts.find((part) => part.type === 'decimal')?.value ?? '.',
        group: parts.find((part) => part.type === 'group')?.value ?? ',',
      };
    } catch {
      return { decimal: '.', group: ',' };
    }
  }

  private round(value: number): number {
    const places =
      typeof this.decimals === 'number'
        ? this.decimals
        : this.integer
          ? 0
          : undefined;
    if (places === undefined) return value;
    const factor = 10 ** places;
    const scaled = Number((value * factor).toPrecision(15));
    const mode = {
      round: Math.round,
      floor: Math.floor,
      ceil: Math.ceil,
      trunc: Math.trunc,
    }[this.roundingMode];
    return (mode ?? Math.round)(scaled) / factor;
  }

  private limit(value: number): number {
    let next = this.round(value);
    if (!this.allowNegative && next < 0) next = Math.abs(next);
    const allowed = this.allowedValues;
    if (allowed && allowed.length > 0)
      next = allowed.reduce((best, item) =>
        Math.abs(item - next) < Math.abs(best - next) ? item : best,
      );
    if (this.clamp) {
      if (typeof this.min === 'number') next = Math.max(this.min, next);
      if (typeof this.max === 'number') next = Math.min(this.max, next);
    }
    return next;
  }

  /** Reads typed text into a number using the locale; null when it is not a number. */
  parse(input: string): number | null {
    if (this.parser) return this.parser(input);
    let text = input.trim();
    if (this.prefix && text.startsWith(this.prefix))
      text = text.slice(this.prefix.length);
    if (this.suffix && text.endsWith(this.suffix))
      text = text.slice(0, -this.suffix.length);
    text = text.replace(/[\u0660-\u0669]/g, (d) =>
      String(d.charCodeAt(0) - 0x660),
    );
    text = text.replace(/[\u06f0-\u06f9]/g, (d) =>
      String(d.charCodeAt(0) - 0x6f0),
    );
    text = text.replace(/\u2212/g, '-');
    if (this.numberingSystem) {
      try {
        const digits = new Intl.NumberFormat(
          `en-u-nu-${this.numberingSystem}`,
          {
            useGrouping: false,
          },
        );
        for (let n = 0; n < 10; n++)
          text = text.split(digits.format(n)).join(String(n));
      } catch {
        // Unknown numbering system: the text is parsed as typed.
      }
    }
    let factor = 1;
    if (this.shortcuts) {
      const match = /^(.*?)([kmb])$/i.exec(text);
      if (match?.[1] && match[2]) {
        factor = { k: 1e3, m: 1e6, b: 1e9 }[match[2].toLowerCase()] ?? 1;
        text = match[1].trim();
      }
    }
    text = text.replace(/[%\p{Sc}\s\u00a0\u202f\p{L}]/gu, '');
    if (!text) return null;
    const { decimal, group } = this.separators();
    const hasDot = text.includes('.');
    const hasComma = text.includes(',');
    if (hasDot && hasComma) {
      const last = Math.max(text.lastIndexOf('.'), text.lastIndexOf(','));
      const point = text[last] ?? '.';
      text = text.split(point === '.' ? ',' : '.').join('');
      text = text.replace(point, '.');
    } else if (hasDot || hasComma) {
      const mark = hasDot ? '.' : ',';
      const count = text.split(mark).length - 1;
      if (count > 1 || (mark === group && this.locale && mark !== decimal))
        text = text.split(mark).join('');
      else text = text.replace(mark, '.');
    }
    if (!this.allowNegative) text = text.replace(/^-/, '');
    if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(text)) return null;
    let parsed = Number(text) * factor;
    if (this.format === 'percent') parsed /= 100;
    return Number(parsed.toPrecision(15));
  }

  private editText(value: number | null): string {
    if (value === null) return '';
    const shown =
      this.format === 'percent' ? Number((value * 100).toPrecision(15)) : value;
    const text = String(shown);
    return this.locale ? text.replace('.', this.separators().decimal) : text;
  }

  /** Formats a number the way the field shows it when it is not focused. */
  display(value: number | null): string {
    if (value === null) return '';
    if (this.formatter) return this.formatter(value);
    const styled =
      this.format || this.locale || this.notation || this.numberingSystem;
    let text = String(value);
    if (styled) {
      try {
        const style = this.format || 'decimal';
        const digits =
          typeof this.decimals === 'number'
            ? {
                minimumFractionDigits: this.decimals,
                maximumFractionDigits: this.decimals,
              }
            : this.format === 'currency'
              ? {}
              : { maximumFractionDigits: 20 };
        text = new Intl.NumberFormat(this.locale || undefined, {
          style,
          ...(style === 'currency'
            ? { currency: this.currency, currencyDisplay: this.currencyDisplay }
            : {}),
          ...(style === 'unit'
            ? { unit: this.unit, unitDisplay: this.unitDisplay }
            : {}),
          ...(this.notation ? { notation: this.notation } : {}),
          ...(this.numberingSystem
            ? { numberingSystem: this.numberingSystem }
            : {}),
          ...digits,
        }).format(value);
      } catch {
        text = String(value);
      }
    } else if (typeof this.decimals === 'number') {
      text = value.toFixed(this.decimals);
    }
    return `${this.prefix}${text}${this.suffix}`;
  }

  private change(value: number | null, history = true): void {
    this.draft = null;
    this.badInput = false;
    this.requestUpdate();
    if (value === this.value) return;
    if (history) {
      this.past.push(this.value);
      this.future = [];
    }
    this.value = value;
    this.syncForm();
    this.emit<WarNumericChangeDetail>('change', { value });
  }

  private commit(): void {
    if (this.draft === null || this.disabled || this.readonly) return;
    clearTimeout(this.timer);
    const text = this.draft.trim();
    if (!text) {
      this.change(null);
      this.emit<WarNumericChangeDetail>('commit', { value: this.value });
      return;
    }
    const parsed = this.parse(text);
    if (parsed === null || !Number.isFinite(parsed)) {
      this.draft = null;
      this.badInput = true;
      this.requestUpdate();
    } else {
      const next = this.limit(parsed);
      if (next !== parsed)
        this.notice = this.text('corrected', `Adjusted to ${next}.`);
      this.change(next);
    }
    this.emit<WarNumericChangeDetail>('commit', { value: this.value });
  }

  /** Sets the value through the same correction rules as typing. */
  setValue(value: number | null): void {
    if (this.disabled || this.readonly) return;
    this.change(
      value === null || !Number.isFinite(value) ? null : this.limit(value),
    );
  }

  /** Empties the field. */
  clear(): void {
    if (this.disabled || this.readonly) return;
    this.change(null);
    this.focus();
  }

  /** Restores the initial value. */
  reset(): void {
    this.formResetCallback();
  }

  /** Reverts the last committed change. */
  undo(): void {
    if (!this.past.length) return;
    this.future.push(this.value);
    this.change(this.past.pop() ?? null, false);
  }

  /** Re-applies the last reverted change. */
  redo(): void {
    if (!this.future.length) return;
    this.past.push(this.value);
    this.change(this.future.pop() ?? null, false);
  }

  /** Moves the value by a number of steps; an empty field starts at zero. */
  stepBy(count: number): void {
    if (this.disabled || this.readonly || this.plaintext) return;
    this.commit();
    const step = this.step > 0 ? this.step : 1;
    const decimals = String(step).split('.')[1]?.length ?? 0;
    const current = this.value ?? 0;
    const places = Math.max(
      decimals,
      String(current).split('.')[1]?.length ?? 0,
    );
    const next = this.value === null ? 0 : current + count * step;
    this.change(this.limit(Number(next.toFixed(Math.min(places, 20)))));
  }

  private liveInput(text: string): void {
    this.emit<WarNumericChangeDetail>('input', { value: this.parse(text) });
    if (!this.liveUpdate) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      const parsed = this.parse(text);
      if (parsed === null || !Number.isFinite(parsed) || parsed === this.value)
        return;
      this.keepDraft = true;
      this.value = parsed;
      this.emit<WarNumericChangeDetail>('change', { value: parsed });
    }, this.debounce);
  }

  private readonly handleKey = (event: KeyboardEvent): void => {
    if (event.isComposing) return;
    if ((event.ctrlKey || event.metaKey) && !event.altKey) {
      const key = event.key.toLowerCase();
      if (key === 'z' || key === 'y') {
        event.preventDefault();
        if (key === 'y' || event.shiftKey) this.redo();
        else this.undo();
      }
      return;
    }
    if (event.altKey) return;
    if (this.filterKeys && event.key.length === 1) {
      const { decimal } = this.separators();
      const extra = this.shortcuts ? 'kmbKMB' : '';
      const allowed = `0123456789-+.,${decimal}${extra}%${this.prefix}${this.suffix} `;
      const point =
        (event.key === '.' || event.key === ',' || event.key === decimal) &&
        this.integer;
      if (!allowed.includes(event.key) || point) {
        event.preventDefault();
        this.notice = this.text('rejected', `"${event.key}" is not allowed.`);
        return;
      }
    }
    const steps: Record<string, number> = {
      ArrowUp: 1,
      ArrowDown: -1,
      PageUp: 10,
      PageDown: -10,
    };
    const count = steps[event.key];
    if (count) {
      event.preventDefault();
      this.stepBy(count);
    } else if (event.key === 'Enter') {
      this.commit();
      this.internals?.form?.requestSubmit();
    } else if (event.key === 'Escape') {
      this.draft = null;
      this.requestUpdate();
    } else if (event.key === 'Home' || event.key === 'End') {
      const bound = event.key === 'Home' ? this.min : this.max;
      if (typeof bound !== 'number' || this.disabled || this.readonly) return;
      event.preventDefault();
      this.change(bound);
    }
  };

  override render() {
    const text =
      this.draft ??
      (this.focused ? this.editText(this.value) : this.display(this.value));
    const message = this.validationMessage();
    const warn = this.warningMessage();
    const note = message || warn || this.hint;
    const noteKind = message ? 'error' : warn ? 'warning' : 'hint';
    const canEdit = !this.disabled && !this.readonly && !this.plaintext;
    const mode = this.inputMode || (this.integer ? 'numeric' : 'decimal');
    return html`
      ${this.label ? html`<label for="field" part="label">${this.label}</label>` : nothing}
      <div class="row" part="row">
        <input
          id="field"
          part="input"
          type="text"
          role="spinbutton"
          inputmode=${mode}
          enterkeyhint=${ifDefined(this.enterKeyHint || undefined)}
          placeholder=${ifDefined(this.placeholder || undefined)}
          autocomplete="off"
          .value=${live(text)}
          ?disabled=${this.disabled || this.formDisabled}
          ?readonly=${this.readonly || this.plaintext}
          ?required=${this.required}
          aria-label=${ifDefined(this.accessibleName || undefined)}
          aria-invalid=${ifDefined(message ? 'true' : undefined)}
          aria-describedby=${ifDefined(note || this.description ? 'description' : undefined)}
          aria-valuemin=${ifDefined(this.min)}
          aria-valuemax=${ifDefined(this.max)}
          aria-valuenow=${ifDefined(this.value ?? undefined)}
          aria-valuetext=${ifDefined(this.value === null ? undefined : this.display(this.value))}
          @input=${(event: Event) => {
            // Native input events stay internal; consumers read war-change.
            this.badInput = false;
            this.notice = '';
            this.draft = (event.currentTarget as HTMLInputElement).value;
            this.liveInput(this.draft);
          }}
          @focus=${(event: FocusEvent) => {
            this.focused = true;
            if (this.selectOnFocus) {
              const field = event.currentTarget as HTMLInputElement;
              setTimeout(() => field.select(), 0);
            }
          }}
          @blur=${() => {
            this.commit();
            this.focused = false;
            this.touched = true;
          }}
          @wheel=${(event: WheelEvent) => {
            if (!this.wheel || !this.focused || !canEdit) return;
            event.preventDefault();
            this.stepBy(event.deltaY < 0 ? 1 : -1);
          }}
          @keydown=${this.handleKey}
        />
        ${
          this.clearable && canEdit && this.value !== null
            ? html`<button
                type="button"
                part="clear"
                tabindex="-1"
                aria-label=${this.text('clear', 'Clear')}
                @mousedown=${(e: Event) => e.preventDefault()}
                @click=${() => this.clear()}
              >
                &times;
              </button>`
            : nothing
        }
        ${
          this.showSpinners && canEdit
            ? html`<button
                  type="button"
                  part="spinner"
                  tabindex="-1"
                  aria-label=${this.text('decrease', 'Decrease')}
                  @mousedown=${(e: Event) => e.preventDefault()}
                  @click=${() => this.stepBy(-1)}
                >
                  &minus;</button
                ><button
                  type="button"
                  part="spinner"
                  tabindex="-1"
                  aria-label=${this.text('increase', 'Increase')}
                  @mousedown=${(e: Event) => e.preventDefault()}
                  @click=${() => this.stepBy(1)}
                >
                  +
                </button>`
            : nothing
        }
      </div>
      ${
        note || this.description
          ? html`<div
              id="description"
              part="description"
              class="note ${noteKind}"
              role=${message ? 'alert' : 'note'}
            >
              ${note || this.description}
            </div>`
          : nothing
      }
      <div class="live" role="status" aria-live="polite">${this.notice}</div>
    `;
  }
}

defineWarElement('numeric-text-box', WarNumericTextBox);
