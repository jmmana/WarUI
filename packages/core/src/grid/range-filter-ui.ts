/** Range filter model: bounds from data, step and histogram bins for the slider track. */
export function createGridRangeFilter(
  values: readonly number[],
  options: { bins?: number; step?: number } = {},
) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const bins = options.bins ?? 5;
  const width = (max - min) / bins || 1;
  const histogram = Array.from({ length: bins }, () => 0);
  for (const v of values)
    histogram[Math.min(bins - 1, Math.floor((v - min) / width))]!++;
  const snap = (v: number) =>
    options.step ? Math.round(v / options.step) * options.step : v;
  return {
    bounds: [min, max] as const,
    histogram,
    clamp: (lo: number, hi: number) =>
      [
        Math.max(min, snap(Math.min(lo, hi))),
        Math.min(max, snap(Math.max(lo, hi))),
      ] as const,
  };
}
