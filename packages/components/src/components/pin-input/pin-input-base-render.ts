import { html, nothing } from 'lit';
import { enumOr } from '../../base/variants.js';
import { PIN_AUTOCOMPLETE, parseGroups } from './pin-input-model.js';
import { live } from 'lit/directives/live.js';
import { styleMap } from 'lit/directives/style-map.js';
import { getPinInputHost } from './pin-input-host.js';
import { PinInputBaseDiagnostics } from './pin-input-base-diagnostics.js';

/** Cell templates and the main template of the pin input. */
export abstract class PinInputBaseRender extends PinInputBaseDiagnostics {
  private cellLabel(index: number): string {
    const host = getPinInputHost(this);
    const key = host.rules.type === 'numeric' ? 'pinDigit' : 'pinCharacter';
    return host.t(key, { n: index + 1, total: host.count });
  }


  private renderCell(index: number) {
    const host = getPinInputHost(this);
    const numeric = host.rules.type === 'numeric';
    return html`<input
      part="cell"
      data-testid=${host.testId ? `${host.testId}-${index}` : nothing}
      type="text"
      inputmode=${host.keyboard}
      pattern=${numeric && !host.numberingSystem ? '[0-9]*' : '.*'}
      autocomplete=${enumOr(host.autocomplete, PIN_AUTOCOMPLETE, 'one-time-code')}
      autocapitalize="off"
      autocorrect="off"
      spellcheck="false"
      aria-label=${this.cellLabel(index)}
      aria-required=${host.required ? 'true' : 'false'}
      tabindex=${host.tabMode === 'each' || index === host.stop ? 0 : -1}
      aria-description=${host.chars[index] ? 'filled' : 'empty'}
      ?data-mismatch=${index === Number(host.mismatchIndex)}
      aria-invalid=${host.state === 'error' || host.invalid ? 'true' : 'false'}
      ?data-selected=${host.allSelected && index < host.chars.length}
      ?disabled=${host.disabled || host.disabledByForm || host.boxDisabled(index)}
      ?readonly=${host.readonly || host.loading}
      .value=${live(host.display(index))}
      @input=${(event: Event) => host.handleCellInput(event, index)}
      @keydown=${(event: KeyboardEvent) => host.handleKeydown(event, index)}
      @focus=${(event: FocusEvent) => host.handleFocus(event, index)}
      @paste=${host.handlePaste}
      @copy=${host.handleCopy}
      @cut=${host.handleCopy}
      @dragstart=${host.handleDrag}
      @compositionstart=${() => (host.composing = true)}
      @compositionend=${(event: Event) => host.handleCompositionEnd(event, index)}
    />`;
  }


  private renderBoxes() {
    const host = getPinInputHost(this);
    const sizes = parseGroups(host.groups, host.count) ?? [host.count];
    let index = 0;
    return sizes.map((size, group) => {
      const cells = Array.from({ length: size }, () =>
        this.renderCell(index++),
      );
      return html`${
          group > 0
            ? html`<span part="separator" aria-hidden="true"
                >${host.separator}</span
              >`
            : nothing
        }<span part="group">${cells}</span>`;
    });
  }


  private renderSingle() {
    const host = getPinInputHost(this);
    const numeric = host.rules.type === 'numeric';
    return html`<input
      part="cell"
      data-single
      type=${host.masked ? 'password' : 'text'}
      inputmode=${host.keyboard}
      pattern=${numeric ? '[0-9]*' : '.*'}
      maxlength=${host.count}
      autocomplete=${enumOr(host.autocomplete, PIN_AUTOCOMPLETE, 'one-time-code')}
      autocapitalize="off"
      autocorrect="off"
      spellcheck="false"
      aria-label=${host.accessibleName}
      aria-required=${host.required ? 'true' : 'false'}
      style=${styleMap({ '--war-pin-length': String(host.count) })}
      ?disabled=${host.disabled || host.disabledByForm}
      ?readonly=${host.readonly}
      .value=${live(host.value)}
      @input=${host.handleSingleInput}
      @paste=${host.handlePaste}
      @copy=${host.handleCopy}
      @cut=${host.handleCopy}
      @dragstart=${host.handleDrag}
      @compositionstart=${() => (host.composing = true)}
      @compositionend=${(event: Event) => host.handleCompositionEnd(event, 0)}
    />`;
  }


  private renderMessage() {
    const host = getPinInputHost(this);
    const gate = host.gate;
    let text = '';
    let isError = false;
    if (this.lockedOut) {
      text = host.t('pinLocked');
      isError = true;
    } else if (host.state === 'verifying') {
      text = host.t('pinVerifying');
    } else if (host.state === 'success') {
      text = host.t('pinVerified');
    } else if (
      host.state === 'error' &&
      host.expiresIn > 0 &&
      host.expiresLeft === 0
    ) {
      text = host.t('pinExpired');
      isError = true;
    } else if (host.error && gate) {
      text = host.error;
      isError = true;
    } else if (host.state === 'error') {
      text = host.t('pinWrong');
      isError = true;
    } else if (host.hint) text = host.hint;
    const extra: string[] = [];
    if (host.attempts > 0 && host.used > 0 && !this.lockedOut)
      extra.push(
        host.t('pinAttemptsLeft', {
          n: host.attempts - host.used,
        }),
      );
    if (host.expiresLeft > 0) extra.push(host.expiryText);
    const lines = [text, ...extra].filter(Boolean);
    return lines.length
      ? html`<span
          part="message"
          id="message"
          ?data-error=${isError}
          role=${isError ? 'alert' : 'status'}
          >${lines.join(' ')}</span
        >`
      : nothing;
  }

  /** Renders the button that reveals the characters of a masked code. */
  private renderToggle() {
    const host = getPinInputHost(this);
    return host.glyph !== undefined && host.revealable
      ? html`<button
          part="toggle"
          type="button"
          aria-pressed=${String(host.revealed)}
          ?disabled=${host.disabled || host.disabledByForm}
          @click=${() => (host.revealed = !host.revealed)}
        >
          ${host.t('pinReveal')}
        </button>`
      : nothing;
  }

  override render() {
    const host = getPinInputHost(this);
    return html`<slot name="label"></slot>
      <div
        part="base"
        ?data-shake=${host.shaking}
        aria-busy=${host.state === 'verifying' || host.loading ? 'true' : 'false'}
        data-testid=${host.testId || nothing}
        style=${styleMap({ '--war-pin-length': String(host.count) })}
        aria-describedby="description message"
        role="group"
        aria-label=${host.accessibleName}
        @focusin=${() => {
          if (host.showOnFocus) host.tooltipOpen = true;
          host.interact('focus');
        }}
        @focusout=${(event: FocusEvent) => {
          host.tooltipOpen = false;
          host.handleFocusOut(event);
        }}
        @pointerenter=${() => (host.tooltipOpen = true)}
        @pointerleave=${() => (host.tooltipOpen = false)}
        @keydown=${(event: KeyboardEvent) => {
          if (event.key === 'Escape') host.tooltipOpen = false;
        }}
      >
        ${host.single ? this.renderSingle() : this.renderBoxes()}${this.renderToggle()}
      </div>
      ${
        host.chars.length === 0
          ? html`<slot name="empty"
              >${
                host.emptyText
                  ? html`<span part="empty">${host.emptyText}</span>`
                  : nothing
              }</slot
            >`
          : nothing
      }
      <slot name="hint"></slot>
      ${this.renderFeature('amount')}${host.renderAssist()}${this.renderMessage()}${this.renderFeature('resend')}${this.renderFeature('alternative')}`;
  }
}
