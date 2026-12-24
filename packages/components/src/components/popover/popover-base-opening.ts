import type { WarPopoverReason } from './popover-types.js';
import { getPopoverHost } from './popover-host.js';
import {
  getFloatingLibrary,
  loadFloatingLibrary,
} from '../../controllers/overlay/floating-loader.js';
import type { WarPopover } from './war-popover.js';
import {
  getPopoverSurface,
  loadPopoverSurface,
} from './popover-surface-loader.js';
import { WarPopoverBaseText } from './popover-base-text.js';
import { readMotionDuration } from '../../controllers/overlay/motion-token.js';

/** Showing, hiding, toggling and persistence of the popover. */
export abstract class WarPopoverBaseOpening extends WarPopoverBaseText {
  /** Closes, detaches listeners and removes the element. */
  destroy(): void {
    this.remove();
  }
  /** Cancels the open, close, phase and auto-close timers. */
  private clearTimers(): void {
    const host = getPopoverHost(this);
    clearTimeout(host.openTimer);
    clearTimeout(host.closeTimer);
    clearTimeout(host.phaseTimer);
    clearTimeout(host.autoTimer);
  }
  /** Opens the popover. Resolves `false` when a rule or listener refuses. */
  async show(reason: WarPopoverReason = 'api'): Promise<boolean> {
    const host = getPopoverHost(this);
    clearTimeout(host.closeTimer);
    if (this.open) return true;
    if (this.disabled || host.anchorDisabled()) {
      host.fire('blocked', { reason: 'disabled' });
      return false;
    }
    if (!host.fire('before-open', { open: true, reason }, true)) {
      host.fire('blocked', { reason: 'cancelled' });
      return false;
    }
    if (this.canOpen) {
      let allowed = false;
      try {
        allowed = await this.canOpen();
      } catch {
        allowed = false;
      }
      if (!allowed) {
        host.fire('blocked', { reason: 'rule' });
        return false;
      }
    }
    this.request(true, reason);
    await this.settled();
    // Resolve with the panel in place, also when this is the first download.
    if (this.open && !(getPopoverSurface() && getFloatingLibrary())) {
      await loadPopoverSurface();
      if (!this.inline) await loadFloatingLibrary();
      await (this as unknown as WarPopover).reposition();
    }
    return this.open;
  }
  /** Closes the popover. Resolves `false` when a listener or guard refuses. */
  async hide(reason: WarPopoverReason = 'api'): Promise<boolean> {
    const host = getPopoverHost(this);
    clearTimeout(host.openTimer);
    if (!this.open) return true;
    if (!host.fire('before-close', { open: false, reason }, true)) return false;
    if (this.guard && !(await this.guard(reason))) return false;
    this.request(false, reason);
    await this.settled();
    return !this.open;
  }
  /**
   * Opens when closed, closes when open.
   */
  toggle(reason: WarPopoverReason = 'api'): Promise<boolean> {
    return this.open ? this.hide(reason) : this.show(reason);
  }
  private request(open: boolean, reason: WarPopoverReason): void {
    const host = getPopoverHost(this);
    host.reason = reason;
    if (!this.controlled) this.open = open;
    host.fire('open-change', { open, reason });
  }
  private async settled(): Promise<void> {
    await this.updateComplete;
    if (this.effectiveDuration() > 0)
      await new Promise((done) =>
        setTimeout(done, this.effectiveDuration() + 20),
      );
  }
  /** Transition duration in milliseconds, zero when motion is reduced. */
  private effectiveDuration(): number {
    if (this.transition === 'none' || this.motion === 'reduce') return 0;
    const reduced = this.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (reduced && this.motion !== 'full') return 0;
    // 150 is the default: the shared token replaces it only when the app set no duration.
    const own = this.duration !== 150 || this.hasAttribute('duration');
    return own ? Math.max(0, this.duration) : readMotionDuration(this, 150);
  }
  private dismissedBefore(): boolean {
    const host = getPopoverHost(this);
    if (!this.persistKey) return false;
    try {
      const at = Number(
        localStorage.getItem(`war-popover:${this.persistKey}`) ?? NaN,
      );
      if (Number.isNaN(at)) return false;
      return !this.persistDays || host.now() - at < this.persistDays * 864e5;
    } catch {
      return false;
    }
  }
  /** Forgets that a persisted popover was dismissed. */
  resetPersistence(): void {
    try {
      localStorage.removeItem(`war-popover:${this.persistKey}`);
    } catch {
      /* storage disabled */
    }
  }
}
