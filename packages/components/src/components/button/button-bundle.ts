/** Pure bundle-governance helpers: entry graph, side effects, budgets, motion lint, benchmarks. */

export interface WarButtonPackageJson {
  sideEffects?: boolean | readonly string[];
}

/** The sideEffects field may only list stylesheet files. */
export function warButtonCheckSideEffects(pkg: WarButtonPackageJson): string[] {
  const field = pkg.sideEffects;
  if (field === false) return [];
  if (field === undefined || field === true)
    return ['sideEffects must be false or a list of CSS files'];
  return field
    .filter((entry) => !/\.css$/i.test(entry))
    .map((entry) => `sideEffects entry "${entry}" is not a CSS file`);
}

export type WarButtonModuleGraph = Readonly<Record<string, readonly string[]>>;

export const warButtonCompoundModules = [
  'group',
  'split',
  'toggle-group',
] as const;
export const warButtonOptionalModules = [
  'ripple',
  'icons',
  ...warButtonCompoundModules,
] as const;

/** Every module reachable from an entry, following imports (cycle safe). */
export function warButtonReachable(
  graph: WarButtonModuleGraph,
  entry: string,
): string[] {
  const seen = new Set<string>();
  const stack = [entry];
  while (stack.length) {
    const current = stack.pop() as string;
    if (seen.has(current)) continue;
    seen.add(current);
    for (const next of graph[current] ?? []) stack.push(next);
  }
  return [...seen].sort();
}

/** Optional modules that an entry drags in although it should not. */
export function warButtonUnexpectedModules(
  graph: WarButtonModuleGraph,
  entry: string,
  allowed: readonly string[] = [],
): string[] {
  const reachable = warButtonReachable(graph, entry);
  return warButtonOptionalModules.filter(
    (name) =>
      name !== entry && reachable.includes(name) && !allowed.includes(name),
  );
}

/** A compound module must reach the core without the core reaching it back. */
export function warButtonCheckCompoundGraph(
  graph: WarButtonModuleGraph,
): string[] {
  const problems: string[] = [];
  for (const compound of warButtonCompoundModules) {
    if (!(graph[compound] ?? []).includes('core'))
      problems.push(`${compound} must import core`);
    if (warButtonReachable(graph, 'core').includes(compound))
      problems.push(`core imports ${compound}`);
  }
  return problems;
}

export interface WarButtonBudgetEntry {
  module: string;
  gzip: number;
  brotli: number;
}
export type WarButtonBudgetManifest = Readonly<
  Record<string, { gzip: number; brotli: number }>
>;
export interface WarButtonBudgetRow {
  module: string;
  size: number;
  budget: number;
  headroom: number;
  percent: number;
  ok: boolean;
}

/** Budget table for one compression; unknown modules fail with a zero budget. */
export function warButtonBudgetReport(
  manifest: WarButtonBudgetManifest,
  measured: readonly WarButtonBudgetEntry[],
  compression: 'gzip' | 'brotli' = 'gzip',
): WarButtonBudgetRow[] {
  return measured.map((entry) => {
    const budget = manifest[entry.module]?.[compression] ?? 0;
    const size = entry[compression];
    return {
      module: entry.module,
      size,
      budget,
      headroom: budget - size,
      percent: budget > 0 ? Math.round((size / budget) * 100) : 100,
      ok: budget > 0 && size <= budget,
    };
  });
}

export function warButtonBudgetFailures(
  rows: readonly WarButtonBudgetRow[],
): string[] {
  return rows
    .filter((row) => !row.ok)
    .map(
      (row) => `${row.module}: ${row.size} B exceeds budget ${row.budget} B`,
    );
}

/** A changed budget must appear in the diff: returns the entries that moved. */
export function warButtonBudgetChanges(
  previous: WarButtonBudgetManifest,
  next: WarButtonBudgetManifest,
): string[] {
  return Object.keys({ ...previous, ...next }).filter(
    (key) =>
      previous[key]?.gzip !== next[key]?.gzip ||
      previous[key]?.brotli !== next[key]?.brotli,
  );
}

function warButtonSplitTopLevel(value: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (const char of value) {
    if (char === '(') depth++;
    if (char === ')') depth--;
    if (char === ',' && depth === 0) {
      parts.push(current);
      current = '';
    } else current += char;
  }
  return [...parts, current];
}

const compositorProperties = new Set(['transform', 'opacity']);

/** Transition properties other than transform and opacity found in a stylesheet. */
export function warButtonNonCompositorTransitions(css: string): string[] {
  const found = new Set<string>();
  const declaration = /(?:^|[;{\s])transition(?:-property)?\s*:\s*([^;}]+)/g;
  for (const match of css.matchAll(declaration)) {
    for (const part of warButtonSplitTopLevel(match[1] ?? '')) {
      const name = part.trim().split(/\s+/)[0]?.toLowerCase();
      if (
        name &&
        !compositorProperties.has(name) &&
        !['none', 'initial', 'inherit', 'unset'].includes(name) &&
        !/^[\d.]/.test(name) &&
        !name.startsWith('var(')
      )
        found.add(name);
    }
  }
  return [...found].sort();
}

/** will-change must never be declared permanently on the base rule. */
export function warButtonPermanentWillChange(css: string): boolean {
  return /will-change\s*:\s*(?!auto\b)[a-z-]+/i.test(
    css.replace(/[^{}]*\[data-animating[^{}]*\{[^}]*\}/g, ''),
  );
}

export function warButtonMedian(values: readonly number[]): number {
  if (!values.length) return Number.NaN;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? (sorted[middle] as number)
    : ((sorted[middle - 1] as number) + (sorted[middle] as number)) / 2;
}

/** Median after rejecting samples further than 3 MADs from the median. */
export function warButtonRobustMedian(values: readonly number[]): number {
  const median = warButtonMedian(values);
  const mad = warButtonMedian(values.map((value) => Math.abs(value - median)));
  if (!mad) return median;
  return warButtonMedian(
    values.filter((value) => Math.abs(value - median) <= 3 * mad),
  );
}

export interface WarButtonBenchVerdict {
  metric: string;
  baseline: number | null;
  current: number;
  change: number;
  regression: boolean;
  note?: string;
}

/** Fails a metric when it regresses more than the threshold (default 10%). */
export function warButtonCompareBenchmark(
  metric: string,
  baselineSamples: readonly number[],
  currentSamples: readonly number[],
  threshold = 0.1,
): WarButtonBenchVerdict {
  const current = warButtonRobustMedian(currentSamples);
  if (!baselineSamples.length)
    return {
      metric,
      baseline: null,
      current,
      change: 0,
      regression: false,
      note: 'no history',
    };
  const baseline = warButtonRobustMedian(baselineSamples);
  const change = baseline === 0 ? 0 : (current - baseline) / baseline;
  return { metric, baseline, current, change, regression: change > threshold };
}

/** Relative spread of samples, to document run-to-run variance. */
export function warButtonVariance(values: readonly number[]): number {
  const median = warButtonMedian(values);
  return median
    ? (Math.max(...values) - Math.min(...values)) / (2 * median)
    : 0;
}
