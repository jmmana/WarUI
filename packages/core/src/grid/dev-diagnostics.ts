/**
 * Opt-in local diagnostics: invariant checks, stage timings and performance
 * marks. Nothing here performs network I/O or sends data anywhere.
 */

export type InvariantCode =
  | 'multiple-tab-stops'
  | 'duplicate-row-id'
  | 'row-mutated'
  | 'getter-mutated-row'
  | 'version-regression';

export interface InvariantViolation {
  readonly code: InvariantCode;
  readonly message: string;
  readonly columnId?: string;
  readonly rowId?: string;
  /** Set when the violation happened inside a plugin hook. */
  readonly pluginId?: string;
  readonly at: number;
}

export interface StageTiming {
  readonly stage: string;
  readonly count: number;
  readonly totalMs: number;
  readonly lastMs: number;
  readonly maxMs: number;
}

export interface DiagnosticsReport {
  readonly enabled: boolean;
  readonly stageTimings: readonly StageTiming[];
  readonly frameTimings: {
    readonly count: number;
    readonly lastMs: number;
    readonly maxMs: number;
  };
  readonly violations: readonly InvariantViolation[];
  /** Names of the performance marks this grid created (all start with `wargrid:`). */
  readonly marks: readonly string[];
}

/** The subset of the Performance API used. Optional: everything works without it. */
export interface PerformanceLike {
  mark(name: string): unknown;
  clearMarks?(name?: string): void;
  now?(): number;
}

export interface DiagnosticsOptions {
  readonly enabled?: boolean;
  readonly now?: () => number;
  /** Pass `null` to disable performance marks. Defaults to the global `performance` when present. */
  readonly performance?: PerformanceLike | null;
  /** Called synchronously for each new violation. Errors thrown here are swallowed. */
  readonly onViolation?: (violation: InvariantViolation) => void;
  /** Violations kept in memory. Defaults to 100. */
  readonly maxViolations?: number;
}

export const MARK_PREFIX = 'wargrid:';

export interface Diagnostics {
  isEnabled(): boolean;
  setEnabled(enabled: boolean): void;
  /** Cheap clock for callers that time manually; returns 0 when disabled. */
  start(): number;
  /** Records a stage duration (and a performance mark). No-op when disabled. */
  record(stage: string, startedAt: number): void;
  /** Runs `fn`, timing it only when enabled. */
  time<T>(stage: string, fn: () => T): T;
  recordFrame(ms: number): void;
  checkVersion(version: number): void;
  checkRowIds(ids: readonly string[]): void;
  checkTabStops(count: number): void;
  /** Remembers a shallow copy of each row; later `verifyRows` reports mutated ones. */
  snapshotRows(rows: readonly object[], idOf: (row: object) => string): void;
  verifyRows(rows: readonly object[], idOf: (row: object) => string): void;
  /** Calls the getter and reports when it changed the row. */
  checkGetter<T>(columnId: string, row: object, getter: () => T): T;
  /** Violations raised while `fn` runs are attributed to the plugin. */
  attribute<T>(pluginId: string, fn: () => T): T;
  getReport(): DiagnosticsReport;
  getStageTimings(): readonly StageTiming[];
  clear(): void;
  /** Removes the marks and recorded data. */
  dispose(): void;
}

const shallow = (row: object): unknown[] => Object.values(row);
const sameShallow = (a: readonly unknown[], row: object): boolean => {
  const b = Object.values(row);
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (!Object.is(a[i], b[i])) return false;
  return true;
};

export function createDiagnostics(
  options: DiagnosticsOptions = {},
): Diagnostics {
  let enabled = options.enabled === true;
  const perf: PerformanceLike | undefined =
    options.performance === null
      ? undefined
      : (options.performance ??
        (typeof performance === 'undefined' ? undefined : performance));
  const now = options.now ?? (() => (perf?.now ? perf.now() : Date.now()));
  const maxViolations = options.maxViolations ?? 100;
  const timings = new Map<
    string,
    { count: number; total: number; last: number; max: number }
  >();
  const marks = new Set<string>();
  let violations: InvariantViolation[] = [];
  let frames = { count: 0, lastMs: 0, maxMs: 0 };
  let lastVersion = -Infinity;
  let plugin: string | undefined;
  const reported = new Set<string>();
  let snapshots = new WeakMap<object, unknown[]>();

  const violate = (
    code: InvariantCode,
    message: string,
    extra: { columnId?: string; rowId?: string } = {},
  ) => {
    const key = `${code}|${extra.columnId ?? ''}|${extra.rowId ?? ''}|${plugin ?? ''}`;
    if (reported.has(key)) return;
    reported.add(key);
    const violation: InvariantViolation = {
      code,
      message,
      ...extra,
      ...(plugin !== undefined && { pluginId: plugin }),
      at: now(),
    };
    violations.push(violation);
    if (violations.length > maxViolations)
      violations = violations.slice(-maxViolations);
    try {
      options.onViolation?.(violation);
    } catch {
      // Diagnostics must never break the grid.
    }
  };

  const clearMarks = () => {
    for (const name of marks) {
      try {
        perf?.clearMarks?.(name);
      } catch {
        // ignore
      }
    }
    marks.clear();
  };

  const record = (stage: string, startedAt: number) => {
    if (!enabled) return;
    const ms = Math.max(0, now() - startedAt);
    const entry = timings.get(stage) ?? { count: 0, total: 0, last: 0, max: 0 };
    entry.count++;
    entry.total += ms;
    entry.last = ms;
    entry.max = Math.max(entry.max, ms);
    timings.set(stage, entry);
    if (perf) {
      const name = `${MARK_PREFIX}${stage}`;
      try {
        perf.mark(name);
        marks.add(name);
      } catch {
        // Performance API present but unusable.
      }
    }
  };

  const reset = () => {
    timings.clear();
    violations = [];
    reported.clear();
    frames = { count: 0, lastMs: 0, maxMs: 0 };
    lastVersion = -Infinity;
    snapshots = new WeakMap();
  };

  return {
    isEnabled: () => enabled,
    setEnabled(next) {
      if (next === enabled) return;
      enabled = next;
      if (!next) {
        clearMarks();
        reset();
      }
    },
    start: () => (enabled ? now() : 0),
    record,
    time(stage, fn) {
      if (!enabled) return fn();
      const startedAt = now();
      try {
        return fn();
      } finally {
        record(stage, startedAt);
      }
    },
    recordFrame(ms) {
      if (!enabled) return;
      frames = {
        count: frames.count + 1,
        lastMs: ms,
        maxMs: Math.max(frames.maxMs, ms),
      };
    },
    checkVersion(version) {
      if (!enabled) return;
      if (version < lastVersion)
        violate(
          'version-regression',
          `State version went backwards (${lastVersion} -> ${version}).`,
        );
      else lastVersion = version;
    },
    checkRowIds(ids) {
      if (!enabled) return;
      const seen = new Set<string>();
      for (const id of ids) {
        if (seen.has(id)) {
          violate('duplicate-row-id', `Duplicate row id "${id}".`, {
            rowId: id,
          });
          return;
        }
        seen.add(id);
      }
    },
    checkTabStops(count) {
      if (!enabled) return;
      if (count > 1)
        violate(
          'multiple-tab-stops',
          `The grid has ${count} tab stops; exactly one is expected.`,
        );
    },
    snapshotRows(rows, idOf) {
      if (!enabled) return;
      for (const row of rows) {
        if (!snapshots.has(row)) snapshots.set(row, shallow(row));
      }
      void idOf;
    },
    verifyRows(rows, idOf) {
      if (!enabled) return;
      for (const row of rows) {
        const before = snapshots.get(row);
        if (before === undefined) {
          snapshots.set(row, shallow(row));
        } else if (!sameShallow(before, row)) {
          snapshots.set(row, shallow(row));
          violate('row-mutated', 'A user row object was mutated in place.', {
            rowId: idOf(row),
          });
        }
      }
    },
    checkGetter(columnId, row, getter) {
      if (!enabled) return getter();
      const before = shallow(row);
      const value = getter();
      if (!sameShallow(before, row))
        violate(
          'getter-mutated-row',
          `valueGetter of column "${columnId}" mutated row data.`,
          { columnId },
        );
      return value;
    },
    attribute(pluginId, fn) {
      if (!enabled) return fn();
      const previous = plugin;
      plugin = pluginId;
      try {
        return fn();
      } finally {
        plugin = previous;
      }
    },
    getStageTimings: () =>
      [...timings.entries()].map(([stage, t]) => ({
        stage,
        count: t.count,
        totalMs: t.total,
        lastMs: t.last,
        maxMs: t.max,
      })),
    getReport() {
      return {
        enabled,
        stageTimings: this.getStageTimings(),
        frameTimings: { ...frames },
        violations: [...violations],
        marks: [...marks],
      };
    },
    clear: reset,
    dispose() {
      clearMarks();
      reset();
      enabled = false;
    },
  };
}

/** Serialises a report for local download. Never sent anywhere by the grid. */
export function exportDiagnosticsJson(report: DiagnosticsReport): string {
  return JSON.stringify(report, null, 2);
}
