export type WarGridEditPhase =
  'enterEdit' | 'keystroke' | 'validate' | 'commit' | 'dependentUpdate';

/** Records phase timings from start/end marks. */
export function createEditPhaseTimer(
  now: () => number = () => performance.now(),
) {
  const starts = new Map<WarGridEditPhase, number>();
  const samples = new Map<WarGridEditPhase, number[]>();
  return {
    start(phase: WarGridEditPhase) {
      starts.set(phase, now());
    },
    end(phase: WarGridEditPhase) {
      const s = starts.get(phase);
      if (s === undefined) return;
      samples.set(phase, [...(samples.get(phase) ?? []), now() - s]);
    },
    samples: (phase: WarGridEditPhase) => samples.get(phase) ?? [],
  };
}

/** Batch edit report with total and per-cell latency; validator cost reported separately. */
export function batchEditReport(
  totalMs: number,
  cells: number,
  validatorMs?: number,
) {
  return {
    totalMs,
    perCellMs: cells ? totalMs / cells : 0,
    validatorMs: validatorMs ?? null,
  };
}

/** Each iteration edits a copy so all start from identical data. */
export function cloneRowsForEdit<T extends Record<string, unknown>>(
  rows: readonly T[],
): T[] {
  return rows.map((r) => ({ ...r }));
}
