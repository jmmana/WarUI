import type { WarTransferList } from './war-transfer-list.js';
import { type TransferKey, type TransferSkipped } from './transfer-model.js';
import { transferReorder, transferShift } from './transfer-dnd.js';
import { type TransferChangeDetail } from './transfer-types.js';
import { getCanonKey, getBuckets, formatBuckets } from './transfer-value.js';
import { syncEntries, getEntriesFor } from './transfer-entries.js';
import { getVisibleEntries } from './transfer-visible.js';
import { emitTransferEvent } from './transfer-events.js';
import { getSideSelection } from './transfer-selection.js';
import { applyMoveKeys } from './transfer-move-keys.js';
import { getActiveElement } from './transfer-focus.js';
import { canReorder, emitAnnouncement } from './transfer-dnd-rules.js';
import { getDropVerdict } from './transfer-dnd-hit.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Reorders keys inside one list to an index of the remaining items. */
export function applyReorder(host: WarTransferListHost, side: string, keys: readonly TransferKey[], index: number, trigger: string): boolean {
    syncEntries(host);
    const current =
      side === 'source'
        ? getEntriesFor(host, 'source').map((e) => e.key)
        : [...(getBuckets(host)[side] ?? [])];
    const from = current.findIndex((k) =>
      keys.some((m) => getCanonKey(host, m) === getCanonKey(host, k)),
    );
    const before = current
      .slice(0, Math.max(0, index))
      .filter((k) => !keys.some((m) => getCanonKey(host, m) === getCanonKey(host, k))).length;
    const next = transferReorder(
      current,
      keys,
      before,
      (k) => getCanonKey(host, k),
      host.getPinnedKey,
    );
    if (next.every((k, i) => getCanonKey(host, k) === getCanonKey(host, current[i]))) return false;
    return applyOrderCommit(host, side, current, next, keys, from, trigger);
  }

/** Applies the new order to the source order or the target value. */
function applyOrderValue(host: WarTransferListHost, side: string, next: TransferKey[], keys: readonly TransferKey[]): void {
    if (side === 'source') {
      if (!host.controlled) host.sourceOrder = next.map((k) => getCanonKey(host, k));
    } else {
      const buckets = getBuckets(host);
      const previous = formatBuckets(host, buckets);
      buckets[side] = next;
      if (host.value === undefined && !host.controlled)
        host.uncontrolled = buckets;
      const value = formatBuckets(host, buckets);
      const change: TransferChangeDetail = {
        value,
        previousValue: previous,
        direction: undefined,
        from: side,
        to: side,
        movedKeys: [...keys],
        movedItems: keys.map((k) => host.byCanon.get(getCanonKey(host, k))?.item ?? k),
        skippedKeys: [],
        targetKeys: next,
        trigger: 'api',
      };
      emitTransferEvent(host, 'change',
        'onValueChange',
        change as unknown as Record<string, unknown>,
        [value, change],
      );
    }
  }

/** Applies order commit. */
export function applyOrderCommit(host: WarTransferListHost, side: string, current: TransferKey[], next: TransferKey[], keys: readonly TransferKey[], from: number, trigger: string): boolean {
    const to = next.findIndex((k) =>
      keys.some((m) => getCanonKey(host, m) === getCanonKey(host, k)),
    );
    const detail = {
      itemIds: [...keys],
      fromIndex: from,
      toIndex: to,
      list: side,
      trigger,
      moved: [...keys],
      fromIndices: keys.map((m) =>
        current.findIndex((k) => getCanonKey(host, k) === getCanonKey(host, m)),
      ),
      order: next,
      source: trigger,
    };
    if (!emitTransferEvent(host, 'beforereorder', '__none', detail, [], true)) return false;
    applyOrderValue(host, side, next, keys);
    const moved =
      keys[0] === undefined ? undefined : host.byCanon.get(getCanonKey(host, keys[0]));
    if (moved) {
      emitAnnouncement(host, 'reorder', {
        label: moved.label,
        position: to + 1,
        total: next.length,
      });
      if (getActiveElement(host) || trigger === 'keyboard') {
        host.pendingFocus = { side, canon: moved.canon };
        host.focusInternal.set(side, moved.canon);
      }
    }
    host.requestUpdate();
    emitTransferEvent(host, 'reorder', 'onReorder', detail);
    emitTransferEvent(host, 'orderchange', 'onOrderChange', { list: side, order: next });
    return true;
  }

/** Applies shift. */
export function applyShift(host: WarTransferListHost, side: string, step: 'up' | 'down' | 'top' | 'bottom'): boolean {
    syncEntries(host);
    const current =
      side === 'source'
        ? getEntriesFor(host, 'source').map((e) => e.key)
        : [...(getBuckets(host)[side] ?? [])];
    const chosen = (getSideSelection(host)[side] ?? []).filter((k) => !host.getPinnedKey(k));
    if (!chosen.length || !canReorder(host, side)) return false;
    const next = transferShift(
      current,
      chosen,
      step,
      (k) => getCanonKey(host, k),
      host.getPinnedKey,
    );
    if (next.every((k, i) => getCanonKey(host, k) === getCanonKey(host, current[i]))) return false;
    const from = current.findIndex((k) =>
      chosen.some((m) => getCanonKey(host, m) === getCanonKey(host, k)),
    );
    return applyOrderCommit(host, side, current, next, chosen, from, 'button');
  }

/** Applies move up. */
export function applyMoveUp(host: WarTransferListHost, side = 'target'): boolean {
    return applyShift(host, side, 'up');
  }

/** Applies move down. */
export function applyMoveDown(host: WarTransferListHost, side = 'target'): boolean {
    return applyShift(host, side, 'down');
  }

/** Applies move to top. */
export function applyMoveToTop(host: WarTransferListHost, side = 'target'): boolean {
    return applyShift(host, side, 'top');
  }

/** Applies move to bottom. */
export function applyMoveToBottom(host: WarTransferListHost, side = 'target'): boolean {
    return applyShift(host, side, 'bottom');
  }

type MoveOutcome = {
  applied: TransferKey[];
  rejected: TransferSkipped[];
  reason?: string;
};

/** Gets the drop verdict of a move asked through the API. */
function getMoveVerdict(host: WarTransferListHost, from: string, request: { ids: readonly TransferKey[]; to: string }, index: number) {
    const saved = host.drag;
    host.drag = {
      side: from,
      keys: [...request.ids],
      label: '',
      x: 0,
      y: 0,
      pointerType: 'api',
      active: false,
      type: undefined,
    };
    const v = getDropVerdict(host, host as unknown as WarTransferList, request.to, index);
    host.drag = saved;
    return v;
  }

/** Moves items to a list and index; the result lists what was applied. */
export async function applyMoveItems(host: WarTransferListHost, request: { ids: readonly TransferKey[]; to: string; index?: number }, options: { validate?: boolean } = {}): Promise<MoveOutcome> {
    syncEntries(host);
    const first = request.ids[0];
    const buckets = getBuckets(host);
    const from =
      host.ids.find((id) =>
        (buckets[id] ?? []).some(
          (k) => first !== undefined && getCanonKey(host, k) === getCanonKey(host, first),
        ),
      ) ?? 'source';
    const index = request.index ?? getVisibleEntries(host, request.to).length;
    if (options.validate !== false) {
      const v = getMoveVerdict(host, from, request, index);
      if (!v.allowed)
        return {
          applied: [],
          rejected: request.ids.map((key) => ({
            key,
            reason: v.reason ?? 'rule',
          })),
          reason: v.reason,
        };
    }
    if (from === request.to) {
      const ok = applyReorder(host, from, request.ids, index, 'api');
      return { applied: ok ? [...request.ids] : [], rejected: [] };
    }
    const r = await applyMoveKeys(host, request.ids,
      { from, to: request.to },
      'api',
      'moveItems',
    );
    if (request.to !== 'source' && request.index !== undefined)
      applyReorder(host, request.to, r.movedKeys, request.index, 'api');
    return {
      applied: r.movedKeys,
      rejected: r.skippedKeys,
      reason: r.cancelled ? 'vetoed' : undefined,
    };
  }
