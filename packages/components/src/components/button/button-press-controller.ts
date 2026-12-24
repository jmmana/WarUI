import { isThenable } from '../../functions/misc/is-thenable.js';
import { ButtonPressBase } from './button-press-base.js';

type Verdict = 'now' | 'deferred' | 'rejected';

/** Press lifecycle, rate guards and confirmation modes of one button. */
export class ButtonPressController extends ButtonPressBase {
  /**
   * Decides what a click does: `now` runs it synchronously, `deferred` runs
   * `perform` later, `rejected` drops it.
   */
  gate(native: Event, perform: () => void): Verdict {
    if (this.swallowClick) {
      this.swallowClick = false;
      return 'rejected';
    }
    if (this.isRateLimited()) return 'rejected';
    const host = this.host;
    const accept = () => {
      this.lastAccepted = Date.now();
      if (host.haptic) host.ownerDocument.defaultView?.navigator.vibrate?.(10);
    };
    if (this.isWaitingForConfirm(accept, perform)) return 'rejected';
    return this.getVerdict(native, accept, perform);
  }

  /** Whether a guard, the throttle or a pending answer drops the click. */
  private isRateLimited(): boolean {
    const { doubleClickGuard, throttleMs } = this.host;
    const since = Date.now() - this.lastAccepted;
    let reason: 'double-click' | 'throttle' | 'pending' | undefined;
    if (doubleClickGuard > 0 && since < doubleClickGuard)
      reason = 'double-click';
    else if (throttleMs > 0 && since < throttleMs) reason = 'throttle';
    else if (this.checking || this.asking) reason = 'pending';
    if (reason) this.ignore(reason);
    return !!reason;
  }

  /** Whether the click only arms the button, or a hold must finish first. */
  private isWaitingForConfirm(
    accept: () => void,
    perform: () => void,
  ): boolean {
    const host = this.host;
    if (host.holdToConfirmMs > 0) {
      this.approved = () => {
        accept();
        perform();
      };
      this.ignore('hold');
      return true;
    }
    if (host.confirmMode === 'two-step' && !this.armed) {
      this.armed = true;
      if (host.confirmTimeout > 0)
        this.armTimer = setTimeout(
          () => this.disarm('timeout'),
          host.confirmTimeout,
        );
      host.requestUpdate();
      return true;
    }
    this.armed = false;
    clearTimeout(this.armTimer);
    return false;
  }

  /** Asks `onBeforeActivate`, then the popover when there is one. */
  private getVerdict(
    native: Event,
    accept: () => void,
    perform: () => void,
  ): Verdict {
    const host = this.host;
    const event = this.event(native);
    const verdict = host.onBeforeActivate?.(event);
    if (event.defaultPrevented || verdict === false) {
      this.veto(event.defaultPrevented ? 'prevented' : 'false');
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
      this.handleVerdict(verdict, ask);
      return 'deferred';
    }
    if (host.confirmMode === 'popover') {
      ask();
      return 'deferred';
    }
    accept();
    return 'now';
  }

  /** Waits for an asynchronous `onBeforeActivate`. */
  private handleVerdict(
    verdict: PromiseLike<boolean | void>,
    ask: () => void,
  ): void {
    const settle = () => {
      this.checking = false;
      this.host.requestUpdate();
    };
    this.checking = true;
    this.host.requestUpdate();
    void verdict.then(
      (value) => {
        settle();
        if (value === false) this.veto('false');
        else ask();
      },
      (error: unknown) => {
        settle();
        this.veto('rejected', error);
      },
    );
  }
}
