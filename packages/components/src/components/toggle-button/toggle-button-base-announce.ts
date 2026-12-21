import { toggleStateName } from './toggle-button-intl.js';
import { devWarn } from '../../base/dev-warn.js';
import { getToggleButtonHost } from './toggle-button-host.js';
import { WarToggleButtonBaseLifecycle } from './toggle-button-base-lifecycle.js';

/** Live announcements and labelling warnings of the toggle button. */
export abstract class WarToggleButtonBaseAnnounce extends WarToggleButtonBaseLifecycle {
  /** Speaks the new state politely: the custom pressed/unpressed label, or "pressed" / "not pressed". @exception default-path */
  private announceState(): void {
    const host = getToggleButtonHost(this);
    const now = host.pressedState;
    if (host.announced === undefined) {
      host.announced = now;
      return;
    }
    if (now === host.announced) return;
    host.announced = now;
    if (!this.announceChanges) return;
    host.liveText =
      (now ? this.pressedLabel : this.unpressedLabel)?.trim() ||
      toggleStateName(this.effectiveLocale, now, this.i18n);
  }
  /** Development warning for a toggle that has no accessible name at all. @exception default-path */
  private warnUnlabelled(): void {
    const host = getToggleButtonHost(this);
    if (host.warned) return;
    const named =
      this.label.trim() ||
      host.slotText ||
      this.pressedLabel ||
      this.unpressedLabel ||
      this.labelledBy ||
      this.getAttribute('aria-label') ||
      this.getAttribute('aria-labelledby');
    if (named) return;
    host.warned = true;
    devWarn(
      'war-toggle-button',
      'has no visible text, label, aria-label or labelled-by: screen readers cannot name it.',
    );
  }
}
