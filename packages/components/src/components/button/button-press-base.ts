import type {
  ButtonPressHost,
  WarButtonIgnoredEvent,
  WarButtonPressEvent,
  WarButtonVetoEvent,
} from './button-press.js';
import type { WarButtonActivateEvent } from './button-state.js';

type PointerKind = WarButtonActivateEvent['pointerType'];

/** The press itself: state, hold, ripples and debounce of one button. */
export class ButtonPressBase {
  pressing = false;
  armed = false;
  asking = false;
  checking = false;
  holdProgress = 0;
  pointerType: PointerKind = 'virtual';
  protected swallowClick = false;
  protected outside = false;
  protected origin = { x: 0, y: 0 };
  protected lastAccepted = -Infinity;
  protected longTimer?: ReturnType<typeof setTimeout>;
  protected armTimer?: ReturnType<typeof setTimeout>;
  protected debounceTimer?: ReturnType<typeof setTimeout>;
  protected holdTimer?: ReturnType<typeof setInterval>;
  protected pendingRun?: () => void;
  protected approved?: () => void;

  constructor(protected readonly host: ButtonPressHost) {}

  protected event(nativeEvent: Event | undefined): WarButtonPressEvent {
    let isPrevented = false;
    return {
      pointerType: this.pointerType,
      nativeEvent,
      get defaultPrevented() {
        return isPrevented;
      },
      preventDefault() {
        isPrevented = true;
      },
    };
  }

  protected notify(name: string, detail: unknown): void {
    this.host.dispatchEvent(
      new CustomEvent(`war-${name}`, {
        detail,
        bubbles: true,
        composed: true,
      }),
    );
  }

  protected setPressing(pressing: boolean): void {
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

  protected startHold(): void {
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

  protected stopHold(): void {
    if (this.holdTimer === undefined) return;
    clearInterval(this.holdTimer);
    this.holdTimer = undefined;
    this.host.onHoldCancel?.(this.holdProgress);
    this.holdProgress = 0;
  }

  protected ignore(reason: WarButtonIgnoredEvent['reason']): void {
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

  protected addRipple(event: PointerEvent | undefined): void {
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
  protected readonly pool: HTMLElement[] = [];

  protected recycleRipple(ripple: HTMLElement | undefined): void {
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
