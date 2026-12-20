/** Named queues by priority and the cap on alerts entering at once: ALER-A03. */
import { getAlertInternals } from '../alert-internals.js';
import { queues, updateAlertQueue } from '../alert-shared-state.js';
import { releaseOpenSlot, requestOpenSlot } from '../scheduler.js';
import type { PropertyValues } from 'lit';
import type { WarAlert } from '../war-alert.js';

/** Joins, leaves or reorders the named queue of the alert. */
export function syncQueue(host: WarAlert): void {
  const internals = getAlertInternals(host);
  if (internals.queueName !== host.queue) {
    if (internals.queueName) {
      queues.get(internals.queueName)?.delete(host);
      updateAlertQueue(internals.queueName);
    }
    internals.queueName = host.queue;
    if (host.queue) {
      if (!queues.has(host.queue)) queues.set(host.queue, new Set());
      queues.get(host.queue)?.add(host);
    }
  }
  if (host.queue) updateAlertQueue(host.queue);
}

/** Leaves the queue when the alert disconnects. */
export function leave(host: WarAlert): void {
  const internals = getAlertInternals(host);
  if (!internals.queueName) return;
  queues.get(internals.queueName)?.delete(host);
  updateAlertQueue(internals.queueName);
  internals.queueName = '';
}

/** Asks for an entering slot when the alert opens and frees it when it closes. */
export function requestSlot(host: WarAlert, changed: PropertyValues<WarAlert>): void {
  const loaded = changed.has('maxConcurrentOpen');
  if ((changed.has('open') || loaded) && host.open) {
    const internals = host as unknown as { rateLimited: boolean };
    const slot = requestOpenSlot(host, host.maxConcurrentOpen, () => {
      internals.rateLimited = false;
    });
    internals.rateLimited = !slot;
  }
  if (changed.has('open') && !host.open) releaseOpenSlot(host);
}

/** Frees the entering slot once the enter sequence has run. */
export function holdSlot(host: WarAlert, changed: PropertyValues<WarAlert>, visibleNow: boolean): void {
  if (
    host.maxConcurrentOpen > 0 &&
    visibleNow &&
    (changed.has('open') ||
      changed.has('maxConcurrentOpen') ||
      changed.has('rateLimited' as keyof WarAlert))
  )
    setTimeout(() => releaseOpenSlot(host), host.transitionDuration);
}

/** Frees the entering slot of the alert. */
export function release(host: WarAlert): void {
  releaseOpenSlot(host);
}
