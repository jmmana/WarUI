import * as sliderTheme from './slider-theme.js';
import type { WarSliderFakeClock, WarSliderSeedReplayResult, WarSliderLazyFeature } from './slider-reliability-types.js';

// --- Deterministic Fake Clock (SLID-A11-F11) ---

interface ScheduledTask {
  id: number;
  runAt: number;
  intervalMs: number | null;
  callback: () => void;
}


interface FakeClockState {
  now: number;
  nextId: number;
  tasks: Map<number, ScheduledTask>;
}

/** Runs every task that is due, earliest first, and returns how many ran. */
function flushDueTasks(state: FakeClockState): number {
  const { tasks } = state;
  let executed = 0;
  while (true) {
    let earliest: ScheduledTask | null = null;
    for (const task of tasks.values()) {
      if (task.runAt <= state.now) {
        if (!earliest || task.runAt < earliest.runAt || (task.runAt === earliest.runAt && task.id < earliest.id)) {
          earliest = task;
        }
      }
    }
    if (!earliest) break;
    if (earliest.intervalMs !== null) {
      earliest.runAt += earliest.intervalMs;
    } else {
      tasks.delete(earliest.id);
    }
    executed += 1;
    earliest.callback();
  }
  return executed;
}

/** Advances to each pending one-shot task in turn and runs what is due. */
function runAllTasks(state: FakeClockState): number {
  const { tasks } = state;
  let total = 0;
  let guard = 0;
  while (tasks.size > 0 && guard < 100) {
    guard += 1;
    let nextOneShot: ScheduledTask | null = null;
    for (const task of tasks.values()) {
      if (task.intervalMs === null) {
        if (!nextOneShot || task.runAt < nextOneShot.runAt) {
          nextOneShot = task;
        }
      }
    }
    if (!nextOneShot) break;
    if (nextOneShot.runAt > state.now) {
      state.now = nextOneShot.runAt;
    }
    total += flushDueTasks(state);
  }
  return total;
}

/** Registers a one-shot or repeating task and returns its id. */
function scheduleTask(
  state: FakeClockState,
  callback: () => void,
  delay: number,
  intervalMs: number | null,
): number {
  const id = state.nextId++;
  state.tasks.set(id, { id, runAt: state.now + delay, intervalMs, callback });
  return id;
}

/** Creates a deterministic controllable clock for tests and visual demos. */
export function createWarSliderFakeClock(
  initialMs = 1_700_000_000_000,
): WarSliderFakeClock {
  const state: FakeClockState = {
    now: Number.isFinite(initialMs) ? initialMs : 0,
    nextId: 1,
    tasks: new Map<number, ScheduledTask>(),
  };
  return {
    now: () => state.now,
    setTimeout(callback: () => void, ms: number): number {
      const delay = Number.isFinite(ms) && ms > 0 ? ms : 0;
      return scheduleTask(state, callback, delay, null);
    },
    clearTimeout(id: unknown): void {
      if (typeof id === 'number') state.tasks.delete(id);
    },
    setInterval(callback: () => void, ms: number): number {
      const delay = Number.isFinite(ms) && ms > 0 ? ms : 1;
      return scheduleTask(state, callback, delay, delay);
    },
    clearInterval(id: unknown): void {
      if (typeof id === 'number') state.tasks.delete(id);
    },
    advanceBy(ms: number): number {
      const delta = Number.isFinite(ms) && ms > 0 ? ms : 0;
      state.now += delta;
      return flushDueTasks(state);
    },
    setNow(ms: number): void {
      if (Number.isFinite(ms)) {
        state.now = ms;
        flushDueTasks(state);
      }
    },
    runAll: () => runAllTasks(state),
    get pendingTimers(): number {
      return state.tasks.size;
    },
  };
}


// --- Seeded Replay for Diagnostics (SLID-A11-F12) ---

function hashSeed(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}


/** Deterministically replays a seeded sequence of slider adjustments for regression checks. */
export function replaySliderSeed(
  seed: number | string,
  min = 0,
  max = 100,
  step = 1,
): WarSliderSeedReplayResult {
  const seedStr = String(seed ?? 'default-seed');
  let state = hashSeed(seedStr) || 1;
  const nextRand = (): number => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 0x100000000;
  };
  const safeMin = Number.isFinite(min) ? min : 0;
  const safeMax = Number.isFinite(max) && max > safeMin ? max : safeMin + 100;
  const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
  const steps = 12;
  let current = safeMin;
  let checksum = 0;
  const anomalies: string[] = [];

  for (let i = 0; i < steps; i += 1) {
    const raw = safeMin + nextRand() * (safeMax - safeMin);
    const snapped =
      safeMin + Math.round((raw - safeMin) / safeStep) * safeStep;
    current = Math.min(safeMax, Math.max(safeMin, snapped));
    if (!Number.isFinite(current)) {
      anomalies.push(`Step ${i}: non-finite value`);
      current = safeMin;
    }
    checksum = (checksum * 31 + Math.round(current * 1000)) >>> 0;
  }

  return {
    seed: seedStr,
    steps,
    finalValue: current,
    checksum,
    anomalies,
  };
}


// --- Lazy Feature Dynamic Loader (SLID-A11-F06) ---

export async function loadSliderFeatureModule(
  feature: WarSliderLazyFeature,
  customLoader?: ((feature: WarSliderLazyFeature) => Promise<unknown>) | null,
): Promise<unknown> {
  if (typeof customLoader === 'function') {
    return await customLoader(feature);
  }
  switch (feature) {
    case 'zoom':
    case 'export':
      return await import('./slider-integrations.js');
    case 'editor':
      return sliderTheme;
    case 'diagnostics':
      return await import('./slider-testing.js');
  }
}
