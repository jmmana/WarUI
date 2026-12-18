import type { PasswordView } from './panels.js';
import { getPasswordInputHost } from './password-input-host.js';
import { PasswordInputBaseEditing } from './password-input-base-editing.js';

/** Copy blocking, status and lock messages of the password input. */
export abstract class PasswordInputBaseStatus extends PasswordInputBaseEditing {
  private readonly blockCopy = (event: Event): void => {
    const host = getPasswordInputHost(this);
    if (this.type === 'password' && !host.allowCopy) event.preventDefault();
    else if (host.caution && event.type !== 'dragstart')
      host.notice = 'passwordCopied';
  };


  private readonly fieldBlur = (): void => {
    const host = getPasswordInputHost(this);
    host.focused = false;
    host.resetPreview();
    host.capsLock = host.capsDismissed = false;
    host.setVisibility(false);
  };


  private view(): PasswordView {
    const host = getPasswordInputHost(this);
    return {
      text: (key, values) => host.text(key, values),
      ruleText: (rule) => host.ruleText(rule),
      locale: host.localize.locale,
    };
  }


  private status() {
    const host = getPasswordInputHost(this);
    const parts: string[] = [];
    if (host.notice) parts.push(host.text(host.notice));
    if (host.check === 'checking') parts.push(host.text('passwordChecking'));
    if (host.check === 'failed') parts.push(host.text('passwordCheckFailed'));
    if (host.strengthMeter && host.value)
      parts.push(
        host.text('passwordStrength', {
          level: host.text(`passwordLevel${this.score}`),
        }),
      );
    if (host.caution && this.type === 'text')
      parts.push(host.text('passwordExposed'));
    return parts.join('. ');
  }


  private lockMessage(): string {
    const host = getPasswordInputHost(this);
    if (host.waiting > 0)
      return host.text('passwordRetry', { count: host.waiting });
    if (host.lockedUntil > host.now())
      return host.text('passwordLocked', {
        time: new Intl.DateTimeFormat(host.localize.locale, {
          timeStyle: 'short',
        }).format(host.lockedUntil),
      });
    if (host.maxAttempts <= 0) return '';
    const left = Math.max(0, host.maxAttempts - host.attempts);
    return left
      ? host.attempts
        ? host.text('passwordAttempts', { count: left })
        : ''
      : host.text('passwordExhausted');
  }
}
