export interface WarGridTestIdOptions {
  readonly attribute?: string;
  readonly prefix?: string;
}

/** Builds stable test id attributes such as grid-header-{colId} and grid-cell-{rowId}-{colId}. */
export function createGridTestIds(
  options: boolean | WarGridTestIdOptions = true,
) {
  const enabled = options !== false;
  const o = typeof options === 'object' ? options : {};
  const attribute = o.attribute ?? 'data-testid';
  const prefix = o.prefix ?? 'grid';
  const make = (...parts: string[]): Record<string, string> =>
    enabled ? { [attribute]: [prefix, ...parts].join('-') } : {};
  return {
    header: (colId: string) => make('header', colId),
    row: (rowId: string) => make('row', rowId),
    cell: (rowId: string, colId: string) => make('cell', rowId, colId),
  };
}
