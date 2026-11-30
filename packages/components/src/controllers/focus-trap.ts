import { type ReactiveController } from 'lit';
import { activeElement, canFocus, type ControllerHost } from './focus-utils.js';

/** Cycles Tab and keeps focus in a caller-provided sequence while active. */
export class FocusTrapController implements ReactiveController {
  private enabled = false;

  constructor(
    private readonly host: ControllerHost,
    private readonly items: () => readonly HTMLElement[],
  ) {
    host.addController(this);
  }

  activate(): void {
    if (this.enabled) return;
    this.enabled = true;
    this.host.ownerDocument.addEventListener('keydown', this.handleKey, true);
    this.host.ownerDocument.addEventListener('focusin', this.handleFocus, true);
    const focused = activeElement(this.host.ownerDocument);
    if (!this.focusable().some((item) => item === focused)) {
      this.focusFirst();
    }
  }

  deactivate(): void {
    if (!this.enabled) return;
    this.enabled = false;
    this.host.ownerDocument.removeEventListener(
      'keydown',
      this.handleKey,
      true,
    );
    this.host.ownerDocument.removeEventListener(
      'focusin',
      this.handleFocus,
      true,
    );
  }

  hostDisconnected(): void {
    this.deactivate();
  }

  private focusable(): HTMLElement[] {
    return this.items().filter(
      (item) => item.isConnected && item.tabIndex >= 0 && canFocus(item),
    );
  }

  private focusFirst(): void {
    this.focusable()[0]?.focus();
  }

  private readonly handleFocus = (event: FocusEvent): void => {
    const path = event.composedPath();
    if (!this.focusable().some((item) => path.includes(item)))
      this.focusFirst();
  };

  private readonly handleKey = (event: KeyboardEvent): void => {
    if (event.key !== 'Tab' || event.defaultPrevented) return;
    const items = this.focusable();
    const focused = activeElement(this.host.ownerDocument);
    const index = items.findIndex((item) => item === focused);
    if (!items.length) return;
    event.preventDefault();
    const next =
      index < 0
        ? event.shiftKey
          ? items.length - 1
          : 0
        : (index + (event.shiftKey ? -1 : 1) + items.length) % items.length;
    items[next]?.focus();
  };
}
