import { html, nothing, type TemplateResult } from 'lit';
import type { PasswordInputHost } from './password-input-host.js';

/** Renders the status messages: notice, caution and breach check. @exception default-path */
export function renderNotices(host: PasswordInputHost): TemplateResult {
  return html`
    ${host.notice === 'passwordPasteBlocked' || host.notice === 'passwordTrimmed' || host.notice === 'passwordCopied' ? html`<div part="notice">${host.text(host.notice)}</div>` : nothing}
    ${host.caution && host.type === 'text' ? html`<div part="caution">${host.text('passwordExposed')}</div>` : nothing}
    ${host.check === 'checking' ? html`<div part="checking">${host.text('passwordChecking')}</div>` : nothing}
    ${host.check === 'failed' ? html`<div part="check-failed">${host.text('passwordCheckFailed')}</div>` : nothing}
  `;
}
