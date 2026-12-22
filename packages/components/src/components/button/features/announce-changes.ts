/**
 * Live announcements (`announce-changes`, `announce-throttle-ms`,
 * `announce-politeness`) of badge and dot changes.
 */
import {
  featureModule,
  type WarFeatureController,
} from '../../../base/features.js';
import { getButtonLiveRegion } from '../button-content.js';
import type { WarButton } from '../war-button.js';
import type * as Badge from './badge.js';

const TIMERS = new WeakMap<WarButton, ReturnType<typeof setTimeout>>();

/** Announces the badge and dot after the throttle interval, once per burst. */
export function emitChangeAnnouncement(host: WarButton): void {
  if (TIMERS.has(host)) return;
  TIMERS.set(
    host,
    setTimeout(() => {
      TIMERS.delete(host);
      const message = [
        featureModule<typeof Badge>(host, 'badge')?.getBadgeText(host)?.spoken,
        host.dot ? host.dotLabel : undefined,
      ]
        .filter(Boolean)
        .join(', ');
      if (message)
        getButtonLiveRegion(host.ownerDocument, host.announcePoliteness).textContent =
          message;
    }, host.announceThrottleMs),
  );
}

/** Schedules an announcement when the badge or dot changes after the first render. */
export function createController(host: WarButton): WarFeatureController {
  let last: unknown[] | undefined;
  return {
    willUpdate(changed) {
      // A late part marks its properties again: announce only new values.
      const before = last;
      last = [host.badge, host.dot, host.dotLabel];
      if (
        last.some((value, at) => !before || !Object.is(before[at], value)) &&
        host.hasUpdated &&
        host.announceChanges &&
        (changed.has('badge') || changed.has('dot') || changed.has('dotLabel'))
      )
        emitChangeAnnouncement(host);
    },
    hostDisconnected() {
      clearTimeout(TIMERS.get(host));
      TIMERS.delete(host);
    },
  };
}
