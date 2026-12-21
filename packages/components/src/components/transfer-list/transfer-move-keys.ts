import { applyMiddleware } from './transfer-api-state.js';
import { emitWarning } from './transfer-api-bus.js';
import { transferPlanMove, type TransferKey, type TransferSkipped } from './transfer-model.js';
import { type TransferTrigger, type TransferBeforeDetail, type TransferResult, type TransferBeforeHook } from './transfer-types.js';
import { type Move } from './transfer-data-types.js';
import { getCanonKey, getBuckets, formatBuckets } from './transfer-value.js';
import { syncEntries, getEntriesFor } from './transfer-entries.js';
import { emitTransferEvent } from './transfer-events.js';
import { resolveMove, isDirectionAllowed } from './transfer-selection.js';
import { applyCommit } from './transfer-commit.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Moves specific keys; resolves once the hooks have run. */
export function applyMoveKeys(host: WarTransferListHost, keys: readonly TransferKey[], move: Move, trigger: TransferTrigger = 'api', action = 'moveKeys'): Promise<TransferResult> {
    syncEntries(host);
    if (
      !host.isInMiddleware &&
      (host.mw.validate?.length ?? 0) + (host.mw.transform?.length ?? 0) > 0
    ) {
      const r0 = resolveMove(host, move);
      return (async () => {
        let ks = [...keys];
        const meta: Record<string, unknown> = {};
        for (const stage of ['validate', 'transform']) {
          const out = await applyMiddleware(host, stage, ks, r0.from, r0.to, meta);
          if (out.aborted !== undefined) {
            const b = getBuckets(host);
            emitTransferEvent(host, 'transferrejected', 'onTransferRejected', {
              direction: r0.direction,
              from: r0.from,
              to: r0.to,
              keys: ks,
              source: trigger,
              action,
              reason: out.aborted,
            });
            return {
              value: formatBuckets(host, b),
              previousValue: formatBuckets(host, b),
              direction: r0.direction,
              from: r0.from,
              to: r0.to,
              movedKeys: [],
              movedItems: [],
              skippedKeys: [],
              targetKeys: [...(b[r0.to] ?? [])],
              trigger,
              cancelled: true,
              reason: out.aborted,
            };
          }
          ks = out.items;
        }
        host.isInMiddleware = true;
        try {
          return await applyMoveKeys(host, ks, move, trigger, action);
        } finally {
          host.isInMiddleware = false;
        }
      })();
    }
    const { from, to, direction } = resolveMove(host, move);
    const buckets = getBuckets(host);
    const empty = (
      cancelled: boolean,
      skipped: TransferSkipped[] = [],
    ): TransferResult => ({
      value: formatBuckets(host, buckets),
      previousValue: formatBuckets(host, buckets),
      direction,
      from,
      to,
      movedKeys: [],
      movedItems: [],
      skippedKeys: skipped,
      targetKeys: [...(buckets[to] ?? [])],
      trigger,
      cancelled,
    });
    if (
      host.disabled ||
      host.readOnly ||
      (trigger !== 'remove' && !isDirectionAllowed(host, direction))
    ) {
      if (!isDirectionAllowed(host, direction))
        emitWarning(host, 
          'WTL-W001',
          `transfer ${String(direction)} is not allowed in ${host.transferDirection} mode`,
        );
      return Promise.resolve(empty(true));
    }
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
    if (plan.limited) {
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
    const before: TransferBeforeDetail = {
      direction,
      from,
      to,
      keys: plan.accepted,
      source: trigger,
      action,
    };
    const hook = host.onBeforeTransfer ?? host.beforeTransfer;
    const excluded: TransferSkipped[] = [];
    const waits: Promise<unknown>[] = [];
    const bdetail = {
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
    const ok = emitTransferEvent(host, 'beforetransfer', '__none', bdetail, [], true);
    if (excluded.length) {
      const ex = new Set(excluded.map((x) => getCanonKey(host, x.key)));
      plan.accepted = plan.accepted.filter((k) => !ex.has(getCanonKey(host, k)));
      plan.skipped.push(...excluded);
    }
    if (!ok || plan.accepted.length === 0) {
      if (!ok)
        emitTransferEvent(host, 'transferrejected', 'onTransferRejected', {
          ...before,
          reason: 'vetoed',
        });
      return Promise.resolve(empty(!ok, plan.skipped));
    }
    const finish = (): Promise<TransferResult> => {
      const commit = (allowed: TransferKey[]): TransferResult =>
        applyCommit(host, allowed, plan.skipped, before, buckets);
      let verdict = DEFAULT_VERDICT;
      if (hook) {
        try {
          verdict = hook(before);
        } catch {
          verdict = false;
        }
      }
      const settle = (v: boolean | TransferKey[] | void): TransferResult => {
        if (v === false) {
          emitTransferEvent(host, 'transferrejected', 'onTransferRejected', {
            ...before,
            reason: 'vetoed',
          });
          return empty(true, plan.skipped);
        }
        if (Array.isArray(v)) {
          const set = new Set(v.map((k) => getCanonKey(host, k)));
          const keep = plan.accepted.filter((k) => set.has(getCanonKey(host, k)));
          const dropped = plan.accepted
            .filter((k) => !set.has(getCanonKey(host, k)))
            .map((key) => ({ key, reason: 'vetoed' }));
          plan.skipped.push(...dropped);
          if (!keep.length) return empty(true, plan.skipped);
          return commit(keep);
        }
        return commit(plan.accepted);
      };
      if (verdict && typeof (verdict as Promise<unknown>).then === 'function') {
        host.transferPending = true;
        return (verdict as Promise<boolean | TransferKey[] | void>).then(
          (v) => {
            host.transferPending = false;
            return settle(v);
          },
          () => {
            host.transferPending = false;
            return settle(false);
          },
        );
      }
      const out = settle(verdict as boolean | TransferKey[]);
      return Promise.resolve(out);
    };
    if (ok && waits.length && plan.accepted.length) {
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
          emitTransferEvent(host, 'transferrejected', 'onTransferRejected', {
            ...before,
            reason: res,
          });
          return { ...empty(true, plan.skipped), reason: res };
        }
        return finish();
      });
    }
    return host.mw.commit?.length
      ? applyMiddleware(host, 'commit', plan.accepted, from, to, {}).then((m) => {
          if (m.aborted !== undefined) {
            emitTransferEvent(host, 'transferrejected', 'onTransferRejected', {
              ...before,
              reason: m.aborted,
            });
            return { ...empty(true, plan.skipped), reason: m.aborted };
          }
          return finish();
        })
      : finish();
  }

/** The verdict used when no before hook vetoes the move. */
const DEFAULT_VERDICT: ReturnType<TransferBeforeHook> = true;
