import { LiveRegionController } from '../../controllers/live-region.js';
import { ANNOUNCE_GROUP_MS } from './chip-constants.js';
import { getChipClock } from './chip-runtime.js';
import { getChipAccessibleDescription, getChipPosition } from './chip-a11y.js';
import type { WarChipHost } from './chip-host.js';

/**
 * Queues a message for the shared polite live region. Messages sent within
 * 150 ms are grouped into one. Does nothing when `announce-level` is `off`.
 */
export function emitChipAnnouncement(host: WarChipHost, message: string): void {
  const text = message.trim().replace(/\.$/, '');
  if (!text || host.announceLevel === 'off') return;
  host.announceQueue.push(text);
  if (host.announceTimer !== undefined)
    getChipClock(host).clearTimeout(host.announceTimer);
  host.announceTimer = getChipClock(host).setTimeout(
    () => syncChipAnnouncements(host),
    ANNOUNCE_GROUP_MS,
  );
}

/** Sync chip announcements. */
export function syncChipAnnouncements(host: WarChipHost): void {
  if (host.announceTimer !== undefined)
    getChipClock(host).clearTimeout(host.announceTimer);
  host.announceTimer = undefined;
  const message = [...new Set(host.announceQueue)].join('. ');
  host.announceQueue = [];
  if (!message) return;
  if (host.isConnected) {
    host.live ??= new LiveRegionController(host, { debounce: 0 });
    host.live.announce(message);
  } else {
    // A removed chip still has to be heard: use a one-shot region owner.
    const ghost = new LiveRegionController(
      {
        ownerDocument: host.ownerDocument,
        isConnected: true,
        addController: () => undefined,
      } as unknown as ConstructorParameters<typeof LiveRegionController>[0],
      { debounce: 0 },
    );
    ghost.announce(message);
    setTimeout(() => ghost.hostDisconnected(), 1000);
  }
  host.emit('announce', { message });
}

/** Announcement text for the current verbosity: `brief` is the message, `verbose` adds position and purpose. */
export function formatChipVerbose(host: WarChipHost, message: string): string {
  if (host.announceLevel !== 'verbose') return message;
  return [message, getChipPosition(host), getChipAccessibleDescription(host)]
    .filter(Boolean)
    .join('. ');
}
