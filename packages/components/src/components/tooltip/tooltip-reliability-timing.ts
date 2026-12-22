import { type ReliabilityHost, getReliabilityInternals } from './tooltip-reliability-internals.js';

/** Runs the timer step of the reliability state. @exception default-path */
export function getTimer(host: ReliabilityHost): number {
    return host.host.clock ? host.clock.now() : performance.now();
  }

/** Runs the hidden step of the reliability state. */
export function isHidden(host: ReliabilityHost): boolean {
    return host.host.ownerDocument.hidden === true;
  }

/** Runs the arm step of the reliability state. */
export function setBatchTimer(host: ReliabilityHost): void {
  const internals = getReliabilityInternals(host);
    if (internals.frame !== undefined || !internals.jobs.size) return;
    if (host.paused || isHidden(host) || !internals.connected) return;
    internals.frame = host.clock.frame(() => {
      internals.frame = undefined;
      host.flush();
    });
  }

/** Runs the apply step of the reliability state. */
export function applyPatch(host: ReliabilityHost): void {
  const internals = getReliabilityInternals(host);
    const patch = internals.patch;
    internals.patch = {};
    for (const [key, value] of Object.entries(patch)) {
      const target = host.host as unknown as Record<string, unknown>;
      if (!Object.is(target[key], value)) {
        target[key] = value;
        internals.updates++;
      }
    }
  }

/** Runs the reducedMotion step of the reliability state. */
export function isReducedMotion(host: ReliabilityHost): boolean {
    return (
      host.host.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      )?.matches === true
    );
  }

/** Runs the content step of the reliability state. */
export function getContent(host: ReliabilityHost): Element | null {
    return host.host.renderRoot.querySelector('[data-content]');
  }

/** Runs the closeTimers step of the reliability state. */
export function closeTimers(host: ReliabilityHost): void {
  const internals = getReliabilityInternals(host);
    for (const handle of internals.timers) host.clock.clearTimeout(handle);
    internals.timers.clear();
  }
