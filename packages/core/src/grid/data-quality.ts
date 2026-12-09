export interface QualityRule<T = unknown> {
  readonly id: string;
  readonly label: string;
  readonly severity: 'error' | 'warning' | 'info';
  readonly test: (value: T, row: Record<string, unknown>) => boolean;
}

export interface QualityIssue {
  readonly rowIndex: number;
  readonly columnId: string;
  readonly ruleId: string;
  readonly label: string;
  readonly severity: 'error' | 'warning' | 'info';
}

export const builtInRules = {
  required: (): QualityRule => ({
    id: 'required',
    label: 'Value is missing',
    severity: 'error',
    test: (v) => !(v === null || v === undefined || v === ''),
  }),
  email: (): QualityRule => ({
    id: 'email',
    label: 'Not a valid email address',
    severity: 'error',
    test: (v) =>
      v === null ||
      v === undefined ||
      v === '' ||
      (typeof v === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)),
  }),
  range: (min: number, max: number): QualityRule => ({
    id: 'range',
    label: `Outside ${String(min)} to ${String(max)}`,
    severity: 'warning',
    test: (v) => typeof v !== 'number' || (v >= min && v <= max),
  }),
  trimmed: (): QualityRule => ({
    id: 'trimmed',
    label: 'Has extra spaces',
    severity: 'info',
    test: (v) => typeof v !== 'string' || v === v.trim(),
  }),
};

/** Finds every failing rule per cell. Rules are listed per column id. */
export function assessQuality(
  rows: readonly Record<string, unknown>[],
  rules: Readonly<Record<string, readonly QualityRule[]>>,
): QualityIssue[] {
  const issues: QualityIssue[] = [];
  rows.forEach((row, rowIndex) => {
    for (const [columnId, list] of Object.entries(rules)) {
      for (const rule of list) {
        if (!rule.test(row[columnId], row))
          issues.push({
            rowIndex,
            columnId,
            ruleId: rule.id,
            label: rule.label,
            severity: rule.severity,
          });
      }
    }
  });
  return issues;
}

/** Counts per severity and the share of cells with no issue. */
export function summarizeQuality(
  issues: readonly QualityIssue[],
  cellCount: number,
): { error: number; warning: number; info: number; cleanShare: number } {
  const count = (s: QualityIssue['severity']) =>
    issues.filter((i) => i.severity === s).length;
  const dirty = new Set(
    issues.map((i) => `${String(i.rowIndex)}:${i.columnId}`),
  ).size;
  return {
    error: count('error'),
    warning: count('warning'),
    info: count('info'),
    cleanShare:
      cellCount === 0
        ? 1
        : Math.round(((cellCount - dirty) / cellCount) * 1000) / 1000,
  };
}

/** Text cue for a cell, so the severity is not shown by colour alone. */
export function qualityCue(issues: readonly QualityIssue[]): string {
  const order = ['error', 'warning', 'info'] as const;
  const worst = order.find((s) => issues.some((i) => i.severity === s));
  return worst
    ? `${worst}: ${issues
        .filter((i) => i.severity === worst)
        .map((i) => i.label)
        .join('; ')}`
    : '';
}
