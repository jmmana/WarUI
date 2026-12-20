import { handleFire } from './transfer-list-events.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { handleT } from './transfer-list-messages.js';
import { transferFormat } from './transfer-messages.js';

/** Executes say for WarTransferList. */
export function handleSay(host: TransferListHost, kind: string, vars: Record<string, string | number> = {}): void {
  const custom = (host.announcementMessages ?? host.announcements)?.[kind];
  const text =
    typeof custom === 'function'
      ? custom(vars)
      : custom !== undefined
        ? transferFormat(custom, vars)
        : handleT(host, 'announce_' + kind, vars);
  host.announce(text);
}

/** Executes announce for WarTransferList. */
export function handleAnnounce(host: TransferListHost, text: string): void {
  const internals = getTransferListInternals(host);
  if (host.announcementVerbosity === 'off') return;
  internals.live = text;
  internals.log.push(text);
  if (internals.log.length > 100) internals.log.shift();
  host.requestUpdate();
  handleFire(host, 'announce', 'onAnnounce', { text }, [text]);
}

/** Executes getAnnouncementLog for WarTransferList. */
export function getAnnouncementLog(host: TransferListHost): string[] {
  const internals = getTransferListInternals(host);
  return [...internals.log];
}
