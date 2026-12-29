/** Rules that depend on each other. */
import { devWarn } from '../../base/dev-warn.js';
import { getRules } from './validation-run.js';
import { type Run, getRows } from './validation-answers.js';
import { getTargets } from './validation-set-rules.js';

/** The paths that are part of a circle of dependencies, if there is one. */
export function computeCycle(
  graph: ReadonlyMap<string, readonly string[]>,
): string[] | undefined {
  const done = new Set<string>();
  const handleNode = (node: string, trail: string[]): string[] | undefined => {
    if (trail.includes(node))
      return [...trail.slice(trail.indexOf(node)), node];
    if (done.has(node)) return undefined;
    for (const next of graph.get(node) ?? []) {
      const cycle = handleNode(next, [...trail, node]);
      if (cycle) return cycle;
    }
    done.add(node);
    return undefined;
  };
  for (const node of graph.keys()) {
    const cycle = handleNode(node, []);
    if (cycle) return cycle;
  }
  return undefined;
}

/** Warns of rules that depend on each other. */
export function emitCycles(run: Run): void {
  const rows = getRows(run.core);
  const graph = new Map<string, string[]>();
  const add = (from: string, to: readonly string[]) =>
    graph.set(from, [
      ...(graph.get(from) ?? []),
      ...to.filter((one) => one !== from),
    ]);
  for (const row of rows) {
    const rules = getRules(row, rows);
    const depends = [
      ...(rules?.dependsOn ?? []),
      ...(rules?.whenDependsOn ?? []),
    ];
    if (depends.length) add(run.core.format(row.path), depends);
  }
  for (const rule of run.options.crossPropertyRules ?? []) {
    const targets = getTargets(rule);
    const read = rule.dependsOn.filter((path) => !targets.includes(path));
    for (const target of targets) add(target, read);
  }
  const cycle = computeCycle(graph);
  if (cycle)
    devWarn(
      'war-property-grid',
      `Validation rules depend on each other: ${cycle.join(' -> ')}.`,
      true,
    );
}
