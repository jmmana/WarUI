export interface WarGridBehaviorStep {
  readonly action: string;
  readonly assert: (state: Record<string, unknown>) => boolean;
  readonly apply?: (state: Record<string, unknown>) => Record<string, unknown>;
}

/** Runs executable expected-behaviour steps against a state and reports failures. */
export function runGridBehaviorSpec(
  initial: Record<string, unknown>,
  steps: readonly WarGridBehaviorStep[],
) {
  let state = initial;
  const results = steps.map((s) => {
    if (s.apply) state = s.apply(state);
    return { action: s.action, passed: s.assert(state) };
  });
  return { passed: results.every((r) => r.passed), results };
}
