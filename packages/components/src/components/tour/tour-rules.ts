import { type WarTourRule, type WarTourStep, type WarTourContext } from './tour-step-types.js';

export function matchesRule(
  rule: WarTourRule | undefined,
  context: WarTourContext,
  exists: (selector: string) => boolean,
  now: number,
): string {
  if (!rule) return '';
  const roles = typeof rule.role === 'string' ? [rule.role] : rule.role;
  if (roles && !roles.includes(context.role ?? ''))
    return `role is not ${roles.join(' or ')}`;
  if (rule.flag && !context.flags?.includes(rule.flag))
    return `flag ${rule.flag} is off`;
  if (rule.exists && !exists(rule.exists))
    return `${rule.exists} is not on the page`;
  for (const [key, value] of Object.entries(rule.equals ?? {}))
    if (context.values?.[key] !== value) return `${key} is not ${value}`;
  if (rule.from && now < Date.parse(rule.from)) return `before ${rule.from}`;
  if (rule.until && now > Date.parse(rule.until)) return `after ${rule.until}`;
  return '';
}

export function validateSteps(
  steps: readonly WarTourStep[],
  exists: (selector: string) => boolean,
): string[] {
  const issues: string[] = [];
  const ids = new Set<string>();
  steps.forEach((step, index) => {
    const name = `step ${index + 1}`;
    if (step.id) {
      if (ids.has(step.id)) issues.push(`${name}: duplicate id "${step.id}"`);
      ids.add(step.id);
    }
    if (!step.title) issues.push(`${name}: no title`);
    if (typeof step.target === 'string' && !exists(step.target))
      issues.push(`${name}: target "${step.target}" not found`);
  });
  for (const step of steps)
    for (const next of [
      step.next,
      ...(step.branches ?? []).map((branch) => branch.next),
    ])
      if (next && !ids.has(next)) issues.push(`unknown next step "${next}"`);
  return issues;
}
