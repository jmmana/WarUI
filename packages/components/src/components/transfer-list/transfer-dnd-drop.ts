import type { TransferKey } from './transfer-model.js';
import type { WarTransferList } from './war-transfer-list.js';
import { dragHolder } from './transfer-drag-holder.js';
import { type TransferDropContext } from './transfer-types.js';
import { type DragState, type DragOver } from './transfer-data-types.js';
import { getWarTransferListHost } from './transfer-host.js';
import { getCanonKey, resolveItemKey, getBuckets } from './transfer-value.js';
import { syncEntries } from './transfer-entries.js';
import { getSideTitle } from './transfer-locale.js';
import { emitTransferEvent } from './transfer-events.js';
import { applyMoveKeys } from './transfer-move-keys.js';
import { emitAnnouncement } from './transfer-dnd-rules.js';
import { closeDrag } from './transfer-dnd-pointer.js';
import { getDropVerdict, applyDropRejection, getDropGuard } from './transfer-dnd-hit.js';
import { applyReorder } from './transfer-reorder.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Handles drop. */
export async function handleDrop(host: WarTransferListHost, hit: DragOver): Promise<void> {
    const d = host.drag;
    if (!d) return;
    const v = getDropVerdict(host, hit.host, hit.side, hit.index);
    if (!v.allowed) {
      applyDropRejection(host, d, v.reason ?? 'rule', hit);
      return;
    }
    const ctx: TransferDropContext = {
      items: d.keys,
      from: d.side,
      to: hit.side,
      index: hit.index,
    };
    emitTransferEvent(host, 'beforedrop', '__none', { ...ctx });
    let isAllowed: boolean | void = true;
    const mode = host.dropValidation?.mode ?? 'blocking';
    const pending = host.onBeforeDrop ? getDropGuard(host, ctx) : undefined;
    if (pending && mode === 'blocking') {
      host.transferPending = true;
      isAllowed = await pending;
      host.transferPending = false;
    }
    if (isAllowed === false) {
      applyDropRejection(host, d, 'vetoed', hit);
      return;
    }
    const snapshot = getBuckets(host);
    await applyDrop(host, d, hit);
    if (pending && mode === 'optimistic' && (await pending) === false) {
      host.uncontrolled = snapshot;
      host.requestUpdate();
      emitTransferEvent(host, 'droprejected', 'onDropRejected', {
        reason: 'vetoed',
        ...ctx,
      });
    }
    emitTransferEvent(host, 'dragend', 'onDragEnd', {
      list: d.side,
      keys: d.keys,
      items: d.keys,
      from: d.side,
      to: hit.side,
      index: hit.index,
      outcome: 'dropped',
      cancelled: false,
      source: d.pointerType,
    });
    closeDrag(host);
  }

/** Emits the screen reader message of a drop. */
function emitDropAnnouncement(host: WarTransferListHost, d: DragState, hit: DragOver): void {
    emitAnnouncement(host, 'drop', {
      label: d.label,
      title: getSideTitle(host, hit.side),
      position: hit.index + 1,
    });
  }

/** Adds to the target list the dragged items it does not have yet. */
function applyForeignItems(target: WarTransferList, shared: NonNullable<typeof dragHolder.current>): void {
    const known = new Set(getWarTransferListHost(target).entries.map((e) => e.canon));
    const fresh = shared.items.filter(
      (it) => !known.has(getCanonKey(getWarTransferListHost(target), resolveItemKey(getWarTransferListHost(target), it))),
    );
    if (fresh.length) target.items = [...target.items, ...fresh];
    getWarTransferListHost(target).isStale = true;
    syncEntries(getWarTransferListHost(target));
  }

/** Applies the removal of the moved items from the origin list. */
function applyOriginRemoval(host: WarTransferListHost, shared: NonNullable<typeof dragHolder.current>, side: string): void {
      const origin = getBuckets(host);
      const gone = new Set(shared.keys.map((k) => getCanonKey(host, k)));
      if (side === 'source') {
        // source membership is implicit: drop the item from the origin list
        host.items = host.items.filter(
          (it) => !gone.has(getCanonKey(host, resolveItemKey(host, it))),
        );
        host.isStale = true;
      } else {
        origin[side] = (origin[side] ?? []).filter(
          (k) => !gone.has(getCanonKey(host, k)),
        );
        if (host.value === undefined) host.uncontrolled = origin;
      }
  }

/** Applies the pointer position to items just moved to a target list. */
function applyPointerPosition(host: WarTransferListHost, r: { cancelled: boolean; movedKeys: TransferKey[] }, hit: DragOver): void {
    if (!r.cancelled && hit.side !== 'source' && host.dropPosition === 'at-pointer')
      applyReorder(host, hit.side, r.movedKeys, hit.index, 'pointer');
  }

/** Applies drop. */
export async function applyDrop(host: WarTransferListHost, d: DragState, hit: DragOver): Promise<void> {
    const target = hit.host;
    const detail = {
      items: d.keys,
      from: d.side,
      to: hit.side,
      index: hit.index,
    };
    if (getWarTransferListHost(target) === host && d.side === hit.side) {
      applyReorder(host, d.side, d.keys, hit.index, 'pointer');
      emitTransferEvent(host, 'drop', 'onDrop', detail);
      emitDropAnnouncement(host, d, hit);
      return;
    }
    if (getWarTransferListHost(target) === host) {
      const r = await applyMoveKeys(host, d.keys,
        { from: d.side, to: hit.side },
        'button',
        'drop',
      );
      applyPointerPosition(host, r, hit);
      emitTransferEvent(host, 'drop', 'onDrop', detail);
      emitTransferEvent(host, 'transfer', 'onTransfer', {
        ...detail,
        movedKeys: r.movedKeys,
      });
      emitDropAnnouncement(host, d, hit);
      return;
    }
    const shared = dragHolder.current;
    if (!shared) return;
    applyForeignItems(target, shared);
    const r = await applyMoveKeys(getWarTransferListHost(target), shared.keys,
      { from: 'source', to: hit.side },
      'api',
      'externalDrop',
    );
    if (!r.cancelled && host.transferMode !== 'copy') {
      applyOriginRemoval(host, shared, d.side);
      host.requestUpdate();
    }
    emitTransferEvent(getWarTransferListHost(target), 'externaldrop', 'onExternalDrop', {
      ...detail,
      items: shared.items,
      movedKeys: r.movedKeys,
    });
    emitTransferEvent(host, 'drop', 'onDrop', detail);
  }
