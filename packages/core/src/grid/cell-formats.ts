export interface CellFormat {
  readonly bold?: boolean;
  readonly italic?: boolean;
  readonly underline?: boolean;
  readonly wrap?: boolean;
  /** A theme token name for colours, never a colour literal. */
  readonly textToken?: string;
  readonly fillToken?: string;
  readonly numberFormat?: string;
}

export interface CellFormatOptions {
  /** Format keys users may set. Defaults to all. */
  readonly allowed?: readonly (keyof CellFormat)[];
  /** Columns whose look cannot change. */
  readonly lockedColumns?: readonly string[];
}

export interface CellFormatChange {
  readonly rowId: string;
  readonly columnId: string;
  readonly before: CellFormat | undefined;
  readonly after: CellFormat | undefined;
}

export interface CellFormats {
  apply(
    cells: readonly { rowId: string; columnId: string }[],
    patch: CellFormat,
  ): {
    changes: CellFormatChange[];
    rejected: { columnId: string; reason: 'locked' | 'not-allowed' }[];
  };
  get(rowId: string, columnId: string): CellFormat | undefined;
  replay(
    changes: readonly CellFormatChange[],
    direction: 'forward' | 'reverse',
  ): void;
  snapshot(): Record<string, CellFormat>;
}

export function createCellFormats(
  options: CellFormatOptions = {},
  initial: Record<string, CellFormat> = {},
): CellFormats {
  const map = new Map<string, CellFormat>(Object.entries(initial));
  const key = (r: string, c: string) => JSON.stringify([r, c]);
  const write = (r: string, c: string, v: CellFormat | undefined) => {
    if (!v || Object.keys(v).length === 0) map.delete(key(r, c));
    else map.set(key(r, c), v);
  };
  return {
    apply(cells, patch) {
      const keys = Object.keys(patch) as (keyof CellFormat)[];
      const rejected: { columnId: string; reason: 'locked' | 'not-allowed' }[] =
        [];
      if (options.allowed && keys.some((k) => !options.allowed!.includes(k))) {
        return {
          changes: [],
          rejected: [{ columnId: '*', reason: 'not-allowed' }],
        };
      }
      const changes: CellFormatChange[] = [];
      for (const { rowId, columnId } of cells) {
        if (options.lockedColumns?.includes(columnId)) {
          if (!rejected.some((r) => r.columnId === columnId))
            rejected.push({ columnId, reason: 'locked' });
          continue;
        }
        const before = map.get(key(rowId, columnId));
        const after: CellFormat = { ...before, ...patch };
        if (JSON.stringify(before) === JSON.stringify(after)) continue;
        write(rowId, columnId, after);
        changes.push({ rowId, columnId, before, after });
      }
      return { changes, rejected };
    },
    get: (r, c) => map.get(key(r, c)),
    replay(changes, direction) {
      for (const c of direction === 'forward'
        ? changes
        : [...changes].reverse())
        write(
          c.rowId,
          c.columnId,
          direction === 'forward' ? c.after : c.before,
        );
    },
    snapshot: () => Object.fromEntries(map),
  };
}
