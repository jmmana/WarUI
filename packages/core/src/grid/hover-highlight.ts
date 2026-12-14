export interface GridHoverHighlight {
  readonly row?: boolean;
  readonly column?: boolean;
  readonly cell?: boolean;
}

export interface GridCellState {
  readonly selected?: boolean;
  readonly focused?: boolean;
  readonly error?: boolean;
}

/** Highlight classes for a cell; only enabled types show, and selection, focus and error styles are never hidden. */
export function gridHoverClasses(
  hover: { row: number; column: number } | undefined,
  cell: { row: number; column: number },
  opts: GridHoverHighlight,
  state: GridCellState = {},
): string[] {
  const out: string[] = [];
  if (hover) {
    if (opts.row && hover.row === cell.row) out.push('hover-row');
    if (opts.column && hover.column === cell.column) out.push('hover-column');
    if (opts.cell && hover.row === cell.row && hover.column === cell.column)
      out.push('hover-cell');
  }
  if (state.selected) out.push('selected');
  if (state.focused) out.push('focused');
  if (state.error) out.push('error');
  return out;
}

/** Keyboard focus drives the highlight when enabled. */
export function gridHoverFromFocus(
  focus: { row: number; column: number } | undefined,
  followFocus: boolean,
  pointer: { row: number; column: number } | undefined,
): { row: number; column: number } | undefined {
  return pointer ?? (followFocus ? focus : undefined);
}
