import type { AlertHost } from './alert-host.js';
import { getAlertInternals } from './alert-internals.js';
import type { WarAlert } from './war-alert.js';
import { effectiveSeverity } from './alert-theming.js';
import { dismiss } from './alert-visibility.js';

/** Computes remainingTime for WarAlert. */
export function remainingTime(host: AlertHost): number {
  const internals = getAlertInternals(host);
  if (!internals.armed) return 0;
  if (host.paused || !internals.timer) return Math.max(0, internals.remaining);
  return Math.max(0, internals.remaining - (Date.now() - internals.startedAt));
}

/** Executes effectiveDuration for WarAlert. */
export function effectiveDuration(host: AlertHost): number {
  const own = host.durationBySeverity?.[host.effectiveSeverity];
  return typeof own === 'number' ? own : host.duration;
}

/** Executes armTimer for WarAlert. */
export function armTimer(host: AlertHost): void {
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
  host.syncPause();
  if (!host.paused) host.runTimer();
}

/** Executes runTimer for WarAlert. */
export function runTimer(host: AlertHost): void {
  const internals = getAlertInternals(host);
  internals.startedAt = Date.now();
  internals.timer = setTimeout(() => {
    internals.timer = undefined;
    host.dismiss();
  }, internals.remaining);
}

/** Executes syncPause for WarAlert. */
export function syncPause(host: AlertHost): void {
  const internals = getAlertInternals(host);
  const paused =
    (internals.hover && host.pauseOnHover) || (internals.focus && host.pauseOnFocus);
  if (paused === host.paused) return;
  if (paused && internals.timer) {
    internals.remaining -= Date.now() - internals.startedAt;
    clearTimeout(internals.timer);
    internals.timer = undefined;
  } else if (!paused && internals.armed && !internals.timer) host.runTimer();
  host.paused = paused;
}

/** Handles onEnter callback for WarAlert. */
export function onEnter(host: AlertHost): void {
  const internals = getAlertInternals(host);
  internals.hover = true;
  host.syncPause();
}

/** Handles onLeave callback for WarAlert. */
export function onLeave(host: AlertHost): void {
  const internals = getAlertInternals(host);
  internals.hover = false;
  host.syncPause();
}

/** Handles onFocusIn callback for WarAlert. */
export function onFocusIn(host: AlertHost): void {
  const internals = getAlertInternals(host);
  internals.focus = true;
  host.syncPause();
}

/** Handles onFocusOut callback for WarAlert. */
export function onFocusOut(host: AlertHost): void {
  const internals = getAlertInternals(host);
  internals.focus = false;
  host.syncPause();
}
