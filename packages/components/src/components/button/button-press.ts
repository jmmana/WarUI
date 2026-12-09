import { css } from 'lit';
import { isThenable, type WarButtonActivateEvent } from './button-state.js';

export interface WarButtonPressEvent {
  pointerType: WarButtonActivateEvent['pointerType'];
  nativeEvent: Event | undefined;
  readonly defaultPrevented: boolean;
  preventDefault(): void;
}

export interface WarButtonIgnoredEvent {
  reason: 'double-click' | 'throttle' | 'pending' | 'submit-guard' | 'hold';
}

export interface WarButtonVetoEvent {
  reason: 'false' | 'rejected' | 'prevented' | 'cancelled';
  error?: unknown;
}

/** What the press controller reads from and reports to its button. */
export interface ButtonPressHost extends HTMLElement {
  doubleClickGuard: number;
  throttleMs: number;
  debounceMs: number;
  debounceMode: 'leading' | 'trailing' | 'both';
  longPressMs: number;
  holdToConfirmMs: number;
  confirmMode: 'two-step' | 'popover' | undefined;
  confirmTimeout: number;
  disarmOnBlur: boolean;
  ripple: boolean;
  rippleMaxConcurrent?: number;
  ripplePoolSize?: number;
  haptic: boolean;
  touchSlop: number;
  rearmOnReenter: boolean;
  pressedClassName: string | undefined;
  onPressStart?: (event: WarButtonPressEvent) => void;
  onPressUp?: (event: WarButtonPressEvent) => void;
  onPressEnd?: (event: WarButtonPressEvent) => void;
  onPressCancel?: (event: WarButtonPressEvent) => void;
  onPressChange?: (pressed: boolean) => void;
  onLongPress?: (event: WarButtonPressEvent) => void;
  onHoldProgress?: (progress: number) => void;
  onHoldConfirm?: () => void;
  onHoldCancel?: (progress: number) => void;
  onBeforeActivate?: (
    event: WarButtonPressEvent,
  ) => boolean | Promise<boolean> | void;
  onActivateIgnored?: (event: WarButtonIgnoredEvent) => void;
  onActivateVetoed?: (event: WarButtonVetoEvent) => void;
  onConfirmDisarm?: (reason: 'timeout' | 'escape' | 'blur') => void;
  requestUpdate(): void;
}

type PointerKind = WarButtonActivateEvent['pointerType'];

/** Press lifecycle, rate guards and confirmation modes of one button. */
export class ButtonPressController {
  pressing = false;
  armed = false;
  asking = false;
  checking = false;
  holdProgress = 0;
  pointerType: PointerKind = 'virtual';
  private swallowClick = false;
  private outside = false;
  private origin = { x: 0, y: 0 };
  private lastAccepted = -Infinity;
  private longTimer?: ReturnType<typeof setTimeout>;
  private armTimer?: ReturnType<typeof setTimeout>;
  private debounceTimer?: ReturnType<typeof setTimeout>;
  private holdTimer?: ReturnType<typeof setInterval>;
  private pendingRun?: () => void;
  private approved?: () => void;

  constructor(private readonly host: ButtonPressHost) {}

  private event(nativeEvent: Event | undefined): WarButtonPressEvent {
    let prevented = false;
    return {
      pointerType: this.pointerType,
      nativeEvent,
      get defaultPrevented() {
        return prevented;
      },
      preventDefault() {
        prevented = true;
      },
    };
  }

  private notify(name: string, detail: unknown): void {
    this.host.dispatchEvent(
      new CustomEvent(`war-${name}`, {
        detail,
        bubbles: true,
        composed: true,
      }),
    );
  }

  private setPressing(pressing: boolean): void {
    this.pressing = pressing;
    this.host.onPressChange?.(pressing);
    this.host.requestUpdate();
  }

  start(type: PointerKind, native?: Event): boolean {
    if (this.pressing) return true;
    this.pointerType = type;
    this.swallowClick = false;
    this.outside = false;
    const event = this.event(native);
    this.host.onPressStart?.(event);
    this.notify('press-start', event);
    if (event.defaultPrevented) {
      this.swallowClick = true;
      return false;
    }
    const pointer = native as PointerEvent | undefined;
    this.origin = { x: pointer?.clientX ?? 0, y: pointer?.clientY ?? 0 };
    this.setPressing(true);
    if (this.host.ripple)
      this.addRipple(type === 'keyboard' ? undefined : pointer);
    if (this.host.longPressMs > 0)
      this.longTimer = setTimeout(() => {
        this.swallowClick = true;
        const long = this.event(native);
        this.host.onLongPress?.(long);
        this.notify('long-press', long);
      }, this.host.longPressMs);
    if (this.host.holdToConfirmMs > 0) this.startHold();
    return true;
  }

  /** Ends the press. `released` means the release happened over the button. */
  end(released: boolean, native?: Event): void {
    if (!this.pressing) return;
    clearTimeout(this.longTimer);
    const event = this.event(native);
    if (released) {
      this.host.onPressUp?.(event);
      this.notify('press-up', event);
    } else {
      this.swallowClick = true;
      this.host.onPressCancel?.(event);
      this.notify('press-cancel', event);
    }
    this.stopHold();
    this.host.onPressEnd?.(event);
    this.notify('press-end', event);
    this.setPressing(false);
  }

  move(event: PointerEvent): void {
    if (!this.pressing || event.pointerType !== 'touch') return;
    const distance = Math.hypot(
      event.clientX - this.origin.x,
      event.clientY - this.origin.y,
    );
    if (distance > this.host.touchSlop) this.end(false, event);
  }

  leave(event: Event): void {
    if (!this.pressing) return;
    this.outside = true;
    this.end(false, event);
  }

  enter(event: PointerEvent): void {
    if (!this.outside || !this.host.rearmOnReenter || event.buttons !== 1)
      return;
    this.start(this.pointerType, event);
  }

  private startHold(): void {
    const duration = this.host.holdToConfirmMs;
    const began = Date.now();
    this.holdProgress = 0;
    this.holdTimer = setInterval(() => {
      this.holdProgress = Math.min(1, (Date.now() - began) / duration);
      this.host.onHoldProgress?.(this.holdProgress);
      this.host.requestUpdate();
      if (this.holdProgress < 1) return;
      clearInterval(this.holdTimer);
      this.holdTimer = undefined;
      this.holdProgress = 0;
      this.host.onHoldConfirm?.();
      this.notify('hold-confirm', {});
      this.approved?.();
    }, 16);
  }

  private stopHold(): void {
    if (this.holdTimer === undefined) return;
    clearInterval(this.holdTimer);
    this.holdTimer = undefined;
    this.host.onHoldCancel?.(this.holdProgress);
    this.holdProgress = 0;
  }

  private ignore(reason: WarButtonIgnoredEvent['reason']): void {
    this.host.onActivateIgnored?.({ reason });
    this.notify('activate-ignored', { reason });
  }

  veto(reason: WarButtonVetoEvent['reason'], error?: unknown): void {
    this.host.onActivateVetoed?.({ reason, error });
    this.notify('activate-vetoed', { reason, error });
  }

  ignorePending(): void {
    this.ignore('pending');
  }

  /**
   * Decides what a click does: `now` runs it synchronously, `deferred` runs
   * `perform` later, `rejected` drops it.
   */
  gate(native: Event, perform: () => void): 'now' | 'deferred' | 'rejected' {
    if (this.swallowClick) {
      this.swallowClick = false;
      return 'rejected';
    }
    const host = this.host;
    const now = Date.now();
    const since = now - this.lastAccepted;
    if (host.doubleClickGuard > 0 && since < host.doubleClickGuard) {
      this.ignore('double-click');
      return 'rejected';
    }
    if (host.throttleMs > 0 && since < host.throttleMs) {
      this.ignore('throttle');
      return 'rejected';
    }
    if (this.checking || this.asking) {
      this.ignore('pending');
      return 'rejected';
    }
    const accept = () => {
      this.lastAccepted = Date.now();
      if (host.haptic) host.ownerDocument.defaultView?.navigator.vibrate?.(10);
    };
    if (host.holdToConfirmMs > 0) {
      this.approved = () => {
        accept();
        perform();
      };
      this.ignore('hold');
      return 'rejected';
    }
    if (host.confirmMode === 'two-step' && !this.armed) {
      this.armed = true;
      if (host.confirmTimeout > 0)
        this.armTimer = setTimeout(
          () => this.disarm('timeout'),
          host.confirmTimeout,
        );
      host.requestUpdate();
      return 'rejected';
    }
    this.armed = false;
    clearTimeout(this.armTimer);

    const event = this.event(native);
    const verdict = host.onBeforeActivate?.(event);
    if (event.defaultPrevented) {
      this.veto('prevented');
      return 'rejected';
    }
    if (verdict === false) {
      this.veto('false');
      return 'rejected';
    }
    const ask = () => {
      if (host.confirmMode !== 'popover') {
        accept();
        perform();
        return;
      }
      this.asking = true;
      this.approved = () => {
        accept();
        perform();
      };
      host.requestUpdate();
    };
    if (isThenable(verdict)) {
      this.checking = true;
      host.requestUpdate();
      verdict.then(
        (value) => {
          this.checking = false;
          host.requestUpdate();
          if (value === false) this.veto('false');
          else ask();
        },
        (error: unknown) => {
          this.checking = false;
          host.requestUpdate();
          this.veto('rejected', error);
        },
      );
      return 'deferred';
    }
    if (host.confirmMode === 'popover') {
      ask();
      return 'deferred';
    }
    accept();
    return 'now';
  }

  answer(confirmed: boolean): void {
    if (!this.asking) return;
    this.asking = false;
    this.host.requestUpdate();
    if (confirmed) this.approved?.();
    else this.veto('cancelled');
  }

  disarm(reason: 'timeout' | 'escape' | 'blur'): void {
    if (!this.armed) return;
    this.armed = false;
    clearTimeout(this.armTimer);
    this.host.onConfirmDisarm?.(reason);
    this.host.requestUpdate();
  }

  /** Applies the debounce policy around the activation handler. */
  schedule(run: () => void): void {
    const { debounceMs, debounceMode } = this.host;
    if (!(debounceMs > 0)) {
      run();
      return;
    }
    const leading = this.debounceTimer === undefined;
    clearTimeout(this.debounceTimer);
    if (leading && debounceMode !== 'trailing') run();
    else if (debounceMode !== 'leading') this.pendingRun = run;
    this.debounceTimer = setTimeout(() => {
      this.debounceTimer = undefined;
      const last = this.pendingRun;
      this.pendingRun = undefined;
      last?.();
    }, debounceMs);
  }

  private addRipple(event: PointerEvent | undefined): void {
    const base =
      this.host.shadowRoot?.querySelector<HTMLElement>('[part=base]');
    if (!base) return;
    const rect = base.getBoundingClientRect();
    const max = Math.max(1, this.host.rippleMaxConcurrent ?? 4);
    while (this.liveRipples.length >= max)
      this.recycleRipple(this.liveRipples[0]);
    const ripple =
      this.pool.pop() ?? this.host.ownerDocument.createElement('span');
    ripple.setAttribute('part', 'ripple');
    ripple.setAttribute('aria-hidden', 'true');
    ripple.style.left = `${event ? event.clientX - rect.left : rect.width / 2}px`;
    ripple.style.top = `${event ? event.clientY - rect.top : rect.height / 2}px`;
    base.append(ripple);
    this.liveRipples.push(ripple);
    setTimeout(() => this.recycleRipple(ripple), 500);
  }

  /** Ripples in flight and spare elements kept for reuse. */
  readonly liveRipples: HTMLElement[] = [];
  private readonly pool: HTMLElement[] = [];

  private recycleRipple(ripple: HTMLElement | undefined): void {
    if (!ripple) return;
    const index = this.liveRipples.indexOf(ripple);
    if (index < 0) return;
    this.liveRipples.splice(index, 1);
    ripple.remove();
    if (this.pool.length < (this.host.ripplePoolSize ?? 4))
      this.pool.push(ripple);
  }

  dispose(): void {
    clearTimeout(this.longTimer);
    clearTimeout(this.armTimer);
    clearTimeout(this.debounceTimer);
    clearInterval(this.holdTimer);
    this.debounceTimer = this.holdTimer = undefined;
    this.pendingRun = this.approved = undefined;
    this.pressing = this.armed = this.asking = this.checking = false;
  }
}

export const buttonPressStyles = css`
  [part='ripple'] {
    position: absolute;
    inline-size: 0.75rem;
    block-size: 0.75rem;
    margin: -0.375rem 0 0 -0.375rem;
    border-radius: 50%;
    background: currentcolor;
    opacity: 0.3;
    pointer-events: none;
    animation: war-button-ripple 500ms ease-out forwards;
  }
  @keyframes war-button-ripple {
    to {
      transform: scale(8);
      opacity: 0;
    }
  }
  [part='hold'] {
    position: absolute;
    inset-block-end: 0;
    inset-inline-start: 0;
    block-size: 3px;
    background: currentcolor;
  }
  [part='confirm'] {
    display: inline-flex;
    gap: var(--war-space-sm);
    align-items: center;
    padding: var(--war-space-sm);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    border: 1px solid currentcolor;
    border-radius: var(--war-radius-sm);
  }
  @media (prefers-reduced-motion: reduce) {
    [part='ripple'] {
      display: none;
    }
  }
`;
