import type { WarCopyDataState, WarCopyErrorBoundaryState, WarCopyFeatureState } from './copy-observers-input.js';
import type { WarCopyPerfMetrics, WarCopyDataSummary } from './copy-perf-tracker.js';

// ---- F10: Test hooks and event log ------------------------------------------

export interface WarCopyEventLogEntry {
  seq: number;
  type: string;
  timestamp: number;
  detail: unknown;
}


export class CopyEventLog {
  private readonly entries: WarCopyEventLogEntry[] = [];
  private seq = 0;

  constructor(private readonly maxEntries = 100) {}

  record(type: string, timestamp: number, detail: unknown): void {
    this.seq += 1;
    this.entries.push({ seq: this.seq, type, timestamp, detail });
    if (this.entries.length > this.maxEntries) {
      this.entries.splice(0, this.entries.length - this.maxEntries);
    }
  }

  list(): readonly WarCopyEventLogEntry[] {
    return [...this.entries];
  }

  clear(): void {
    this.entries.length = 0;
  }
}


export interface WarCopyStateSnapshot {
  state: 'idle' | 'success' | 'error';
  dataState: WarCopyDataState;
  valueLength: number;
  count: number;
  disabled: boolean;
  softDisabled: boolean;
  loading: boolean;
  invalid: boolean;
  empty: boolean;
  paused: boolean;
  compact: boolean;
  error: string | undefined;
  errorState: WarCopyErrorBoundaryState;
  perf: WarCopyPerfMetrics;
  dataSummary: WarCopyDataSummary | undefined;
  featureStates: Record<string, WarCopyFeatureState>;
  activeResources: number;
}


// ---- F11: Deterministic output and fake time --------------------------------

export interface WarCopyClock {
  now(): number;
  setTimeout(callback: () => void, ms: number): ReturnType<typeof setTimeout>;
  clearTimeout(id: ReturnType<typeof setTimeout>): void;
}


export interface WarCopyFakeClock extends WarCopyClock {
  advance(ms: number): void;
  setTime(ms: number): void;
  pendingCount(): number;
  reset(): void;
}


interface ScheduledTask {
  id: number;
  at: number;
  callback: () => void;
}


/** Picks the due task with the earliest time, ties broken by id. */
function getPickEarliestTask(tasks: Map<number, ScheduledTask>, current: number): ScheduledTask | undefined {
  let earliest: ScheduledTask | undefined;
  for (const task of tasks.values()) {
    if (task.at <= current) {
      if (
        !earliest ||
        task.at < earliest.at ||
        (task.at === earliest.at && task.id < earliest.id)
      ) {
        earliest = task;
      }
    }
  }
  return earliest;
}

/**
 * Deterministic in-memory clock for repeatable tests of feedback lifetimes,
 * tooltip delays, debounce and timestamps across engines and time zones.
 */
export function createCopyFakeClock(
  initialMs = 1_700_000_000_000,
): WarCopyFakeClock {
  let current = initialMs;
  let nextId = 1;
  const tasks = new Map<number, ScheduledTask>();

  const runDue = (): void => {
    while (true) {
      const earliest = getPickEarliestTask(tasks, current);
      if (!earliest) break;
      tasks.delete(earliest.id);
      earliest.callback();
    }
  };

  return {
    now: () => current,
    setTimeout(callback, ms) {
      const id = nextId++;
      const delay = Math.max(0, Number.isFinite(ms) ? ms : 0);
      tasks.set(id, { id, at: current + delay, callback });
      return id;
    },
    clearTimeout(id) {
      tasks.delete(id);
    },
    advance(ms) {
      const delta = Math.max(0, Number.isFinite(ms) ? ms : 0);
      current += delta;
      runDue();
    },
    setTime(ms) {
      current = Number.isFinite(ms) ? ms : current;
      runDue();
    },
    pendingCount: () => tasks.size,
    reset() {
      current = initialMs;
      tasks.clear();
    },
  };
}


export const SYSTEM_CLOCK: WarCopyClock = {
  now: () =>
    typeof performance !== 'undefined' && typeof performance.now === 'function'
      ? performance.now()
      : Date.now(),
  setTimeout: (cb, ms) => globalThis.setTimeout(cb, ms),
  clearTimeout: (id) => globalThis.clearTimeout(id),
};


/** Formats a numeric counter deterministically for a fixed locale. */
export function formatDeterministicCount(
  count: number,
  fixedLocale?: string,
): string {
  if (count > 999) return '999+';
  if (!fixedLocale) return String(count);
  try {
    return new Intl.NumberFormat(fixedLocale, {
      useGrouping: false,
    }).format(count);
  } catch {
    return String(count);
  }
}


/** Formats a UTC ISO-like timestamp deterministically regardless of host timezone. */
export function formatDeterministicTimestamp(
  ms: number,
  fixedLocale?: string,
): string {
  const safeMs = Number.isFinite(ms) ? ms : 0;
  const date = new Date(safeMs);
  if (!fixedLocale) return date.toISOString();
  try {
    return new Intl.DateTimeFormat(fixedLocale, {
      timeZone: 'UTC',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return date.toISOString();
  }
}


// ---- F12: Visual regression and diagnostics ---------------------------------

export interface WarCopyReferenceState {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly attributes: Readonly<Record<string, string | boolean>>;
  readonly seed: number;
}
