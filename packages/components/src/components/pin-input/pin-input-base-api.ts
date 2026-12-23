import { getPinInputHost } from './pin-input-host.js';
import { PinInputBaseState } from './pin-input-base-state.js';

/** Form callbacks, value API and reset of the pin input. */
export abstract class PinInputBaseApi extends PinInputBaseState {
  get form(): HTMLFormElement | null {
    const host = getPinInputHost(this);
    return host.internals?.form ?? this.closest('form');
  }


  /** Whether every box is filled. */
  get complete(): boolean {
    const host = getPinInputHost(this);
    return host.chars.length === host.count;
  }


  formResetCallback(): void {
    const host = getPinInputHost(this);
    host.value = host.defaultValue ?? this.getAttribute('value') ?? '';
  }


  formDisabledCallback(disabled: boolean): void {
    const host = getPinInputHost(this);
    host.disabledByForm = disabled;
  }


  formStateRestoreCallback(state: string | File | FormData | null): void {
    const host = getPinInputHost(this);
    if (typeof state === 'string') host.value = state;
  }


  /** Focuses the first empty box (or the last one when complete). */
  override focus(options?: FocusOptions): void {
    const host = getPinInputHost(this);
    host.cells[host.stop]?.focus(options);
  }


  /** Removes the whole code and focuses the first box. Does not emit events. */
  clear(): void {
    const host = getPinInputHost(this);
    this.interact('clear');
    host.value = '';
    host.syncInputs();
    this.focus();
  }


  /** Sets the code from code; refused characters empty it. Emits no events. */
  setValue(value: string): void {
    const host = getPinInputHost(this);
    host.value = value;
    host.syncInputs();
  }


  private interact(action: string): void {
    const host = getPinInputHost(this);
    if (host.logEvents) host.log.push(action);
    if (host.log.length > 100) host.log.shift();
    this.emit<{ action: string }>('interaction', { action });
  }


  private applyPattern(): void {
    const host = getPinInputHost(this);
    const presets = {
      otp: { length: 6, type: 'numeric' },
      pin: { length: 4, type: 'numeric', mask: '•' },
      verify: { length: 6, type: 'numeric', groups: '3-3' },
      key: {
        length: 16,
        type: 'alphanumeric',
        letterCase: 'upper',
        groups: '4-4-4-4',
      },
      pairing: { length: 6, type: 'alphanumeric', letterCase: 'upper' },
    } as const;
    const preset = presets[host.pattern as keyof typeof presets] as
      Record<string, string | number> | undefined;
    if (!preset) return;
    const attributes: Record<string, string> = { letterCase: 'case' };
    for (const [key, value] of Object.entries(preset)) {
      if (!this.hasAttribute(attributes[key] ?? key))
        (this as unknown as Record<string, string | number>)[key] = value;
    }
  }


  /** Whether the attempts are used up. */
  get lockedOut(): boolean {
    const host = getPinInputHost(this);
    return host.attempts > 0 && host.used >= host.attempts;
  }


  /** Restarts the resend countdown. */
  restartResend(): void {
    const host = getPinInputHost(this);
    host.resendLeft = Math.max(0, Math.trunc(Number(host.resendIn) || 0));
    host.syncCountdown();
  }


  /** Clears attempts, state and message so the user can try again. */
  reset(): void {
    const host = getPinInputHost(this);
    host.used = 0;
    host.state = 'idle';
    host.gate = false;
    host.expiresLeft = Math.max(0, Math.trunc(Number(host.expiresIn) || 0));
    host.syncCountdown();
  }
}
