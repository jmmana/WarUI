/** Chip filter (multi-select statuses) and quantitative threshold filter. */
export function matchGridChipFilter(
  cell: string,
  selected: readonly string[],
): boolean {
  return selected.length === 0 || selected.includes(cell);
}

export function matchGridThreshold(
  value: number,
  threshold: number,
  op: 'gte' | 'lte' | 'gt' | 'lt' = 'gte',
): boolean {
  return op === 'gte'
    ? value >= threshold
    : op === 'lte'
      ? value <= threshold
      : op === 'gt'
        ? value > threshold
        : value < threshold;
}

/** Counts per chip over the rows, for chip badges. */
export function countGridChips(
  cells: readonly string[],
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const c of cells) out[c] = (out[c] ?? 0) + 1;
  return out;
}
