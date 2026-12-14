export type WarGridPlanMode = 'off' | 'auto' | 'always';
export type WarGridPlanStepStatus = 'pending' | 'done' | 'failed';
export interface WarGridPlanStep {
  readonly text: string;
  readonly commandIds: readonly string[];
  readonly status: WarGridPlanStepStatus;
}

/** Whether a request needs a visible plan before commands run. */
export function shouldPlan(mode: WarGridPlanMode, stepCount: number): boolean {
  return mode === 'always' || (mode === 'auto' && stepCount > 1);
}

/** Creates a plan whose steps start pending. */
export function createAiPlan(
  steps: readonly { text: string; commandIds: readonly string[] }[],
): WarGridPlanStep[] {
  return steps.map((s) => ({ ...s, status: 'pending' as const }));
}

/** Marks one step done or failed without mutating the plan. */
export function markPlanStep(
  plan: readonly WarGridPlanStep[],
  index: number,
  status: 'done' | 'failed',
): WarGridPlanStep[] {
  return plan.map((s, i) => (i === index ? { ...s, status } : s));
}

/** Command ids of completed steps, to undo them as one batch after stopping. */
export function completedPlanCommands(
  plan: readonly WarGridPlanStep[],
): string[] {
  return plan
    .filter((s) => s.status === 'done')
    .flatMap((s) => [...s.commandIds]);
}
