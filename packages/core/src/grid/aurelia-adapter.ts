export interface GridAureliaRow {
  readonly id: string;
  readonly severity: string;
}

/** Aurelia adapter model: bindable rows update in place, templates follow recycling, detach cleans up. */
export class GridAureliaAdapter {
  rows: GridAureliaRow[] = [];
  created = 0;
  private readonly templates = new Map<
    number,
    { rowId: string; destroy(): void }
  >();
  private subs = 0;
  attached(): void {
    this.subs = 1;
  }
  detached(): void {
    this.subs = 0;
    this.templates.forEach((t) => t.destroy());
    this.templates.clear();
  }
  get subscriptions(): number {
    return this.subs;
  }
  /** Bindable change: the wrapper is kept, only data changes. */
  rowsChanged(next: GridAureliaRow[]): void {
    this.rows = next;
  }
  /** Virtual recycling: a slot is bound to a new row, template instance is reused and given the new row. */
  bindSlot(
    slot: number,
    rowIndex: number,
    onDestroy: () => void = () => undefined,
  ): GridAureliaRow | undefined {
    const row = this.rows[rowIndex];
    if (!row) return undefined;
    const cur = this.templates.get(slot);
    if (cur) cur.rowId = row.id;
    else {
      this.created++;
      this.templates.set(slot, { rowId: row.id, destroy: onDestroy });
    }
    return row;
  }
  get templateCount(): number {
    return this.templates.size;
  }
}
