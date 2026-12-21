import type * as Announce from './features/announce.js';
import { handleFeatureCall } from '../../base/handle-feature-call.js';
import { devWarn } from '../../base/dev-warn.js';
import { getToggleButtonHost } from './toggle-button-host.js';
import { WarToggleButtonBaseLifecycle } from './toggle-button-base-lifecycle.js';

/** Live announcements and labelling warnings of the toggle button. */
export abstract class WarToggleButtonBaseAnnounce extends WarToggleButtonBaseLifecycle {
  /** Speaks the new state politely: the custom pressed/unpressed label, or "pressed" / "not pressed". @exception default-path */
  private emitStateAnnouncement(): void {
    const host = getToggleButtonHost(this);
    const now = host.pressedState;
    if (host.announced === undefined) {
      host.announced = now;
      return;
    }
    if (now === host.announced) return;
    host.announced = now;
    if (!this.announceChanges) return;
    const own = (now ? this.pressedLabel : this.unpressedLabel)?.trim();
    if (own) {
      host.liveText = own;
      return;
    }
    const locale = this.effectiveLocale;
    handleFeatureCall<typeof Announce>(this, 'announce', (feature) => {
      // A later change may have spoken while the dictionaries were loading.
      if (host.announced !== now) return;
      host.liveText = feature.toggleStateName(locale, now, this.i18n);
    });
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
