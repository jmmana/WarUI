export interface GridOlapConfig {
  readonly catalog: string;
  readonly cube: string;
}

export interface GridOlapMetadata {
  readonly dimensions: readonly string[];
  readonly hierarchies: readonly string[];
  readonly measures: readonly string[];
}

export interface GridOlapAdapter {
  readonly config: GridOlapConfig;
  metadata(): Promise<GridOlapMetadata>;
  query(mdx: string): Promise<readonly (readonly number[])[]>;
}

/** Field chooser entries: the cube's dimensions, hierarchies and measures. */
export async function gridOlapFieldList(
  adapter: GridOlapAdapter,
): Promise<{ kind: 'dimension' | 'hierarchy' | 'measure'; name: string }[]> {
  const m = await adapter.metadata();
  return [
    ...m.dimensions.map((name) => ({ kind: 'dimension' as const, name })),
    ...m.hierarchies.map((name) => ({ kind: 'hierarchy' as const, name })),
    ...m.measures.map((name) => ({ kind: 'measure' as const, name })),
  ];
}

export function gridBuildMdx(
  cfg: GridOlapConfig,
  rows: readonly string[],
  measures: readonly string[],
): string {
  return `SELECT {${measures.map((m) => `[Measures].[${m}]`).join(', ')}} ON COLUMNS, {${rows.map((r) => `[${r}].Members`).join(', ')}} ON ROWS FROM [${cfg.cube}]`;
}

/** Each layout change sends a query; errors and timeouts are reported without breaking the pivot. */
export async function gridOlapRun(
  adapter: GridOlapAdapter,
  rows: readonly string[],
  measures: readonly string[],
  timeoutMs = 5000,
): Promise<{ data?: readonly (readonly number[])[]; error?: string }> {
  try {
    const timeout = new Promise<never>((_, reject) =>
      setTimeout(
        () => reject(new Error(`OLAP query timed out after ${timeoutMs} ms`)),
        timeoutMs,
      ),
    );
    const data = await Promise.race([
      adapter.query(gridBuildMdx(adapter.config, rows, measures)),
      timeout,
    ]);
    return { data };
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'OLAP query failed' };
  }
}
