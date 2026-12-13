export interface WarGridAriaProps {
  readonly role: 'row' | 'gridcell';
  readonly 'aria-rowindex': number;
  readonly 'aria-colindex'?: number;
}

export interface WarGridRendererAdapter<TRow> {
  getViewportRows(): readonly TRow[];
  setViewport(start: number, count: number): void;
  readonly viewport: { readonly start: number; readonly count: number };
  ariaPropsFor(rowIndex: number, colIndex?: number): WarGridAriaProps;
  focusHelpers: {
    next(current: number, delta: 1 | -1): number;
  };
}

/** Attaches a custom renderer (cards, canvas, templates) to row data. */
export function createRendererAdapter<TRow>(
  rows: () => readonly TRow[],
  initial = { start: 0, count: 10 },
): WarGridRendererAdapter<TRow> {
  const viewport = { start: initial.start, count: initial.count };
  const clamp = (n: number, max: number): number =>
    Math.max(0, Math.min(n, max));
  return {
    viewport,
    setViewport(start, count) {
      const total = rows().length;
      viewport.start = clamp(start, Math.max(0, total - 1));
      viewport.count = Math.max(0, count);
    },
    getViewportRows() {
      return rows().slice(viewport.start, viewport.start + viewport.count);
    },
    ariaPropsFor(rowIndex, colIndex) {
      if (colIndex === undefined)
        return { role: 'row', 'aria-rowindex': rowIndex + 1 };
      return {
        role: 'gridcell',
        'aria-rowindex': rowIndex + 1,
        'aria-colindex': colIndex + 1,
      };
    },
    focusHelpers: {
      next: (current, delta) => clamp(current + delta, rows().length - 1),
    },
  };
}
