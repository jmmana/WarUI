import { enumOr } from '../../base/variants.js';
import { DEFAULT_DURATION, MAX_DURATION, WAR_BACKDROP_TRANSITIONS, parseMs } from './backdrop-values.js';
import type { Waiter } from './backdrop-types.js';
import type { BackdropHost } from './backdrop-host.js';
import { getBackdropInternals } from './backdrop-internals.js';
import type { WarBackdrop } from './war-backdrop.js';

/** Executes motionMs for WarBackdrop. */
export function motionMs(host: BackdropHost): number {
  if (host.motion === 'reduce') return 0;
  const view = host.ownerDocument.defaultView;
  if (
    host.motion !== 'full' &&
    view?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
  )
    return 0;
  if (enumOr(host.transition, WAR_BACKDROP_TRANSITIONS, 'fade') === 'none')
    return 0;
  return parseMs(host.duration, DEFAULT_DURATION, MAX_DURATION);
}

/** Executes settle for WarBackdrop. */
export function settle(host: BackdropHost, want: boolean, done: boolean): void {
  const internals = getBackdropInternals(host);
  const rest: Waiter[] = [];
  for (const waiter of internals.waiters) {
    if (waiter.want === want) waiter.resolve(done);
    else rest.push(waiter);
  }
  internals.waiters = rest;
}

/** Executes later for WarBackdrop. */
export function later(host: BackdropHost, name: string, run?: () => void, ms = 0): void {
  const internals = getBackdropInternals(host);
  clearTimeout(internals.statusTimers[name]);
  internals.statusTimers[name] = run ? setTimeout(run, ms) : undefined;
}

/** Executes clearTimers for WarBackdrop. */
export function clearTimers(host: BackdropHost): void {
  const internals = getBackdropInternals(host);
  for (const name of Object.keys(internals.statusTimers)) later(host, name);
  internals.busyHost?.removeAttribute('aria-busy');
  clearTimeout(internals.timer);
  clearTimeout(internals.minTimer);
  internals.timer = internals.minTimer = undefined;
}
