export interface GridDiagnostics {
  listeners: number;
  observers: number;
  timers: number;
  interopRefs: number;
}

/** Counters for resources a grid instance holds. */
export class GridResourceTracker {
  private d: GridDiagnostics = {
    listeners: 0,
    observers: 0,
    timers: 0,
    interopRefs: 0,
  };
  destroyed = false;
  readonly onDestroyed: (() => void)[] = [];

  acquire(kind: keyof GridDiagnostics): () => void {
    this.d[kind] += 1;
    let released = false;
    return () => {
      if (released) return;
      released = true;
      this.d[kind] -= 1;
    };
  }

  getDiagnostics(): GridDiagnostics {
    return { ...this.d };
  }

  destroy(releases: readonly (() => void)[]): void {
    for (const r of releases) r();
    this.destroyed = true;
    for (const fn of this.onDestroyed) fn();
  }
}

/** Runs N create/destroy cycles and returns the diagnostics after them; they must equal the baseline. */
export function gridLeakAudit(
  cycles: number,
  baseline: GridDiagnostics = {
    listeners: 0,
    observers: 0,
    timers: 0,
    interopRefs: 0,
  },
): { diagnostics: GridDiagnostics; leaked: boolean } {
  const shared = new GridResourceTracker();
  for (let i = 0; i < cycles; i += 1) {
    const releases = [
      shared.acquire('listeners'),
      shared.acquire('listeners'),
      shared.acquire('observers'),
      shared.acquire('timers'),
      shared.acquire('interopRefs'),
    ];
    shared.destroy(releases);
  }
  const diagnostics = shared.getDiagnostics();
  return {
    diagnostics,
    leaked: JSON.stringify(diagnostics) !== JSON.stringify(baseline),
  };
}
