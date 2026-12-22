/** Lockout after failed attempts or a retry delay: its message and its timers. */
import { html, nothing, type ReactiveController } from 'lit';
import type { WarPasswordInput } from '../war-password-input.js';
import { getPasswordInputHost } from '../password-input-host.js';

function message(element: WarPasswordInput): string {
  const host = getPasswordInputHost(element);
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

function startTimers(element: WarPasswordInput): void {
  const host = getPasswordInputHost(element);
  clearInterval(host.countdown);
  clearTimeout(host.unlockTimer);
  if (host.waiting > 0)
    host.countdown = setInterval(() => {
      host.waiting--;
      if (host.waiting <= 0) clearInterval(host.countdown);
    }, 1000);
  const left = host.lockedUntil - host.now();
  if (left > 0 && left < 2 ** 31)
    host.unlockTimer = setTimeout(() => element.requestUpdate(), left);
}

export function render(element: WarPasswordInput) {
  const text = message(element);
  return text
    ? html`<div part="lockout" role="status">${text}</div>`
    : nothing;
}

export function createController(
  element: WarPasswordInput,
): ReactiveController {
  let retryAfter: number | undefined;
  let lockedUntil: number | undefined;
  return {
    hostConnected() {
      if (element.hasUpdated) startTimers(element);
    },
    hostUpdated() {
      if (
        retryAfter === element.retryAfter &&
        lockedUntil === element.lockedUntil
      )
        return;
      retryAfter = element.retryAfter;
      lockedUntil = element.lockedUntil;
      startTimers(element);
    },
  };
}
