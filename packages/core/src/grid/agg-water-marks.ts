export class GridWaterMarks {
  private readonly highs = new Map<string, number>();
  private readonly lows = new Map<string, number>();

  /** Records a value for a group; marks never move back until reset. */
  observe(group: string, value: number): { high: number; low: number } {
    const h = Math.max(this.highs.get(group) ?? -Infinity, value);
    const l = Math.min(this.lows.get(group) ?? Infinity, value);
    this.highs.set(group, h);
    this.lows.set(group, l);
    return { high: h, low: l };
  }

  highWater(group: string): number | undefined {
    return this.highs.get(group);
  }

  lowWater(group: string): number | undefined {
    return this.lows.get(group);
  }

  /** Clears marks for all groups or the chosen ones. */
  resetWaterMarks(groups?: readonly string[]): void {
    for (const g of groups ?? [...this.highs.keys()]) {
      this.highs.delete(g);
      this.lows.delete(g);
    }
  }

  /** Serializable snapshot to persist with grid state. */
  toJSON(): Record<string, [number, number]> {
    const out: Record<string, [number, number]> = {};
    for (const [g, h] of this.highs) out[g] = [h, this.lows.get(g) ?? h];
    return out;
  }

  restore(state: Readonly<Record<string, readonly [number, number]>>): void {
    for (const [g, [h, l]] of Object.entries(state)) {
      this.highs.set(g, h);
      this.lows.set(g, l);
    }
  }
}
