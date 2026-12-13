/** Progress fill geometry for a value inside a domain. */
export function getGridProgress(
  value: number,
  domain: readonly [number, number] = [0, 100],
  variant: 'bar' | 'ring' = 'bar',
) {
  const [lo, hi] = domain;
  const ratio =
    hi === lo ? 0 : Math.min(1, Math.max(0, (value - lo) / (hi - lo)));
  return {
    ratio,
    percent: Math.round(ratio * 100),
    variant,
    dash: variant === 'ring' ? `${(ratio * 100).toFixed(1)} 100` : undefined,
  };
}

/** Mini bar series: heights as a ratio of the series maximum. */
export function getGridMiniBars(series: readonly number[]): number[] {
  const max = Math.max(0, ...series);
  return series.map((v) => (max === 0 ? 0 : Math.max(0, v) / max));
}
