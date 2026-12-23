import { html, nothing, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';
import type { PasswordInputHost } from './password-input-host.js';

/** Renders the dots or mask characters drawn over the native field. @exception default-path */
export function renderMask(
  host: PasswordInputHost,
  characters: string[],
  mask: string,
): TemplateResult | typeof nothing {
  if (!characters.length) return nothing;
  return html`<div class="mask" aria-hidden="true">
    ${characters.map(
      (_, index) =>
        html`<span
          >${
            index === characters.length - 1 && host.lastCharacter
              ? host.lastCharacter
              : mask || '•'
          }</span
        >`,
    )}
  </div>`;
}

/** Renders the native field with its mask. @exception default-path */
export function renderField(
  host: PasswordInputHost,
  description: string,
  characters: string[],
  mask: string,
): TemplateResult {
  return html`<div class="field" ?data-mask=${characters.length > 0}>
    <input
      id="field"
      part="input"
      data-testid="input"
      dir=${host.textDirection}
      type=${host.type}
      .value=${live(host.value)}
      autocomplete=${host.autocomplete}
      name=${ifDefined(host.name || undefined)}
      minlength=${ifDefined(host.minLength > 0 ? host.minLength : undefined)}
      maxlength=${ifDefined(host.maxLength > 0 ? host.maxLength : undefined)}
      ?required=${host.required}
      aria-label=${ifDefined(host.accessibleName || undefined)}
      aria-invalid=${ifDefined(host.error ? 'true' : undefined)}
      ?disabled=${host.disabled || host.formDisabled}
      ?readonly=${host.readonly}
      aria-describedby=${ifDefined(description || undefined)}
      aria-keyshortcuts=${ifDefined(host.revealShortcut ? `Alt+${host.revealShortcut}` : undefined)}
      @pointerdown=${(event: PointerEvent) => {
        host.touch = event.pointerType === 'touch';
      }}
      @focus=${() => {
        host.focused = true;
        if (host.revealOnFocus && !host.restoringFocus)
          host.setVisibility(true);
      }}
      @scroll=${host.syncMaskScroll}
      @blur=${host.fieldBlur}
      @input=${host.handleInput}
      @keydown=${host.handleFieldKey}
      @keyup=${host.handleFieldKey}
      @copy=${host.blockCopy}
      @cut=${host.blockCopy}
      @dragstart=${host.blockCopy}
      @paste=${host.paste}
      @change=${host.commit}
    />
    ${renderMask(host, characters, mask)}
  </div>`;
}

/** Renders the show and hide button. @exception default-path */
export function renderRevealButton(host: PasswordInputHost): TemplateResult | typeof nothing {
  if (!(host.revealable && !host.blocked)) return nothing;
  const toggleLabel = host.visible
    ? host.hideLabel || host.text('passwordHide')
    : host.showLabel || host.text('passwordShow');
  return html` <button
    type="button"
    part="visibility-button"
    data-testid="reveal"
    aria-controls="field"
    aria-label=${toggleLabel}
    @pointerdown=${(event: PointerEvent) => {
      if (event.button !== 0) return;
      event.preventDefault();
      if (host.revealMode === 'hold') host.setVisibility(true);
    }}
    @pointerup=${host.releaseHold}
    @pointerleave=${host.releaseHold}
    @pointercancel=${host.releaseHold}
    @blur=${host.releaseHold}
    @keydown=${host.holdKey}
    @keyup=${host.holdKey}
    @click=${host.toggle}
  >
    <span aria-hidden="true"
      ><slot name="toggle">${toggleLabel}</slot></span
    >
  </button>`;
}

/** Renders the clear and generate buttons. @exception default-path */
export function renderEntryButtons(host: PasswordInputHost): TemplateResult {
  const blocked = host.blocked;
  return html`
    ${
      host.clearable && !blocked && host.value
        ? html` <button
            type="button"
            part="clear-button"
            data-testid="clear"
            aria-label=${host.text('passwordClear')}
            @pointerdown=${(event: PointerEvent) => event.preventDefault()}
            @click=${host.pressClear}
          >
            ×
          </button>`
        : nothing
    }
    ${
      host.generator && !blocked
        ? html`<button
            type="button"
            part="generate-button"
            data-testid="generate"
            @click=${() => host.generate()}
          >
            ${host.text('passwordGenerate')}
          </button>`
        : nothing
    }
  `;
}

/** Renders the error, hint, reason and Caps Lock messages. @exception default-path */
export function renderMessages(host: PasswordInputHost, warning: boolean): TemplateResult {
  return html`
    ${host.error ? html`<div id="error" part="error" role="alert">${host.error}</div>` : nothing}
    ${host.hint ? html`<div id="hint" part="hint">${host.hint}</div>` : nothing}
    ${host.reason ? html`<div id="reason">${host.reason}</div>` : nothing}
    <div id="caps" part="caps-lock-warning" role="status">
      ${warning ? host.text('passwordCapsLock') : nothing}
    </div>
  `;
}
