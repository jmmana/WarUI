import { html, nothing } from 'lit';
import { live } from 'lit/directives/live.js';
import { styleMap } from 'lit/directives/style-map.js';
import { enumOr } from '../../../base/variants.js';
import { PIN_AUTOCOMPLETE } from '../pin-input-model.js';
import { formatPinInputNumber, formatPinInputTime } from '../pin-input-i18n.js';
import type { PinInputHost as Host } from '../pin-input-host.js';

/** Renders the whole code as one field (`variant="single"`). */
export function renderSingle(host: Host) {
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

/** Renders the button that reveals the characters of a masked code. */
export function renderToggle(host: Host) {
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

/** Puts the clipboard text into the boxes; a refused read leaves them as they are. */
async function handlePasteFromClipboard(host: Host): Promise<void> {
  const text = await navigator.clipboard?.readText().catch(() => '');
  if (text && !host.locked) host.setCode(text);
}

/** Renders the tooltip and the paste and clear buttons. */
export function renderExtras(host: Host) {
  return html`${host.tooltip && host.tooltipOpen
    ? html`<span part="tooltip" role="tooltip"
        ><slot name="tooltip">${host.tooltip}</slot></span
      >`
    : nothing}${host.keyboardAlternatives
    ? html`<button
          part="paste"
          type="button"
          ?disabled=${host.locked}
          @click=${() => handlePasteFromClipboard(host)}
        >
          Paste code</button
        ><button
          part="clear"
          type="button"
          ?disabled=${host.locked}
          @click=${() => host.commit([], 0)}
        >
          Clear code
        </button>`
    : nothing}`;
}

/** The remaining time, as a clock time, a short unit or a sentence. */
export function formatExpiry(host: Host): string {
  if (host.expiryFormat === 'time') {
    return formatPinInputTime(
      new Date(Date.now() + host.expiresLeft * 1000),
      host.localize.locale,
      { calendar: host.calendar, timeZone: host.timeZone },
    );
  }
  if (host.abbreviate)
    return formatPinInputNumber(host.expiresLeft, host.localize.locale, {
      style: 'unit',
      unit: 'second',
      unitDisplay: 'narrow',
    });
  return host.t('pinExpiresIn', { s: host.expiresLeft });
}
