export interface RowNode<TRow extends object> {
  readonly id: string;
  readonly index: number;
  readonly data: TRow;
}

export class DuplicateRowIdError extends Error {
  override name = 'DuplicateRowIdError';

  constructor(readonly id: string) {
    super(`Duplicate WarGrid row id "${id}".`);
  }
}

/** @internal */
export function indexRows<TRow extends object>(
  rows: readonly TRow[],
  getRowId:
    | ((row: TRow, index: number) => string | number | bigint | boolean)
    | undefined,
): ReadonlyMap<string, RowNode<TRow>> {
  const index = new Map<string, RowNode<TRow>>();
  rows.forEach((data, position) => {
    const id = String(getRowId ? getRowId(data, position) : position);
    if (index.has(id)) throw new DuplicateRowIdError(id);
    index.set(id, Object.freeze({ id, index: position, data }));
  });
  return index;
}
