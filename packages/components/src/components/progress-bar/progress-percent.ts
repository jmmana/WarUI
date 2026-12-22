/**
 * Percentage that never reads 100 before completion nor 0 once started.
 * @exception default-path
 */
export function getProgressPercent(
  ratio: number,
  precision = 0,
  mode: 'floor' | 'round' | 'ceil' = 'floor',
): number {
  const digits = Math.min(6, Math.max(0, Math.trunc(precision) || 0));
  const factor = 10 ** digits;
  const scaled = Number((ratio * 100 * factor).toFixed(6));
  const percent =
    (mode === 'round'
      ? Math.round(scaled)
      : mode === 'ceil'
        ? Math.ceil(scaled)
        : Math.floor(scaled)) / factor;
  if (ratio < 1 && percent >= 100) return 100 - 1 / factor;
  if (ratio > 0 && percent <= 0) return 1 / factor;
  return percent;
}
