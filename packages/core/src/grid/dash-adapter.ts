export interface GridDashEdit {
  readonly key: string;
  readonly column: string;
  readonly value: unknown;
  readonly revision: number;
}

/** Dash adapter model: edits produce one delta with the revision; older responses never overwrite newer data. */
export class GridDashAdapter {
  records: Record<string, unknown>[];
  revision = 0;
  edit_delta: GridDashEdit | undefined;
  deltas: GridDashEdit[] = [];
  constructor(
    records: Record<string, unknown>[],
    private readonly key = 'id',
  ) {
    this.records = records.map((r) => ({ ...r }));
  }
  edit(rowKey: string, column: string, value: unknown): GridDashEdit {
    const row = this.records.find((r) => String(r[this.key]) === rowKey);
    if (row) row[column] = value;
    this.revision++;
    this.edit_delta = { key: rowKey, column, value, revision: this.revision };
    this.deltas.push(this.edit_delta);
    return this.edit_delta;
  }
  /** Server response for a given revision; ignored when older than what is displayed. */
  applyResponse(revision: number, records: Record<string, unknown>[]): boolean {
    if (revision < this.revision) return false;
    this.records = records.map((r) => ({ ...r }));
    return true;
  }
  total(column: string): number {
    return this.records.reduce((s, r) => s + Number(r[column] ?? 0), 0);
  }
}
