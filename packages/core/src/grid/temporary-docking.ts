/** Offset applied to a docked column: it docks only after crossing its boundary and returns when scrolling back. */
export function gridDockedOffset(
  natural: number,
  scroll: number,
  dockEdge: number,
): number {
  const screen = natural - scroll;
  return screen < dockEdge ? scroll + dockEdge : natural;
}

export interface GridDockedCell {
  readonly x: number;
  readonly y: number;
  readonly interactive: boolean;
}

/** Docking a row and a column: only the intersection cell stays single and interactive. */
export function gridDockedIntersection(
  colNaturalX: number,
  rowNaturalY: number,
  scroll: { x: number; y: number },
  dock: { dockColumn: boolean; dockRow: boolean },
  edge: { x: number; y: number },
): GridDockedCell {
  const x = dock.dockColumn
    ? gridDockedOffset(colNaturalX, scroll.x, edge.x)
    : colNaturalX;
  const y = dock.dockRow
    ? gridDockedOffset(rowNaturalY, scroll.y, edge.y)
    : rowNaturalY;
  return { x, y, interactive: dock.dockColumn && dock.dockRow };
}
