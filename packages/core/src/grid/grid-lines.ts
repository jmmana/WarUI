export type GridLinesMode = 'both' | 'horizontal' | 'vertical' | 'none';

export interface GridLineSet {
  readonly rowBorders: boolean;
  readonly columnBorders: boolean;
  readonly headerSeparators: boolean;
  readonly outer: boolean;
}

/** Exactly the documented lines for each mode; header separators follow the setting. */
export function gridLinesFor(
  mode: GridLinesMode,
  outerBorder = true,
): GridLineSet {
  return {
    rowBorders: mode === 'both' || mode === 'horizontal',
    columnBorders: mode === 'both' || mode === 'vertical',
    headerSeparators: mode === 'both' || mode === 'vertical',
    outer: outerBorder,
  };
}

export function gridLinesAttributes(
  mode: GridLinesMode,
  outerBorder = true,
): Record<string, string> {
  return { 'data-grid-lines': mode, 'data-outer-border': String(outerBorder) };
}
