/** Typed application metadata attached to grid, columns and filters, readable with getMeta. */
export function createGridMeta<G, C, F = never>(meta: {
  grid?: G;
  columns?: Readonly<Record<string, C>>;
  filters?: Readonly<Record<string, F>>;
}) {
  return {
    getGridMeta: (): G | undefined => meta.grid,
    getColumnMeta: (colId: string): C | undefined => meta.columns?.[colId],
    getFilterMeta: (colId: string): F | undefined => meta.filters?.[colId],
    getMeta: (kind: 'grid' | 'columns' | 'filters', id?: string): unknown =>
      kind === 'grid'
        ? meta.grid
        : id
          ? (meta[kind] as Readonly<Record<string, unknown>> | undefined)?.[id]
          : undefined,
  };
}
