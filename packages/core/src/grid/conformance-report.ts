export type A11yConformanceResult =
  'supports' | 'partially-supports' | 'does-not-support' | 'not-applicable';

export interface A11yConformanceCriterion {
  readonly id: string;
  readonly name: string;
  readonly level: 'A' | 'AA';
  readonly result: A11yConformanceResult;
  readonly notes?: string;
  /** Ticket for a partial or failing result. */
  readonly issue?: string;
}

export interface A11yConformanceReport {
  readonly version: string;
  readonly standard: 'WCAG 2.2';
  readonly tested: readonly string[];
  readonly criteria: readonly A11yConformanceCriterion[];
  readonly totals: Record<'A' | 'AA', Record<A11yConformanceResult, number>>;
  readonly openIssues: readonly { criterion: string; issue: string }[];
}

const zero = (): Record<A11yConformanceResult, number> => ({
  supports: 0,
  'partially-supports': 0,
  'does-not-support': 0,
  'not-applicable': 0,
});

export function buildConformanceReport(
  version: string,
  tested: readonly string[],
  criteria: readonly A11yConformanceCriterion[],
): A11yConformanceReport {
  const totals = { A: zero(), AA: zero() };
  for (const c of criteria) totals[c.level][c.result]++;
  return {
    version,
    standard: 'WCAG 2.2',
    tested,
    criteria,
    totals,
    openIssues: criteria
      .filter(
        (c) =>
          (c.result === 'partially-supports' ||
            c.result === 'does-not-support') &&
          c.issue,
      )
      .map((c) => ({ criterion: c.id, issue: c.issue! })),
  };
}

export function filterConformanceReport(
  report: A11yConformanceReport,
  filter: { level?: 'A' | 'AA'; result?: A11yConformanceResult },
): A11yConformanceCriterion[] {
  return report.criteria.filter(
    (c) =>
      (!filter.level || c.level === filter.level) &&
      (!filter.result || c.result === filter.result),
  );
}

/** Same data as the table, serialised for tools. */
export function conformanceReportJson(report: A11yConformanceReport): string {
  return JSON.stringify(report, null, 2);
}
