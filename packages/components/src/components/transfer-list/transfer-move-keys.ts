import { applyMiddleware } from './transfer-api-state.js';
import { emitWarning } from './transfer-api-bus.js';
import { type TransferKey, type TransferSkipped } from './transfer-model.js';
import { type TransferTrigger, type TransferDirection, type TransferBeforeDetail, type TransferResult } from './transfer-types.js';
import { type Move } from './transfer-data-types.js';
import { getCanonKey, getBuckets } from './transfer-value.js';
import { syncEntries } from './transfer-entries.js';
import { emitTransferEvent } from './transfer-events.js';
import { resolveMove, isDirectionAllowed } from './transfer-selection.js';
import { hasMoveMiddleware, applyMoveMiddleware } from './transfer-move-middleware.js';
import { computeMovePlan, type MovePlan } from './transfer-move-plan.js';
import {
  createEmptyResult,
  applyMoveFinish,
  applyFinishAfterWaits,
  applyFinishAfterCommitMiddleware,
  type MoveContext,
} from './transfer-move-verdict.js';
import type { WarTransferListHost } from './transfer-host.js';

/** True when the list is locked or the direction is not allowed. */
function isMoveBlocked(host: WarTransferListHost, direction: TransferDirection | undefined, trigger: TransferTrigger): boolean {
  return (
    host.disabled ||
    host.readOnly ||
    (trigger !== 'remove' && !isDirectionAllowed(host, direction))
  );
}

/** Asks the beforetransfer listeners and applies the keys they exclude. */
function getBeforeTransferAnswer(
  host: WarTransferListHost,
  plan: MovePlan,
  before: TransferBeforeDetail,
): { isAllowed: boolean; waits: Promise<unknown>[] } {
  const excluded: TransferSkipped[] = [];
  const waits: Promise<unknown>[] = [];
  const detail = {
    ...before,
    items: plan.accepted.map((k) => host.byCanon.get(getCanonKey(host, k))?.item ?? k),
    index: -1,
    exclude: (ids: readonly TransferKey[], reason = 'excluded') => {
      for (const key of ids) excluded.push({ key, reason });
    },
    waitUntil: (p: Promise<unknown>) => {
      waits.push(p);
    },
  };
  const isAllowed = emitTransferEvent(host, 'beforetransfer', '__none', detail, [], true);
  if (excluded.length) {
    const ex = new Set(excluded.map((x) => getCanonKey(host, x.key)));
    plan.accepted = plan.accepted.filter((k) => !ex.has(getCanonKey(host, k)));
    plan.skipped.push(...excluded);
  }
  return { isAllowed, waits };
}

/** Moves specific keys; resolves once the hooks have run. */
export function applyMoveKeys(host: WarTransferListHost, keys: readonly TransferKey[], move: Move, trigger: TransferTrigger = 'api', action = 'moveKeys'): Promise<TransferResult> {
  syncEntries(host);
  if (hasMoveMiddleware(host))
    return applyMoveMiddleware(host, keys, move, trigger, action, applyMoveKeys);
  const route = resolveMove(host, move);
  const { from, to, direction } = route;
  const buckets = getBuckets(host);
  const empty = createEmptyResult(host, route, buckets, trigger);
  if (isMoveBlocked(host, direction, trigger)) {
    if (!isDirectionAllowed(host, direction))
      emitWarning(host, 
        'WTL-W001',
        `transfer ${String(direction)} is not allowed in ${host.transferDirection} mode`,
      );
    return Promise.resolve(empty(true));
  }
  const plan = computeMovePlan(host, keys, from, to, buckets);
  const before: TransferBeforeDetail = {
    direction,
    from,
    to,
    keys: plan.accepted,
    source: trigger,
    action,
  };
  const { isAllowed, waits } = getBeforeTransferAnswer(host, plan, before);
  if (!isAllowed || plan.accepted.length === 0) {
    if (!isAllowed)
      emitTransferEvent(host, 'transferrejected', 'onTransferRejected', {
        ...before,
        reason: 'vetoed',
      });
    return Promise.resolve(empty(!isAllowed, plan.skipped));
  }
  const context: MoveContext = { host, plan, before, buckets, empty };
  if (waits.length) return applyFinishAfterWaits(context, waits);
  return host.mw.commit?.length
    ? applyFinishAfterCommitMiddleware(context, () =>
        applyMiddleware(host, 'commit', plan.accepted, from, to, {}),
      )
    : applyMoveFinish(context);
}
