/**
 * Polite live-region announcements of selection changes.
 * Roadmap IDs: CHECK-A05-F04, CHECK-A09-F11.
 */
import { WarUITestMode } from '../../../base/dev-warn.js';
import type { WarCheckboxGroup } from '../war-checkbox-group.js';
import type { CheckboxGroupInternals } from './internals.js';

export function queue(host: WarCheckboxGroup, message: string): void {
  const h = host as unknown as CheckboxGroupInternals;
  if (!h.announce || h.announceLevel === 'off') return;
  h.pendingAnnouncement = message;
  if (h.announcementTimer) clearTimeout(h.announcementTimer);
  h.announcementTimer = setTimeout(
    () => {
      h.announcementTimer = undefined;
      h.requestUpdate();
    },
    WarUITestMode.instantTransitions ? 0 : 80,
  );
}
