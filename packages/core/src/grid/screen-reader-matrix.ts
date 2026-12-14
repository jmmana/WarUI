export type MatrixResult = 'pass' | 'known-issue' | 'fail' | 'untested';

export interface MatrixEntry {
  readonly interaction: string;
  readonly reader: string;
  readonly expected: string;
  readonly result: MatrixResult;
  /** Reader and browser version of the last verification, if any. */
  readonly verifiedWith?: string;
  readonly issue?: string;
}

export interface ScreenReaderMatrix {
  entries(): readonly MatrixEntry[];
  filter(criteria: { reader?: string; result?: MatrixResult }): MatrixEntry[];
  /** Counts per result for one reader. */
  summary(reader: string): Record<MatrixResult, number>;
  /** Honest claim: supported only when every entry passes and none is untested. */
  supports(reader: string): boolean;
  knownIssues(): MatrixEntry[];
}

export function createScreenReaderMatrix(
  entries: readonly MatrixEntry[],
): ScreenReaderMatrix {
  return {
    entries: () => entries,
    filter: ({ reader, result }) =>
      entries.filter(
        (e) =>
          (reader === undefined || e.reader === reader) &&
          (result === undefined || e.result === result),
      ),
    summary(reader) {
      const out: Record<MatrixResult, number> = {
        pass: 0,
        'known-issue': 0,
        fail: 0,
        untested: 0,
      };
      for (const e of entries) if (e.reader === reader) out[e.result]++;
      return out;
    },
    supports(reader) {
      const own = entries.filter((e) => e.reader === reader);
      return own.length > 0 && own.every((e) => e.result === 'pass');
    },
    knownIssues: () =>
      entries.filter((e) => e.result === 'known-issue' || e.result === 'fail'),
  };
}
