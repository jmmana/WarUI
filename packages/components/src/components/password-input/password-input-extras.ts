import { html, nothing, type TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';
import { crackTime } from './strength.js';
import type { PasswordInputHost } from './password-input-host.js';

/** Sends a custom event of the element. */
export type PasswordInputEmit = (name: string, detail: unknown) => void;

/** Describes where the confirmation differs from the password, or that it matches. */
export function formatMismatch(host: PasswordInputHost): string {
  if (!(host.confirm && host.confirmValue)) return '';
  const typed = [...host.confirmValue];
  const original = [...host.value];
  let at = 0;
  while (at < typed.length && typed[at] === original[at]) at++;
  if (host.confirmValue === host.value) return host.text('passwordMatch');
  return host.type === 'text'
    ? host.text('passwordMismatchAt', { position: at + 1 })
    : host.text('passwordMismatch');
}

/** Renders the confirmation field and its match status. @exception default-path */
export function renderConfirm(host: PasswordInputHost): TemplateResult | typeof nothing {
  if (!host.confirm) return nothing;
  const mismatch = formatMismatch(host);
  return html`<label for="confirm">${host.text('passwordConfirm')}</label>
    <input
      id="confirm"
      class="confirm"
      part="confirm-input"
      data-testid="confirm"
      type=${host.type}
      dir=${host.textDirection}
      autocomplete="new-password"
      .value=${live(host.confirmValue)}
      ?disabled=${host.disabled || host.formDisabled}
      ?readonly=${host.readonly}
      aria-describedby="match"
      @paste=${host.paste}
      @copy=${host.blockCopy}
      @cut=${host.blockCopy}
      @blur=${host.fieldBlur}
      @input=${(event: Event) => {
        host.confirmValue = (event.target as HTMLInputElement).value;
      }}
    />
    <div id="match" part="match" role="status">${mismatch}</div>`;
}

/** Renders the entropy estimate and the time to crack it. @exception default-path */
export function renderEstimate(host: PasswordInputHost): TemplateResult | typeof nothing {
  const estimate = host.showEstimate && host.value ? host.measure() : null;
  if (!estimate) return nothing;
  const crack = crackTime(estimate.bits);
  const time = new Intl.NumberFormat(host.localize.locale, {
    style: 'unit',
    unit: crack.unit,
    unitDisplay: 'long',
    notation: crack.value >= 1e6 ? 'compact' : 'standard',
  }).format(crack.value);
  return html`<div part="estimate">
    ${host.text('passwordEstimate', { bits: estimate.bits, time })}
  </div>`;
}

/** Renders the date the password was last used. @exception default-path */
export function renderLastUsed(host: PasswordInputHost): TemplateResult | typeof nothing {
  const used = host.lastUsed ? new Date(host.lastUsed) : undefined;
  if (!(used && !Number.isNaN(used.getTime()))) return nothing;
  return html`<div part="last-used">
    ${host.text('passwordLastUsed', {
      date: new Intl.DateTimeFormat(host.localize.locale, {
        dateStyle: 'medium',
        timeZone: 'UTC',
      }).format(used),
    })}
  </div>`;
}

/** Renders the remember me box. @exception default-path */
export function renderRemember(
  host: PasswordInputHost,
  emit: PasswordInputEmit,
): TemplateResult | typeof nothing {
  if (!host.rememberMe) return nothing;
  return html`<label part="remember"
    ><input
      type="checkbox"
      data-testid="remember"
      .checked=${host.remember}
      ?disabled=${host.blocked}
      @change=${(event: Event) => {
        host.remember = (event.target as HTMLInputElement).checked;
        emit('remember-change', { remember: host.remember });
      }}
    />
    ${host.text('passwordRemember')}</label
  >`;
}

/** Renders the forgot link, the passkey button and the continue button. @exception default-path */
export function renderSignInLinks(
  host: PasswordInputHost,
  emit: PasswordInputEmit,
): TemplateResult {
  const blocked = host.blocked;
  return html`
    ${host.forgotHref ? html`<a part="forgot" href=${host.forgotHref}>${host.text('passwordForgot')}</a>` : nothing}
    ${
      host.passkey
        ? html`<button
            type="button"
            part="passkey-button"
            data-testid="passkey"
            ?disabled=${blocked}
            @click=${() => emit('passkey-request', null)}
          >
            ${host.text('passwordPasskey')}
          </button>`
        : nothing
    }
    ${
      host.twoStep
        ? html`<button
            type="button"
            part="continue-button"
            data-testid="continue"
            ?disabled=${blocked || host.locked}
            @click=${() => host.proceed()}
          >
            ${host.text('passwordContinue')}
          </button>`
        : nothing
    }
  `;
}

/** Renders the help button and its tooltip. @exception default-path */
export function renderHelp(host: PasswordInputHost): TemplateResult | typeof nothing {
  if (!host.help) return nothing;
  return html`<span
    class="help"
    @mouseenter=${() => (host.helpOpen = true)}
    @mouseleave=${() => (host.helpOpen = false)}
    @keydown=${(event: KeyboardEvent) => {
      if (event.key === 'Escape') host.helpOpen = false;
    }}
  >
    <button
      type="button"
      data-testid="help"
      aria-label=${host.text('passwordHelp')}
      aria-describedby="tip"
      @focus=${() => (host.helpOpen = true)}
      @blur=${() => (host.helpOpen = false)}
      @click=${() => (host.helpOpen = true)}
    >
      ?
    </button>
    <span id="tip" role="tooltip" ?hidden=${!host.helpOpen}>${host.help}</span>
  </span>`;
}

/** Renders the status messages: notice, caution and breach check. @exception default-path */
export function renderNotices(host: PasswordInputHost): TemplateResult {
  return html`
    ${host.notice === 'passwordPasteBlocked' || host.notice === 'passwordTrimmed' || host.notice === 'passwordCopied' ? html`<div part="notice">${host.text(host.notice)}</div>` : nothing}
    ${host.caution && host.type === 'text' ? html`<div part="caution">${host.text('passwordExposed')}</div>` : nothing}
    ${host.check === 'checking' ? html`<div part="checking">${host.text('passwordChecking')}</div>` : nothing}
    ${host.check === 'failed' ? html`<div part="check-failed">${host.text('passwordCheckFailed')}</div>` : nothing}
  `;
}
