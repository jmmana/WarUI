export interface WarGridPublishedResult {
  readonly version: string;
  readonly machineId: string;
  readonly harnessVersion: string;
  readonly commit: string;
  readonly p50: number;
  readonly sdMs: number;
}

/** Compares two published results: deltas, significance and a warning when not comparable. */
export function compareBenchVersions(
  a: WarGridPublishedResult,
  b: WarGridPublishedResult,
) {
  const warning =
    a.machineId !== b.machineId || a.harnessVersion !== b.harnessVersion
      ? 'Different reference machine or harness version: not comparable'
      : undefined;
  const absolute = b.p50 - a.p50;
  const percent = a.p50 ? (absolute / a.p50) * 100 : 0;
  const noise = Math.max(a.sdMs, b.sdMs) * 2;
  const verdict =
    Math.abs(absolute) <= noise
      ? 'no significant change'
      : absolute < 0
        ? 'faster'
        : 'slower';
  return {
    absolute,
    percent,
    verdict: warning ? 'not comparable' : verdict,
    warning,
    commit: b.commit,
  };
}

/** Symbol shown next to colour so colour is never the only cue. */
export function benchVerdictSymbol(verdict: string): string {
  return verdict === 'faster'
    ? '▲ faster'
    : verdict === 'slower'
      ? '▼ slower'
      : '= ' + verdict;
}
