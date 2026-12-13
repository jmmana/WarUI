export interface GridRendererSlot {
  readonly id: number;
  context: { row: number; column: number } | undefined;
  state: unknown;
}

export class GridRendererPool {
  private free: GridRendererSlot[] = [];
  private nextId = 1;
  private active = new Map<string, GridRendererSlot>();
  disposed = 0;
  readonly recycled: number[] = [];

  constructor(
    readonly mode: 'recycle' | 'remount',
    private readonly poolSize: number,
    private readonly keepRendererState = false,
  ) {}

  private key(row: number, column: number): string {
    return `${row}:${column}`;
  }

  /** Mounts the visible cells; renderers of cells that left are recycled or disposed. */
  update(visible: readonly { row: number; column: number }[]): void {
    const wanted = new Set(visible.map((v) => this.key(v.row, v.column)));
    for (const [k, slot] of [...this.active]) {
      if (wanted.has(k)) continue;
      this.active.delete(k);
      if (this.mode === 'recycle' && this.free.length < this.poolSize) {
        if (!this.keepRendererState) slot.state = undefined;
        slot.context = undefined;
        this.free.push(slot);
      } else this.disposed += 1;
    }
    for (const v of visible) {
      const k = this.key(v.row, v.column);
      if (this.active.has(k)) continue;
      const slot = this.free.pop() ?? {
        id: this.nextId++,
        context: undefined,
        state: undefined,
      };
      if (
        this.mode === 'recycle' &&
        slot.context === undefined &&
        slot.id < this.nextId &&
        this.recycled.length >= 0 &&
        this.free.length >= 0
      )
        this.recycled.push(slot.id);
      slot.context = { row: v.row, column: v.column };
      this.active.set(k, slot);
    }
  }

  get mountedCount(): number {
    return this.active.size + this.free.length;
  }

  contextOf(
    row: number,
    column: number,
  ): { row: number; column: number } | undefined {
    return this.active.get(this.key(row, column))?.context;
  }
}
