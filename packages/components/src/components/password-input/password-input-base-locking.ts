import { getPasswordInputHost } from './password-input-host.js';
import { PasswordInputBaseState } from './password-input-base-state.js';

/** Attempt locking and message text of the password input. */
export abstract class PasswordInputBaseLocking extends PasswordInputBaseState {
  /** Tells whether the input is disabled, read only or disabled by its form. @exception default-path */
  private get blocked(): boolean {
    const host = getPasswordInputHost(this);
    return host.disabled || host.readonly || host.formDisabled;
  }


  /** Returns the current time from the injected clock or the system clock. @exception default-path */
  private now(): number {
    const host = getPasswordInputHost(this);
    return host.clock?.() ?? Date.now();
  }


  /** Whether attempts, a lock time or a rate limit currently stop sign-in. @exception default-path */
  get locked(): boolean {
    const host = getPasswordInputHost(this);
    return (
      host.waiting > 0 ||
      host.lockedUntil > this.now() ||
      (host.maxAttempts > 0 && host.attempts >= host.maxAttempts)
    );
  }


  /** Returns the localized message for a key, honoring overrides. @exception default-path */
  private text(key: string, values: Record<string, string | number> = {}) {
    const host = getPasswordInputHost(this);
    const override = host.messages?.[key];
    if (typeof override === 'string')
      return override.replace(/\{(\w+)\}/g, (all, name: string) =>
        String(values[name] ?? all),
      );
    const locale = host.numberingSystem
      ? `${host.localize.locale}-u-nu-${host.numberingSystem}`
      : host.localize.locale;
    const formatted = Object.fromEntries(
      Object.entries(values).map(([name, value]) => [
        name,
        typeof value === 'number' && name !== 'count'
          ? new Intl.NumberFormat(locale).format(value)
          : value,
      ]),
    );
    const message = host.localize.message(key, formatted);
    if (!host.numberingSystem) return message;
    const digits = new Intl.NumberFormat(locale, { useGrouping: false });
    return message.replace(/[0-9]/g, (digit) => digits.format(Number(digit)));
  }
}
