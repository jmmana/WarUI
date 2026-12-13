export interface PathRow {
  readonly path: string;
  readonly [key: string]: unknown;
}

export interface GeneratedRow {
  readonly path: string;
  readonly generated: true;
  readonly [key: string]: unknown;
}

export interface TreeGapOptions {
  readonly separator?: string;
  readonly exportGeneratedRows?: boolean;
  /** Numeric fields summed for generated parents. */
  readonly aggregate?: readonly string[];
}

const GENERATED = new WeakSet<object>();

export function isGeneratedRow(row: object): boolean {
  return GENERATED.has(row);
}

/** Adds one generated parent for each missing path level. A real row wins over a generated one. */
export function fillTreeGaps<T extends PathRow>(
  rows: readonly T[],
  options: TreeGapOptions = {},
): (T | GeneratedRow)[] {
  const sep = options.separator ?? '/';
  const real = new Set(rows.map((r) => r.path));
  const made = new Map<string, GeneratedRow>();
  for (const row of rows) {
    const parts = row.path.split(sep);
    for (let i = 1; i < parts.length; i++) {
      const p = parts.slice(0, i).join(sep);
      if (real.has(p) || made.has(p)) continue;
      const g: GeneratedRow = { path: p, generated: true };
      GENERATED.add(g);
      made.set(p, g);
    }
  }
  const all: (T | GeneratedRow)[] = [...made.values(), ...rows];
  for (const g of made.values()) {
    for (const f of options.aggregate ?? []) {
      let sum = 0;
      for (const r of rows)
        if (r.path.startsWith(g.path + sep)) sum += Number(r[f] ?? 0);
      (g as Record<string, unknown>)[f] = sum;
    }
  }
  return all.sort((a, b) => a.path.localeCompare(b.path));
}

/** Generated rows are never sent in saves and, by default, not exported. */
export function rowsForSave<T extends object>(rows: readonly T[]): T[] {
  return rows.filter((r) => !isGeneratedRow(r));
}

export function rowsForExport<T extends object>(
  rows: readonly T[],
  options: TreeGapOptions = {},
): T[] {
  return options.exportGeneratedRows ? [...rows] : rowsForSave(rows);
}
