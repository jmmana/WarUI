import { emitPerf } from './transfer-perf.js';
import { getValidationSnapshot } from './transfer-validation.js';
import { type TransferKey } from './transfer-model.js';
import { type TransferTrigger, type TransferResult } from './transfer-types.js';
import { type Move } from './transfer-data-types.js';
import { parseBuckets, getValue } from './transfer-value.js';
import { syncEntries, getEntriesFor } from './transfer-entries.js';
import { setSideView } from './transfer-view.js';
import { applyClearSearch } from './transfer-filter.js';
import { getVisibleEntries } from './transfer-visible.js';
import { isMovable } from './transfer-locale.js';
import { emitTransferEvent } from './transfer-events.js';
import { resolveMove } from './transfer-selection.js';
import { applyMoveKeys } from './transfer-move-keys.js';
import { getSelectedMovable, getTreeKeys } from './transfer-commit.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Moves the checked items of the origin list. */
export function applyMoveSelected(host: WarTransferListHost, move: Move, trigger: TransferTrigger = 'api'): Promise<TransferResult> {
    const { from } = resolveMove(host, move);
    return applyMoveKeys(host, getSelectedMovable(host, from),
      move,
      trigger,
      'moveSelected',
    );
  }

/** Moves every item that is neither disabled nor locked. */
export function applyMoveAll(host: WarTransferListHost, move: Move, trigger: TransferTrigger = 'api'): Promise<TransferResult> {
    const { from } = resolveMove(host, move);
    const keys = getTreeKeys(host, from,
      getEntriesFor(host, from)
        .filter((e) => isMovable(host, e))
        .map((e) => e.key),
    );
    if (host.transferChunkSize > 0 && keys.length > host.transferChunkSize)
      return applyChunked(host, keys, move, trigger);
    const start = performance.now();
    return applyMoveKeys(host, keys, move, trigger, 'moveAll').then((r) => {
      emitPerf(host, 'transfer', performance.now() - start, keys.length);
      return r;
    });
  }

/** Stops a chunked move after the chunk in flight. */
export function applyCancelTransfer(host: WarTransferListHost): void {
    host.isCancelled = true;
  }

/** Applies chunked. */
export async function applyChunked(host: WarTransferListHost, keys: TransferKey[], move: Move, trigger: TransferTrigger): Promise<TransferResult> {
    host.isCancelled = false;
    const size = host.transferChunkSize;
    const moved: TransferKey[] = [];
    let last: TransferResult | undefined;
    const atEnd = host.transferCommitMode === 'atEnd';
    for (let i = 0; i < keys.length; i += size) {
      if (host.isCancelled) {
        emitTransferEvent(host, 'transfercancel', 'onTransferCancel', {
          processed: i,
          total: keys.length,
        });
        break;
      }
      const chunk = keys.slice(i, i + size);
      if (atEnd) moved.push(...chunk);
      else {
        last = await applyMoveKeys(host, chunk, move, trigger, 'moveAll');
        moved.push(...last.movedKeys);
      }
      const processed = Math.min(keys.length, i + size);
      emitTransferEvent(host, 'transferprogress',
        'onTransferProgress',
        { processed, total: keys.length },
        [{ processed, total: keys.length }],
      );
      await new Promise<void>((r) => setTimeout(r, 0));
    }
    if (atEnd && !host.isCancelled)
      last = await applyMoveKeys(host, moved, move, trigger, 'moveAll');
    return last ?? (await applyMoveKeys(host, [], move, trigger, 'moveAll'));
  }

/** Moves the items that match the origin list's filter. */
export function applyMoveFiltered(host: WarTransferListHost, move: Move, trigger: TransferTrigger = 'api'): Promise<TransferResult> {
    const { from } = resolveMove(host, move);
    return applyMoveKeys(host, getVisibleEntries(host, from)
        .filter((e) => isMovable(host, e))
        .map((e) => e.key),
      move,
      trigger,
      'moveFiltered',
    );
  }

/** Handles move to target. */
export function applyMoveToTarget(host: WarTransferListHost): Promise<TransferResult> {
    return applyMoveSelected(host, 'toTarget');
  }

/** Handles move to source. */
export function applyMoveToSource(host: WarTransferListHost): Promise<TransferResult> {
    return applyMoveSelected(host, 'toSource');
  }

/** Restores the default value and clears the checked keys. */
export function applyReset(host: WarTransferListHost): void {
    syncEntries(host);
    const scope = host.resetScope;
    if (!emitTransferEvent(host, 'beforereset', '__none', { scope }, [], true)) return;
    host.rev++;
    host.uncontrolled = parseBuckets(host, host.defaultValue ?? []);
    host.selection = { ...(host.defaultSelectedKeys ?? {}) };
    if (scope === 'all') {
      for (const id of ['source', ...host.ids]) {
        applyClearSearch(host, id);
        setSideView(host, id, { chips: {}, sort: undefined });
      }
      host.hist.clear();
      host.custom = '';
      host.base = getValidationSnapshot(host);
      host.isTouchedInternal = false;
      host.isSubmittedInternal = false;
      host.shown = undefined;
    }
    host.requestUpdate();
    emitTransferEvent(host, 'reset', 'onReset', { scope, value: getValue(host) });
  }
