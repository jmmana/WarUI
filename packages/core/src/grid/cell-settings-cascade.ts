export type WarGridCellSettings = Readonly<Record<string, unknown>>;

/** Cascading cell metadata: grid defaults, then column, then row, then cell overrides. */
export function createGridCellSettings(
  defaults: WarGridCellSettings = {},
  columnSettings: Readonly<Record<string, WarGridCellSettings>> = {},
) {
  const rows = new Map<string, WarGridCellSettings>();
  const cells = new Map<string, WarGridCellSettings>();
  return {
    setRowSettings: (rowId: string, s: WarGridCellSettings) =>
      rows.set(rowId, s),
    setCellSettings: (rowId: string, colId: string, s: WarGridCellSettings) =>
      cells.set(`${rowId}\u0000${colId}`, s),
    resolve: (rowId: string, colId: string): WarGridCellSettings => ({
      ...defaults,
      ...columnSettings[colId],
      ...rows.get(rowId),
      ...cells.get(`${rowId}\u0000${colId}`),
    }),
  };
}
