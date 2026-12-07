import type { GridApi, WarQueryAst } from '@warlockcode/warui-core';

/** Builds the AST shown by the A05 demos from the grid sort plus a demo-held text filter. */
export function astFromGrid(
  grid: GridApi<never> | GridApi<any>,
  filter: { columnId: string; text: string } | null = null,
): WarQueryAst {
  const sort = (grid as GridApi<any>).getSortModel().map(
    (s: { columnId: string; direction: 'asc' | 'desc'; nulls?: 'first' | 'last' }) => ({
      columnId: s.columnId,
      direction: s.direction,
      nulls: s.nulls ?? (s.direction === 'asc' ? 'last' : 'first'),
    }),
  );
  return {
    v: 1,
    sort,
    filter: filter && filter.text ? filter : null,
    page: { mode: 'offset', offset: 0, limit: 25 },
  };
}
