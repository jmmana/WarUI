import * as sliderTheme from './slider-theme.js';
import type { WarSliderFakeClock, WarSliderSeedReplayResult, WarSliderLazyFeature } from './slider-reliability-types.js';

// --- Deterministic Fake Clock (SLID-A11-F11) ---

interface ScheduledTask {
  id: number;
  runAt: number;
  intervalMs: number | null;
  callback: () => void;
}


/** Creates a deterministic controllable clock for tests and visual demos. */
export function createWarSliderFakeClock(
  initialMs = 1_700_000_000_000,
): WarSliderFakeClock {
  let currentNow = Number.isFinite(initialMs) ? initialMs : 0;
  let nextId = 1;
  const tasks = new Map<number, ScheduledTask>();

  const flushDue = (): number => {
    let executed = 0;
    while (true) {
      let earliest: ScheduledTask | null = null;
      for (const task of tasks.values()) {
        if (task.runAt <= currentNow) {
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
  };

  return {
    now: () => currentNow,
    setTimeout(callback: () => void, ms: number): number {
      const id = nextId++;
      const delay = Number.isFinite(ms) && ms > 0 ? ms : 0;
      tasks.set(id, {
        id,
        runAt: currentNow + delay,
        intervalMs: null,
        callback,
      });
      return id;
    },
    clearTimeout(id: unknown): void {
      if (typeof id === 'number') tasks.delete(id);
    },
    setInterval(callback: () => void, ms: number): number {
      const id = nextId++;
      const delay = Number.isFinite(ms) && ms > 0 ? ms : 1;
      tasks.set(id, {
        id,
        runAt: currentNow + delay,
        intervalMs: delay,
        callback,
      });
      return id;
    },
    clearInterval(id: unknown): void {
      if (typeof id === 'number') tasks.delete(id);
    },
    advanceBy(ms: number): number {
      const delta = Number.isFinite(ms) && ms > 0 ? ms : 0;
      currentNow += delta;
      return flushDue();
    },
    setNow(ms: number): void {
      if (Number.isFinite(ms)) {
        currentNow = ms;
        flushDue();
      }
    },
    runAll(): number {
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
        if (nextOneShot.runAt > currentNow) {
          currentNow = nextOneShot.runAt;
        }
        total += flushDue();
      }
      return total;
    },
    get pendingTimers(): number {
      return tasks.size;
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
