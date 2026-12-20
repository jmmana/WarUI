/** Auto-close timer that pauses on hover and focus, with its progress state: ALER-A03. */
import type { PropertyValues } from 'lit';
import type { WarFeatureController } from '../../../base/features.js';
import { getAlertInternals } from '../alert-internals.js';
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
  } else if (!paused && internals.armed && !internals.timer) runTimer(host);
  host.paused = paused;
}

function runTimer(host: TimedAlert): void {
  const internals = getAlertInternals(host);
  internals.startedAt = Date.now();
  internals.timer = setTimeout(() => {
    internals.timer = undefined;
    host.dismiss();
  }, internals.remaining) as unknown as number;
}

function armTimer(host: TimedAlert): void {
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
  if (!host.paused) runTimer(host);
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
    armTimer(host as unknown as TimedAlert);
  else if (!running && internals.armed) {
    clearTimeout(internals.timer);
    internals.timer = undefined;
    internals.armed = false;
  }
}

/** Tracks hover and focus on the host while it is connected. */
export function createController(host: WarAlert): WarFeatureController {
  const internals = getAlertInternals(host);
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
