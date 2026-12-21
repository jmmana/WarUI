import { transferRange, type TransferKey } from './transfer-model.js';
import { type TransferResult } from './transfer-types.js';
import { type Move } from './transfer-data-types.js';
import { getCanonKey } from './transfer-value.js';
import { syncEntries, getEntriesFor } from './transfer-entries.js';
import { getVisibleEntries } from './transfer-visible.js';
import { getGroupOf } from './transfer-tree.js';
import { isSelectable, isMovable } from './transfer-locale.js';
import { applySelection } from './transfer-selection.js';
import { applyMoveKeys } from './transfer-move-keys.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Moves every movable member of one group out of a list. */
export function applyMoveGroup(host: WarTransferListHost, side: string, group: string): Promise<TransferResult> {
    syncEntries(host);
    const keys = getEntriesFor(host, side)
      .filter((e) => getGroupOf(host, e) === group && isMovable(host, e))
      .map((e) => e.key);
    const toSource = side !== 'source';
    const move: Move = host.multi
      ? { from: side, to: toSource ? 'source' : (host.ids[0] ?? 'target') }
      : toSource
        ? 'toSource'
        : 'toTarget';
    return applyMoveKeys(host, keys, move, 'api', 'moveGroup');
  }

/** The documented single-pointer equivalents of drag and drop. */
export function getSinglePointerAlternatives(host: WarTransferListHost): string[] {
    return [
      'buttons',
      ...(host.transferOnDoubleClick || host.doubleClickToMove
        ? ['doubleClick']
        : []),
      ...(host.itemMoveButton ? ['itemMoveButton'] : []),
      ...(host.showMoveButtons ? ['orderButtons'] : []),
    ];
  }

/** The type-ahead buffer while its timeout has not passed. */
export function getTypeAheadBuffer(host: WarTransferListHost): string {
    return Date.now() - host.typedAt > host.typeAheadTimeout
      ? ''
      : host.typed;
  }

/** Checks a range of keys between two items (inclusive). */
export function applySelectRange(host: WarTransferListHost, side: string, fromKey: TransferKey, toKey: TransferKey): TransferKey[] {
    syncEntries(host);
    const list = getVisibleEntries(host, side);
    const keys = transferRange(list, getCanonKey(host, fromKey), getCanonKey(host, toKey), (e) =>
      isSelectable(host, e),
    );
    applySelection(host, side, keys, 'api');
    return keys;
  }
