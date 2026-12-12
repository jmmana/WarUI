/** One row of the virtual list: an option or a group header. */
export interface VirtualRow<T> {
  kind: 'option' | 'header';
  /** Position among the options (-1 for headers). */
  option: number;
  group: string;
  item?: T;
}

/**
 * Row geometry for a long list whose rows may differ in height. Heights come from a
 * measurement cache first, then from an estimator, then from the flat estimate.
 * Offsets are prefix sums that are rebuilt lazily after a change.
 */
export class RowLayout {
  private readonly measured = new Map<number, number>();
  private starts = new Float64Array(1);
  private dirty = true;

  constructor(
    readonly count: number,
    private readonly estimate: (index: number) => number,
  ) {}

  /** Number of rows with a measured height. */
  get measuredCount(): number {
    return this.measured.size;
  }

  heightOf(index: number): number {
    return this.measured.get(index) ?? Math.max(1, this.estimate(index));
  }

  /** Records a measured height. Returns `true` when it changed what is known. */
  measure(index: number, height: number): boolean {
    if (!(height > 0) || index < 0 || index >= this.count) return false;
    if (this.measured.get(index) === height) return false;
    this.measured.set(index, height);
    this.dirty = true;
    return true;
  }

  /** Forgets every measurement, for example after the list was resized. */
  forget(): void {
    this.measured.clear();
    this.dirty = true;
  }

  private build(): void {
    if (!this.dirty) return;
    this.starts = new Float64Array(this.count + 1);
    for (let i = 0; i < this.count; i += 1)
      this.starts[i + 1] = this.starts[i]! + this.heightOf(i);
    this.dirty = false;
  }

  offset(index: number): number {
    this.build();
    return this.starts[Math.max(0, Math.min(this.count, index))]!;
  }

  get total(): number {
    return this.offset(this.count);
  }

  /** The row that contains this scroll offset. */
  indexAt(position: number): number {
    this.build();
    if (this.count === 0) return 0;
    let low = 0;
    let high = this.count - 1;
    while (low < high) {
      const mid = (low + high + 1) >> 1;
      if (this.starts[mid]! <= position) low = mid;
      else high = mid - 1;
    }
    return low;
  }

  /** Rows to render for a viewport, with `overscan` extra rows on each side. */
  window(
    scroll: number,
    height: number,
    overscan: number,
  ): { start: number; end: number } {
    if (this.count === 0) return { start: 0, end: 0 };
    const first = this.indexAt(Math.max(0, scroll));
    const last = this.indexAt(Math.max(0, scroll) + Math.max(0, height));
    return {
      start: Math.max(0, first - overscan),
      end: Math.min(this.count, last + 1 + overscan),
    };
  }

  /** Scroll position that shows the row with the least movement. */
  reveal(index: number, scroll: number, height: number): number {
    const top = this.offset(index);
    const bottom = this.offset(index + 1);
    if (top < scroll) return top;
    if (bottom > scroll + height) return bottom - height;
    return scroll;
  }
}

/** Flattens grouped results into header and option rows. */
export function rowsOf<T>(
  rows: readonly (
    | { type: 'header'; label: unknown }
    | { type: 'option'; option: T }
    | { type: string }
  )[],
): VirtualRow<T>[] {
  const out: VirtualRow<T>[] = [];
  let group = '';
  let at = 0;
  for (const row of rows) {
    if (row.type === 'header') {
      group = String((row as { label: unknown }).label);
      out.push({ kind: 'header', option: -1, group });
    } else if (row.type === 'option') {
      out.push({
        kind: 'option',
        option: at,
        group,
        item: (row as { option: T }).option,
      });
      at += 1;
    }
  }
  return out;
}

/** Row index of the option at this position. */
export function rowOfOption<T>(
  rows: readonly VirtualRow<T>[],
  option: number,
): number {
  return rows.findIndex((r) => r.kind === 'option' && r.option === option);
}
