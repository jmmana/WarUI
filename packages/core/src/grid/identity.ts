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

/** Describes a row whose id was already taken by an earlier row. */
export interface DuplicateRowIdInfo {
  readonly id: string;
  /** Source position of the ignored row. */
  readonly index: number;
  /** Source position of the first occurrence, which wins. */
  readonly firstIndex: number;
}

export class InvalidRowIdError extends Error {
  override name = 'InvalidRowIdError';

  constructor(readonly index: number) {
    super(`getRowId returned no id for the row at index ${index}.`);
  }
}

/** @internal */
export interface IndexOptions {
  /** When set, duplicates are reported and skipped (first wins) instead of throwing. */
  readonly onDuplicate?: (info: DuplicateRowIdInfo) => void;
  /** Reject undefined or null ids from getRowId. */
  readonly strictId?: boolean;
}

/** @internal */
export function indexRows<TRow extends object>(
  rows: readonly TRow[],
  getRowId:
    | ((row: TRow, index: number) => string | number | bigint | boolean)
    | undefined,
  options: IndexOptions = {},
): ReadonlyMap<string, RowNode<TRow>> {
  const index = new Map<string, RowNode<TRow>>();
  rows.forEach((data, position) => {
    const raw: unknown = getRowId ? getRowId(data, position) : position;
    if (options.strictId && (raw === undefined || raw === null))
      throw new InvalidRowIdError(position);
    const id = String(raw);
    const existing = index.get(id);
    if (existing) {
      if (!options.onDuplicate) throw new DuplicateRowIdError(id);
      options.onDuplicate({
        id,
        index: position,
        firstIndex: existing.index,
      });
      return;
    }
    index.set(id, Object.freeze({ id, index: position, data }));
  });
  return index;
}
