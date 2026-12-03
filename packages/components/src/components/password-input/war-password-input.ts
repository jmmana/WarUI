import { css, html, nothing, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';

export interface WarPasswordVisibilityDetail {
  visible: boolean;
}

/**
 * A native password field with optional visibility and entry controls.
 * @tag war-password-input
 * @slot toggle - Decorative content for the visibility button.
 * @fires war-input - The native field value changed. Read the value property as needed.
 * @fires war-visibility-change - Visibility changed through a field interaction.
 * @csspart input - Native password field.
 * @csspart visibility-button - Visibility control.
 * @csspart clear-button - Clear control.
 * @csspart caps-lock-warning - Caps Lock status.
 */
export class WarPasswordInput extends WarElement {
  static override properties = {
    value: { attribute: false },
    label: {},
    autocomplete: {},
    revealable: { type: Boolean },
    visible: { type: Boolean },
    revealMode: { attribute: 'reveal-mode' },
    autoHide: { type: Number, attribute: 'auto-hide' },
    showLastChar: { type: Number, attribute: 'show-last-char' },
    maskChar: { attribute: 'mask-char' },
    showLabel: { attribute: 'show-label' },
    hideLabel: { attribute: 'hide-label' },
    revealOnFocus: { type: Boolean, attribute: 'reveal-on-focus' },
    revealShortcut: { attribute: 'reveal-shortcut' },
    allowCopy: { type: Boolean, attribute: 'allow-copy' },
    clearable: { type: Boolean },
    capsLockWarning: { type: Boolean, attribute: 'caps-lock-warning' },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    reason: {},
    capsLock: { state: true },
    lastCharacter: { state: true },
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
      .controls {
        display: flex;
        align-items: center;
        gap: var(--war-space-xs, 4px);
      }
      .field {
        position: relative;
        min-inline-size: 0;
      }
      input,
      button {
        font: inherit;
        color: inherit;
        background: var(--war-color-surface, Canvas);
        border: 1px solid var(--war-color-border, GrayText);
        border-radius: var(--war-radius-sm, 4px);
        padding: 0.4em 0.55em;
      }
      input {
        inline-size: 100%;
      }
      button {
        min-block-size: 44px;
        min-inline-size: 44px;
      }
      .field[data-mask] input {
        color: transparent;
        caret-color: var(--war-color-on-surface, CanvasText);
      }
      .mask {
        position: absolute;
        display: flex;
        align-items: center;
        inset: 1px;
        padding-inline: 0.55em;
        overflow: hidden;
        pointer-events: none;
        white-space: pre;
      }
      .mask span {
        flex: none;
        inline-size: 1ch;
        text-align: center;
        overflow: hidden;
      }
      @media (forced-colors: active) {
        .field[data-mask] input {
          forced-color-adjust: none;
          background: Canvas;
          caret-color: CanvasText;
        }
        .mask {
          color: CanvasText;
        }
      }
    `,
  ];

  declare value: string;
  declare label: string;
  declare autocomplete: string;
  declare revealable: boolean;
  declare visible: boolean;
  declare revealMode: 'toggle' | 'hold';
  declare autoHide: number;
  declare showLastChar: number;
  declare maskChar: string;
  declare showLabel: string;
  declare hideLabel: string;
  declare revealOnFocus: boolean;
  declare revealShortcut: string;
  declare allowCopy: boolean;
  declare clearable: boolean;
  declare capsLockWarning: boolean;
  declare disabled: boolean;
  declare readonly: boolean;
  declare reason: string;
  declare private capsLock: boolean;
  declare private lastCharacter: string;

  private readonly localize = new LocalizeController(this);
  private hideTimer?: ReturnType<typeof setTimeout>;
  private characterTimer?: ReturnType<typeof setTimeout>;
  private touch = false;
  private capsDismissed = false;
  private restoringFocus = false;

  constructor() {
    super();
    this.value = '';
    this.label = '';
    this.autocomplete = 'current-password';
    this.revealable = false;
    this.visible = false;
    this.revealMode = 'toggle';
    this.autoHide = 0;
    this.showLastChar = 0;
    this.maskChar = '';
    this.showLabel = '';
    this.hideLabel = '';
    this.revealOnFocus = false;
    this.revealShortcut = '';
    this.allowCopy = false;
    this.clearable = false;
    this.capsLockWarning = false;
    this.disabled = false;
    this.readonly = false;
    this.reason = '';
    this.capsLock = false;
    this.lastCharacter = '';
  }

  get type(): 'password' | 'text' {
    return this.visible && !this.disabled && !this.readonly
      ? 'text'
      : 'password';
  }

  override focus(options?: FocusOptions): void {
    this.renderRoot.querySelector('input')?.focus(options);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.visible = false;
    this.resetPreview();
    clearTimeout(this.hideTimer);
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (typeof this.value !== 'string') this.value = '';
    if (this.disabled || this.readonly) {
      this.visible = false;
      this.capsLock = false;
      this.resetPreview();
    }
    if (changed.has('visible') || changed.has('autoHide')) {
      clearTimeout(this.hideTimer);
      if (this.visible && Number.isFinite(this.autoHide) && this.autoHide > 0) {
        this.hideTimer = setTimeout(
          () => this.setVisibility(false),
          this.autoHide,
        );
      }
    }
  }

  private setVisibility(visible: boolean): void {
    if (
      this.visible === visible ||
      (visible && (this.disabled || this.readonly))
    )
      return;
    this.resetPreview();
    this.visible = visible;
    this.emit<WarPasswordVisibilityDetail>('visibility-change', { visible });
  }

  private resetPreview(): void {
    clearTimeout(this.characterTimer);
    this.lastCharacter = '';
  }

  private readonly handleInput = (event: InputEvent): void => {
    if (this.disabled || this.readonly) return;
    const input = event.currentTarget as HTMLInputElement;
    const previous = this.value;
    this.value = input.value;
    this.resetPreview();
    if (
      this.touch &&
      this.type === 'password' &&
      Number.isFinite(this.showLastChar) &&
      this.showLastChar > 0 &&
      event.inputType === 'insertText' &&
      !event.isComposing &&
      event.data &&
      [...event.data].length === 1 &&
      this.value === previous + event.data &&
      input.selectionStart === input.value.length
    ) {
      this.lastCharacter = event.data;
      this.characterTimer = setTimeout(
        () => this.resetPreview(),
        this.showLastChar,
      );
    }
    this.emit('input', null);
  };

  private readonly handleFieldKey = (event: KeyboardEvent): void => {
    if (event.isComposing) return;
    const caps = event.getModifierState?.('CapsLock') ?? false;
    if (!caps) this.capsDismissed = false;
    this.capsLock = caps && !this.capsDismissed;
    if (event.type !== 'keydown') return;
    if (event.key === 'Escape') {
      this.capsDismissed = caps;
      this.capsLock = false;
      this.setVisibility(false);
    }
    if (
      !event.repeat &&
      event.altKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      this.revealShortcut &&
      event.key.toLowerCase() === this.revealShortcut.toLowerCase()
    ) {
      event.preventDefault();
      this.setVisibility(!this.visible);
    }
  };

  private restoreFieldFocus(): void {
    this.restoringFocus = true;
    this.focus({ preventScroll: true });
    this.restoringFocus = false;
  }

  private readonly toggle = (): void => {
    if (this.revealMode === 'hold') return;
    this.setVisibility(!this.visible);
    this.restoreFieldFocus();
  };

  private readonly holdKey = (event: KeyboardEvent): void => {
    if (
      this.revealMode !== 'hold' ||
      (event.key !== ' ' && event.key !== 'Enter')
    )
      return;
    event.preventDefault();
    this.setVisibility(event.type === 'keydown');
  };

  private readonly releaseHold = (): void => {
    if (this.revealMode === 'hold') this.setVisibility(false);
  };

  private readonly clear = (): void => {
    if (this.disabled || this.readonly || !this.value) return;
    this.value = '';
    this.resetPreview();
    this.setVisibility(false);
    this.restoreFieldFocus();
    this.emit('input', null);
  };

  private readonly syncMaskScroll = (): void => {
    const input = this.renderRoot.querySelector('input');
    const mask = this.renderRoot.querySelector<HTMLElement>('.mask');
    if (input && mask) mask.scrollLeft = input.scrollLeft;
  };

  protected override updated(): void {
    this.syncMaskScroll();
  }

  private readonly blockCopy = (event: Event): void => {
    if (this.type === 'password' && !this.allowCopy) event.preventDefault();
  };

  private readonly fieldBlur = (): void => {
    this.resetPreview();
    this.capsLock = this.capsDismissed = false;
    this.setVisibility(false);
  };

  override render() {
    const blocked = this.disabled || this.readonly;
    const warning = this.capsLockWarning && this.capsLock;
    const description = [this.reason && 'reason', warning && 'caps']
      .filter(Boolean)
      .join(' ');
    const glyphs = typeof this.maskChar === 'string' ? [...this.maskChar] : [];
    const mask =
      glyphs.length === 1 && !/\s/u.test(this.maskChar) ? this.maskChar : '';
    const characters =
      this.type === 'password' && (mask || this.lastCharacter)
        ? [...this.value]
        : [];
    const toggleLabel = this.visible
      ? this.hideLabel || this.localize.message('passwordHide')
      : this.showLabel || this.localize.message('passwordShow');
    return html`
      <label for="field"
        >${this.label || this.localize.message('passwordField')}</label
      >
      <div class="controls">
        <div class="field" ?data-mask=${characters.length > 0}>
          <input
            id="field"
            part="input"
            type=${this.type}
            .value=${live(this.value)}
            autocomplete=${this.autocomplete}
            ?disabled=${this.disabled}
            ?readonly=${this.readonly}
            aria-describedby=${ifDefined(description || undefined)}
            aria-keyshortcuts=${ifDefined(this.revealShortcut ? `Alt+${this.revealShortcut}` : undefined)}
            @pointerdown=${(event: PointerEvent) => {
              this.touch = event.pointerType === 'touch';
            }}
            @focus=${() => {
              if (this.revealOnFocus && !this.restoringFocus)
                this.setVisibility(true);
            }}
            @scroll=${this.syncMaskScroll}
            @blur=${this.fieldBlur}
            @input=${this.handleInput}
            @keydown=${this.handleFieldKey}
            @keyup=${this.handleFieldKey}
            @copy=${this.blockCopy}
            @cut=${this.blockCopy}
            @dragstart=${this.blockCopy}
          />
          ${
            characters.length
              ? html`<div class="mask" aria-hidden="true">
                  ${characters.map(
                    (_, index) =>
                      html`<span
                        >${
                          index === characters.length - 1 && this.lastCharacter
                            ? this.lastCharacter
                            : mask || '•'
                        }</span
                      >`,
                  )}
                </div>`
              : nothing
          }
        </div>
        ${
          this.revealable && !blocked
            ? html` <button
                type="button"
                part="visibility-button"
                aria-controls="field"
                aria-label=${toggleLabel}
                @pointerdown=${(event: PointerEvent) => {
                  if (event.button !== 0) return;
                  event.preventDefault();
                  if (this.revealMode === 'hold') this.setVisibility(true);
                }}
                @pointerup=${this.releaseHold}
                @pointerleave=${this.releaseHold}
                @pointercancel=${this.releaseHold}
                @blur=${this.releaseHold}
                @keydown=${this.holdKey}
                @keyup=${this.holdKey}
                @click=${this.toggle}
              >
                <span aria-hidden="true"
                  ><slot name="toggle">${toggleLabel}</slot></span
                >
              </button>`
            : nothing
        }
        ${
          this.clearable && !blocked && this.value
            ? html` <button
                type="button"
                part="clear-button"
                aria-label=${this.localize.message('passwordClear')}
                @pointerdown=${(event: PointerEvent) => event.preventDefault()}
                @click=${this.clear}
              >
                ×
              </button>`
            : nothing
        }
      </div>
      ${this.reason ? html`<div id="reason">${this.reason}</div>` : nothing}
      <div id="caps" part="caps-lock-warning" role="status">
        ${warning ? this.localize.message('passwordCapsLock') : nothing}
      </div>
    `;
  }
}

defineWarElement('password-input', WarPasswordInput);
