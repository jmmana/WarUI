export const gridPivotStateVersion = 2;

export interface GridPivotStateV2 {
  readonly version: number;
  readonly rows: readonly string[];
  readonly columns: readonly string[];
  readonly values: readonly { field: string; aggFunc: string }[];
  readonly sortBy?: { by: string; direction: string };
}

const gridPivotStateKeys = new Set([
  'version',
  'rows',
  'columns',
  'values',
  'sortBy',
]);

/** The state contains no row data. */
export function gridGetPivotState(
  cfg: Omit<GridPivotStateV2, 'version'>,
): GridPivotStateV2 {
  return {
    version: gridPivotStateVersion,
    rows: [...cfg.rows],
    columns: [...cfg.columns],
    values: cfg.values.map((v) => ({ ...v })),
    ...(cfg.sortBy ? { sortBy: { ...cfg.sortBy } } : {}),
  };
}

/** Restores state: migrates version 1 (rowFields/columnFields), rejects newer, skips unknown fields with a warning. */
export function gridSetPivotState(input: Readonly<Record<string, unknown>>): {
  state: GridPivotStateV2;
  warnings: string[];
} {
  const warnings: string[] = [];
  let data = input;
  const version = typeof data.version === 'number' ? data.version : 1;
  if (version > gridPivotStateVersion)
    throw new Error(
      `Pivot state version ${version} is newer than supported ${gridPivotStateVersion}`,
    );
  if (version === 1)
    data = {
      ...data,
      rows: data.rowFields ?? data.rows,
      columns: data.columnFields ?? data.columns,
      rowFields: undefined,
      columnFields: undefined,
    };
  for (const k of Object.keys(data))
    if (!gridPivotStateKeys.has(k) && data[k] !== undefined)
      warnings.push(`Unknown pivot state field "${k}" skipped`);
  const state = gridGetPivotState({
    rows: Array.isArray(data.rows) ? (data.rows as string[]) : [],
    columns: Array.isArray(data.columns) ? (data.columns as string[]) : [],
    values: Array.isArray(data.values)
      ? (data.values as { field: string; aggFunc: string }[])
      : [],
    ...(data.sortBy
      ? { sortBy: data.sortBy as { by: string; direction: string } }
      : {}),
  });
  return { state, warnings };
}
