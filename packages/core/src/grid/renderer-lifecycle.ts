export interface GridCellRendererSpec<R> {
  mount(host: { value: unknown }, row: R, rowIndex: number): void;
  update?(
    host: { value: unknown },
    row: R,
    rowIndex: number,
    previousRowId: string | undefined,
  ): void;
  unmount?(host: { value: unknown }): void;
  readonly recyclable?: boolean;
}

/** Tracks renderer mounts so unmount is called exactly once per mount and errors are isolated. */
export class GridRendererLifecycle<R> {
  private readonly mounted = new Map<
    string,
    { host: { value: unknown }; rowId: string }
  >();
  mounts = 0;
  unmounts = 0;
  readonly errors: string[] = [];
  constructor(
    private readonly spec: GridCellRendererSpec<R>,
    private readonly onRenderError: (
      cellKey: string,
      err: unknown,
    ) => void = () => undefined,
  ) {}
  private guard(key: string, fn: () => void): void {
    try {
      fn();
    } catch (e) {
      this.errors.push(key);
      this.onRenderError(key, e);
    }
  }
  render(cellKey: string, rowId: string, row: R, rowIndex: number): void {
    const cur = this.mounted.get(cellKey);
    if (
      cur &&
      cur.rowId !== rowId &&
      this.spec.recyclable !== false &&
      this.spec.update
    ) {
      const prev = cur.rowId;
      cur.rowId = rowId;
      this.guard(cellKey, () =>
        this.spec.update?.(cur.host, row, rowIndex, prev),
      );
      return;
    }
    if (cur) this.unmount(cellKey);
    const host = { value: undefined as unknown };
    this.mounted.set(cellKey, { host, rowId });
    this.mounts++;
    this.guard(cellKey, () => this.spec.mount(host, row, rowIndex));
  }
  unmount(cellKey: string): void {
    const cur = this.mounted.get(cellKey);
    if (!cur) return;
    this.mounted.delete(cellKey);
    this.unmounts++;
    this.guard(cellKey, () => this.spec.unmount?.(cur.host));
  }
  destroy(): void {
    for (const k of [...this.mounted.keys()]) this.unmount(k);
  }
}
