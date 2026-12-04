import {
  css,
  html,
  nothing,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { live } from 'lit/directives/live.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { clamp, enumOr } from '../../base/variants.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import {
  PIN_AUTOCOMPLETE,
  PIN_BACKSPACE,
  PIN_CASES,
  PIN_TYPES,
  PIN_VARIANTS,
  filterText,
  parseGroups,
  placeChars,
  type PinRules,
} from './pin-input-model.js';

export type WarPinInputType = 'numeric' | 'alphanumeric' | 'custom';
export type WarPinInputCase = 'preserve' | 'upper' | 'lower';
export type WarPinInputVariant = 'boxes' | 'single';
export type WarPinInputBackspace = 'back' | 'stay';

/** Detail of `war-change` and `war-complete`; the only events that carry the code. */
export interface WarPinInputValueDetail {
  value: string;
}
/** Detail of `war-reject`; never contains the refused text. */
export interface WarPinInputRejectDetail {
  reason: 'charset';
}

const MIN_LENGTH = 1;
const MAX_LENGTH = 32;

/**
 * Form-associated one-time code and PIN entry.
 * @tag war-pin-input
 * @attr {number} length - Number of characters (1 to 32, default 6).
 * @attr {WarPinInputType} type - `numeric` (default), `alphanumeric` (ASCII) or `custom` (uses `charset`).
 * @attr {string} charset - Allowed characters for `type="custom"`.
 * @attr {WarPinInputCase} case - `preserve` (default), `upper` or `lower`.
 * @attr {string} exclude - Characters that are always refused, such as ambiguous `0O1Il`.
 * @attr {boolean} auto-advance - Move focus forward after each character (default true; `auto-advance="false"` disables).
 * @attr {WarPinInputBackspace} backspace - `back` (default) deletes and moves to the previous box; `stay` deletes in place.
 * @attr {boolean} overwrite - Typing in a filled box replaces it (default true; `overwrite="false"` inserts and shifts).
 * @attr {string} autocomplete - `one-time-code` (default) or `off`.
 * @attr {WarPinInputVariant} variant - `boxes` (default) or `single` field styled as boxes.
 * @attr {string} groups - Group sizes such as `3-3`; ignored unless they add up to `length`.
 * @attr {string} separator - Text between groups (default `-`).
 * @attr {string} mask - Masks entered characters; empty uses a bullet, any other text is the glyph (cell variant only; the single field uses the browser password mask).
 * @attr {boolean} revealable - With `mask`, shows a toggle that reveals the code.
 * @attr {boolean} revealed - Shows the real characters while masked.
 * @attr {string} label - Accessible name of the group (default "Verification code").
 * @attr {string} name - Form field name.
 * @attr {string} value - Initial code; partial codes are allowed, invalid ones are ignored.
 * @attr {boolean} required - The code must be complete.
 * @attr {boolean} disabled - Disables every box.
 * @attr {boolean} readonly - Shows the code without allowing edits.
 * @fires {CustomEvent<{value:string}>} war-change - The user changed the code.
 * @fires {CustomEvent<{value:string}>} war-complete - The user filled every box.
 * @fires {CustomEvent<{reason:'charset'}>} war-reject - Characters were refused; carries no text.
 * @csspart base - Group wrapper.
 * @csspart group - Boxes of one group.
 * @csspart cell - One input box (or the single field).
 * @csspart separator - Separator between groups.
 * @csspart toggle - Reveal toggle button.
 * @cssprop --war-pin-input-cell-size - Box width and height.
 * @cssprop --war-pin-input-gap - Space between boxes.
 */
export class WarPinInput extends WarElement {
  static readonly formAssociated = true;
  static override properties = {
    length: { type: Number, reflect: true },
    type: { reflect: true },
    charset: { reflect: true },
    letterCase: { attribute: 'case', reflect: true },
    exclude: { reflect: true },
    autoAdvance: {
      attribute: 'auto-advance',
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: unknown) => (value ? '' : 'false'),
      },
    },
    backspace: { reflect: true },
    overwrite: {
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: unknown) => (value ? '' : 'false'),
      },
    },
    autocomplete: { reflect: true },
    variant: { reflect: true },
    groups: { reflect: true },
    separator: { reflect: true },
    mask: { reflect: true },
    revealable: { type: Boolean, reflect: true },
    revealed: { type: Boolean, reflect: true },
    label: { reflect: true },
    name: { reflect: true },
    value: {},
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    disabledByForm: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        display: inline-block;
        --war-pin-input-cell-size: 2.75rem;
        --war-pin-input-gap: var(--war-space-xs);
      }
      [part='base'] {
        display: inline-flex;
        align-items: center;
        gap: calc(var(--war-pin-input-gap) * 2);
      }
      [part='group'] {
        display: inline-flex;
        gap: var(--war-pin-input-gap);
      }
      [part='separator'] {
        color: var(--war-color-on-surface);
      }
      [part='cell'] {
        inline-size: var(--war-pin-input-cell-size);
        block-size: var(--war-pin-input-cell-size);
        padding: 0;
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font: inherit;
        font-weight: var(--war-font-weight-semibold);
        text-align: center;
      }
      [part='cell'][disabled] {
        background: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
      }
      [part='cell'][data-single] {
        inline-size: calc(
          var(--war-pin-input-cell-size) * var(--war-pin-length)
        );
        letter-spacing: calc(var(--war-pin-input-cell-size) / 3);
        text-indent: calc(var(--war-pin-input-cell-size) / 3);
        background-image: repeating-linear-gradient(
          to right,
          transparent 0,
          transparent calc(var(--war-pin-input-cell-size) - 1px),
          var(--war-color-border) calc(var(--war-pin-input-cell-size) - 1px),
          var(--war-color-border) var(--war-pin-input-cell-size)
        );
      }
      [part='toggle'] {
        font: inherit;
        padding-inline: var(--war-space-xs);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        cursor: pointer;
      }
    `,
  ];

  declare length: number;
  declare type: 'numeric' | 'alphanumeric' | 'custom';
  declare charset: string;
  declare letterCase: 'preserve' | 'upper' | 'lower';
  declare exclude: string;
  declare autoAdvance: boolean;
  declare backspace: 'back' | 'stay';
  declare overwrite: boolean;
  declare autocomplete: 'one-time-code' | 'off';
  declare variant: 'boxes' | 'single';
  declare groups: string | undefined;
  declare separator: string;
  declare mask: string | undefined;
  declare revealable: boolean;
  declare revealed: boolean;
  declare label: string;
  declare name: string;
  declare value: string;
  declare required: boolean;
  declare disabled: boolean;
  declare readonly: boolean;
  declare private disabledByForm: boolean;

  private readonly localize = new LocalizeController(this);
  private readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;
  private composing = false;

  constructor() {
    super();
    this.length = 6;
    this.type = 'numeric';
    this.charset = '';
    this.letterCase = 'preserve';
    this.exclude = '';
    this.autoAdvance = true;
    this.backspace = 'back';
    this.overwrite = true;
    this.autocomplete = 'one-time-code';
    this.variant = 'boxes';
    this.separator = '-';
    this.revealable = false;
    this.revealed = false;
    this.label = '';
    this.name = '';
    this.value = '';
    this.required = false;
    this.disabled = false;
    this.readonly = false;
    this.disabledByForm = false;
  }

  get form(): HTMLFormElement | null {
    return this.internals?.form ?? this.closest('form');
  }

  /** Whether every box is filled. */
  get complete(): boolean {
    return this.chars.length === this.size;
  }

  formResetCallback(): void {
    this.value = this.getAttribute('value') ?? '';
  }

  formDisabledCallback(disabled: boolean): void {
    this.disabledByForm = disabled;
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    if (typeof state === 'string') this.value = state;
  }

  /** Focuses the first empty box (or the last one when complete). */
  override focus(options?: FocusOptions): void {
    this.cells[this.stop]?.focus(options);
  }

  /** Removes the whole code and focuses the first box. Does not emit events. */
  clear(): void {
    this.value = '';
    this.syncInputs();
    this.focus();
  }

  private get size(): number {
    const length = Number(this.length);
    return clamp(
      Number.isFinite(length) ? Math.trunc(length) : 6,
      MIN_LENGTH,
      MAX_LENGTH,
    );
  }

  private get rules(): PinRules {
    return {
      type: enumOr(this.type, PIN_TYPES, 'numeric'),
      charset: this.charset ?? '',
      letterCase: enumOr(this.letterCase, PIN_CASES, 'preserve'),
      exclude: this.exclude ?? '',
    };
  }

  private get chars(): string[] {
    return Array.from(this.value);
  }

  private get single(): boolean {
    return enumOr(this.variant, PIN_VARIANTS, 'boxes') === 'single';
  }

  private get glyph(): string | undefined {
    if (this.mask === undefined || this.mask === 'false') return undefined;
    return Array.from(this.mask)[0] ?? '•';
  }

  private get masked(): boolean {
    return this.glyph !== undefined && !this.revealed;
  }

  private get locked(): boolean {
    return this.disabled || this.disabledByForm || this.readonly;
  }

  /** Index of the single tab stop: the first empty box, or the last one. */
  private get stop(): number {
    return Math.min(this.chars.length, this.size - 1);
  }

  private get cells(): HTMLInputElement[] {
    return Array.from(
      this.renderRoot.querySelectorAll<HTMLInputElement>('[part=cell]'),
    );
  }

  private display(index: number): string {
    const char = this.chars[index] ?? '';
    return char && this.masked ? (this.glyph ?? char) : char;
  }

  private syncInputs(): void {
    if (this.single) {
      const input = this.cells[0];
      if (input) input.value = this.value;
      return;
    }
    this.cells.forEach((input, index) => {
      input.value = this.display(index);
    });
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    const rules = [
      'value',
      'length',
      'type',
      'charset',
      'letterCase',
      'exclude',
    ] as const;
    if (rules.some((key) => changed.has(key))) {
      const { chars, rejected } = filterText(
        String(this.value ?? ''),
        this.rules,
      );
      this.value = rejected ? '' : chars.slice(0, this.size).join('');
    }
    this.internals?.setFormValue(
      this.disabled || this.disabledByForm ? null : this.value,
    );
    if (this.required && this.chars.length < this.size) {
      this.internals?.setValidity(
        this.chars.length === 0 ? { valueMissing: true } : { tooShort: true },
        this.localize.message('pinIncomplete', { total: this.size }),
        this.cells[0],
      );
    } else this.internals?.setValidity({});
  }

  private focusCell(index: number): void {
    this.cells[clamp(index, 0, this.size - 1)]?.focus();
  }

  private commit(next: string[], focusIndex: number): void {
    const value = next.join('');
    if (value !== this.value) {
      const wasComplete = this.complete;
      this.value = value;
      this.emit<WarPinInputValueDetail>('change', { value });
      if (!wasComplete && this.complete)
        this.emit<WarPinInputValueDetail>('complete', { value });
    }
    this.syncInputs();
    this.focusCell(focusIndex);
  }

  private reject(): void {
    this.emit<WarPinInputRejectDetail>('reject', { reason: 'charset' });
  }

  /** Replaces the whole code with a pasted or autofilled text. */
  private setCode(text: string): void {
    const { chars, rejected } = filterText(text, this.rules);
    if (rejected) {
      this.reject();
      this.syncInputs();
      return;
    }
    const next = chars.slice(0, this.size);
    this.commit(next, Math.min(next.length, this.size - 1));
  }

  private typeAt(index: number, text: string): void {
    const { chars, rejected } = filterText(text, this.rules);
    if (rejected) this.reject();
    if (chars.length > 1) return this.setCode(text);
    if (chars.length === 0) return this.syncInputs();
    const at = Math.min(index, this.chars.length);
    const next = placeChars(this.chars, at, chars, this.overwrite, this.size);
    this.commit(next, this.autoAdvance ? at + 1 : at);
  }

  private removeAt(index: number, focusIndex: number): void {
    const next = this.chars;
    next.splice(index, 1);
    this.commit(next, focusIndex);
  }

  private readonly handleCellInput = (event: Event, index: number): void => {
    if (this.composing) return;
    const input = event.target as HTMLInputElement;
    if (this.locked) return this.syncInputs();
    const old = this.display(index);
    const raw = input.value;
    if (raw === '') return old ? this.removeAt(index, index) : undefined;
    let typed = raw;
    if (old && raw.length > old.length) {
      if (raw.startsWith(old)) typed = raw.slice(old.length);
      else if (raw.endsWith(old)) typed = raw.slice(0, raw.length - old.length);
    }
    this.typeAt(index, typed);
  };

  private readonly handleSingleInput = (event: Event): void => {
    if (this.composing) return;
    if (this.locked) return this.syncInputs();
    const { chars, rejected } = filterText(
      (event.target as HTMLInputElement).value,
      this.rules,
    );
    if (rejected) this.reject();
    this.commit(chars.slice(0, this.size), this.size - 1);
    this.syncInputs();
  };

  private readonly handleCompositionEnd = (
    event: Event,
    index: number,
  ): void => {
    this.composing = false;
    if (this.single) this.handleSingleInput(event);
    else this.handleCellInput(event, index);
  };

  private readonly handlePaste = (event: ClipboardEvent): void => {
    event.preventDefault();
    if (this.locked) return;
    this.setCode(event.clipboardData?.getData('text') ?? '');
  };

  private readonly handleFocus = (event: FocusEvent, index: number): void => {
    if (this.single) return;
    if (index > this.stop) return this.focusCell(this.stop);
    (event.target as HTMLInputElement).select();
  };

  private readonly handleKeydown = (
    event: KeyboardEvent,
    index: number,
  ): void => {
    if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey)
      return;
    const rtl = this.localize.direction === 'rtl';
    const last = this.stop;
    const move = (target: number): void => {
      event.preventDefault();
      this.focusCell(Math.min(target, last));
    };
    if (event.key === 'Home' && !this.single) return move(0);
    if (event.key === 'End' && !this.single) return move(last);
    if (this.single) return;
    if (event.key === 'ArrowLeft') return move(index + (rtl ? 1 : -1));
    if (event.key === 'ArrowRight') return move(index + (rtl ? -1 : 1));
    if (event.key !== 'Backspace' && event.key !== 'Delete') return;
    event.preventDefault();
    if (this.locked) return;
    const length = this.chars.length;
    if (event.key === 'Delete') {
      if (index < length) this.removeAt(index, index);
    } else if (index < length) {
      this.removeAt(
        index,
        enumOr(this.backspace, PIN_BACKSPACE, 'back') === 'stay'
          ? index
          : Math.max(index - 1, 0),
      );
    } else if (length > 0) this.removeAt(length - 1, length - 1);
  };

  private cellLabel(index: number): string {
    const key = this.rules.type === 'numeric' ? 'pinDigit' : 'pinCharacter';
    return this.localize.message(key, { n: index + 1, total: this.size });
  }

  private renderCell(index: number) {
    const numeric = this.rules.type === 'numeric';
    return html`<input
      part="cell"
      type="text"
      inputmode=${numeric ? 'numeric' : 'text'}
      pattern=${numeric ? '[0-9]*' : '.*'}
      autocomplete=${enumOr(this.autocomplete, PIN_AUTOCOMPLETE, 'one-time-code')}
      autocapitalize="off"
      autocorrect="off"
      spellcheck="false"
      aria-label=${this.cellLabel(index)}
      aria-required=${this.required ? 'true' : 'false'}
      tabindex=${index === this.stop ? 0 : -1}
      ?disabled=${this.disabled || this.disabledByForm}
      ?readonly=${this.readonly}
      .value=${live(this.display(index))}
      @input=${(event: Event) => this.handleCellInput(event, index)}
      @keydown=${(event: KeyboardEvent) => this.handleKeydown(event, index)}
      @focus=${(event: FocusEvent) => this.handleFocus(event, index)}
      @paste=${this.handlePaste}
      @compositionstart=${() => (this.composing = true)}
      @compositionend=${(event: Event) => this.handleCompositionEnd(event, index)}
    />`;
  }

  private renderBoxes() {
    const sizes = parseGroups(this.groups, this.size) ?? [this.size];
    let index = 0;
    return sizes.map((size, group) => {
      const cells = Array.from({ length: size }, () =>
        this.renderCell(index++),
      );
      return html`${
          group > 0
            ? html`<span part="separator" aria-hidden="true"
                >${this.separator}</span
              >`
            : nothing
        }<span part="group">${cells}</span>`;
    });
  }

  private renderSingle() {
    const numeric = this.rules.type === 'numeric';
    return html`<input
      part="cell"
      data-single
      type=${this.masked ? 'password' : 'text'}
      inputmode=${numeric ? 'numeric' : 'text'}
      pattern=${numeric ? '[0-9]*' : '.*'}
      maxlength=${this.size}
      autocomplete=${enumOr(this.autocomplete, PIN_AUTOCOMPLETE, 'one-time-code')}
      autocapitalize="off"
      autocorrect="off"
      spellcheck="false"
      aria-label=${this.label.trim() || this.localize.message('pinCode')}
      aria-required=${this.required ? 'true' : 'false'}
      style=${`--war-pin-length: ${this.size}`}
      ?disabled=${this.disabled || this.disabledByForm}
      ?readonly=${this.readonly}
      .value=${live(this.value)}
      @input=${this.handleSingleInput}
      @paste=${this.handlePaste}
      @compositionstart=${() => (this.composing = true)}
      @compositionend=${(event: Event) => this.handleCompositionEnd(event, 0)}
    />`;
  }

  override render() {
    const toggle =
      this.glyph !== undefined && this.revealable
        ? html`<button
            part="toggle"
            type="button"
            aria-pressed=${String(this.revealed)}
            ?disabled=${this.disabled || this.disabledByForm}
            @click=${() => (this.revealed = !this.revealed)}
          >
            ${this.localize.message('pinReveal')}
          </button>`
        : nothing;
    return html`<div
      part="base"
      role="group"
      aria-label=${this.label.trim() || this.localize.message('pinCode')}
    >
      ${this.single ? this.renderSingle() : this.renderBoxes()}${toggle}
    </div>`;
  }
}

defineWarElement('pin-input', WarPinInput);
