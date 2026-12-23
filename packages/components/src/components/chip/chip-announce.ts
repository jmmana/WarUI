import { getChipAccessibleDescription, getChipPosition } from './chip-a11y.js';
import type { WarChipHost } from './chip-host.js';
import { handleChipCode } from './chip-code.js';
import type * as Actions from './features/announce.js';

/**
 * Queues a message for the shared polite live region. Messages sent within
 * 150 ms are grouped into one. Does nothing when `announce-level` is `off`.
 */
export function emitChipAnnouncement(host: WarChipHost, message: string): void {
  const text = message.trim().replace(/\.$/, '');
  if (!text || host.announceLevel === 'off') return;
  handleChipCode<typeof Actions>(
    host,
    'announce',
    text,
    (code) => code.applyChipAnnouncement(host, text),
    // A chip that has left the page still has to be heard.
    () => true,
  );
}

/** Announcement text for the current verbosity: `brief` is the message, `verbose` adds position and purpose. */
export function formatChipVerbose(host: WarChipHost, message: string): string {
  if (host.announceLevel !== 'verbose') return message;
  return [message, getChipPosition(host), getChipAccessibleDescription(host)]
    .filter(Boolean)
    .join('. ');
}
