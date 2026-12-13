export interface WarGridRowHeaderColumn {
  readonly id: string;
  readonly width: number;
  readonly order?: number;
  readonly ariaLabel: string;
  readonly exportable?: boolean;
}

/** Manages non-data row header columns: ordered, pinned left, never exported unless opted in. */
export function createGridRowHeaderColumns(
  initial: readonly WarGridRowHeaderColumn[] = [],
) {
  let cols = [...initial];
  const sorted = () =>
    [...cols].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  return {
    addRowHeaderColumn(c: WarGridRowHeaderColumn) {
      if (cols.some((x) => x.id === c.id))
        throw new Error(`Row header ${c.id} already exists`);
      cols.push(c);
    },
    removeRowHeaderColumn(id: string) {
      cols = cols.filter((c) => c.id !== id);
    },
    getRowHeaderColumns: sorted,
    totalWidth: () => cols.reduce((s, c) => s + c.width, 0),
    exportColumns: () =>
      sorted()
        .filter((c) => c.exportable)
        .map((c) => c.id),
  };
}
