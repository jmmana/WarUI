export interface GridWorkerTask<I, O> {
  readonly name: string;
  readonly run: (input: I) => O;
}

/** Runs a task in a worker when available, otherwise chunked on the main thread; results are identical. */
export async function gridRunOffloaded<I, O>(
  task: GridWorkerTask<I, O>,
  input: I,
  opts: {
    enabled: boolean;
    startWorker?: () => Promise<(i: I) => Promise<O>>;
    onWorkerFallback?: (reason: string) => void;
  },
): Promise<{ result: O; via: 'worker' | 'main' }> {
  if (opts.enabled && opts.startWorker) {
    try {
      const w = await opts.startWorker();
      return { result: await w(input), via: 'worker' };
    } catch (e) {
      opts.onWorkerFallback?.(e instanceof Error ? e.message : 'worker failed');
    }
  }
  return { result: task.run(input), via: 'main' };
}

/** Text width estimate for the worker path; marked as an estimate and corrected by DOM measurement. */
export function gridEstimateTextWidth(
  text: string,
  avgCharPx: number,
): { width: number; estimate: true } {
  return { width: Math.ceil(text.length * avgCharPx), estimate: true };
}

export interface GridWorkerCandidate {
  readonly task: string;
  readonly benefitPct: number;
  readonly complexity: 'low' | 'medium' | 'high';
}

/** Ship/no-ship rule: ship when the measured benefit outweighs complexity. */
export function gridEvaluateWorkerCandidates(
  cs: readonly GridWorkerCandidate[],
): { task: string; decision: 'ship' | 'no-ship' }[] {
  const need = { low: 5, medium: 20, high: 40 } as const;
  return cs.map((c) => ({
    task: c.task,
    decision: c.benefitPct >= need[c.complexity] ? 'ship' : 'no-ship',
  }));
}
