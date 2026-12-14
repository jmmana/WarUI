export type GridFitLayout = 'fitTable' | 'stretchLast';

export interface GridFitColumn {
  readonly width: number;
  readonly hidden?: boolean;
}

/** Grid width for fitTable, and per-column widths for stretchLast. Recomputed on data and column changes by calling again. */
export function gridFitLayout(
  columns: readonly GridFitColumn[],
  layout: GridFitLayout,
  containerWidth: number,
  borderWidth = 1,
): { gridWidth: number; widths: number[] } {
  const visible = columns.filter((c) => !c.hidden);
  const natural = visible.map((c) => c.width);
  const sum = natural.reduce((a, b) => a + b, 0);
  if (layout === 'fitTable')
    return { gridWidth: sum + 2 * borderWidth, widths: natural };
  const extra = Math.max(0, containerWidth - 2 * borderWidth - sum);
  const widths = natural.map((w, i) =>
    i === natural.length - 1 ? w + extra : w,
  );
  return { gridWidth: containerWidth, widths };
}
