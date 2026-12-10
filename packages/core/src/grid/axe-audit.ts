export interface AxeLikeResults {
  readonly violations: readonly {
    readonly id: string;
    readonly impact?: 'minor' | 'moderate' | 'serious' | 'critical' | null;
    readonly help: string;
    readonly nodes: readonly { readonly target: readonly unknown[] }[];
  }[];
  readonly passes: readonly unknown[];
}

export type AxeRunner = (
  root: unknown,
  options: { runOnly: { type: 'tag'; values: string[] } },
) => Promise<AxeLikeResults>;

export interface AuditSummary {
  readonly passed: boolean;
  readonly byImpact: Record<
    'minor' | 'moderate' | 'serious' | 'critical',
    number
  >;
  readonly violations: {
    rule: string;
    impact: string;
    help: string;
    nodes: number;
  }[];
  readonly passes: number;
}

/** Rule set for every documented example: WCAG 2.0 to 2.2, A and AA. */
export const gridAuditRules: readonly string[] = [
  'wcag2a',
  'wcag2aa',
  'wcag21a',
  'wcag21aa',
  'wcag22aa',
];

export function summariseAxeResults(results: AxeLikeResults): AuditSummary {
  const byImpact = { minor: 0, moderate: 0, serious: 0, critical: 0 };
  for (const v of results.violations)
    if (v.impact) byImpact[v.impact] += v.nodes.length || 1;
  return {
    passed: results.violations.length === 0,
    byImpact,
    violations: results.violations.map((v) => ({
      rule: v.id,
      impact: v.impact ?? 'unknown',
      help: v.help,
      nodes: v.nodes.length,
    })),
    passes: results.passes.length,
  };
}

export async function runGridAudit(
  root: unknown,
  run: AxeRunner,
  rules: readonly string[] = gridAuditRules,
): Promise<AuditSummary> {
  return summariseAxeResults(
    await run(root, { runOnly: { type: 'tag', values: [...rules] } }),
  );
}
