/** One pass of the sync rules over the rows: property, cross and object. */
import type { PropertyRow } from './property-row.js';
import { computeBroken } from './validation-rules.js';
import { formatBroken } from './validation-text.js';
import {
  type Item,
  type Found,
  type Run,
  getRows,
  getObject,
  createContext,
  isTrue,
  applyValidator,
  getOwn,
  applyItem,
} from './validation-answers.js';
import {
  applyCrossRules,
  applyRepeats,
  applyObjectRules,
} from './validation-set-rules.js';
import type * as Rule from './validation-rule-types.js';

/** The rules of a row; an item also takes its collection's `itemValidation`. */
export function getRules(
  row: PropertyRow,
  rows: readonly PropertyRow[],
): Rule.WarPropertyValidation | undefined {
  const own = row.descriptor.validation;
  if (!row.item) return own;
  const id = JSON.stringify(row.path.slice(0, -1));
  const shared = rows.find((one) => one.id === id)?.descriptor.itemValidation;
  return shared ? { ...shared, ...own } : own;
}

/** True when the field has to be filled with the object as it is. */
export const isRequiredNow = (
  rules: Rule.WarPropertyValidation,
  object: object,
): boolean =>
  isTrue(rules.when, object, true) &&
  (Boolean(rules.required) || isTrue(rules.requiredWhen, object, false));

function getBuiltins(
  run: Run,
  row: PropertyRow,
  path: string,
  value: unknown,
  rules: Rule.WarPropertyValidation,
): Item[] {
  const object = getObject(run.core);
  const isRequired = isRequiredNow(rules, object);
  return computeBroken(value, rules, isRequired).map(
    ({ ruleId, key, params }) => {
      const own =
        (ruleId === 'required'
          ? rules.requiredMessage
          : ruleId === 'pattern'
            ? rules.patternMessage
            : undefined) ?? rules.messages?.[ruleId];
      const values = {
        label: row.label,
        min: rules.min,
        max: rules.max,
        ...params,
      };
      return {
        ruleId,
        path,
        source: 'local',
        severity: rules.severity?.[ruleId] ?? 'error',
        gate: [
          path,
          ...(rules.dependsOn ?? []),
          ...(rules.whenDependsOn ?? []),
        ],
        text: () => formatBroken(run.source, key, values, own, ruleId),
      };
    },
  );
}

function getRowItems(
  run: Run,
  row: PropertyRow,
  rows: readonly PropertyRow[],
): Item[] {
  const path = run.core.format(row.path);
  const rules = getRules(row, rows);
  const isRefused = run.overrides.has(path);
  if (!rules) return getOwn(row, path);
  const object = getObject(run.core);
  if (!isTrue(rules.when, object, true))
    return isRefused ? [] : getOwn(row, path);
  const value = isRefused ? run.overrides.get(path) : row.value;
  const builtins = getBuiltins(run, row, path, value, rules);
  const own = (rules.validators ?? []).flatMap((validator, index) =>
    applyValidator(
      run,
      path,
      rules.severity?.[`custom${index}`] ?? rules.severity?.['custom'],
      () =>
        validator(
          value as never,
          createContext(run, path, row.descriptor, run.reason ?? 'query'),
        ),
    ),
  );
  const list = rules.validatorsFirst
    ? [...own, ...builtins]
    : [...builtins, ...own];
  // Refused text is already the message of the row.
  return [...(isRefused ? [] : getOwn(row, path)), ...list];
}

/** All the sync rules say now, by path. */
export function computeFound(run: Run): Found {
  const found: Found = new Map();
  const rows = getRows(run.core);
  for (const row of rows) {
    if (row.hidden && !run.options.validateHidden) continue;
    for (const item of getRowItems(run, row, rows)) applyItem(found, item);
  }
  applyRepeats(run, found, rows);
  applyCrossRules(run, found);
  applyObjectRules(run, found);
  return found;
}
