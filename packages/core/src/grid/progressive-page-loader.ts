export interface ProgressivePage<TRow> {
  readonly rows: readonly TRow[];
  /** Cursor for the next page, or undefined at the end. */
  readonly nextCursor?: string;
}

export interface LoadProgress {
  readonly loaded: number;
  readonly total: number | undefined;
  readonly done: boolean;
  readonly fraction: number | undefined;
}

export interface ProgressivePageLoader<TRow> {
  /** Starts a new query generation and clears the rows. Returns the generation number. */
  begin(total?: number): number;
  /** Accepts a page of the given generation. Returns the next cursor to fetch, or undefined when finished or stale. */
  accept(generation: number, page: ProgressivePage<TRow>): string | undefined;
  cancel(): void;
  rows(): readonly TRow[];
  progress(): LoadProgress;
  generation(): number;
}

export function createProgressivePageLoader<
  TRow,
>(): ProgressivePageLoader<TRow> {
  let gen = 0;
  let rows: TRow[] = [];
  let total: number | undefined;
  let done = true;
  return {
    begin(expected) {
      gen++;
      rows = [];
      total = expected;
      done = false;
      return gen;
    },
    accept(generation, page) {
      if (generation !== gen || done) return undefined;
      rows.push(...page.rows);
      if (page.nextCursor === undefined) {
        done = true;
        total = rows.length;
      }
      return page.nextCursor;
    },
    cancel() {
      done = true;
    },
    rows: () => rows,
    progress: () => ({
      loaded: rows.length,
      total,
      done,
      fraction: total ? Math.min(1, rows.length / total) : undefined,
    }),
    generation: () => gen,
  };
}
