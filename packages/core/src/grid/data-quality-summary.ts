export type WarGridQualityIssueKind = 'missing' | 'duplicate' | 'invalid';

export interface WarGridQualityRule {
  readonly field: string;
  readonly required?: boolean;
  readonly unique?: boolean;
  readonly validate?: (value: unknown) => boolean;
}

export interface WarGridQualityIssue {
  readonly rowIndex: number;
  readonly field: string;
  readonly kind: WarGridQualityIssueKind;
}

export interface WarGridQualitySummary {
  readonly issues: readonly WarGridQualityIssue[];
  readonly counts: Readonly<Record<WarGridQualityIssueKind, number>>;
  readonly rowsWithIssues: readonly number[];
  /** Share of rows without any issue, from 0 to 1. */
  readonly score: number;
}

const blank = (v: unknown): boolean =>
  v === null || v === undefined || (typeof v === 'string' && v.trim() === '');

export function summarizeDataQuality(
  rows: readonly Record<string, unknown>[],
  rules: readonly WarGridQualityRule[],
): WarGridQualitySummary {
  const issues: WarGridQualityIssue[] = [];
  for (const rule of rules) {
    const seen = new Map<unknown, number>();
    rows.forEach((row, rowIndex) => {
      const value = row[rule.field];
      if (blank(value)) {
        if (rule.required)
          issues.push({ rowIndex, field: rule.field, kind: 'missing' });
        return;
      }
      if (rule.validate && !rule.validate(value))
        issues.push({ rowIndex, field: rule.field, kind: 'invalid' });
      if (rule.unique) {
        const first = seen.get(value);
        if (first === undefined) seen.set(value, rowIndex);
        else issues.push({ rowIndex, field: rule.field, kind: 'duplicate' });
      }
    });
  }
  const counts = { missing: 0, duplicate: 0, invalid: 0 };
  for (const i of issues) counts[i.kind] += 1;
  const rowsWithIssues = [...new Set(issues.map((i) => i.rowIndex))].sort(
    (a, b) => a - b,
  );
  const score = rows.length === 0 ? 1 : 1 - rowsWithIssues.length / rows.length;
  return { issues, counts, rowsWithIssues, score };
}

/** Row indexes to show when the issue filter is active. */
export function filterQualityIssues(
  summary: WarGridQualitySummary,
  kind?: WarGridQualityIssueKind,
): readonly number[] {
  const hits = summary.issues.filter((i) => !kind || i.kind === kind);
  return [...new Set(hits.map((i) => i.rowIndex))].sort((a, b) => a - b);
}
