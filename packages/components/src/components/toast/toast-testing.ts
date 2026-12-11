import type { WarToastClock, WarToasterStore } from './toast-store.js';

export interface WarToastVirtualClock extends WarToastClock {
  /** Run every timer due within `ms`, in order, then move time forward. */
  advance(ms: number): void;
  /** Run timers until none are left; returns the time moved. */
  flush(): number;
  /** Number of timers waiting. */
  readonly pending: number;
}

let active: WarToastVirtualClock | undefined;

/** A clock that only moves when you advance it. Becomes the default for the helpers below. */
export function createVirtualClock(start = 0): WarToastVirtualClock {
  let time = start;
  let next = 0;
  const timers = new Map<number, { at: number; run: () => void }>();
  const clock: WarToastVirtualClock = {
    now: () => time,
    setTimeout(run, ms) {
      timers.set(++next, { at: time + Math.max(0, ms), run });
      return next;
    },
    clearTimeout(handle) {
      timers.delete(handle as unknown as number);
    },
    requestAnimationFrame(run) {
      const id = ++next;
      timers.set(id, { at: time + 16, run: () => run(time) });
      return id;
    },
    advance(ms) {
      const end = time + ms;
      for (;;) {
        const due = [...timers.entries()]
          .filter(([, timer]) => timer.at <= end)
          .sort((a, b) => a[1].at - b[1].at || a[0] - b[0])[0];
        if (!due) break;
        timers.delete(due[0]);
        time = due[1].at;
        due[1].run();
      }
      time = end;
    },
    flush() {
      const from = time;
      let guard = 0;
      while (timers.size && guard++ < 10000) {
        const soonest = Math.min(...[...timers.values()].map((t) => t.at));
        clock.advance(Math.max(0, soonest - time));
      }
      return time - from;
    },
    get pending() {
      return timers.size;
    },
  };
  active = clock;
  return clock;
}

/** Back to the global timers for a toaster. */
export function useNativeTimers(store: WarToasterStore): void {
  store.configure({ clock: undefined });
}

function clockOf(clock?: WarToastVirtualClock): WarToastVirtualClock {
  const found = clock ?? active;
  if (!found)
    throw new Error('No virtual clock: call createVirtualClock() first.');
  return found;
}

/** Moves the virtual clock forward and fires what is due. */
export function advanceToastTimers(
  ms: number,
  clock?: WarToastVirtualClock,
): void {
  clockOf(clock).advance(ms);
}

/** Runs every pending timer, so all auto-dismissals and animations finish. */
export function flushToasts(clock?: WarToastVirtualClock): number {
  return clockOf(clock).flush();
}

/** Releases a paused queue and shows what fits. */
export function runToastQueue(store: WarToasterStore): void {
  store.resumeQueue();
}

/** Resolves once the toaster holds no toast; drives a virtual clock if one is active. */
export async function waitForToastIdle(
  store: WarToasterStore,
  options: { clock?: WarToastVirtualClock; timeout?: number } = {},
): Promise<void> {
  const clock = options.clock ?? active;
  const limit = options.timeout ?? 1000;
  for (let i = 0; i < limit; i++) {
    if (store.getSnapshot().length === 0) return;
    if (clock) clock.advance(100);
    await Promise.resolve();
  }
  throw new Error(`Toasts still present after ${limit} steps.`);
}
