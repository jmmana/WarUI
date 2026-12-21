import { transferPath, type TransferEntry } from './transfer-model.js';
import { transferFormat } from './transfer-messages.js';
import { isObject } from './transfer-constants.js';
import { getCanonKey, getBuckets } from './transfer-value.js';
import { getTranslation } from './transfer-locale.js';
import { emitTransferEvent } from './transfer-events.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Tells whether drag enabled. */
export function isDragEnabled(host: WarTransferListHost): boolean {
    return host.dragDrop?.enabled !== false && host.dragDrop?.pointer !== false;
  }

/** Tells whether it can reorder. */
export function canReorder(host: WarTransferListHost, side: string): boolean {
    const r = host.reorderable;
    if (r === undefined || r === true || r === 'target')
      return side !== 'source';
    if (r === false || r === 'none') return false;
    if (r === 'both') return true;
    if (r === 'source') return side === 'source';
    return side === 'source' ? r.source === true : r.target !== false;
  }

/** Tells whether pinned entry. */
export function isPinnedEntry(host: WarTransferListHost, e: TransferEntry | undefined): boolean {
    return Boolean(
      e && isObject(e.item) && transferPath(e.item, host.pinnedField) === true,
    );
  }

/** Tells whether entry draggable. */
export function isEntryDraggable(host: WarTransferListHost, e: TransferEntry): boolean {
    if (e.disabled || e.locked || isPinnedEntry(host, e) || host.disabled)
      return false;
    if (host.transferMode === 'copy' && isInBucket(host, e.canon)) return false;
    return host.isItemDraggable ? host.isItemDraggable(e.item) : true;
  }

/** Tells whether in bucket. */
export function isInBucket(host: WarTransferListHost, canon: unknown): boolean {
    const b = getBuckets(host);
    return host.ids.some((id) =>
      (b[id] ?? []).some((k) => getCanonKey(host, k) === canon),
    );
  }

/** Gets group name. */
export function getGroupName(host: WarTransferListHost): string | undefined {
    return typeof host.dragGroup === 'string'
      ? host.dragGroup
      : host.dragGroup?.name;
  }

/** Emits announcement. */
export function emitAnnouncement(host: WarTransferListHost, kind: string, vars: Record<string, string | number> = {}): void {
    const custom = (host.announcementMessages ?? host.announcements)?.[kind];
    const text =
      typeof custom === 'function'
        ? custom(vars)
        : custom !== undefined
          ? transferFormat(custom, vars)
          : getTranslation(host, 'announce_' + kind, vars);
    emitAnnounce(host, text);
  }

/** Speaks a message through the persistent live region. */
export function emitAnnounce(host: WarTransferListHost, text: string): void {
    if (host.announcementVerbosity === 'off') return;
    host.live = text;
    host.log.push(text);
    if (host.log.length > 100) host.log.shift();
    host.requestUpdate();
    emitTransferEvent(host, 'announce', 'onAnnounce', { text }, [text]);
  }

/** Gets announcement log. */
export function getAnnouncementLog(host: WarTransferListHost): string[] {
    return [...host.log];
  }
