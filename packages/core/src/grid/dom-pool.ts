export interface GridPoolStats {
  readonly created: number;
  readonly reused: number;
  readonly pooled: number;
  readonly destroyed: number;
}

/** Row element pool that recycles elements and scrubs stale state. */
export class GridDomPool<T extends { reset(): void }> {
  private free: T[] = [];
  private created = 0;
  private reused = 0;
  private destroyed = 0;
  private limit: number;
  constructor(
    private readonly make: () => T,
    poolSizeLimit = 50,
    private readonly recycling = true,
  ) {
    this.limit = poolSizeLimit;
  }
  acquire(): T {
    const el = this.recycling ? this.free.pop() : undefined;
    if (el) {
      this.reused++;
      return el;
    }
    this.created++;
    return this.make();
  }
  release(el: T): void {
    el.reset();
    if (!this.recycling) {
      this.destroyed++;
      return;
    }
    this.free.push(el);
    this.trim();
  }
  setLimit(n: number): void {
    this.limit = n;
    this.trim();
  }
  private trim(): void {
    while (this.free.length > this.limit) {
      this.free.shift();
      this.destroyed++;
    }
  }
  getPoolStats(): GridPoolStats {
    return {
      created: this.created,
      reused: this.reused,
      pooled: this.free.length,
      destroyed: this.destroyed,
    };
  }
}
