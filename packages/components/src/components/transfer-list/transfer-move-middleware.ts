import { applyMiddleware } from './transfer-api-state.js';
import { type TransferKey } from './transfer-model.js';
import { type TransferTrigger, type TransferResult } from './transfer-types.js';
import { type Move } from './transfer-data-types.js';
import { getBuckets, formatBuckets } from './transfer-value.js';
import { emitTransferEvent } from './transfer-events.js';
import { resolveMove } from './transfer-selection.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Runs the move again with the keys the middleware produced. */
export type MoveRetry = (
  host: WarTransferListHost,
  keys: readonly TransferKey[],
  move: Move,
  trigger: TransferTrigger,
  action: string,
) => Promise<TransferResult>;

/** True when validate or transform middleware must run before the move. */
export function hasMoveMiddleware(host: WarTransferListHost): boolean {
  return (
    !host.isInMiddleware &&
    (host.mw.validate?.length ?? 0) + (host.mw.transform?.length ?? 0) > 0
  );
}

/** Builds the cancelled result returned when middleware aborts a move. */
function createAbortedResult(
  host: WarTransferListHost,
  route: ReturnType<typeof resolveMove>,
  trigger: TransferTrigger,
  reason: string,
): TransferResult {
  const buckets = getBuckets(host);
  return {
    value: formatBuckets(host, buckets),
    previousValue: formatBuckets(host, buckets),
    direction: route.direction,
    from: route.from,
    to: route.to,
    movedKeys: [],
    movedItems: [],
    skippedKeys: [],
    targetKeys: [...(buckets[route.to] ?? [])],
    trigger,
    cancelled: true,
    reason,
  };
}

/** Runs the validate and transform stages, then the move itself. */
export function applyMoveMiddleware(
  host: WarTransferListHost,
  keys: readonly TransferKey[],
  move: Move,
  trigger: TransferTrigger,
  action: string,
  retry: MoveRetry,
): Promise<TransferResult> {
  const route = resolveMove(host, move);
  return (async () => {
    let ks = [...keys];
    const meta: Record<string, unknown> = {};
    for (const stage of ['validate', 'transform']) {
      const out = await applyMiddleware(host, stage, ks, route.from, route.to, meta);
      if (out.aborted !== undefined) {
        emitTransferEvent(host, 'transferrejected', 'onTransferRejected', {
          direction: route.direction,
          from: route.from,
          to: route.to,
          keys: ks,
          source: trigger,
          action,
          reason: out.aborted,
        });
        return createAbortedResult(host, route, trigger, out.aborted);
      }
      ks = out.items;
    }
    host.isInMiddleware = true;
    try {
      return await retry(host, ks, move, trigger, action);
    } finally {
      host.isInMiddleware = false;
    }
  })();
}
