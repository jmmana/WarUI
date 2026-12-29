import type { ScenarioInfo, Summary } from './types.js';

export interface Regression {
  scenario: string;
  before: number;
  after: number;
}

/**
 * The scenarios that got worse: the median grew past the limit of the scenario
 * and the two intervals do not overlap, so noise alone is not flagged.
 */
export function getRegressions(
  scenarios: readonly ScenarioInfo[],
  before: readonly Summary[],
  after: readonly Summary[],
): Regression[] {
  return scenarios.flatMap(({ id, limit }) => {
    const old = before.find((entry) => entry.scenario === id);
    const now = after.find((entry) => entry.scenario === id);
    if (!old?.samples || !now?.samples) return [];
    const worse =
      now.median > old.median * (1 + limit) && now.low > old.high;
    return worse
      ? [{ scenario: id, before: old.median, after: now.median }]
      : [];
  });
}
