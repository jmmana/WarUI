export const gridPivotRequestVersion = 1;

export interface GridPivotRequest {
  readonly version: typeof gridPivotRequestVersion;
  readonly rowGroupCols: readonly string[];
  readonly pivotCols: readonly string[];
  readonly valueCols: readonly { field: string; aggFunc: string }[];
  readonly groupKeys: readonly string[][];
}

export interface GridPivotResponse {
  readonly rows: readonly Readonly<Record<string, unknown>>[];
  readonly resultColumns: readonly string[];
  readonly totals: Readonly<Record<string, number>>;
}

export interface GridPivotDataSource {
  getPivotRows(req: GridPivotRequest): Promise<GridPivotResponse>;
  getPivotSourceRows(req: {
    rowKeys: readonly string[];
    colKeys: readonly string[];
  }): Promise<readonly Record<string, unknown>[]>;
}

/** Only the visible or expanded group paths are requested. */
export function gridBuildPivotRequest(
  cfg: {
    rowGroupCols: readonly string[];
    pivotCols: readonly string[];
    valueCols: readonly { field: string; aggFunc: string }[];
  },
  expanded: readonly string[][],
): GridPivotRequest {
  return {
    version: gridPivotRequestVersion,
    ...cfg,
    groupKeys: [[], ...expanded],
  };
}

/** Server mode: totals come from the response and are never recomputed by the client. */
export async function gridRefreshPivotServer(
  ds: GridPivotDataSource,
  req: GridPivotRequest,
): Promise<{
  rows: GridPivotResponse['rows'];
  columns: readonly string[];
  totals: GridPivotResponse['totals'];
}> {
  const res = await ds.getPivotRows(req);
  return { rows: res.rows, columns: res.resultColumns, totals: res.totals };
}

/** Drill-down in server mode uses a separate request. */
export function gridServerDrillDown(
  ds: GridPivotDataSource,
  rowKeys: readonly string[],
  colKeys: readonly string[],
): Promise<readonly Record<string, unknown>[]> {
  return ds.getPivotSourceRows({ rowKeys, colKeys });
}
