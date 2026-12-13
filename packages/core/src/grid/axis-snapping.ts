export type GridSnapMode = 'free' | 'snap';

/** Snaps an offset to the nearest boundary, always keeping the maximum offset reachable. */
export function gridSnapOffset(
  offset: number,
  boundaries: readonly number[],
  max: number,
): number {
  const clamped = Math.min(max, Math.max(0, offset));
  let best = boundaries[0] ?? 0;
  for (const b of [...boundaries, max])
    if (Math.abs(b - clamped) < Math.abs(best - clamped)) best = b;
  return Math.min(best, max);
}

/** Per-axis scroll mode: a snapped X axis lands on column edges while a free Y axis keeps pixels. */
export function gridApplyScrollMode(
  pos: { x: number; y: number },
  mode: { scrollSnapX: GridSnapMode; scrollSnapY: GridSnapMode },
  colEdges: readonly number[],
  rowEdges: readonly number[],
  max: { x: number; y: number },
): { x: number; y: number } {
  return {
    x:
      mode.scrollSnapX === 'snap'
        ? gridSnapOffset(pos.x, colEdges, max.x)
        : pos.x,
    y:
      mode.scrollSnapY === 'snap'
        ? gridSnapOffset(pos.y, rowEdges, max.y)
        : pos.y,
  };
}
