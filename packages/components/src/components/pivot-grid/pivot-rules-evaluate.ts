import type { PivotCellEffects, WarPivotGridRuleStatus, WarPivotGridConditionalRule, WarPivotGridRuleCell } from './pivot-rules-types.js';
import { type Stats, num, statsOf, matchOp } from './pivot-rules-match.js';
import { validateRules } from './pivot-rules-validate.js';
import { scaleEffect, barEffect, iconEffect } from './pivot-rules-effects.js';

const empty = (): PivotCellEffects => ({
  classes: [],
  style: {},
  descriptions: [],
  ruleIds: [],
});

export interface RuleRun {
  effects: Map<string, PivotCellEffects>;
  status: WarPivotGridRuleStatus[];
  /** Statistics computed this run, per rule id (a count of groups). */
  statsComputed: number;
}

type Rule = WarPivotGridConditionalRule;
type RuleCell = WarPivotGridRuleCell;

function safe<T>(fn: () => T): T | false {
  try {
    return fn();
  } catch {
    return false;
  }
}

/** Rules by descending priority, then by position. */
function orderRules(rules: readonly Rule[]) {
  return rules
    .map((r, i) => ({ r, i, id: r.id ?? `rule-${i}` }))
    .sort((a, b) => (b.r.priority ?? 0) - (a.r.priority ?? 0) || a.i - b.i);
}

/** The cells a rule's scope reaches, grouped by its domain. */
function groupScopedCells(r: Rule, cells: readonly RuleCell[]) {
  const fields = r.scope?.fields;
  const kinds = r.scope?.cellKinds ?? ['value'];
  const inScope = cells.filter(
    (c) =>
      kinds.includes(c.cellKind) &&
      (!fields || fields.includes(c.field)) &&
      (!r.scope?.levels || r.scope.levels.includes(c.level)),
  );
  const domain = r.scope?.domain ?? 'table';
  const groups = new Map<string, RuleCell[]>();
  for (const c of inScope) {
    const g =
      domain === 'row' ? c.rowKey : domain === 'column' ? c.columnKey : '';
    const list = groups.get(g);
    if (list) list.push(c);
    else groups.set(g, [c]);
  }
  return groups;
}

/** Whether a cell matches a rule, and the effect it gets. */
function matchCell(
  r: Rule,
  c: RuleCell,
  stats: Stats,
): { hit: boolean; fx: Partial<PivotCellEffects> } {
  const x = num(c.rawValue);
  const isEmpty = c.rawValue === null || c.rawValue === undefined;
  if (r.type === 'threshold') {
    const hit =
      r.operator === 'isEmpty'
        ? isEmpty
        : x !== undefined &&
          matchOp(r.operator, x, r.value, r.value2, r.exclusive, stats, r.n);
    return { hit, fx: {} };
  }
  if (x === undefined) return { hit: false, fx: {} };
  if (r.type === 'colorScale') return { hit: true, fx: scaleEffect(r, x, stats) };
  if (r.type === 'dataBar') return { hit: true, fx: barEffect(r, x, stats) };
  return { hit: true, fx: iconEffect(r, x, stats) };
}

/** Adds the preset class and style of a threshold rule to a cell. */
function addThresholdStyle(r: Rule, target: PivotCellEffects) {
  if (r.type !== 'threshold' || !r.style) return;
  const sty = r.style;
  if (sty.preset) target.classes.push(`cf-${sty.preset}`);
  for (const k of [
    'background',
    'color',
    'fontWeight',
    'fontStyle',
    'textDecoration',
  ] as const) {
    const val = sty[k];
    if (val && !(k in target.style)) target.style[k] = val;
  }
}

/** Merges the effect of a matching rule into the effects of a cell. */
function mergeEffects(
  r: Rule,
  id: string,
  target: PivotCellEffects,
  fx: Partial<PivotCellEffects>,
) {
  for (const [k, v] of Object.entries(fx.style ?? {}))
    if (!(k in target.style)) target.style[k] = v;
  addThresholdStyle(r, target);
  if (r.className) target.classes.push(r.className);
  if (fx.bar && !target.bar) target.bar = fx.bar;
  if (fx.icon && !target.icon) target.icon = fx.icon;
  if (r.description) target.descriptions.push(r.description);
  target.ruleIds.push(id);
}

/** Statistics of a group of cells, cached by signature. */
function groupStats(
  r: Rule,
  id: string,
  g: string,
  list: RuleCell[],
  cache: Map<string, Stats> | undefined,
  run: { statsComputed: number },
): Stats {
  const values = list
    .map((c) => num(c.rawValue))
    .filter((v): v is number => v !== undefined);
  const sig = `${id}|${g}|${r.statsMode ?? 'exact'}|${values.length}|${values.reduce((a, b) => a + b, 0)}`;
  let stats = cache?.get(sig);
  if (!stats) {
    stats = statsOf(values, r.statsMode === 'approximate');
    cache?.set(sig, stats);
    run.statsComputed++;
  }
  return stats;
}

/** Applies one rule to the cells of one group. */
function applyRuleToGroup(
  r: Rule,
  id: string,
  list: RuleCell[],
  stats: Stats,
  state: {
    effects: Map<string, PivotCellEffects>;
    stopped: Set<string>;
    st: WarPivotGridRuleStatus;
  },
) {
  for (const c of list) {
    if (state.stopped.has(c.key)) continue;
    const x = num(c.rawValue);
    const isEmpty = c.rawValue === null || c.rawValue === undefined;
    if ((isEmpty || x === undefined) && !r.includeEmpty) continue;
    const target = state.effects.get(c.key) ?? empty();
    if (r.predicate && !safe(() => r.predicate?.(c))) continue;
    const { hit, fx } = matchCell(r, c, stats);
    if (!hit) continue;
    state.st.matched++;
    mergeEffects(r, id, target, fx);
    state.effects.set(c.key, target);
    if (r.stopIfTrue) state.stopped.add(c.key);
  }
}

/** Evaluates rules over the drawn cells. */
export function evaluateRules(
  rules: readonly WarPivotGridConditionalRule[],
  cells: readonly WarPivotGridRuleCell[],
  fieldIds: ReadonlySet<string>,
  cache?: Map<string, Stats>,
): RuleRun {
  const effects = new Map<string, PivotCellEffects>();
  const stopped = new Set<string>();
  const problems = validateRules(rules);
  const status: WarPivotGridRuleStatus[] = [];
  const run = { statsComputed: 0 };
  for (const { r, id } of orderRules(rules)) {
    const errors = problems.get(id) ?? [];
    const fields = r.scope?.fields;
    const active =
      r.enabled !== false &&
      !errors.length &&
      (!fields || fields.some((f) => fieldIds.has(f)));
    const st: WarPivotGridRuleStatus = {
      id,
      type: r.type,
      active,
      matched: 0,
      errors,
    };
    status.push(st);
    if (!active) continue;
    for (const [g, list] of groupScopedCells(r, cells)) {
      const stats = groupStats(r, id, g, list, cache, run);
      applyRuleToGroup(r, id, list, stats, { effects, stopped, st });
    }
  }
  return { effects, status, statsComputed: run.statsComputed };
}
