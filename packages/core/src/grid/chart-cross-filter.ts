export interface GridCrossFilter {
  readonly field: string;
  readonly values: readonly string[];
}

/** Cross-filters are tracked separately from user filters so clearing removes only the former. */
export class GridCrossFilters {
  private cross: GridCrossFilter[] = [];
  readonly events: GridCrossFilter[][] = [];

  constructor(private readonly userFilters: readonly GridCrossFilter[] = []) {}

  /** Clicking a segment applies an equivalent grid filter. */
  clickSegment(field: string, value: string): void {
    this.cross = [
      ...this.cross.filter((f) => f.field !== field),
      { field, values: [value] },
    ];
    this.events.push([...this.cross]);
  }

  clearCrossFilters(): void {
    this.cross = [];
    this.events.push([]);
  }

  get activeFilters(): GridCrossFilter[] {
    return [...this.userFilters, ...this.cross];
  }

  /** Rows other linked charts see. */
  apply(
    rows: readonly Readonly<Record<string, unknown>>[],
  ): Readonly<Record<string, unknown>>[] {
    return rows.filter((r) =>
      this.activeFilters.every((f) =>
        f.values.includes(
          typeof r[f.field] === 'string'
            ? (r[f.field] as string)
            : String(r[f.field]),
        ),
      ),
    );
  }
}
