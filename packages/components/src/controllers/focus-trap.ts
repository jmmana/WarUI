import { type ReactiveController } from 'lit';
import { activeElement, canFocus, type ControllerHost } from './focus-utils.js';

/** Active traps per document. Only the most recently activated trap is in charge. */
const stacks = new WeakMap<Document, FocusTrapController[]>();

function stackFor(document: Document): FocusTrapController[] {
  let stack = stacks.get(document);
  if (!stack) {
    stack = [];
    stacks.set(document, stack);
  }
  return stack;
}

/** Cycles Tab and keeps focus in a caller-provided sequence while active. */
export class FocusTrapController implements ReactiveController {
  private enabled = false;
  private last?: HTMLElement;

  constructor(
    private readonly host: ControllerHost,
    private readonly items: () => readonly HTMLElement[],
  ) {
    host.addController(this);
  }

  activate(): void {
    if (this.enabled) return;
    this.enabled = true;
    stackFor(this.host.ownerDocument).push(this);
    this.host.ownerDocument.addEventListener('keydown', this.handleKey, true);
    this.host.ownerDocument.addEventListener('focusin', this.handleFocus, true);
    const focused = activeElement(this.host.ownerDocument);
    const inside = this.focusable().find((item) => item === focused);
    if (inside) this.last = inside;
    else this.focusFirst();
  }

  deactivate(): void {
    if (!this.enabled) return;
    this.enabled = false;
    this.last = undefined;
    const stack = stackFor(this.host.ownerDocument);
    const index = stack.indexOf(this);
    if (index >= 0) stack.splice(index, 1);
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

  private isTop(): boolean {
    return stackFor(this.host.ownerDocument).at(-1) === this;
  }

  private focusable(): HTMLElement[] {
    return this.items().filter(
      (item) => item.isConnected && item.tabIndex >= 0 && canFocus(item),
    );
  }

  private focusFirst(): void {
    const first = this.focusable()[0];
    if (!first) return;
    this.last = first;
    first.focus();
  }

  private readonly handleFocus = (event: FocusEvent): void => {
    if (!this.isTop()) return;
    const items = this.focusable();
    const path = event.composedPath();
    const inside = items.find((item) => path.includes(item));
    if (inside) {
      this.last = inside;
      return;
    }
    const back = this.last && items.includes(this.last) ? this.last : items[0];
    back?.focus();
  };

  private readonly handleKey = (event: KeyboardEvent): void => {
    if (event.key !== 'Tab' || event.defaultPrevented || !this.isTop()) return;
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
