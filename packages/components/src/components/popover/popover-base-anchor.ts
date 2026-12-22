import type { WarPopoverReason } from './popover-types.js';
import { GROUP_CLOSED_AT } from './popover-shared.js';
import '@floating-ui/dom';
import { getPopoverHost } from './popover-host.js';
import { WarPopoverBaseOpening } from './popover-base-opening.js';

/** Anchor resolution and listener helpers of the popover. */
export abstract class WarPopoverBaseAnchor extends WarPopoverBaseOpening {
  protected get panel(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('[part="panel"]');
  }
  /** Runs the anchor step of the guide. */
  protected resolveAnchor(): Element | null {
    const step = this.steps?.[this.stepIndex];
    const wanted = step?.anchor ?? this.anchor;
    if (wanted instanceof Element) return wanted;
    if (wanted && wanted !== 'selection') {
      const root = this.getRootNode() as Document | ShadowRoot;
      return (
        root.querySelector(wanted) ?? this.ownerDocument.querySelector(wanted)
      );
    }
    return this.querySelector(':scope > [slot="trigger"]');
  }
  protected anchorDisabled(): boolean {
    const host = getPopoverHost(this);
    return !!host.anchorElement?.matches(':disabled, [aria-disabled="true"]');
  }
  /** Removes the anchor listeners and forgets the anchor. */
  private unbindAnchor(): void {
    const host = getPopoverHost(this);
    for (const dispose of host.anchorCleanup.splice(0)) dispose();
    host.anchorElement = null;
  }
  /** Listens for a spoken name with the browser's own speech recognition. */
  protected listen<T extends Event>(
    store: (() => void)[],
    target: EventTarget,
    type: string,
    handler: (event: T) => void,
    capture = false,
  ): void {
    target.addEventListener(type, handler as EventListener, capture);
    store.push(() =>
      target.removeEventListener(type, handler as EventListener, capture),
    );
  }
  private has(trigger: string): boolean {
    return this.trigger.split(/[\s|]+/).includes(trigger);
  }
  private later(open: boolean, reason: WarPopoverReason): void {
    const host = getPopoverHost(this);
    clearTimeout(host.openTimer);
    clearTimeout(host.closeTimer);
    if (open) {
      const warm =
        this.group &&
        Date.now() - (GROUP_CLOSED_AT.get(this.group) ?? 0) < this.skipDelay;
      const delay = warm ? 0 : this.openDelay;
      if (delay <= 0) void this.show(reason);
      else host.openTimer = setTimeout(() => void this.show(reason), delay);
    } else if (!host.pinned) {
      host.closeTimer = setTimeout(
        () => void this.hide(reason),
        this.closeDelay,
      );
    }
  }
}
