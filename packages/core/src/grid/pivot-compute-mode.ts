export interface GridPivotComputeJob {
  readonly values: readonly number[];
  readonly aggFunc: string;
}

const gridWorkerSafe = new Set(['sum', 'avg', 'min', 'max', 'count']);

export function gridComputeAgg(
  values: readonly number[],
  aggFunc: string,
): number {
  if (aggFunc === 'count') return values.length;
  if (values.length === 0) return 0;
  if (aggFunc === 'sum') return values.reduce((a, b) => a + b, 0);
  if (aggFunc === 'avg')
    return values.reduce((a, b) => a + b, 0) / values.length;
  return aggFunc === 'min' ? Math.min(...values) : Math.max(...values);
}

/** Chooses where to compute: custom functions that are neither serializable nor registered fall back to the main thread with a warning. */
export function gridChooseComputeMode(
  requested: 'main' | 'worker',
  aggFunc: string,
  registeredInWorker: readonly string[] = [],
  workerUrl?: string,
): { mode: 'main' | 'worker'; warning?: string } {
  if (requested === 'main') return { mode: 'main' };
  if (!workerUrl)
    return {
      mode: 'main',
      warning:
        'Worker mode needs an explicit workerUrl (strict CSP); using main thread',
    };
  if (!gridWorkerSafe.has(aggFunc) && !registeredInWorker.includes(aggFunc))
    return {
      mode: 'main',
      warning: `Aggregation "${aggFunc}" is not serializable or registered in the worker; using main thread`,
    };
  return { mode: 'worker' };
}

/** Cancellable computation that restores the previous state. */
export class GridPivotCompute<S> {
  private current: S;
  private running: { previous: S } | undefined;

  constructor(initial: S) {
    this.current = initial;
  }

  start(): void {
    this.running = { previous: this.current };
  }

  finish(next: S): void {
    if (!this.running) return;
    this.current = next;
    this.running = undefined;
  }

  cancelPivotCompute(): void {
    if (this.running) {
      this.current = this.running.previous;
      this.running = undefined;
    }
  }

  get state(): S {
    return this.current;
  }
}
