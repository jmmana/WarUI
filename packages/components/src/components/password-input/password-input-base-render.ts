import { html, nothing } from 'lit';
import { renderConfirm, renderEstimate, renderHelp, renderLastUsed, renderNotices, renderRemember, renderSignInLinks, type PasswordInputEmit } from './password-input-extras.js';
import { renderEntryButtons, renderField, renderMessages, renderRevealButton } from './password-input-template.js';
import { getPasswordInputHost } from './password-input-host.js';
import { PasswordInputBaseStatus } from './password-input-base-status.js';

/** Extras and main template of the password input. */
export abstract class PasswordInputBaseRender extends PasswordInputBaseStatus {
  /** Renders the extra parts of the field, such as lock and strength. @exception default-path */
  private extras() {
    const host = getPasswordInputHost(this);
    const emit: PasswordInputEmit = (name, detail) => this.emit(name, detail);
    const lock = host.lockMessage();
    return html`
      ${renderConfirm(host)}
      ${host.strengthMeter ? this.renderFeature('meter') : nothing}
      ${renderEstimate(host)}
      ${
        (host.showRules || (host.rulesOnFocus && host.focused)) &&
        this.rules.length
          ? this.renderFeature('rules')
          : nothing
      }
      ${host.virtualKeyboard && !host.blocked ? this.renderFeature('keyboard') : nothing}
      ${lock ? html`<div part="lockout" role="status">${lock}</div>` : nothing}
      ${renderLastUsed(host)}
      ${renderRemember(host, emit)}
      ${renderSignInLinks(host, emit)}
      ${renderHelp(host)}
      <slot name="help"></slot>
      <div class="sr" part="announcer" aria-live="polite">${host.status()}</div>
      ${renderNotices(host)}
    `;
  }

  /** Renders the password field. @exception default-path */
  override render() {
    const host = getPasswordInputHost(this);
    const warning = Boolean(host.capsLockWarning && host.capsLock);
    const description = [
      host.error && 'error',
      host.hint && 'hint',
      host.reason && 'reason',
      warning && 'caps',
    ]
      .filter(Boolean)
      .join(' ');
    const glyphs = typeof host.maskChar === 'string' ? [...host.maskChar] : [];
    const mask =
      glyphs.length === 1 && !/\s/u.test(host.maskChar) ? host.maskChar : '';
    const characters =
      this.type === 'password' && (mask || host.lastCharacter)
        ? [...host.value]
        : [];
    return html`
      <label for="field" part="label"
        >${host.label || host.text('passwordField')}</label
      >
      <div class="controls">
        <slot name="prefix"></slot>
        ${renderField(host, description, characters, mask)}
        ${renderRevealButton(host)}
        ${renderEntryButtons(host)}
        <slot name="suffix"></slot>
      </div>
      ${renderMessages(host, warning)}
      ${this.extras()}
    `;
  }
}
