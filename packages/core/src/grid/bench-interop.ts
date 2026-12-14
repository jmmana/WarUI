export type WarGridInteropTarget =
  'vanilla' | 'react' | 'vue' | 'angular' | 'webComponent';

/** Overhead percent versus the vanilla baseline from the same session. */
export function interopOverheadPercent(
  vanillaMs: number,
  targetMs: number,
): number {
  return vanillaMs ? ((targetMs - vanillaMs) / vanillaMs) * 100 : 0;
}

/** Results per target with overhead against vanilla; targets without a baseline are skipped. */
export function interopTable(
  timings: Partial<Record<WarGridInteropTarget, number>>,
): { target: string; ms: number; overheadPercent: number }[] {
  const base = timings.vanilla;
  if (base === undefined) return [];
  return Object.entries(timings).map(([target, ms]) => ({
    target,
    ms,
    overheadPercent: interopOverheadPercent(base, ms),
  }));
}

/** Whether all adapters rendered identical DOM text for the custom renderer workload. */
export function interopOutputsMatch(
  texts: Partial<Record<WarGridInteropTarget, string>>,
): boolean {
  return new Set(Object.values(texts)).size <= 1;
}
