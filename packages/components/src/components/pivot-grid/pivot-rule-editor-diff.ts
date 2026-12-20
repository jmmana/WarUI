import type { WarPivotGridConditionalRule } from './pivot-rules.js';
import type { WarPivotGridRulesDiff } from './pivot-rule-editor-types.js';

export function diffRules(
  before: readonly WarPivotGridConditionalRule[],
  after: readonly WarPivotGridConditionalRule[],
): WarPivotGridRulesDiff {
  const id = (r: WarPivotGridConditionalRule, i: number) => r.id ?? `rule-${i}`;
  const a = new Map(before.map((r, i) => [id(r, i), JSON.stringify(r)]));
  const b = new Map(after.map((r, i) => [id(r, i), JSON.stringify(r)]));
  return {
    added: [...b.keys()].filter((k) => !a.has(k)),
    removed: [...a.keys()].filter((k) => !b.has(k)),
    changed: [...b.keys()].filter((k) => a.has(k) && a.get(k) !== b.get(k)),
  };
}
