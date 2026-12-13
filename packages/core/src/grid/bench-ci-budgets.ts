export interface WarGridBudgetRule {
  readonly metric: string;
  readonly scenario: string;
  readonly maxAbsolute?: number;
  readonly maxRelativeRegression?: number;
}
export interface WarGridBudgetWaiver {
  readonly metric: string;
  readonly reason: string;
  readonly approver: string;
  readonly expires: string;
}

/** Validates a budget file; returns field-level errors. */
export function validateBudgetRules(
  rules: readonly Partial<WarGridBudgetRule>[],
): string[] {
  return rules.flatMap((r, i) => [
    ...(r.metric ? [] : [`rules[${i}].metric is required`]),
    ...(r.scenario ? [] : [`rules[${i}].scenario is required`]),
    ...(r.maxAbsolute === undefined && r.maxRelativeRegression === undefined
      ? [`rules[${i}] needs maxAbsolute or maxRelativeRegression`]
      : []),
  ]);
}

/** Checks one measurement; relative regression only fails on a significant change. */
export function checkBudget(
  rule: WarGridBudgetRule,
  measured: number,
  baseline: number,
  significant: boolean,
  waivers: readonly WarGridBudgetWaiver[] = [],
  today = '9999-12-31',
): 'pass' | 'fail' | 'waived' {
  const absFail = rule.maxAbsolute !== undefined && measured > rule.maxAbsolute;
  const relFail =
    rule.maxRelativeRegression !== undefined &&
    significant &&
    baseline > 0 &&
    (measured - baseline) / baseline > rule.maxRelativeRegression;
  if (!absFail && !relFail) return 'pass';
  const waived = waivers.some(
    (w) =>
      w.metric === rule.metric && w.reason && w.approver && w.expires >= today,
  );
  return waived ? 'waived' : 'fail';
}

/** Whether an inconclusive result should be rerun. */
export function shouldRerun(
  inconclusive: boolean,
  attempts: number,
  maxReruns = 2,
): boolean {
  return inconclusive && attempts <= maxReruns;
}
