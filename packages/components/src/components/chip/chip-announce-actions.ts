// The announcement queue and its live region: loaded with `announce-level`.
import { LiveRegionController } from '../../controllers/live-region.js';
import { ANNOUNCE_GROUP_MS } from './chip-constants.js';
import { getChipClock } from './chip-runtime.js';
import type { WarChipHost } from './chip-host.js';

/** Apply one announcement: queue it and restart the grouping timer. */
export function applyChipAnnouncement(host: WarChipHost, text: string): void {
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
