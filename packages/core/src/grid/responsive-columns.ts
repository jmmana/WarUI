export interface ResponsiveColumn {
  readonly id: string;
  /** Lower numbers stay longer. Columns without one never hide. */
  readonly priority?: number;
  readonly width: number;
  /** Always show at or above this container width, whatever the priority. */
  readonly minContainerWidth?: number;
}

export interface Breakpoints {
  readonly small: number;
  readonly medium: number;
}

export type Breakpoint = 'small' | 'medium' | 'large';

/** Container size class. Uses the grid's own width, not the viewport. */
export function containerBreakpoint(
  width: number,
  bp: Breakpoints = { small: 480, medium: 768 },
): Breakpoint {
  return width < bp.small ? 'small' : width < bp.medium ? 'medium' : 'large';
}

/**
 * Columns that fit: columns without a priority always stay; the rest are kept in priority order
 * while they fit, and the original column order is preserved. Never returns an empty list.
 */
export function visibleColumnsForWidth(
  columns: readonly ResponsiveColumn[],
  containerWidth: number,
): string[] {
  const fixed = columns.filter((c) => c.priority === undefined);
  let used = fixed.reduce((n, c) => n + c.width, 0);
  const keep = new Set(fixed.map((c) => c.id));
  const optional = columns
    .filter((c) => c.priority !== undefined)
    .sort((a, b) => a.priority! - b.priority!);
  for (const c of optional) {
    if (
      c.minContainerWidth !== undefined
        ? containerWidth >= c.minContainerWidth
        : used + c.width <= containerWidth
    ) {
      keep.add(c.id);
      used += c.width;
    }
  }
  if (keep.size === 0 && columns[0]) keep.add(columns[0].id);
  return columns.filter((c) => keep.has(c.id)).map((c) => c.id);
}

/** Ids hidden at this width, so the UI can offer them in a details row. */
export function hiddenColumnsForWidth(
  columns: readonly ResponsiveColumn[],
  containerWidth: number,
): string[] {
  const shown = new Set(visibleColumnsForWidth(columns, containerWidth));
  return columns.filter((c) => !shown.has(c.id)).map((c) => c.id);
}
