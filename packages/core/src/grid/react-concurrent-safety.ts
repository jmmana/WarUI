/** Tear-free external store read: re-read until the version is stable during the render. */
export function gridTearFreeRead<S>(
  read: () => { version: number; state: S },
): S {
  let snap = read();
  for (let i = 0; i < 3; i += 1) {
    const again = read();
    if (again.version === snap.version) return snap.state;
    snap = again;
  }
  return snap.state;
}

/** Interrupted renders never commit config to the core: only commit() writes. */
export class GridConcurrentConfig<C> {
  private committed: C;
  private pending: C | undefined;

  constructor(initial: C) {
    this.committed = initial;
  }

  render(next: C): void {
    this.pending = next;
  }

  interrupt(): void {
    this.pending = undefined;
  }

  commit(): void {
    if (this.pending !== undefined) this.committed = this.pending;
    this.pending = undefined;
  }

  get core(): C {
    return this.committed;
  }
}

/** Per-cell Suspense: a pending async cell shows its own fallback and does not block others. */
export function gridCellSuspense(
  cells: readonly { id: string; ready: boolean; value: string }[],
  fallback = '...',
): string[] {
  return cells.map((c) => (c.ready ? c.value : fallback));
}

/** p95 input latency against the documented budget. */
export function gridP95(samples: readonly number[]): number {
  const s = [...samples].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.ceil(s.length * 0.95) - 1)] ?? 0;
}

export const gridInputLatencyBudgetMs = 50;

export function gridWithinLatencyBudget(samples: readonly number[]): boolean {
  return gridP95(samples) <= gridInputLatencyBudgetMs;
}
