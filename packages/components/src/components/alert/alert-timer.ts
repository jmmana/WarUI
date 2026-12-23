import type { AlertHost } from './alert-host.js';
import { getAlertInternals } from './alert-internals.js';
import './alert-theming.js';
import './alert-visibility.js';

/** Computes remainingTime for WarAlert. */
export function getRemainingTime(host: AlertHost): number {
  const internals = getAlertInternals(host);
  if (!internals.armed) return 0;
  if (host.paused || !internals.timer) return Math.max(0, internals.remaining);
  return Math.max(0, internals.remaining - (Date.now() - internals.startedAt));
}

/** Executes effectiveDuration for WarAlert. */
export function getEffectiveDuration(host: AlertHost): number {
  const own = host.durationBySeverity?.[host.effectiveSeverity];
  return typeof own === 'number' ? own : host.duration;
}
