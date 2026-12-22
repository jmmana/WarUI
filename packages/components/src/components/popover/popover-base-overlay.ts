import { GROUP_CLOSED_AT } from './popover-shared.js';
import { getPopoverHost } from './popover-host.js';
import {
  getPopoverSurface,
  loadPopoverSurface,
} from './popover-surface-loader.js';
import { WarPopoverBasePosition } from './popover-base-position.js';

/** Mounting and unmounting the floating panel. */
export abstract class WarPopoverBaseOverlay extends WarPopoverBasePosition {
  /** The open that waits for the panel code. */
  private pendingOpen?: Promise<void> | undefined;
  private applyMount(): void {
    const host = getPopoverHost(this);
    clearTimeout(host.phaseTimer);
    if (host.present && host.phase !== 'closing') return;
    this.teardownOpen();
    host.present = true;
    host.phase = host.effectiveDuration() ? 'opening' : 'open';
    host.openedAt = host.now();
    host.stats.opens++;
    host.stats.reasons[host.reason] =
      (host.stats.reasons[host.reason] ?? 0) + 1;
    void this.updateComplete.then(() => this.openPanel());
  }
  /** Activates the panel now, or as soon as its code arrives. */
  private openPanel(): void {
    const surface = getPopoverSurface();
    if (surface) return surface.openPanelOnScreen(getPopoverHost(this));
    if (this.pendingOpen) return;
    this.pendingOpen = loadPopoverSurface().then((loaded) => {
      this.pendingOpen = undefined;
      if (loaded) loaded.openPanelOnScreen(getPopoverHost(this));
      // Without its code the panel cannot be dismissed: close it, so the next use retries.
      else if (this.open) void this.hide('api');
    });
  }
  private startAutoClose(): void {
    const host = getPopoverHost(this);
    clearTimeout(host.autoTimer);
    if (this.autoClose > 0 && this.open)
      host.autoTimer = setTimeout(
        () => void this.hide('timeout'),
        this.autoClose,
      );
  }
  private teardownOpen(): void {
    const host = getPopoverHost(this);
    if (host.frame) {
      this.ownerDocument.defaultView?.cancelAnimationFrame(host.frame);
      host.frame = 0;
    }
    for (const dispose of host.openCleanup.splice(0)) dispose();
    clearTimeout(host.autoTimer);
  }
  /** Removes the calendar DOM and releases everything; the instance can be mounted again. */
  private unmount(immediate = false): void {
    const host = getPopoverHost(this);
    if (!host.present) return;
    const focusWasInside = host.containsNode(this.deepActive());
    this.teardownOpen();
    host.abort?.abort();
    host.pinned = false;
    host.stats.closes++;
    host.stats.openMs += host.now() - host.openedAt;
    if (this.group) GROUP_CLOSED_AT.set(this.group, Date.now());
    host.anchorElement?.setAttribute('aria-expanded', 'false');
    const reason = host.reason;
    this.rememberDismissal(reason);
    this.restoreAnchorFocus(reason, focusWasInside);
    clearTimeout(host.phaseTimer);
    const duration = immediate ? 0 : host.effectiveDuration();
    if (duration) {
      host.phase = 'closing';
      host.phaseTimer = setTimeout(() => this.finishClose(reason), duration);
    } else this.finishClose(reason);
    if (!immediate)
      host.say(host.text('popoverClosed', { name: host.accessibleName() }));
  }
  private rememberDismissal(reason: string): void {
    const host = getPopoverHost(this);
    if (
      this.persistKey &&
      ['close-button', 'escape', 'action', 'confirm', 'cancel'].includes(reason)
    )
      try {
        localStorage.setItem(
          `war-popover:${this.persistKey}`,
          String(host.now()),
        );
      } catch {
        /* storage disabled */
      }
  }
  private restoreAnchorFocus(reason: string, focusWasInside: boolean): void {
    const host = getPopoverHost(this);
    if (
      this.returnFocus &&
      focusWasInside &&
      !['outside', 'blur', 'group'].includes(reason)
    ) {
      host.restoring = true;
      (host.anchorElement as HTMLElement | null)?.focus();
      host.restoring = false;
    }
  }
  private finishClose(reason: string): void {
    const host = getPopoverHost(this);
    const panel = host.panel;
    try {
      if (panel?.matches(':popover-open')) panel.hidePopover();
    } catch {
      /* no top layer */
    }
    host.present = false;
    host.phase = 'closed';
    host.fire('after-close', { open: false, reason });
  }
  protected deepActive(): Element | null {
    let active = this.ownerDocument.activeElement;
    while (active?.shadowRoot?.activeElement)
      active = active.shadowRoot.activeElement;
    return active;
  }
}
