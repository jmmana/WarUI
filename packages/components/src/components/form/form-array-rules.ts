/**
 * Rules of repeating rows: `itemRules` for each row, `rules.minItems`,
 * `maxItems` and `unique` for the list, and messages that say the row.
 */
import { getValueIdentity } from './form-identity.js';
import { devWarn } from '../../base/dev-warn.js';
import type { FormController } from './form-controller.js';
import { getFormPathValue } from './form-path.js';
import type { WarFormRules } from './form-rule-types.js';
import type { RuleProblem } from './form-rules-text.js';

const ROW = /^(.+?)\[(\d+)\](?:\.(.+))?$/;

/** The list, row and name inside the row of a path like `guests[1].email`. */
export function parseRowPath(
  path: string,
): { list: string; index: number; name: string } | undefined {
  const found = ROW.exec(path);
  return found
    ? { list: found[1]!, index: Number(found[2]), name: found[3] ?? '' }
    : undefined;
}

/** True for a list the form has rules or a key for. */
export function isRuledList(form: FormController, list: string): boolean {
  const own = form.values.getRule(list);
  return !!(own?.itemRules || own?.itemKey || own?.rules?.unique !== undefined);
}

/** What a message of a row starts with, as in `Guest 2`. */
export function getRowName(
  form: FormController,
  path: string,
): { item: string; row: number } | undefined {
  const row = parseRowPath(path);
  if (!row || !isRuledList(form, row.list)) return;
  const item =
    form.values.getRule(row.list)?.itemLabel ?? form.text('formRowName');
  return { item, row: row.index + 1 };
}

/** Too few or too many rows. */
export function getCountProblem(
  rules: WarFormRules,
  value: unknown,
): RuleProblem | undefined {
  const count = Array.isArray(value) ? value.length : 0;
  for (const key of ['minItems', 'maxItems'] as const) {
    const rule = rules[key];
    if (rule === undefined) continue;
    const limit = typeof rule === 'number' ? rule : rule.value;
    if (key === 'minItems' ? count >= limit : count <= limit) continue;
    return {
      key,
      text: key === 'minItems' ? 'formMinItems' : 'formMaxItems',
      params: { [key === 'minItems' ? 'min' : 'max']: limit, actual: count },
      ...(typeof rule !== 'number' && { message: rule.message }),
    };
  }
  return undefined;
}

/** The paths of the rows whose value an earlier row already has. */
export function getRepeatedPaths(
  values: unknown,
  list: string,
  unique: NonNullable<WarFormRules['unique']>,
): string[] {
  const rows = getFormPathValue(values, list);
  if (!Array.isArray(rows) || unique === false) return [];
  const field =
    typeof unique === 'string'
      ? unique
      : typeof unique === 'object'
        ? (unique.field ?? '')
        : '';
  const seen = new Set<string>();
  return rows.flatMap((row, index) => {
    const value: unknown = field ? getFormPathValue(row, field) : row;
    if (value === undefined || value === null || value === '') return [];
    const text = getValueIdentity(value);
    if (text === undefined) return [];
    const path = `${list}[${index}]${field ? `.${field}` : ''}`;
    return seen.has(text) ? [path] : (seen.add(text), []);
  });
}

/** What a change of a row rechecks: its list and, for `unique`, every row. */
export function getListPaths(form: FormController, path: string): string[] {
  const list = parseRowPath(path)?.list;
  if (!list) return [];
  const own = form.values.getRule(list)?.rules;
  const rows =
    own?.unique === undefined
      ? []
      : form.groups
          .map((group) => group.path)
          .filter((other) => parseRowPath(other)?.list === list);
  return own ? [list, ...rows] : [];
}

/** The identity of each row by `itemKey`; undefined when one is unusable. */
export function getRowKeys(
  values: unknown,
  list: string,
  itemKey: string,
): string[] | undefined {
  const rows = getFormPathValue(values, list);
  if (!Array.isArray(rows)) return undefined;
  const keys = rows.map((row) => getFormPathValue(row, itemKey));
  const isUsable =
    keys.every((key) => key !== undefined && key !== '') &&
    new Set(keys).size === keys.length;
  if (!isUsable)
    devWarn(
      'war-form',
      `"${list}" has rows without a unique "${itemKey}": followed by index.`,
    );
  return isUsable ? keys.map(String) : undefined;
}
