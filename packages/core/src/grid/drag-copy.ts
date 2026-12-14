export interface DragCopyOptions<TRow> {
  readonly rowDragCopy?: boolean | 'withModifier';
  readonly createCopy: (row: TRow) => TRow;
  /** Whether the target accepts the drop. */
  readonly accepts?: (rows: readonly TRow[]) => boolean;
  readonly onRowsCopied?: (event: {
    source: readonly TRow[];
    copies: readonly TRow[];
  }) => void;
}

export interface DragCopyResult<TRow> {
  readonly mode: 'copy' | 'move';
  readonly copies: readonly TRow[];
  /** The source grid keeps its rows after a copy drop. */
  readonly sourceUnchanged: boolean;
  readonly accepted: boolean;
  readonly cursor: 'copy' | 'move';
}

export function dragEffect(
  rowDragCopy: boolean | 'withModifier' | undefined,
  modifierDown: boolean,
): 'copy' | 'move' {
  return rowDragCopy === true ||
    (rowDragCopy === 'withModifier' && modifierDown)
    ? 'copy'
    : 'move';
}

/** Copies the dragged rows, including their children, with new ids from `createCopy`. */
export function dropRows<TRow extends { children?: readonly TRow[] }>(
  rows: readonly TRow[],
  modifierDown: boolean,
  options: DragCopyOptions<TRow>,
): DragCopyResult<TRow> {
  const mode = dragEffect(options.rowDragCopy, modifierDown);
  if (options.accepts && !options.accepts(rows))
    return {
      mode,
      copies: [],
      sourceUnchanged: true,
      accepted: false,
      cursor: mode,
    };
  if (mode === 'move')
    return {
      mode,
      copies: [],
      sourceUnchanged: false,
      accepted: true,
      cursor: mode,
    };
  const deep = (row: TRow): TRow => {
    const copy = options.createCopy(row);
    return row.children ? { ...copy, children: row.children.map(deep) } : copy;
  };
  const copies = rows.map(deep);
  options.onRowsCopied?.({ source: rows, copies });
  return { mode, copies, sourceUnchanged: true, accepted: true, cursor: mode };
}
