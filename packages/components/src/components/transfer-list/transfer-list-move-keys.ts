import type { TransferBeforeDetail, TransferResult, TransferTrigger } from './transfer-list-api-types.js';
import type { Move, TransferBeforeHook } from './transfer-list-data-types.js';
import { handleFire, handleWarn } from './transfer-list-events.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { handleBuckets, handleC, handleEnsure, handleEntriesFor } from './transfer-list-model.js';
import { createEmptyMoveResult, handleCommit } from './transfer-list-move-commit.js';
import { runMoveMiddleware } from './transfer-list-move-middleware.js';
import { handleAllowed, resolve } from './transfer-list-move.js';
import { handleRunMw } from './transfer-list-validation-run.js';
import { getMaxN, getMinN } from './transfer-list-validation-state.js';
import { transferPlanMove } from './transfer-model.js';
import type { TransferKey, TransferSkipped } from './transfer-model.js';

type MovePlan = ReturnType<typeof transferPlanMove>;
type Buckets = ReturnType<typeof handleBuckets>;
type Verdict = boolean | TransferKey[] | void;

/** The state shared by the steps of one guarded move. */
interface MoveRun {
  host: TransferListHost;
  plan: MovePlan;
  before: TransferBeforeDetail;
  buckets: Buckets;
  empty: (cancelled: boolean, skipped?: TransferSkipped[]) => TransferResult;
}

/** Fires transferrejected with the reason. */
function rejectTransfer(host: TransferListHost, before: TransferBeforeDetail, reason: string): void {
  handleFire(host, 'transferrejected', 'onTransferRejected', { ...before, reason });
}

/** Plans the move against the destination room and the source minimum. */
function planGuardedMove(host: TransferListHost, keys: readonly TransferKey[], route: { from: string; to: string }, buckets: Buckets): MovePlan {
  const { from, to } = route;
  const internals = getTransferListInternals(host);
  const origin = new Set<unknown>(handleEntriesFor(host, from).map((e) => e.canon));
  const destBucket = to === 'source' ? undefined : buckets[to];
  const count = destBucket?.length ?? 0;
  const max = to !== 'source' && host.maxBehavior !== 'allow' ? getMaxN(host) : undefined;
  const min = from !== 'source' ? getMinN(host) : undefined;
  const plan = transferPlanMove({
    keys,
    byCanon: internals.byCanon,
    equality: host.keyEquality,
    origin,
    room: max === undefined ? Infinity : Math.max(0, max - count),
    leaveRoom:
      min === undefined ? Infinity : Math.max(0, (buckets[from]?.length ?? 0) - min),
    overflow: host.overflowPolicy,
    destination: destBucket ? new Set(destBucket.map((k) => handleC(host, k))) : undefined,
  });
  if (plan.limited) {
    handleFire(host, 'limitreached', 'onLimitReached', {
      attemptedKeys: plan.limited.attempted,
      acceptedKeys: plan.limited.accepted,
      rejectedKeys: plan.limited.rejected,
      limit: plan.limited.limit === 'max' ? max : min,
      kind: plan.limited.limit,
    });
    if (plan.limited.limit === 'max')
      handleFire(host, 'transferblocked', 'onTransferBlocked', {
        reason: 'maxItems',
        limit: max,
        rejectedKeys: plan.limited.rejected,
      });
  }
  return plan;
}

/** Fires beforetransfer, applies exclusions and collects the waiters. */
function fireBeforeTransfer(run: MoveRun): { ok: boolean; waits: Promise<unknown>[] } {
  const { host, plan, before } = run;
  const internals = getTransferListInternals(host);
  const excluded: TransferSkipped[] = [];
  const waits: Promise<unknown>[] = [];
  const bdetail = {
    ...before,
    items: plan.accepted.map((k) => internals.byCanon.get(handleC(host, k))?.item ?? k),
    index: -1,
    exclude: (ids: readonly TransferKey[], reason = 'excluded') => {
      for (const key of ids) excluded.push({ key, reason });
    },
    waitUntil: (p: Promise<unknown>) => {
      waits.push(p);
    },
  };
  const ok = handleFire(host, 'beforetransfer', '__none', bdetail, [], true);
  if (excluded.length) {
    const ex = new Set(excluded.map((x) => handleC(host, x.key)));
    plan.accepted = plan.accepted.filter((k) => !ex.has(handleC(host, k)));
    plan.skipped.push(...excluded);
  }
  return { ok, waits };
}

/** Turns a veto verdict into the cancelled, partial or full commit result. */
function settleVerdict(run: MoveRun, verdict: Verdict): TransferResult {
  const { host, plan, before } = run;
  if (verdict === false) {
    rejectTransfer(host, before, 'vetoed');
    return run.empty(true, plan.skipped);
  }
  if (!Array.isArray(verdict))
    return handleCommit(host, plan.accepted, plan.skipped, before, run.buckets);
  const set = new Set(verdict.map((k) => handleC(host, k)));
  const keep = plan.accepted.filter((k) => set.has(handleC(host, k)));
  plan.skipped.push(
    ...plan.accepted
      .filter((k) => !set.has(handleC(host, k)))
      .map((key) => ({ key, reason: 'vetoed' })),
  );
  if (!keep.length) return run.empty(true, plan.skipped);
  return handleCommit(host, keep, plan.skipped, before, run.buckets);
}

/** Asks the beforeTransfer hook and settles its sync or async verdict. */
function finishTransfer(run: MoveRun): Promise<TransferResult> {
  const { host, before } = run;
  const hook = host.onBeforeTransfer ?? host.beforeTransfer;
  let verdict: ReturnType<TransferBeforeHook> = true;
  if (hook) {
    try {
      verdict = hook(before);
    } catch {
      verdict = false;
    }
  }
  if (verdict && typeof (verdict as Promise<unknown>).then === 'function') {
    host.transferPending = true;
    return (verdict as Promise<Verdict>).then(
      (v) => {
        host.transferPending = false;
        return settleVerdict(run, v);
      },
      () => {
        host.transferPending = false;
        return settleVerdict(run, false);
      },
    );
  }
  return Promise.resolve(settleVerdict(run, verdict as boolean | TransferKey[]));
}

/** Waits for the waitUntil promises, racing the transfer timeout. */
function awaitTransferWaiters(run: MoveRun, waits: Promise<unknown>[]): Promise<TransferResult> {
  const { host, plan, before } = run;
  host.transferPending = true;
  const limit = host.transferTimeout;
  const hit = Promise.all(waits).then(() => 'ok', () => 'fail');
  const raced =
    limit > 0
      ? Promise.race([hit, new Promise<string>((r) => setTimeout(() => r('timeout'), limit))])
      : hit;
  return raced.then((res) => {
    host.transferPending = false;
    if (res !== 'ok') {
      rejectTransfer(host, before, res);
      return { ...run.empty(true, plan.skipped), reason: res };
    }
    return finishTransfer(run);
  });
}

/** Runs the commit middleware, then finishes the transfer. */
function runCommitMiddleware(run: MoveRun, route: { from: string; to: string }): Promise<TransferResult> {
  const { host, plan, before } = run;
  return handleRunMw(host, 'commit', plan.accepted, route.from, route.to, {}).then((m) => {
    if (m.aborted !== undefined) {
      rejectTransfer(host, before, m.aborted);
      return { ...run.empty(true, plan.skipped), reason: m.aborted };
    }
    return finishTransfer(run);
  });
}

/** Executes moveKeys for WarTransferList. */
export function handleMoveKeys(host: TransferListHost, keys: readonly TransferKey[], move: Move, trigger: TransferTrigger = 'api', action = 'moveKeys',): Promise<TransferResult> {
  const internals = getTransferListInternals(host);
  handleEnsure(host);
  if (
    !internals.inMw &&
    (internals.mw.validate?.length ?? 0) + (internals.mw.transform?.length ?? 0) > 0
  )
    return runMoveMiddleware(host, keys, move, trigger, action);
  const { from, to, direction } = resolve(host, move);
  const buckets = handleBuckets(host);
  const empty = (cancelled: boolean, skipped: TransferSkipped[] = []): TransferResult =>
    createEmptyMoveResult(host, { direction, from, to }, trigger, { skippedKeys: skipped, cancelled });
  if (host.disabled || host.readOnly || (trigger !== 'remove' && !handleAllowed(host, direction))) {
    if (!handleAllowed(host, direction))
      handleWarn(host, 'WTL-W001', `transfer ${String(direction)} is not allowed in ${host.transferDirection} mode`);
    return Promise.resolve(empty(true));
  }
  const plan = planGuardedMove(host, keys, { from, to }, buckets);
  const before: TransferBeforeDetail = { direction, from, to, keys: plan.accepted, source: trigger, action };
  const run: MoveRun = { host, plan, before, buckets, empty };
  const { ok, waits } = fireBeforeTransfer(run);
  if (!ok || plan.accepted.length === 0) {
    if (!ok)
      rejectTransfer(host, before, 'vetoed');
    return Promise.resolve(empty(!ok, plan.skipped));
  }
  if (waits.length) return awaitTransferWaiters(run, waits);
  return internals.mw.commit?.length ? runCommitMiddleware(run, { from, to }) : finishTransfer(run);
}
