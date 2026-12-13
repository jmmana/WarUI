export interface TransferRow {
  readonly id: string;
}

export interface TransferTarget<T extends TransferRow> {
  readonly id: string;
  readonly rows: () => readonly T[];
  readonly insert: (rows: readonly T[], index: number) => void;
  readonly remove?: (ids: readonly string[]) => void;
  /** A sorted target ignores the insert index. */
  readonly sorted?: boolean;
  readonly acceptsDrops?: boolean;
}

export interface RowTransferOptions<T extends TransferRow> {
  readonly dropMode?: 'move' | 'copy';
  readonly beforeRowDrop?: (event: {
    rows: readonly T[];
    index: number;
    source: string;
    target: string;
  }) => boolean | readonly T[];
  readonly transformOnDrop?: (row: T) => T;
  readonly onRowDropped?: (event: {
    source: string;
    target: string;
    rows: readonly T[];
    index: number;
  }) => void;
  /** New id for a row whose key already exists in the target. */
  readonly resolveDuplicate?: (row: T) => T;
}

export interface TransferResult<T extends TransferRow> {
  readonly ok: boolean;
  readonly reason?: 'not-a-target' | 'vetoed' | 'empty';
  readonly rows: readonly T[];
  readonly index: number;
}

/** Insert index implied by a pointer over a row. Matches what the drop indicator shows. */
export function dropIndex(
  overRowIndex: number,
  half: 'top' | 'bottom',
  rowCount: number,
): number {
  return Math.max(
    0,
    Math.min(rowCount, overRowIndex + (half === 'bottom' ? 1 : 0)),
  );
}

export function transferRows<T extends TransferRow>(
  source: TransferTarget<T>,
  target: TransferTarget<T>,
  ids: readonly string[],
  index: number,
  options: RowTransferOptions<T> = {},
): TransferResult<T> {
  if (target.acceptsDrops === false)
    return { ok: false, reason: 'not-a-target', rows: [], index };
  let rows = source.rows().filter((r) => ids.includes(r.id));
  if (rows.length === 0) return { ok: false, reason: 'empty', rows: [], index };
  const existing = new Set(target.rows().map((r) => r.id));
  const move = (options.dropMode ?? 'move') === 'move';
  if (options.transformOnDrop) rows = rows.map(options.transformOnDrop);
  rows = rows.map((r) =>
    existing.has(r.id) && options.resolveDuplicate
      ? options.resolveDuplicate(r)
      : r,
  );
  const at = target.sorted
    ? target.rows().length
    : Math.max(0, Math.min(index, target.rows().length));
  const verdict = options.beforeRowDrop?.({
    rows,
    index: at,
    source: source.id,
    target: target.id,
  });
  if (verdict === false)
    return { ok: false, reason: 'vetoed', rows: [], index: at };
  if (Array.isArray(verdict)) rows = verdict as readonly T[] as T[];
  target.insert(rows, at);
  if (move) source.remove?.(ids);
  options.onRowDropped?.({
    source: source.id,
    target: target.id,
    rows,
    index: at,
  });
  return { ok: true, rows, index: at };
}

/** The keyboard path: the same function with the index taken from the focused row. */
export function keyboardMove<T extends TransferRow>(
  source: TransferTarget<T>,
  target: TransferTarget<T>,
  ids: readonly string[],
  afterRowId: string | null,
  options: RowTransferOptions<T> = {},
): TransferResult<T> {
  const rows = target.rows();
  const index =
    afterRowId === null ? 0 : rows.findIndex((r) => r.id === afterRowId) + 1;
  return transferRows(source, target, ids, index, options);
}
