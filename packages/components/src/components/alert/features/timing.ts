/** Auto-close timer with pause on hover and focus, named queues and the cap on alerts entering at once: ALER-A03. */
import type { PropertyValues } from 'lit';
import type { WarFeatureController } from '../../../base/features.js';
import { getAlertInternals } from '../alert-internals.js';
import { queues, updateAlertQueue } from '../alert-shared-state.js';
import { releaseOpenSlot, requestOpenSlot } from '../scheduler.js';
import type { AlertHost } from '../alert-host.js';
import type { WarAlert } from '../war-alert.js';

type TimedAlert = AlertHost;

/** Pauses the timer while the pointer or focus is inside, resumes it after. */
function syncPause(host: TimedAlert): void {
  const internals = getAlertInternals(host);
  const paused =
    (internals.hover && host.pauseOnHover) || (internals.focus && host.pauseOnFocus);
  if (paused === host.paused) return;
  if (paused && internals.timer) {
    internals.remaining -= Date.now() - internals.startedAt;
    clearTimeout(internals.timer);
    internals.timer = undefined;
  } else if (!paused && internals.armed && !internals.timer) handleTimer(host);
  host.paused = paused;
}

function handleTimer(host: TimedAlert): void {
  const internals = getAlertInternals(host);
  internals.startedAt = Date.now();
  internals.timer = setTimeout(() => {
    internals.timer = undefined;
    host.dismiss();
  }, internals.remaining);
}

function applyArmTimer(host: TimedAlert): void {
  const internals = getAlertInternals(host);
  clearTimeout(internals.timer);
  internals.timer = undefined;
  const ms = host.autoClose ? host.effectiveDuration() : 0;
  if (ms <= 0) {
    internals.armed = false;
    return;
  }
  internals.armed = true;
  internals.remaining = ms;
  internals.startedAt = Date.now();
  syncPause(host);
  if (!host.paused) handleTimer(host);
}

/** Arms or clears the auto-close timer to match whether the alert is running. */
export function syncAutoClose(host: WarAlert, changed: PropertyValues<WarAlert>, visibleNow: boolean): void {
  const internals = getAlertInternals(host);
  const running = host.open && !(host as unknown as TimedAlert).waiting && visibleNow;
  if (
    running &&
    (!internals.armed ||
      changed.has('duration') ||
      changed.has('autoClose') ||
      changed.has('durationBySeverity'))
  )
    applyArmTimer(host as unknown as TimedAlert);
  else if (!running && internals.armed) {
    clearTimeout(internals.timer);
    internals.timer = undefined;
    internals.armed = false;
  }
}

/** Tracks hover and focus on the host while it is connected. */
export function createController(host: WarAlert): WarFeatureController {
  const internals = getAlertInternals(host);
  // A pointer or focus already inside when the chunk loads must pause the timer.
  internals.hover = host.matches(':hover');
  internals.focus = host.matches(':focus-within');
  syncPause(host as unknown as TimedAlert);
  const set = (name: 'hover' | 'focus', value: boolean) => () => {
    internals[name] = value;
    syncPause(host as unknown as TimedAlert);
  };
  const handlers: [string, () => void][] = [
    ['pointerenter', set('hover', true)],
    ['pointerleave', set('hover', false)],
    ['focusin', set('focus', true)],
    ['focusout', set('focus', false)],
  ];
  return {
    hostConnected() {
      for (const [name, run] of handlers) host.addEventListener(name, run);
    },
    hostDisconnected() {
      for (const [name, run] of handlers) host.removeEventListener(name, run);
    },
  };
}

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
export function applyLeave(host: WarAlert): void {
  const internals = getAlertInternals(host);
  if (!internals.queueName) return;
  queues.get(internals.queueName)?.delete(host);
  updateAlertQueue(internals.queueName);
  internals.queueName = '';
}

const slotRequested = new WeakSet<object>();

/** Asks for an entering slot when the alert opens and frees it when it closes. */
export function applyRequestSlot(host: WarAlert, changed: PropertyValues<WarAlert>): void {
  const first = !slotRequested.has(host);
  slotRequested.add(host);
  if ((changed.has('open') || first) && host.open) {
    const internals = host as unknown as { rateLimited: boolean };
    const slot = requestOpenSlot(host, host.maxConcurrentOpen, () => {
      internals.rateLimited = false;
    });
    internals.rateLimited = !slot;
  }
  if (changed.has('open') && !host.open) releaseOpenSlot(host);
}

/** Frees the entering slot once the enter sequence has run. */
export function applyHoldSlot(host: WarAlert, changed: PropertyValues<WarAlert>, visibleNow: boolean): void {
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
export function applyRelease(host: WarAlert): void {
  releaseOpenSlot(host);
}
