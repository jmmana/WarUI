import { type TransferKey, type TransferSkipped } from './transfer-model.js';
import { type TransferBeforeDetail, type TransferDirection, type TransferResult, type TransferBeforeHook } from './transfer-types.js';
import { type Buckets } from './transfer-data-types.js';
import { getCanonKey, formatBuckets } from './transfer-value.js';
import { emitTransferEvent } from './transfer-events.js';
import { applyCommit } from './transfer-commit.js';
import type { MovePlan } from './transfer-move-plan.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Builds a result that moved nothing. */
export type EmptyResultFactory = (
  cancelled: boolean,
  skipped?: TransferSkipped[],
) => TransferResult;

/** Everything one move needs once it has been planned. */
export interface MoveContext {
  host: WarTransferListHost;
  plan: MovePlan;
  before: TransferBeforeDetail;
  buckets: Buckets;
  empty: EmptyResultFactory;
}

/** The verdict used when no before hook vetoes the move. */
const DEFAULT_VERDICT: ReturnType<TransferBeforeHook> = true;

/** Creates the factory of results that moved nothing. */
export function createEmptyResult(
  host: WarTransferListHost,
  route: { from: string; to: string; direction: TransferDirection | undefined },
  buckets: Buckets,
  trigger: TransferResult['trigger'],
): EmptyResultFactory {
  return (cancelled, skipped = []) => ({
    value: formatBuckets(host, buckets),
    previousValue: formatBuckets(host, buckets),
    direction: route.direction,
    from: route.from,
    to: route.to,
    movedKeys: [],
    movedItems: [],
    skippedKeys: skipped,
    targetKeys: [...(buckets[route.to] ?? [])],
    trigger,
    cancelled,
  });
}

/** Emits the rejection event of a vetoed move. */
function emitRejected(context: MoveContext, reason: string): void {
  emitTransferEvent(context.host, 'transferrejected', 'onTransferRejected', {
    ...context.before,
    reason,
  });
}

/** Turns a hook verdict into a committed or a cancelled result. */
function resolveVerdict(
  context: MoveContext,
  verdict: boolean | TransferKey[] | void,
): TransferResult {
  const { host, plan, empty } = context;
  if (verdict === false) {
    emitRejected(context, 'vetoed');
    return empty(true, plan.skipped);
  }
  if (Array.isArray(verdict)) {
    const set = new Set(verdict.map((k) => getCanonKey(host, k)));
    const keep = plan.accepted.filter((k) => set.has(getCanonKey(host, k)));
    const dropped = plan.accepted
      .filter((k) => !set.has(getCanonKey(host, k)))
      .map((key) => ({ key, reason: 'vetoed' }));
    plan.skipped.push(...dropped);
    if (!keep.length) return empty(true, plan.skipped);
    return applyCommit(host, keep, plan.skipped, context.before, context.buckets);
  }
  return applyCommit(host, plan.accepted, plan.skipped, context.before, context.buckets);
}

/** Runs the before hook and returns its verdict, false when it throws. */
function resolveBeforeHook(
  host: WarTransferListHost,
  before: TransferBeforeDetail,
): ReturnType<TransferBeforeHook> {
  const hook = host.onBeforeTransfer ?? host.beforeTransfer;
  if (!hook) return DEFAULT_VERDICT;
  try {
    return hook(before);
  } catch {
    return false;
  }
}

/** Asks the before hook, then commits or cancels the move. */
export function applyMoveFinish(context: MoveContext): Promise<TransferResult> {
  const { host } = context;
  const verdict = resolveBeforeHook(host, context.before);
  if (verdict && typeof (verdict as Promise<unknown>).then === 'function') {
    host.transferPending = true;
    return (verdict as Promise<boolean | TransferKey[] | void>).then(
      (v) => {
        host.transferPending = false;
        return resolveVerdict(context, v);
      },
      () => {
        host.transferPending = false;
        return resolveVerdict(context, false);
      },
    );
  }
  return Promise.resolve(resolveVerdict(context, verdict as boolean | TransferKey[]));
}

/** Waits for the waitUntil promises, then finishes or rejects the move. */
export function applyFinishAfterWaits(
  context: MoveContext,
  waits: Promise<unknown>[],
): Promise<TransferResult> {
  const { host, plan, empty } = context;
  host.transferPending = true;
  const limit = host.transferTimeout;
  const hit = Promise.all(waits).then(
    () => 'ok',
    () => 'fail',
  );
  const raced =
    limit > 0
      ? Promise.race([
          hit,
          new Promise<string>((r) => setTimeout(() => r('timeout'), limit)),
        ])
      : hit;
  return raced.then((res) => {
    host.transferPending = false;
    if (res !== 'ok') {
      emitRejected(context, res);
      return { ...empty(true, plan.skipped), reason: res };
    }
    return applyMoveFinish(context);
  });
}

/** Runs the commit middleware, then finishes or rejects the move. */
export function applyFinishAfterCommitMiddleware(
  context: MoveContext,
  applyStage: () => Promise<{ aborted?: string }>,
): Promise<TransferResult> {
  return applyStage().then((m) => {
    if (m.aborted !== undefined) {
      emitRejected(context, m.aborted);
      return { ...context.empty(true, context.plan.skipped), reason: m.aborted };
    }
    return applyMoveFinish(context);
  });
}
