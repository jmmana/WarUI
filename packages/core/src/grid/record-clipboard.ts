export interface RecordClipboardPayload<TRow extends object> {
  readonly records: readonly TRow[];
  readonly cut: boolean;
  readonly sourceIds: readonly string[];
}

/** Snapshots the rows with the given ids, in the order of `ids`. */
export function copyRecords<TRow extends object>(
  rows: readonly TRow[],
  ids: readonly string[],
  getId: (row: TRow) => string,
  cut = false,
): RecordClipboardPayload<TRow> {
  const byId = new Map(rows.map((r) => [getId(r), r]));
  const records = ids.flatMap((id) => {
    const row = byId.get(id);
    return row ? [{ ...row }] : [];
  });
  return { records, cut, sourceIds: records.map((r) => getId(r)) };
}

/** Pasted records are new records, each with an id from `newId`. */
export function pasteRecords<TRow extends object>(
  payload: RecordClipboardPayload<TRow>,
  setId: (row: TRow, id: string) => TRow,
  newId: () => string,
): TRow[] {
  return payload.records.map((row) => setId({ ...row }, newId()));
}

/** A cut removes its sources only when the paste transaction committed. */
export function finishRecordCut<TRow extends object>(
  rows: readonly TRow[],
  payload: RecordClipboardPayload<TRow>,
  getId: (row: TRow) => string,
  committed: boolean,
): TRow[] {
  if (!payload.cut || !committed) return [...rows];
  const drop = new Set(payload.sourceIds);
  return rows.filter((r) => !drop.has(getId(r)));
}
