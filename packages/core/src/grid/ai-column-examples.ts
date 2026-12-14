export interface WarGridAiExampleColumn {
  readonly field: string;
  readonly sensitive?: boolean;
  readonly aiExamples?: readonly unknown[] | 'sample';
}

/** Example values per column for AI context; sensitive columns never contribute values. */
export function collectColumnExamples(
  columns: readonly WarGridAiExampleColumn[],
  rows: readonly Record<string, unknown>[],
  sampleSize = 3,
): Record<string, unknown[]> {
  const out: Record<string, unknown[]> = {};
  for (const c of columns) {
    if (c.sensitive || !c.aiExamples) continue;
    if (c.aiExamples === 'sample') {
      const seen = new Set<unknown>();
      for (const r of rows) {
        if (seen.size >= sampleSize) break;
        seen.add(r[c.field]);
      }
      out[c.field] = [...seen];
    } else out[c.field] = [...c.aiExamples];
  }
  return out;
}
