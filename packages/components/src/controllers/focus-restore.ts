import { type ReactiveController } from 'lit';
import { activeElement, canFocus, type ControllerHost } from './focus-utils.js';

/** Saves and restores focus around disclosure and overlay interactions. */
export class FocusRestoreController implements ReactiveController {
  private previous?: HTMLElement;

  constructor(private readonly host: ControllerHost) {
    host.addController(this);
  }

  capture(): void {
    const focused = activeElement(this.host.ownerDocument);
    this.previous = focused instanceof HTMLElement ? focused : undefined;
  }

  restore(fallback?: HTMLElement): void {
    const target = this.previous;
    this.previous = undefined;
    if (target?.isConnected && canFocus(target)) target.focus();
    else if (fallback?.isConnected && canFocus(fallback)) fallback.focus();
  }

  hostDisconnected(): void {
    this.restore();
  }
}
