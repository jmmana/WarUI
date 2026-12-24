/** Runs the built-in rules of the fields and writes their messages. */
import { getCountProblem, getRepeatedPaths } from './form-array-rules.js';
import { getFieldLabel } from './form-error-view.js';
import type { FormFieldGroup } from './form-fields.js';
import { isSameFormData } from './form-data.js';
import { getFormPathValue, parseCanonicalPath } from './form-path.js';
import type {
  WarFormMessage,
  WarFormResult,
  WarFormRuleOptions,
  WarFormRules,
} from './form-rule-types.js';
import { computeEmail, computeUrl } from './form-rules-format.js';
import { computeRange } from './form-rules-range.js';
import {
  computeLength,
  computePattern,
  computeRequired,
  getRuleSettings,
  type RuleProblem,
} from './form-rules-text.js';
import { createMessageResult, createWriter } from './form-messages.js';
import { isBlocking, setFormResult } from './form-results.js';
import type { FormCheck } from './form-validation.js';

interface Match {
  field: string;
  comparator: (value: unknown, other: unknown) => boolean;
  reportOnBoth: boolean;
  message: WarFormMessage;
}

/** The settings of `match`, however it was written. */
export function getMatch(rules: WarFormRules): Partial<Match> | undefined {
  return typeof rules.match === 'string' ? { field: rules.match } : rules.match;
}

const isSameText = (first: unknown, second: unknown): boolean =>
  typeof first === 'string' && typeof second === 'string'
    ? first.normalize('NFC') === second.normalize('NFC')
    : isSameFormData(first, second);

const reported = new Set<string>();

/** The mismatch with the other field; a field that is not there is an error of the page. */
function computeMatch(
  check: FormCheck,
  path: string,
  value: unknown,
  match: Partial<Match>,
): RuleProblem | undefined {
  const field = parseCanonicalPath(match.field ?? '') ?? '';
  const group = check.groups.find((other) => other.path === field);
  const other = getFormPathValue(check.values, field);
  if (!group && other === undefined) {
    if (!reported.has(`${path} ${field}`))
      console.error(
        `[war-form] "${path}" matches "${field}", which is no field.`,
      );
    reported.add(`${path} ${field}`);
    return undefined;
  }
  // Nothing is said about a field the user has not changed, until a submit.
  if (check.isAutomatic && !check.isFieldDirty?.(path)) return undefined;
  const same = match.comparator ?? isSameText;
  if (same(value, other)) return undefined;
  const label = group ? getFieldLabel(group) : field;
  return {
    key: 'match',
    text: 'formMatch',
    params: { label },
    message: match.message,
  };
}

const isCheckbox = (group: FormFieldGroup | undefined): boolean => {
  const element = group?.elements[0];
  if (group?.elements.length !== 1 || element!.type === 'radio') return false;
  // Every native input has `checked`; a custom element has it when it ticks.
  return (
    element!.type === 'checkbox' ||
    (element!.localName.includes('-') && 'checked' in element!)
  );
};

/** A check of one or more rules that share it, like `min` and `max`. */
type Step = [
  keys: readonly (keyof WarFormRules)[],
  run: () => RuleProblem | undefined,
];

/** When a step runs: by the `order` of its rules, then where they were declared. */
function getStepRank(rules: WarFormRules, [keys]: Step): [number, number] {
  const declared = Object.keys(rules);
  const [first] = keys
    .filter((key) => rules[key] !== undefined)
    .map((key): [number, number] => {
      const at = declared.indexOf(key);
      const { order = at } = getRuleSettings<WarFormRuleOptions>(rules[key]);
      return [order, at];
    })
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return first!;
}

/** The broken rules of a field in order, one by one so that a check can stop. */
function* getProblems(
  check: FormCheck,
  path: string,
  rules: WarFormRules,
): Generator<RuleProblem> {
  const value = getFormPathValue(check.values, path);
  const group = check.groups.find((other) => other.path === path);
  const element = group?.elements[0];
  if (rules.minItems !== undefined || rules.maxItems !== undefined) {
    const problem = getCountProblem(rules, value);
    if (problem) yield problem;
  }
  // Text the browser cannot read leaves the value empty: that is not "missing".
  const unread = element?.validity?.badInput
    ? {
        key: 'invalidType',
        text: element.type === 'date' ? 'formDate' : 'formNumber',
      }
    : computeRequired(value, rules, isCheckbox(group));
  if (unread) {
    // The other rules have nothing to read.
    (check.halted ??= new Set()).add(path);
    yield unread;
    return;
  }
  const match = getMatch(rules);
  const steps: Step[] = [
    [['minLength', 'maxLength'], () => computeLength(value, rules)],
    [['email'], () => computeEmail(value, rules)],
    [['url'], () => computeUrl(value, rules)],
    [
      ['min', 'max', 'range'],
      () => computeRange(value, rules, element?.type, check.locale ?? ''),
    ],
    [['pattern'], () => computePattern(value, rules)],
    [['match'], () => match && computeMatch(check, path, value, match)],
  ];
  const ranked = steps
    .filter(([keys]) => keys.some((key) => rules[key] !== undefined))
    .map((step) => [...getStepRank(rules, step), step] as const)
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  for (const [, , [, run]] of ranked) {
    const problem = run();
    if (problem) yield problem;
  }
}

/** The message of a problem and how much it matters. */
function createResult(
  check: FormCheck,
  path: string,
  problem: RuleProblem,
  rules: WarFormRules,
): WarFormResult {
  const { key, params = {} } = problem;
  const rule = rules[key as keyof WarFormRules];
  const { severity = 'error' } = getRuleSettings<WarFormRuleOptions>(rule);
  const write = createWriter(path, key, params, problem.message, problem.text);
  const row = check.getRow?.(path);
  return createMessageResult(
    check,
    { key, params, severity },
    row
      ? (context) =>
          context.text('formRowItem', { ...row, message: write(context) })
      : write,
  );
}

/** The paths that have rules: those of the fields, and those declared by name. */
export function getRulePaths(check: FormCheck): string[] {
  const declared = check.rulePaths ?? [];
  return [
    ...new Set([...check.groups.map((group) => group.path), ...declared]),
  ].filter((path) => !path.includes('[]') && check.getRules?.(path));
}

/** `unique`: the message goes to each row that repeats an earlier one. */
function applyUniqueRules(
  check: FormCheck,
  isWanted: (path: string) => boolean,
): void {
  for (const list of getRulePaths(check)) {
    const rules = check.getRules!(list)!;
    if (rules.unique === undefined) continue;
    const { unique } = rules;
    for (const path of getRepeatedPaths(check.values, list, unique)) {
      if (!isWanted(path) || Object.hasOwn(check.errors!, path)) continue;
      const problem: RuleProblem = {
        key: 'unique',
        text: 'formUnique',
        params: {},
        ...(typeof unique === 'object' && { message: unique.message }),
      };
      setFormResult(check, path, createResult(check, path, problem, rules));
    }
  }
}

/** Checks the built-in rules of the wanted paths. */
export function applyDeclaredRules(
  check: FormCheck,
  isWanted: (path: string) => boolean,
): void {
  for (const path of getRulePaths(check)) {
    const rules = check.getRules!(path)!;
    const match = getMatch(rules);
    const other = match?.reportOnBoth
      ? parseCanonicalPath(match.field ?? '')
      : undefined;
    const isShared = other !== undefined && isWanted(other);
    if (!isWanted(path) && !isShared) continue;
    for (const problem of getProblems(check, path, rules)) {
      const result = createResult(check, path, problem, rules);
      if (isWanted(path)) setFormResult(check, path, result);
      if (isShared && problem.key === 'match')
        setFormResult(check, other, result);
      // The first that blocks ends the list; warnings do not.
      if (isBlocking(check, result) && !check.isAll?.(path)) break;
    }
  }
  applyUniqueRules(check, isWanted);
}

/** The native check that a rule of the field answers for instead. */
export const getCoveredRule = (
  rules: WarFormRules | undefined,
): string | undefined =>
  rules?.email || rules?.url ? 'typeMismatch' : undefined;
