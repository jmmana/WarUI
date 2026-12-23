import { clamp } from '../../base/variants.js';
import { DEFAULT_ANNOUNCE_INTERVAL_MS, milestoneFor, parseRoleMode, Announcer } from './spinner-a11y.js';
import type { SpinnerControllerOptions, SpinnerControllerState } from './spinner-controller-types.js';
import { buildSpinnerControllerState } from './spinner-controller-state.js';
import { normalizeSpinnerMode } from './spinner-reliability-diagnostics.js';

/** Mutable state shared by the named functions of one headless spinner controller. */
export interface ControllerRuntime {
  clock: { now(): number; setTimeout(callback: () => void, ms: number): unknown; clearTimeout(handle: unknown): void };
  subscribers: Set<(state: SpinnerControllerState) => void>;
  options: ReturnType<typeof import('./spinner-controller-options.js').resolveSpinnerControllerOptions>;
  announcer: Announcer;
  destroyed: boolean; canceled: boolean; stalled: boolean; slowHintShown: boolean;
  announcement: string; startedAt: number | undefined;
  stallTimer: unknown; slowTimer: unknown; lastProgressValue: number | undefined;
  startSpoken: boolean; milestoneSpoken: number; completionSpoken: boolean;
  motionMatches: boolean; motionQuery: MediaQueryList | undefined;
}

/** Builds the public state snapshot from the runtime. */
export function computeControllerState(rt: ControllerRuntime): SpinnerControllerState {
  return buildSpinnerControllerState(rt.options, { destroyed: rt.destroyed, canceled: rt.canceled, stalled: rt.stalled, slowHintShown: rt.slowHintShown, motionMatches: rt.motionMatches, announcement: rt.announcement });
}

/** Sends the current state snapshot to every subscriber. */
export function notifyController(rt: ControllerRuntime): void {
  const snapshot = computeControllerState(rt);
  for (const listener of [...rt.subscribers]) listener(snapshot);
}

/** Clears the stall timer when one is pending. */
export function clearControllerStallTimer(rt: ControllerRuntime) {
  if (rt.stallTimer !== undefined) {
    rt.clock.clearTimeout(rt.stallTimer);
    rt.stallTimer = undefined;
  }
}

/** Clears the slow hint timer when one is pending. */
export function clearControllerSlowTimer(rt: ControllerRuntime) {
  if (rt.slowTimer !== undefined) {
    rt.clock.clearTimeout(rt.slowTimer);
    rt.slowTimer = undefined;
  }
}

/** Arms or clears the stall watchdog from the current options. */
export function syncControllerStall(rt: ControllerRuntime, valueChanged: boolean) {
  const timeout = rt.options.stallTimeoutMs;
  const enabled =
    !rt.destroyed &&
    rt.options.spinning &&
    typeof timeout === 'number' &&
    Number.isFinite(timeout) &&
    timeout > 0;
  if (!enabled) {
    clearControllerStallTimer(rt);
    rt.stalled = false;
    return;
  }
  if (valueChanged) {
    clearControllerStallTimer(rt);
    rt.stalled = false;
  }
  if (rt.stalled || rt.stallTimer !== undefined) return;
  rt.stallTimer = rt.clock.setTimeout(() => {
    rt.stallTimer = undefined;
    if (rt.destroyed || !rt.options.spinning) return;
    rt.stalled = true;
    const snapshot = computeControllerState(rt);
    const elapsedMs =
      rt.startedAt !== undefined ? Math.max(0, rt.clock.now() - rt.startedAt) : timeout;
    rt.options.onStall?.({
      elapsedMs,
      value: snapshot.determinate ? snapshot.value : undefined,
    });
    notifyController(rt);
  }, timeout);
}

/** Arms or clears the slow hint timer from the current options. */
export function syncControllerSlowHint(rt: ControllerRuntime) {
  const after = rt.options.showElapsedAfterMs;
  const enabled =
    !rt.destroyed &&
    rt.options.spinning &&
    typeof after === 'number' &&
    Number.isFinite(after) &&
    after >= 0;
  if (!enabled) {
    clearControllerSlowTimer(rt);
    rt.slowHintShown = false;
    return;
  }
  if (rt.slowHintShown || rt.slowTimer !== undefined) return;
  rt.slowTimer = rt.clock.setTimeout(() => {
    rt.slowTimer = undefined;
    if (rt.destroyed || !rt.options.spinning) return;
    rt.slowHintShown = true;
    notifyController(rt);
  }, after);
}

/** Schedules the start, milestone and completion announcements. */
export function syncControllerAnnounce(rt: ControllerRuntime) {
  if (rt.destroyed || !rt.options.announce || rt.options.decorative) {
    rt.announcer.dispose();
    rt.startSpoken = false;
    rt.milestoneSpoken = 0;
    rt.completionSpoken = false;
    return;
  }
  const interval = clamp(
    rt.options.announceIntervalMs,
    0,
    600000,
    DEFAULT_ANNOUNCE_INTERVAL_MS,
  );
  const snapshot = computeControllerState(rt);
  const complete = (): void => {
    if (rt.completionSpoken) return;
    rt.completionSpoken = true;
    rt.announcer.sayNow(rt.options.completionText);
  };
  if (!snapshot.spinning) {
    rt.announcer.cancelStart();
    if (rt.startSpoken) complete();
    rt.startSpoken = false;
    rt.milestoneSpoken = 0;
    return;
  }
  if (!rt.startSpoken) {
    rt.startSpoken = true;
    rt.completionSpoken = false;
    rt.milestoneSpoken = 0;
    rt.announcer.scheduleStart(rt.options.label || 'Loading', interval);
  }
  if (!snapshot.determinate || rt.completionSpoken) return;
  if (snapshot.percent >= 100) {
    complete();
    return;
  }
  const step = milestoneFor(snapshot.percent);
  if (step > rt.milestoneSpoken) {
    rt.milestoneSpoken = step;
    rt.announcer.say(snapshot.valueText, interval);
  }
}

/** Merges a patch into the options and resynchronises timers and announcements. */
export function applyControllerPatch(rt: ControllerRuntime, patch: Partial<SpinnerControllerOptions>): void {
  if (rt.destroyed) return;
  const prevSpinning = rt.options.spinning;
  const prevStallTimeout = rt.options.stallTimeoutMs;
  rt.options = {
    ...rt.options,
    ...patch,
    role: patch.role !== undefined ? parseRoleMode(patch.role) : rt.options.role,
    mode:
      patch.mode !== undefined
        ? normalizeSpinnerMode(patch.mode)
        : rt.options.mode,
    announceIntervalMs:
      patch.announceIntervalMs !== undefined
        ? clamp(
            patch.announceIntervalMs,
            0,
            600000,
            DEFAULT_ANNOUNCE_INTERVAL_MS,
          )
        : rt.options.announceIntervalMs,
  };
  if (!prevSpinning && rt.options.spinning) {
    rt.startedAt = rt.clock.now();
    rt.canceled = false;
    rt.stalled = false;
  } else if (prevSpinning && !rt.options.spinning) {
    rt.startedAt = undefined;
    rt.stalled = false;
  }
  const nextSnap = computeControllerState(rt);
  const nextVal = nextSnap.determinate ? nextSnap.value : undefined;
  const valueChanged =
    nextVal !== undefined &&
    rt.lastProgressValue !== undefined &&
    nextVal !== rt.lastProgressValue;
  rt.lastProgressValue = nextVal;
  if (patch.stallTimeoutMs !== undefined && patch.stallTimeoutMs !== prevStallTimeout) {
    clearControllerStallTimer(rt);
    rt.stalled = false;
  }
  syncControllerStall(rt, valueChanged);
  syncControllerSlowHint(rt);
  syncControllerAnnounce(rt);
  notifyController(rt);
}

/** Creates the mutable runtime of a controller from its clock and resolved options. */
export function createControllerRuntime(clock: ControllerRuntime['clock'], options: ControllerRuntime['options']): ControllerRuntime {
  const rt: ControllerRuntime = {
    clock, subscribers: new Set(), options,
    announcer: new Announcer((text) => {
      if (rt.destroyed) return;
      rt.announcement = text;
      notifyController(rt);
    }),
    destroyed: false, canceled: false, stalled: false, slowHintShown: false,
    announcement: '', startedAt: options.spinning ? clock.now() : undefined,
    stallTimer: undefined, slowTimer: undefined, lastProgressValue: undefined,
    startSpoken: false, milestoneSpoken: 0, completionSpoken: false,
    motionMatches: false, motionQuery: undefined,
  };
  return rt;
}

/** Follows the reduced motion media query and reports changes through the handler. */
export function watchControllerMotion(rt: ControllerRuntime, handleMotionChange: (event: { matches: boolean }) => void): void {
  if (
    typeof globalThis.window !== 'undefined' &&
    typeof globalThis.window.matchMedia === 'function'
  ) {
    try {
      rt.motionQuery = globalThis.window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      );
      rt.motionMatches = Boolean(rt.motionQuery?.matches);
      rt.motionQuery?.addEventListener?.('change', handleMotionChange);
    } catch {
      rt.motionMatches = false;
    }
  }
}

/** Cancels a running cancelable spinner and reports how long it ran. */
export function cancelController(rt: ControllerRuntime): boolean {
  if (rt.destroyed || !rt.options.cancelable || !rt.options.spinning || rt.canceled)
    return false;
  rt.canceled = true;
  const elapsed =
    rt.startedAt !== undefined ? Math.max(0, rt.clock.now() - rt.startedAt) : 0;
  rt.options.onCancel?.({ elapsed });
  notifyController(rt);
  return true;
}

/** Stops the timers, the announcer and the motion listener and drops the subscribers. */
export function destroyController(rt: ControllerRuntime, handleMotionChange: (event: { matches: boolean }) => void): void {
  if (rt.destroyed) return;
  rt.destroyed = true;
  clearControllerStallTimer(rt);
  clearControllerSlowTimer(rt);
  rt.announcer.dispose();
  rt.motionQuery?.removeEventListener?.('change', handleMotionChange);
  rt.motionQuery = undefined;
  rt.subscribers.clear();
}
