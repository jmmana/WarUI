/**
 * Bundle size budgets (A14-F14). `size-budget.json` lists a budget per entry
 * (core, adapters, features) and the measured sizes of past releases. The
 * report compares measured sizes with the budget and the previous release; the
 * docs table and the CI check both read the same report, so nothing is typed
 * by hand.
 */
export interface TreeBudgetEntry {
  files: readonly string[];
  max: number;
}

export interface TreeBudgetFile {
  unit: 'bytes';
  compression: 'gzip' | 'raw';
  fixture?: string;
  budget: Readonly<Record<string, TreeBudgetEntry>>;
  releases: readonly {
    version: string;
    sizes: Readonly<Record<string, number>>;
  }[];
}

export interface TreeBudgetRow {
  entry: string;
  size: number;
  max: number;
  /** Difference to the previous release; undefined for the first one. */
  delta: number | undefined;
  overBudget: boolean;
  /** Share of the budget in use, 0..1+. */
  usage: number;
}

export function treeValidateBudget(file: TreeBudgetFile): string[] {
  const errors: string[] = [];
  if (file.unit !== 'bytes') errors.push('unit must be "bytes"');
  for (const [name, entry] of Object.entries(file.budget)) {
    if (!/^(core|adapter\.[a-z]+|feature\.[a-z]+)$/.test(name))
      errors.push(
        `budget entry "${name}" must be core, adapter.* or feature.*`,
      );
    if (!entry.files.length) errors.push(`budget entry "${name}" has no files`);
    if (!(entry.max > 0)) errors.push(`budget entry "${name}" has no max`);
  }
  return errors;
}

/** One row per budget entry for a release (default: the latest). */
export function treeBudgetReport(
  file: TreeBudgetFile,
  sizes: Readonly<Record<string, number>>,
  previous?: Readonly<Record<string, number>>,
): TreeBudgetRow[] {
  return Object.entries(file.budget).map(([entry, { max }]) => {
    const size = sizes[entry] ?? 0;
    const before = previous?.[entry];
    return {
      entry,
      size,
      max,
      delta: before === undefined ? undefined : size - before,
      overBudget: size > max,
      usage: size / max,
    };
  });
}

/** The rows of a release by version, with the delta to the release before it. */
export function treeReleaseReport(
  file: TreeBudgetFile,
  version: string,
): TreeBudgetRow[] {
  const i = file.releases.findIndex((r) => r.version === version);
  if (i < 0) throw new Error(`unknown release "${version}"`);
  return treeBudgetReport(
    file,
    file.releases[i]!.sizes,
    file.releases[i - 1]?.sizes,
  );
}

/** Throws a readable error naming every entry over budget (the CI check). */
export function treeAssertBudget(rows: readonly TreeBudgetRow[]): void {
  const over = rows.filter((r) => r.overBudget);
  if (over.length)
    throw new Error(
      `size budget exceeded: ${over.map((r) => `${r.entry} ${r.size} > ${r.max}`).join(', ')}`,
    );
}
