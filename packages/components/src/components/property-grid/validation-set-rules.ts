/** The rules over several properties and over the object. */
import { getPath } from './object-path.js';
import type { PropertyRow } from './property-row.js';
import { computeRepeats, isEmptyValue } from './validation-rules.js';
import { type WarCrossRule } from './validation-options.js';
import { getRules } from './validation-run.js';
import {
  type Found,
  type Run,
  getObject,
  createContext,
  applyValidator,
  applyItem,
} from './validation-answers.js';

/** The value of a path, typed or written. */
export const getValue = (run: Run, path: string): unknown =>
  run.overrides.has(path)
    ? run.overrides.get(path)
    : getPath(getObject(run.core), run.core.getKeys(path) ?? []);

/** The paths that show the message of a cross rule. */
export function getTargets({
  dependsOn,
  targets = 'all',
}: WarCrossRule): readonly string[] {
  if (targets === 'first') return dependsOn.slice(0, 1);
  if (targets === 'last') return dependsOn.slice(-1);
  return targets === 'all' ? dependsOn : targets;
}

/** Adds what the rules over several properties say. */
export function applyCrossRules(run: Run, found: Found): void {
  for (const rule of run.options.crossPropertyRules ?? []) {
    const isSkipped =
      !rule.runWithEmpty &&
      rule.dependsOn.some((path) => isEmptyValue(getValue(run, path), {}));
    if (isSkipped) continue;
    const object = { ...getObject(run.core) } as Record<string, unknown>;
    for (const [path, value] of run.overrides)
      if (path in object) object[path] = value;
    const items = applyValidator(run, '', rule.severity, () =>
      rule.validate(object as never, createContext(run, '', {}, 'cross')),
    );
    for (const target of getTargets(rule))
      for (const item of items)
        applyItem(found, {
          ...item,
          ruleId: rule.ruleId ?? 'cross',
          path: target,
          gate: rule.dependsOn,
        });
  }
}

/** Items that repeat are flagged one by one too. */
export function applyRepeats(
  run: Run,
  found: Found,
  rows: readonly PropertyRow[],
): void {
  for (const row of rows) {
    const key = getRules(row, rows)?.unique;
    if (!key) continue;
    const path = run.core.format(row.path);
    const unique = found.get(path)?.find((one) => one.ruleId === 'unique');
    if (!unique) continue;
    for (const index of computeRepeats(row.value, key)) {
      const item = run.core.format([...row.path, String(index)]);
      applyItem(found, { ...unique, path: item, gate: [item, path] });
    }
  }
}

/** Adds what the object rules say. */
export function applyObjectRules(run: Run, found: Found): void {
  const {
    objectValidators = [],
    objectRulesAlways,
    blockingSeverities = ['error'],
  } = run.options;
  const isBroken = [...found.values()]
    .flat()
    .some((one) => blockingSeverities.includes(one.severity));
  if (isBroken && !objectRulesAlways) return;
  for (const validator of objectValidators)
    for (const item of applyValidator(run, '', undefined, () =>
      validator(
        getObject(run.core) as never,
        createContext(run, '', {}, 'object'),
      ),
    ))
      applyItem(found, item);
}
