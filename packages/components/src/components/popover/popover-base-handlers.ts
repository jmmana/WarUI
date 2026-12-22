import '@floating-ui/dom';
import { getPopoverHost } from './popover-host.js';
import { WarPopoverBaseOverlay } from './popover-base-overlay.js';

/** Keyboard, outside-click and focus handlers and announcements of the popover. */
export abstract class WarPopoverBaseHandlers extends WarPopoverBaseOverlay {
  /** Handles Escape and the keys that move focus while open. */
  private readonly onKey = (event: KeyboardEvent): void => {
    const host = getPopoverHost(this);
    if (event.defaultPrevented) return;
    if (event.key === 'Escape') {
      if (!this.closeOnEscape || !host.isTop()) return;
      event.preventDefault();
      void this.hide('escape');
      return;
    }
    const custom = this.keymap?.[event.key];
    if (custom && host.isTop()) {
      event.preventDefault();
      custom();
      return;
    }
    const inside = event.composedPath().includes(host.panel!);
    if (event.key === 'Tab' && inside && host.isTop()) {
      const items = host.focusables();
      const index = items.indexOf(host.deepActive() as HTMLElement);
      const leaving = event.shiftKey ? index <= 0 : index === items.length - 1;
      if (!leaving) return;
      if (this.modal || this.trapFocus) {
        event.preventDefault();
        items[event.shiftKey ? items.length - 1 : 0]?.focus();
      } else if (this.tabInto && host.anchorElement) {
        (host.anchorElement as HTMLElement).focus();
        if (event.shiftKey) event.preventDefault();
        void this.hide('blur');
      }
    }
  };
  private readonly onOutside = (event: PointerEvent): void => {
    const host = getPopoverHost(this);
    if (!this.closeOnOutside || this.modal) return;
    const path = event.composedPath();
    if (path.includes(host.panel!)) return;
    if (host.anchorElement && path.includes(host.anchorElement)) return;
    if (path.includes(this) && !path.includes(host.anchorElement!)) {
      const backdrop = this.renderRoot.querySelector('[part="backdrop"]');
      if (!backdrop || !path.includes(backdrop)) return;
    }
    void this.hide('outside');
  };
  private readonly onFocusIn = (event: FocusEvent): void => {
    const host = getPopoverHost(this);
    if (!(this.modal || this.trapFocus) || !host.isTop()) return;
    const path = event.composedPath();
    if (!path.includes(host.panel!) && !path.includes(this)) this.focusPanel();
  };
  private say(message: string): void {
    const host = getPopoverHost(this);
    const level = this.variant === 'validation' ? 'assertive' : this.announce;
    if (level === 'off' || !message) return;
    const live = this.renderRoot.querySelector<HTMLElement>('[part="live"]');
    if (live) live.textContent = message;
    host.fire('announce', { message });
  }
  /** Name from aria-label, aria-labelledby, an associated <label>, then `label`. */
  private accessibleName(): string {
    const host = getPopoverHost(this);
    return (
      this.label ||
      this.steps?.[this.stepIndex]?.heading ||
      this.heading ||
      host.text('popoverLabel')
    );
  }
  private describeAnchor(): void {
    const host = getPopoverHost(this);
    if (this.variant === 'tooltip')
      host.anchorElement?.setAttribute('aria-description', host.describe());
  }
}
