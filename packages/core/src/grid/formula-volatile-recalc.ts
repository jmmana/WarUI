export type WarGridCalcMode = 'auto' | 'manual';

/** Recalculation scheduler: volatile cells recompute on triggers, suspended state queues work. */
export function createFormulaRecalcController(options: {
  mode?: WarGridCalcMode;
  volatile: ReadonlySet<string>;
  recalc: (cells: string[]) => void;
}) {
  let mode = options.mode ?? 'auto';
  let suspended = 0;
  const pending = new Set<string>();
  const flush = () => {
    if (!pending.size) return;
    const cells = [...pending];
    pending.clear();
    options.recalc(cells);
  };
  return {
    markChanged(cell: string) {
      pending.add(cell);
      if (mode === 'auto' && suspended === 0) flush();
    },
    tick() {
      for (const v of options.volatile) pending.add(v);
      if (mode === 'auto' && suspended === 0) flush();
    },
    suspend() {
      suspended++;
    },
    resume() {
      suspended = Math.max(0, suspended - 1);
      if (mode === 'auto' && suspended === 0) flush();
    },
    batchUpdate(fn: () => void) {
      this.suspend();
      try {
        fn();
      } finally {
        this.resume();
      }
    },
    setMode(m: WarGridCalcMode) {
      mode = m;
      if (m === 'auto' && suspended === 0) flush();
    },
    calculateNow: flush,
    get pendingCount() {
      return pending.size;
    },
  };
}
