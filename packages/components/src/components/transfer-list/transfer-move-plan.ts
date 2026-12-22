import { transferPlanMove, type TransferKey } from './transfer-model.js';
import { type Buckets } from './transfer-data-types.js';
import { getCanonKey } from './transfer-value.js';
import { getEntriesFor } from './transfer-entries.js';
import { emitTransferEvent } from './transfer-events.js';
import type { WarTransferListHost } from './transfer-host.js';

/** The accepted, skipped and limited keys of one move. */
export type MovePlan = ReturnType<typeof transferPlanMove>;

/** Emits the limit events when a min or max count stopped part of a move. */
function emitLimitEvents(
  plan: MovePlan,
  host: WarTransferListHost,
  max: number | undefined,
  min: number | undefined,
): void {
  if (!plan.limited) return;
  emitTransferEvent(host, 'limitreached', 'onLimitReached', {
    attemptedKeys: plan.limited.attempted,
    acceptedKeys: plan.limited.accepted,
    rejectedKeys: plan.limited.rejected,
    limit: plan.limited.limit === 'max' ? max : min,
    kind: plan.limited.limit,
  });
  if (plan.limited.limit === 'max')
    emitTransferEvent(host, 'transferblocked', 'onTransferBlocked', {
      reason: 'maxItems',
      limit: max,
      rejectedKeys: plan.limited.rejected,
    });
}

/** Plans which keys can move between two lists and reports the limits hit. */
export function computeMovePlan(
  host: WarTransferListHost,
  keys: readonly TransferKey[],
  from: string,
  to: string,
  buckets: Buckets,
): MovePlan {
  const origin = new Set<unknown>(getEntriesFor(host, from).map((e) => e.canon));
  const destBucket = to === 'source' ? undefined : buckets[to];
  const count = destBucket?.length ?? 0;
  const max =
    to !== 'source' && host.maxBehavior !== 'allow' ? host.maxN : undefined;
  const min = from !== 'source' ? host.minN : undefined;
  const plan = transferPlanMove({
    keys,
    byCanon: host.byCanon,
    equality: host.keyEquality,
    origin,
    room: max === undefined ? Infinity : Math.max(0, max - count),
    leaveRoom:
      min === undefined
        ? Infinity
        : Math.max(0, (buckets[from]?.length ?? 0) - min),
    overflow: host.overflowPolicy,
    destination: destBucket
      ? new Set(destBucket.map((k) => getCanonKey(host, k)))
      : undefined,
  });
  emitLimitEvents(plan, host, max, min);
  return plan;
}
