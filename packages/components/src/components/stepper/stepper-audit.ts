/** WCAG 2.2 A/AA criteria, excluding obsolete 4.1.1 Parsing. */
export const warStepperWcagCriteria = [
  '1.1.1',
  '1.2.1',
  '1.2.2',
  '1.2.3',
  '1.2.4',
  '1.2.5',
  '1.3.1',
  '1.3.2',
  '1.3.3',
  '1.3.4',
  '1.3.5',
  '1.4.1',
  '1.4.2',
  '1.4.3',
  '1.4.4',
  '1.4.5',
  '1.4.10',
  '1.4.11',
  '1.4.12',
  '1.4.13',
  '2.1.1',
  '2.1.2',
  '2.1.4',
  '2.2.1',
  '2.2.2',
  '2.3.1',
  '2.4.1',
  '2.4.2',
  '2.4.3',
  '2.4.4',
  '2.4.5',
  '2.4.6',
  '2.4.7',
  '2.4.11',
  '2.5.1',
  '2.5.2',
  '2.5.3',
  '2.5.4',
  '2.5.7',
  '2.5.8',
  '3.1.1',
  '3.1.2',
  '3.2.1',
  '3.2.2',
  '3.2.3',
  '3.2.4',
  '3.2.6',
  '3.3.1',
  '3.3.2',
  '3.3.3',
  '3.3.4',
  '3.3.7',
  '3.3.8',
  '4.1.2',
  '4.1.3',
] as const;

/** A finding from a locally supplied open-source accessibility checker. */
export interface WarStepperAuditFinding {
  id: string;
  description: string;
  helpUrl: string;
  nodes: readonly {
    target: readonly (string | readonly string[])[];
    html: string;
  }[];
}

/** Minimal axe-compatible adapter; loading the checker is an explicit host choice. */
export interface WarStepperAuditChecker {
  version: string;
  run(
    context: Element,
    options: { runOnly: { type: 'tag'; values: string[] } },
  ): Promise<{
    violations: readonly WarStepperAuditFinding[];
    incomplete: readonly WarStepperAuditFinding[];
  }>;
}

/** Local-only audit result. Zero automated findings never implies full conformance. */
export interface WarStepperAuditReport {
  schemaVersion: 1;
  checkerVersion: string;
  checkedAt: string;
  violations: readonly WarStepperAuditFinding[];
  incomplete: readonly WarStepperAuditFinding[];
  manualVerification: 'required';
}

/** Apply stable audit hooks after rendering, and remove them when disabled. */
export function warStepperAuditHooks(root: ParentNode, enabled: boolean): void {
  for (const node of root.querySelectorAll('[part]')) {
    if (enabled)
      node.setAttribute('data-war-a11y-test', node.getAttribute('part') ?? '');
    else node.removeAttribute('data-war-a11y-test');
  }
}

/** Runs the explicitly supplied checker without fetching scripts or sending results. */
export async function warStepperRunAudit(
  root: Element,
  checker: WarStepperAuditChecker,
): Promise<WarStepperAuditReport> {
  const result = await checker.run(root, {
    runOnly: {
      type: 'tag',
      values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
    },
  });
  return {
    schemaVersion: 1,
    checkerVersion: checker.version,
    checkedAt: new Date().toISOString(),
    violations: result.violations,
    incomplete: result.incomplete,
    manualVerification: 'required',
  };
}
