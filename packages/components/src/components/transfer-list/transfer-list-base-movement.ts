import { type TransferKey, type TransferSkipped } from './transfer-model.js';
import { type Move } from './transfer-list-data-types.js';
import { type TransferTrigger, type TransferResult } from './transfer-list-api-types.js';
import { handleMoveKeys } from './transfer-list-move-keys.js';
import { getTransferListHost } from './transfer-list-host.js';
import { handleMoveSelected, handleMoveAll, handleCancelTransfer, handleMoveFiltered, handleMoveToTarget, handleMoveToSource, handleMoveWithin, handleMoveGroup, handleMoveItems } from './transfer-list-move.js';
import { handleReset } from './transfer-list-move-commit.js';
import { handleCancelDrag } from './transfer-list-drag-drop.js';
import { handleMoveUp, handleMoveDown, handleMoveToTop, handleMoveToBottom } from './transfer-list-reorder.js';
import { TransferListDataBase } from './transfer-list-base-data.js';

/** Moves, reorders and drags items between the lists of the transfer list. */
export class TransferListMovementBase extends TransferListDataBase {
  /** Moves specific keys; resolves once the hooks have run. */
  moveKeys(keys: readonly TransferKey[], move: Move, trigger: TransferTrigger = 'api', action = 'moveKeys',): Promise<TransferResult> { return handleMoveKeys(getTransferListHost(this), keys, move, trigger, action); }

  /** Moves the checked items of the origin list. */
  moveSelected(move: Move, trigger: TransferTrigger = 'api',): Promise<TransferResult> { return handleMoveSelected(getTransferListHost(this), move, trigger); }

  /** Moves every item that is neither disabled nor locked. */
  moveAll(move: Move, trigger: TransferTrigger = 'api',): Promise<TransferResult> { return handleMoveAll(getTransferListHost(this), move, trigger); }

  /** Stops a chunked move after the chunk in flight. */
  cancelTransfer(): void { handleCancelTransfer(getTransferListHost(this)); }

  /** Moves the items that match the origin list's filter. */
  moveFiltered(move: Move, trigger: TransferTrigger = 'api',): Promise<TransferResult> { return handleMoveFiltered(getTransferListHost(this), move, trigger); }

  moveToTarget(): Promise<TransferResult> { return handleMoveToTarget(getTransferListHost(this)); }

  moveToSource(): Promise<TransferResult> { return handleMoveToSource(getTransferListHost(this)); }

  /** Restores the default value and clears the checked keys. */
  reset(): void { handleReset(getTransferListHost(this)); }

  /** Reorders keys inside their list. */
  moveWithin(ids: readonly TransferKey[], index: number): boolean { return handleMoveWithin(getTransferListHost(this), ids, index); }

  /** Moves every movable member of one group out of a list. */
  moveGroup(side: string, group: string): Promise<TransferResult> { return handleMoveGroup(getTransferListHost(this), side, group); }

  /** Stops the drag in progress without dropping. */
  cancelDrag(reason: | 'escape' | 'outside' | 'pointer-lost' | 'programmatic' | 'rule' = 'programmatic',): void { handleCancelDrag(getTransferListHost(this), reason); }

  moveUp(side = 'target'): boolean { return handleMoveUp(getTransferListHost(this), side); }

  moveDown(side = 'target'): boolean { return handleMoveDown(getTransferListHost(this), side); }

  moveToTop(side = 'target'): boolean { return handleMoveToTop(getTransferListHost(this), side); }

  moveToBottom(side = 'target'): boolean { return handleMoveToBottom(getTransferListHost(this), side); }

  /** Moves items to a list and index; the result lists what was applied. */
  async moveItems(request: { ids: readonly TransferKey[]; to: string; index?: number }, options: { validate?: boolean } = {},): Promise<{ applied: TransferKey[]; rejected: TransferSkipped[]; reason?: string; }> { return handleMoveItems(getTransferListHost(this), request, options); }
}
