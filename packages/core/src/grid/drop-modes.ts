export type DropMode = 'grid' | 'between' | 'on' | 'onOrBetween';
export type DropPosition = 'above' | 'below' | 'on';

export interface DropRules<TRow> {
  readonly dropMode?: DropMode;
  readonly canDrag?: (row: TRow) => boolean;
  readonly canDrop?: (
    dragRows: readonly TRow[],
    target: TRow,
    position: DropPosition,
  ) => boolean;
  readonly onRowDrop?: (event: {
    rows: readonly TRow[];
    target: TRow | null;
    position: DropPosition | 'grid';
  }) => void;
}

/** Rows that may start a drag. A row rejected by canDrag cannot start one; mixed multi-row drags keep the allowed rows. */
export function draggableRows<TRow>(
  rows: readonly TRow[],
  rules: DropRules<TRow>,
): TRow[] {
  return rows.filter((r) => rules.canDrag?.(r) ?? true);
}

/** Which position the pointer maps to inside a row, given the mode. Fractions are 0 (top) to 1 (bottom). */
export function dropPositionAt(
  fraction: number,
  mode: DropMode = 'between',
): DropPosition | 'grid' {
  if (mode === 'grid') return 'grid';
  if (mode === 'on') return 'on';
  if (mode === 'between') return fraction < 0.5 ? 'above' : 'below';
  return fraction < 0.25 ? 'above' : fraction > 0.75 ? 'below' : 'on';
}

/** The indicator to show, or null when the target or position is not allowed. */
export function dropIndicator<TRow>(
  dragRows: readonly TRow[],
  target: TRow | null,
  fraction: number,
  rules: DropRules<TRow>,
): { position: DropPosition | 'grid'; target: TRow | null } | null {
  const rows = draggableRows(dragRows, rules);
  if (rows.length === 0) return null;
  const position = dropPositionAt(fraction, rules.dropMode);
  if (position === 'grid') return { position, target: null };
  if (target === null) return null;
  if (rules.canDrop && !rules.canDrop(rows, target, position)) return null;
  return { position, target };
}

export function dropRowsOn<TRow>(
  dragRows: readonly TRow[],
  target: TRow | null,
  fraction: number,
  rules: DropRules<TRow>,
): {
  rows: readonly TRow[];
  target: TRow | null;
  position: DropPosition | 'grid';
} | null {
  const indicator = dropIndicator(dragRows, target, fraction, rules);
  if (!indicator) return null;
  const event = {
    rows: draggableRows(dragRows, rules),
    target: indicator.target,
    position: indicator.position,
  };
  rules.onRowDrop?.(event);
  return event;
}
