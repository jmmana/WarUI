export type GridWidgetInput =
  | { format: 'records'; data: Record<string, unknown>[] }
  | { format: 'columns'; data: Record<string, unknown[]> }
  | { format: 'rows'; columns: string[]; data: unknown[][] };

/** Normalizes the three accepted input formats to keyed records. */
export function gridNormalizeWidgetData(
  input: GridWidgetInput,
  key: string,
): Record<string, unknown>[] {
  if (input.format === 'records') return input.data.map((r) => ({ ...r }));
  if (input.format === 'rows')
    return input.data.map((row) =>
      Object.fromEntries(input.columns.map((c, i) => [c, row[i]])),
    );
  const names = Object.keys(input.data);
  const n = Math.max(0, ...names.map((c) => input.data[c]?.length ?? 0));
  void key;
  return Array.from({ length: n }, (_, i) =>
    Object.fromEntries(names.map((c) => [c, input.data[c]?.[i]])),
  );
}

/** Widget model: keyed delta updates, close releases the channel and the rendered instance. */
export class GridNotebookWidget {
  rows: Record<string, unknown>[];
  replacements = 0;
  deltas = 0;
  channelOpen = true;
  rendered = true;
  constructor(
    input: GridWidgetInput,
    private readonly key = 'id',
  ) {
    this.rows = gridNormalizeWidgetData(input, key);
  }
  update_rows(patch: Record<string, unknown>[]): void {
    if (!this.channelOpen) return;
    for (const p of patch) {
      const i = this.rows.findIndex((r) => r[this.key] === p[this.key]);
      if (i >= 0) this.rows[i] = { ...this.rows[i], ...p };
      else this.rows.push({ ...p });
    }
    this.deltas++;
  }
  setData(input: GridWidgetInput): void {
    this.rows = gridNormalizeWidgetData(input, this.key);
    this.replacements++;
  }
  close(): void {
    this.channelOpen = false;
    this.rendered = false;
    this.rows = [];
  }
}
