import { dragHolder } from './transfer-drag-holder.js';
import { type TransferDirection, type TransferDropContext } from './transfer-types.js';
import { type DragState, type DragOver } from './transfer-data-types.js';
import { isObject } from './transfer-constants.js';
import { getWarTransferListHost } from './transfer-host.js';
import { getCanonKey, getBuckets } from './transfer-value.js';
import { getVisibleEntries } from './transfer-visible.js';
import { emitTransferEvent } from './transfer-events.js';
import { isDirectionAllowed } from './transfer-selection.js';
import { canReorder, getGroupName, emitAnnouncement } from './transfer-dnd-rules.js';
import { closeDrag } from './transfer-dnd-pointer.js';
import { WarTransferList } from './war-transfer-list.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Gets drop hit. */
export function getDropHit(host: WarTransferListHost, ev: PointerEvent): DragOver | undefined {
    let target: WarTransferList | undefined;
    let row: HTMLElement | undefined;
    let pane: HTMLElement | undefined;
    let list: HTMLElement | undefined;
    for (const n of ev.composedPath()) {
      if (!(n instanceof HTMLElement)) continue;
      if (!row && n.classList.contains('item')) row = n;
      if (!list && n.classList.contains('list')) list = n;
      if (!pane && n.classList.contains('pane')) pane = n;
      if (n instanceof WarTransferList) {
        target = n;
        break;
      }
    }
    if (!target || !pane?.dataset['side']) return undefined;
    const side = pane.dataset['side'];
    const count = getVisibleEntries(getWarTransferListHost(target), side).length;
    if (row) {
      const idx = Number(row.dataset['index']);
      const rect = row.getBoundingClientRect();
      const before = ev.clientY < rect.top + rect.height / 2;
      const at = before ? idx : idx + 1;
      return {
        host: target,
        side,
        index: target.dropPosition === 'end' ? count : at,
        row: idx,
        before,
        allowed: true,
      };
    }
    return {
      host: target,
      side,
      index: count,
      row: count - 1,
      before: false,
      allowed: true,
    };
  }

/** Gets the verdict of the drop rules of the target list. */
function getRuleVerdict(target: WarTransferList, ctx: TransferDropContext): { allowed: boolean; reason?: string } {
    const rules = [
      ...(target.dropRules ?? []),
      ...(target.canDrop ? [target.canDrop] : []),
    ];
    for (const rule of rules) {
      const r = rule(ctx);
      const ok = typeof r === 'boolean' ? r : r.allowed;
      if (!ok)
        return {
          allowed: false,
          reason: typeof r === 'object' ? (r.reason ?? 'rule') : 'rule',
        };
    }
    return { allowed: true };
  }

/** Gets drop verdict. */
export function getDropVerdict(host: WarTransferListHost, target: WarTransferList, side: string, index: number): { allowed: boolean; reason?: string } {
    const d = host.drag;
    const shared = dragHolder.current;
    const keys = d?.keys ?? shared?.keys ?? [];
    const from = d?.side ?? 'source';
    const external = getWarTransferListHost(target) !== host;
    const ctx: TransferDropContext = { items: keys, from, to: side, index };
    if (external) {
      const g = getGroupName(getWarTransferListHost(target));
      if (!g || g !== getGroupName(host))
        return { allowed: false, reason: 'group' };
      if (target.acceptsTypes && !target.acceptsTypes.includes(d?.type))
        return { allowed: false, reason: 'type' };
    } else if (from === side) {
      if (!canReorder(host, side))
        return { allowed: false, reason: 'reorder-disabled' };
    } else {
      const dir: TransferDirection | undefined =
        side === 'source'
          ? 'toSource'
          : from === 'source'
            ? 'toTarget'
            : undefined;
      if (!isDirectionAllowed(getWarTransferListHost(target), dir)) return { allowed: false, reason: 'direction' };
      if (side !== 'source' && target.maxTargetItems !== undefined) {
        const have = getBuckets(getWarTransferListHost(target))[side]?.length ?? 0;
        if (have + keys.length > target.maxTargetItems)
          return { allowed: false, reason: 'limit' };
      }
    }
    for (const k of keys) {
      const e = host.byCanon.get(getCanonKey(host, k));
      const lists = e && isObject(e.item) ? e.item['allowedLists'] : undefined;
      if (Array.isArray(lists) && !lists.includes(side) && from !== side)
        return { allowed: false, reason: 'not-allowed-list' };
    }
    return getRuleVerdict(target, ctx);
  }

/** Applies drop rejection. */
export function applyDropRejection(host: WarTransferListHost, d: DragState, reason: string, hit: DragOver): void {
    emitTransferEvent(host, 'droprejected', 'onDropRejected', {
      reason,
      items: d.keys,
      from: d.side,
      to: hit.side,
      index: hit.index,
    });
    emitAnnouncement(host, 'rejected', { reason });
    emitTransferEvent(host, 'dragend', 'onDragEnd', {
      list: d.side,
      keys: d.keys,
      items: d.keys,
      from: d.side,
      to: hit.side,
      index: hit.index,
      outcome: 'invalid',
      cancelled: true,
      source: d.pointerType,
    });
    closeDrag(host);
  }

/** Gets drop guard. */
export async function getDropGuard(host: WarTransferListHost, ctx: TransferDropContext): Promise<boolean | void> {
    try {
      return await host.onBeforeDrop?.(ctx);
    } catch {
      return false;
    }
  }
