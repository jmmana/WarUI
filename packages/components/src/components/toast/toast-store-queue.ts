import type { WarToastHookContext } from './toast-store-options.js';
import { warnToast } from './toast-warnings.js';
import { readingTime } from './toast-i18n.js';
import type { WarToastContent, WarToastDismissReason, WarToastEventName, WarToastState, WarToastType, WarToastTypeName } from './toast-store-types.js';
import type { WarToastClose, WarToastEvent, WarToastHandle, WarToastOptions, WarToastPatch, WarToastPromiseMessages, WarToastPromiseOptions } from './toast-store-options.js';
import type { Item, WarToastTimerEventType, WarToastTimingStep } from './toast-store-config.js';
import { customTypes, historyReason } from './toast-registry.js';
import type { ToasterStoreHost } from './toast-store-host.js';
import type { ToasterStore } from './toast-store-class.js';

/** Executes duplicateOf for ToasterStore. */
export function duplicateOf(host: ToasterStoreHost, options: WarToastOptions): Item | undefined {
  if (!options.dedupeKey) return undefined;
  const since = host.clock.now() - host.config.dedupeWindow;
  return [...host.items.values()].find(
    (item) =>
      item.options.dedupeKey === options.dedupeKey &&
      item.snapshot.state !== 'exiting' &&
      item.createdAt >= since,
  );
}

/** Executes upsert for ToasterStore. */
export function upsert(host: ToasterStoreHost, item: Item, patch: WarToastPatch): void {
  if (item.snapshot.state === 'exiting') {
    host.clock.clearTimeout(item.phase);
    item.close = undefined;
    host.move(item, 'visible', 'visible');
  }
  host.update(item.snapshot.id, patch);
  if (patch.resetTimer !== false) host.restart(item);
}

/** Executes queued for ToasterStore. */
export function queued(host: ToasterStoreHost): Item[] {
  return [...host.items.values()]
    .filter((item) => item.snapshot.state === 'queued')
    .sort(
      (a, b) =>
        b.snapshot.priority - a.snapshot.priority || a.order - b.order,
    );
}

/** Executes slotCount for ToasterStore. */
export function slotCount(host: ToasterStoreHost, list: readonly Item[]): number {
  const threshold = host.config.groupThreshold;
  if (threshold <= 0) return list.length;
  const counts = new Map<string, number>();
  for (const entry of list) {
    const id = entry.snapshot.groupId;
    if (id !== undefined) counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  let slots = 0;
  const seen = new Set<string>();
  for (const entry of list) {
    const id = entry.snapshot.groupId;
    if (id !== undefined && (counts.get(id) ?? 0) >= threshold) {
      if (seen.has(id)) continue;
      seen.add(id);
    }
    slots += 1;
  }
  return slots;
}

/** Executes joinsGroupSlot for ToasterStore. */
export function joinsGroupSlot(host: ToasterStoreHost, item: Item, shown: readonly Item[]): boolean {
  const threshold = host.config.groupThreshold;
  const id = item.snapshot.groupId;
  if (threshold <= 0 || id === undefined) return false;
  return (
    shown.filter((other) => other.snapshot.groupId === id).length + 1 >
      threshold - 1 && shown.some((other) => other.snapshot.groupId === id)
  );
}

/** Executes promote for ToasterStore. */
export function promote(host: ToasterStoreHost): void {
  if (
    host.blocked ||
    host.held ||
    (host.config.bufferBeforeMount && !host.mounts)
  )
    return;
  for (const item of host.queued()) {
    if (item.snapshot.state !== 'queued' || item.vetting) continue;
    const shown = [...host.items.values()].filter(
      (other) => other.snapshot.state !== 'queued',
    );
    const leaving = shown.filter(
      (other) => other.snapshot.state === 'exiting',
    );
    const joinsGroup = host.joinsGroupSlot(item, shown);
    const bypass =
      item.snapshot.priority >= host.config.bypassPriority || joinsGroup;
    if (
      !bypass &&
      host.slotCount(shown) - host.slotCount(leaving) >=
        host.config.maxVisible
    ) {
      if (host.config.queueOverflow === 'drop-newest') {
        host.remove(item.snapshot.id, { reason: 'overflow' });
        continue;
      }
      if (host.config.queueOverflow === 'drop-oldest') {
        const oldest = shown.find(
          (other) =>
            other.snapshot.state !== 'exiting' &&
            Number.isFinite(other.snapshot.duration),
        );
        if (oldest) {
          host.remove(oldest.snapshot.id, { reason: 'overflow' });
          host.promote();
        }
      }
      return;
    }
    if (!bypass && host.slotCount(shown) >= host.config.maxVisible) return;
    host.enter(item);
  }
}

/** Executes enter for ToasterStore. */
export function enter(host: ToasterStoreHost, item: Item): void {
  const go = () => {
    if (host.items.get(item.snapshot.id) !== item) return;
    if (item.expiry !== undefined) {
      host.clock.clearTimeout(item.expiry);
      item.expiry = undefined;
      item.remaining = Math.max(
        0,
        item.remaining - (host.clock.now() - item.createdAt),
      );
    }
    host.move(item, 'entering', 'entering');
    item.options.onEnter?.(host.event('entering', item, 'queued'));
    host.after(item, host.motionDelay(host.config.enterDuration), () => {
      host.move(item, 'visible', 'visible');
      host.announceToast(item);
      item.options.onVisible?.(host.event('visible', item, 'entering'));
      if (item.paused.size) host.move(item, 'paused', 'paused');
      else host.startTimer(item);
    });
  };
  const hook = item.options.beforeShow;
  if (!hook) return go();
  item.vetting = true;
  host.runHook(item, hook, undefined, (patch, vetoed) => {
    item.vetting = false;
    if (vetoed) {
      host.remove(item.snapshot.id, { reason: 'cancelled' });
      return;
    }
    if (patch) host.update(item.snapshot.id, patch);
    go();
  });
}

/** Executes runHook for ToasterStore. */
export function runHook<T>(host: ToasterStoreHost, item: Item, hook: (context: WarToastHookContext) => T | Promise<T>, reason: WarToastDismissReason | undefined, done: (value: T | undefined, vetoed: boolean) => void,): void {
  let vetoed = false;
  let settled = false;
  const finish = (value: T | undefined) => {
    if (settled) return;
    settled = true;
    host.clock.clearTimeout(timeout);
    done(value, vetoed);
  };
  const fail = (error: unknown) => {
    warnToast('WT-W003', `a hook failed (${String(error)}); continuing.`);
    finish(undefined);
  };
  const timeout = host.clock.setTimeout(
    () => fail('timeout'),
    host.config.hookTimeout,
  );
  try {
    const result = hook({
      toast: item.snapshot,
      reason,
      preventDefault: () => {
        vetoed = true;
      },
    });
    if (result instanceof Promise) result.then(finish, fail);
    else finish(result);
  } catch (error) {
    fail(error);
  }
}

/** Executes exit for ToasterStore. */
export function exit(host: ToasterStoreHost, item: Item, close: WarToastClose): void {
  if (item.snapshot.state === 'queued') return host.destroyItem(item, close);
  host.stopTimer(item);
  item.close = close;
  if (item.options.syncDismiss && close.reason !== 'synced')
    host.history.broadcastDismiss(item.snapshot.id);
  const from = item.snapshot.state;
  host.move(item, 'exiting', 'exiting', close.reason);
  item.options.onExit?.(host.event('exiting', item, from));
  host.after(item, host.motionDelay(host.config.exitDuration), () =>
    host.destroyItem(item, close),
  );
}

/** Executes destroyItem for ToasterStore. */
export function destroyItem(host: ToasterStoreHost, item: Item, close: WarToastClose): void {
  host.stopTimer(item);
  host.clock.clearTimeout(item.phase);
  host.clock.clearTimeout(item.expiry);
  const from = item.snapshot.state;
  if (from !== 'queued')
    host.history.record(item.snapshot, historyReason(close.reason), {
      history: item.options.history,
      redact: item.options.historyRedact,
      sensitive: item.options.sensitive,
    });
  host.items.delete(item.snapshot.id);
  host.saveRestorable();
  host.traces.delete(item.snapshot.id);
  host.move(item, 'removed', 'removed', close.reason);
  item.options.onRemoved?.(host.event('removed', item, from));
  item.resolve(close);
  host.promote();
}

/** Executes move for ToasterStore. */
export function move(host: ToasterStoreHost, item: Item, state: WarToastState, name: WarToastEventName, reason?: WarToastDismissReason,): void {
  const from = item.snapshot.state;
  item.snapshot = Object.freeze({ ...item.snapshot, state });
  host.fire(name, item, from, { reason });
  host.changed();
}

/** Executes event for ToasterStore. */
export function event(host: ToasterStoreHost, name: WarToastEventName, item: Item, from: WarToastState, extra: Partial<WarToastEvent> = {},): WarToastEvent {
  return {
    name,
    id: item.snapshot.id,
    from,
    to: item.snapshot.state,
    reason: item.close?.reason,
    timestamp: host.clock.now(),
    snapshot: item.snapshot,
    ...extra,
  };
}

/** Executes fire for ToasterStore. */
export function fire(host: ToasterStoreHost, name: WarToastEventName, item: Item, from: WarToastState, extra: Partial<WarToastEvent> = {},): void {
  for (const listener of host.listeners.get(name) ?? []) {
    try {
      listener(host.event(name, item, from, extra));
    } catch (error) {
      warnToast('WT-W011', `a ${name} listener failed (${String(error)}).`);
    }
  }
}

/** Executes changed for ToasterStore. */
export function changed(host: ToasterStoreHost): void {
  host.dirty = true;
  if (host.notifying) return;
  host.notifying = true;
  queueMicrotask(() => {
    host.notifying = false;
    for (const listener of host.subscribers) listener();
  });
}
