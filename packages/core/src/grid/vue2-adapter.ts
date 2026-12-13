export interface GridVue2Row {
  readonly id: string;
  readonly [k: string]: unknown;
}

/** Vue 2 legacy adapter model: scoped editor receives the right row, selection survives row replacement. */
export class GridVue2Adapter {
  rows: GridVue2Row[] = [];
  selected = new Set<string>();
  listeners = 0;
  private emitted: { id: string; value: unknown }[] = [];
  constructor(
    private readonly emit: (event: string, payload: unknown) => void = () =>
      undefined,
  ) {}
  mounted(): void {
    this.listeners = 1;
  }
  beforeDestroy(): void {
    this.listeners = 0;
  }
  setRows(rows: GridVue2Row[]): void {
    this.rows = rows;
    const ids = new Set(rows.map((r) => r.id));
    this.selected = new Set([...this.selected].filter((id) => ids.has(id)));
  }
  /** What the scopedSlots editor receives. */
  scopedSlotProps(id: string): { row: GridVue2Row | undefined; index: number } {
    const index = this.rows.findIndex((r) => r.id === id);
    return { row: this.rows[index], index };
  }
  commit(id: string, value: unknown): void {
    if (this.emitted.some((e) => e.id === id && e.value === value)) return;
    this.emitted.push({ id, value });
    this.emit('grid-change', { id, value });
  }
  resetCommitGuard(): void {
    this.emitted = [];
  }
}
