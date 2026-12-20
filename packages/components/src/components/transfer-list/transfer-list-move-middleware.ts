import type { TransferResult, TransferTrigger } from './transfer-list-api-types.js';
import type { Move } from './transfer-list-data-types.js';
import { handleFire } from './transfer-list-events.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { createEmptyMoveResult } from './transfer-list-move-commit.js';
import { resolve } from './transfer-list-move.js';
import { handleRunMw } from './transfer-list-validation-run.js';
import type { TransferKey } from './transfer-model.js';

/** Runs the validate and transform middleware, then moves the resulting keys. */
export async function runMoveMiddleware(host: TransferListHost, keys: readonly TransferKey[], move: Move, trigger: TransferTrigger, action: string): Promise<TransferResult> {
  const internals = getTransferListInternals(host);
  const r0 = resolve(host, move);
  let ks = [...keys];
  const meta: Record<string, unknown> = {};
  for (const stage of ['validate', 'transform']) {
    const out = await handleRunMw(host, stage, ks, r0.from, r0.to, meta);
    if (out.aborted !== undefined) {
      handleFire(host, 'transferrejected', 'onTransferRejected', {
        direction: r0.direction,
        from: r0.from,
        to: r0.to,
        keys: ks,
        source: trigger,
        action,
        reason: out.aborted,
      });
      return createEmptyMoveResult(host, r0, trigger, { reason: out.aborted });
    }
    ks = out.items;
  }
  internals.inMw = true;
  try {
    return await host.moveKeys(ks, move, trigger, action);
  } finally {
    internals.inMw = false;
  }
}
