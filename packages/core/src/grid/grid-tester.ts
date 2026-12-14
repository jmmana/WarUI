export interface WarGridTesterModel<TRow> {
  readonly rows: readonly TRow[];
  readonly getKey: (row: TRow) => string;
}

/** Consumer-facing test API over a headless row model. */
export function getGridTester<TRow extends Record<string, unknown>>(
  model: WarGridTesterModel<TRow>,
) {
  let rows = [...model.rows];
  return {
    getVisibleRows: () => rows.map(model.getKey),
    getCell: (rowKey: string, colId: string): unknown =>
      rows.find((r) => model.getKey(r) === rowKey)?.[colId],
    sortBy(colId: string, dir: 'asc' | 'desc' = 'asc') {
      rows = [...rows].sort(
        (a, b) =>
          (String(a[colId]) < String(b[colId])
            ? -1
            : String(a[colId]) > String(b[colId])
              ? 1
              : 0) * (dir === 'asc' ? 1 : -1),
      );
    },
    editCell(rowKey: string, colId: string, value: unknown) {
      rows = rows.map((r) =>
        model.getKey(r) === rowKey ? { ...r, [colId]: value } : r,
      );
    },
  };
}
