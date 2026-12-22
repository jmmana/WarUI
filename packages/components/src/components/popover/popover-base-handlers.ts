import { getPopoverHost } from './popover-host.js';
import { getPopoverSurface } from './popover-surface-loader.js';
import { WarPopoverBaseOverlay } from './popover-base-overlay.js';

/** Listeners of the open panel and announcements of the popover. */
export abstract class WarPopoverBaseHandlers extends WarPopoverBaseOverlay {
  // Listeners are only added once the panel code has arrived.
  private readonly handleKeydown = (event: KeyboardEvent): void =>
    getPopoverSurface()?.handlePanelKey(getPopoverHost(this), event);
  private readonly handleOutsidePointer = (event: PointerEvent): void =>
    getPopoverSurface()?.handleOutsidePress(getPopoverHost(this), event);
  private readonly handlePanelFocus = (event: FocusEvent): void =>
    getPopoverSurface()?.handleFocusIn(getPopoverHost(this), event);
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
