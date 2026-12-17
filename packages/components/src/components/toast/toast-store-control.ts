import type { WarToastEventMap } from './toast-store-types.js';
import type { WarToastDismissReason, WarToastEventName, WarToastPauseSource, WarToastState } from './toast-store-types.js';
import type { WarToastClose, WarToastEvent, WarToastPatch, WarToastSnapshot } from './toast-store-options.js';
import type { Item, WarToastDismissAllOptions } from './toast-store-config.js';
import { instances } from './toast-registry.js';
import type { ToasterStoreHost } from './toast-store-host.js';
import type { ToasterStore } from './toast-store-class.js';

/** Executes dismiss for ToasterStore. */
export function dismiss(host: ToasterStoreHost, id: string, close: Partial<WarToastClose> = {}): boolean {
  const item = host.items.get(id);
  if (!item) return false;
  const result = { reason: close.reason ?? 'api', data: close.data };
  if (item.snapshot.state === 'exiting' || item.vetting) return true;
  const hook = item.options.beforeDismiss;
  if (!hook) host.exit(item, result);
  else {
    item.vetting = true;
    host.runHook(item, hook, result.reason, (value, vetoed) => {
      item.vetting = false;
      if (!vetoed && value !== false && host.items.get(id) === item)
        host.exit(item, result);
    });
  }
  return true;
}

/** Executes remove for ToasterStore. */
export function remove(host: ToasterStoreHost, id: string, close: Partial<WarToastClose> = {}): boolean {
  const item = host.items.get(id);
  if (!item) return false;
  const reason = close.reason ?? item.close?.reason ?? 'api';
  void item.options.beforeDismiss?.({
    toast: item.snapshot,
    reason,
    preventDefault: () => {},
  });
  host.destroyItem(item, { reason, data: close.data ?? item.close?.data });
  return true;
}

/** Executes dismissGroup for ToasterStore. */
export function dismissGroup(host: ToasterStoreHost, group: string, options: { reason?: WarToastDismissReason } = {},): number {
  return host.bulk(host.getAll({ group }), (toast) =>
    toast.state === 'queued'
      ? host.remove(toast.id, { reason: options.reason ?? 'group' })
      : host.dismiss(toast.id, { reason: options.reason ?? 'group' }),
  );
}

/** Executes updateGroup for ToasterStore. */
export function updateGroup(host: ToasterStoreHost, group: string, patch: WarToastPatch): number {
  return host.getAll({ group }).filter((t) => host.update(t.id, patch))
    .length;
}

/** Executes dismissAll for ToasterStore. */
export function dismissAll(host: ToasterStoreHost, options: WarToastDismissAllOptions = {}): number {
  const { exclude, keepPersistent, queuedOnly, animate = true } = options;
  const targets = host.getAll().filter((toast) => {
    if (queuedOnly && toast.state !== 'queued') return false;
    if (keepPersistent && !Number.isFinite(toast.duration)) return false;
    if (typeof exclude === 'function') return !exclude(toast);
    return !exclude?.includes(toast.id);
  });
  return host.bulk(targets, (toast) => {
    const close = { reason: 'dismiss-all' };
    return !animate || toast.state === 'queued'
      ? host.remove(toast.id, close)
      : host.dismiss(toast.id, close);
  });
}

/** Executes pause for ToasterStore. */
export function pause(host: ToasterStoreHost, id?: string, source: WarToastPauseSource = 'api'): void {
  if (id === undefined) host.pausedAll.add(source);
  for (const item of host.targets(id)) {
    item.paused.add(source);
    if (item.snapshot.state !== 'visible') continue;
    host.stopTimer(item);
    host.timer('pause', item);
    host.move(item, 'paused', 'paused');
  }
}

/** Executes resume for ToasterStore. */
export function resume(host: ToasterStoreHost, id?: string, source: WarToastPauseSource = 'api'): void {
  if (id === undefined) host.pausedAll.delete(source);
  for (const item of host.targets(id)) {
    item.paused.delete(source);
    if (item.paused.size || item.snapshot.state !== 'paused') continue;
    host.move(item, 'visible', 'resumed');
    host.startTimer(item, 'resume');
  }
}

/** Executes extend for ToasterStore. */
export function extend(host: ToasterStoreHost, id: string, ms: number): boolean {
  const item = host.items.get(id);
  if (!item || !Number.isFinite(item.remaining)) return false;
  const running = item.timer !== undefined;
  host.stopTimer(item);
  item.remaining += ms;
  item.snapshot = Object.freeze({
    ...item.snapshot,
    duration: item.snapshot.duration + ms,
  });
  if (running) host.startTimer(item);
  host.changed();
  return true;
}

/** Executes getPauseReasons for ToasterStore. */
export function getPauseReasons(host: ToasterStoreHost, id: string): WarToastPauseSource[] {
  return [...(host.items.get(id)?.paused ?? [])];
}

/** Executes pauseQueue for ToasterStore. */
export function pauseQueue(host: ToasterStoreHost): void {
  host.held = true;
}

/** Executes resumeQueue for ToasterStore. */
export function resumeQueue(host: ToasterStoreHost): void {
  host.held = false;
  host.promote();
}

/** Executes getRemaining for ToasterStore. */
export function getRemaining(host: ToasterStoreHost, id: string): number | undefined {
  const item = host.items.get(id);
  if (!item) return undefined;
  return item.timer === undefined
    ? item.remaining
    : Math.max(0, item.remaining - (host.clock.now() - item.startedAt));
}

/** Executes getState for ToasterStore. */
export function getState(host: ToasterStoreHost, id: string): WarToastState | undefined {
  return host.items.get(id)?.snapshot.state;
}

/** Executes isActive for ToasterStore. */
export function isActive(host: ToasterStoreHost, id: string): boolean {
  return host.items.has(id);
}

/** Executes getAll for ToasterStore. */
export function getAll(host: ToasterStoreHost, filter: { group?: string } = {}): WarToastSnapshot[] {
  const all = [...host.items.values()].map((item) => item.snapshot);
  const { group } = filter;
  return group === undefined
    ? all
    : all.filter((toast) => toast.groups.includes(group));
}

/** Executes find for ToasterStore. */
export function find(host: ToasterStoreHost, predicate: (toast: WarToastSnapshot) => boolean,): WarToastSnapshot | undefined {
  return host.getAll().find(predicate);
}

/** Executes getQueue for ToasterStore. */
export function getQueue(host: ToasterStoreHost): WarToastSnapshot[] {
  return host.queued().map((item) => item.snapshot);
}

/** Executes getSnapshot for ToasterStore. */
export function getSnapshot(host: ToasterStoreHost): readonly WarToastSnapshot[] {
  if (host.dirty) {
    host.dirty = false;
    host.snapshot = Object.freeze(host.getAll());
  }
  return host.snapshot;
}

/** Executes subscribe for ToasterStore. */
export function subscribe(host: ToasterStoreHost, listener: () => void): () => void {
  host.subscribers.add(listener);
  return () => host.subscribers.delete(listener);
}

/** Executes once for ToasterStore. */
export function once<K extends WarToastEventName>(host: ToasterStoreHost, name: K, listener: (event: WarToastEventMap[K]) => void,): () => void {
  const off = host.on(name, (event) => {
    off();
    listener(event);
  });
  return off;
}

/** Executes onDismissed for ToasterStore. */
export function onDismissed(host: ToasterStoreHost, listener: ( event: WarToastEvent & { reason: WarToastDismissReason }, ) => void,): () => void {
  return host.on('removed', (event) =>
    listener({ ...event, reason: event.reason ?? 'api' }),
  );
}

/** Executes onAction for ToasterStore. */
export function onAction(host: ToasterStoreHost, listener: (event: WarToastEvent & { actionId: string }) => void,): () => void {
  return host.on('action', (event) =>
    listener({ ...event, actionId: event.actionId ?? '' }),
  );
}

/** Executes notifyAction for ToasterStore. */
export function notifyAction(host: ToasterStoreHost, id: string, actionId: string): void {
  const item = host.items.get(id);
  if (item) host.fire('action', item, item.snapshot.state, { actionId });
}

/** Executes on for ToasterStore. */
export function on<K extends WarToastEventName>(host: ToasterStoreHost, name: K, listener: (event: WarToastEventMap[K]) => void,): () => void {
  const set = host.listeners.get(name) ?? new Set();
  host.listeners.set(name, set.add(listener));
  return () => host.off(name, listener);
}

/** Executes off for ToasterStore. */
export function off<K extends WarToastEventName>(host: ToasterStoreHost, name: K, listener: (event: WarToastEventMap[K]) => void,): void {
  host.listeners.get(name)?.delete(listener);
}

/** Executes destroy for ToasterStore. */
export function destroy(host: ToasterStoreHost): void {
  host.leaving = true;
  for (const item of [...host.items.values()])
    host.remove(item.snapshot.id, { reason: 'unmount' });
  host.listeners.clear();
  host.subscribers.clear();
  host.history.destroy();
  host.announcer.flush();
  instances.delete(host.id);
}

/** Executes bulk for ToasterStore. */
export function bulk(host: ToasterStoreHost, toasts: readonly WarToastSnapshot[], close: (toast: WarToastSnapshot) => boolean,): number {
  const blocked = host.blocked;
  host.blocked = true;
  let count = 0;
  try {
    for (const toast of toasts) if (close(toast)) count++;
  } finally {
    host.blocked = blocked;
  }
  host.promote();
  return count;
}

/** Executes targets for ToasterStore. */
export function targets(host: ToasterStoreHost, id?: string): Item[] {
  if (id === undefined) return [...host.items.values()];
  const item = host.items.get(id);
  return item ? [item] : [];
}
