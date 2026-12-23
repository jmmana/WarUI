/** Runs the built-in rules of the fields and writes their messages. */
import { getFieldLabel } from './form-error-view.js';
import type { FormFieldGroup } from './form-fields.js';
import { isSameFormData } from './form-data.js';
import { getFormPathValue, parseCanonicalPath } from './form-path.js';
import type { WarFormResult, WarFormRules } from './form-rule-types.js';
import { computeEmail, computeUrl } from './form-rules-format.js';
import { computeRange } from './form-rules-range.js';
import {
  computeLength,
  computePattern,
  computeRequired,
  type RuleProblem,
} from './form-rules-text.js';
import { setFormResult } from './form-results.js';
import type { FormCheck } from './form-validation.js';

interface Match {
  field: string;
  comparator: (value: unknown, other: unknown) => boolean;
  reportOnBoth: boolean;
  message: string;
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

/** The first broken rule of a field. */
function getProblem(
  check: FormCheck,
  path: string,
  rules: WarFormRules,
): RuleProblem | undefined {
  const value = getFormPathValue(check.values, path);
  const group = check.groups.find((other) => other.path === path);
  const element = group?.elements[0];
  // Text the browser cannot read leaves the value empty: that is not "missing".
  if (element?.validity?.badInput)
    return {
      key: 'invalidType',
      text: element.type === 'date' ? 'formDate' : 'formNumber',
    };
  const match = getMatch(rules);
  return (
    computeRequired(value, rules, isCheckbox(group)) ??
    computeLength(value, rules) ??
    computeEmail(value, rules) ??
    computeUrl(value, rules) ??
    computeRange(value, rules, element?.type, check.locale ?? '') ??
    computePattern(value, rules) ??
    (match && computeMatch(check, path, value, match))
  );
}

/** The message of a problem: the rule's, the field's in `messages`, or the built-in. */
function createResult(
  check: FormCheck,
  path: string,
  problem: RuleProblem,
): WarFormResult {
  const { key, params = {} } = problem;
  const override = Object.hasOwn(check.messages, path)
    ? check.messages[path]
    : undefined;
  const custom =
    problem.message ??
    (typeof override === 'string' ? override : override?.[key]);
  const message =
    custom === undefined
      ? check.text(problem.text, params)
      : custom.replace(/\{(\w+)\}/g, (slot, name: string) =>
          Object.hasOwn(params, name) ? String(params[name]) : slot,
        );
  return { key, message, params, severity: 'error' };
}

/** The paths that have rules: those of the fields, and those declared by name. */
export function getRulePaths(check: FormCheck): string[] {
  const declared = check.rulePaths ?? [];
  return [
    ...new Set([...check.groups.map((group) => group.path), ...declared]),
  ].filter((path) => !path.includes('[]') && check.getRules?.(path));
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
    const problem = getProblem(check, path, rules);
    if (!problem) continue;
    const result = createResult(check, path, problem);
    if (isWanted(path)) setFormResult(check, path, result);
    if (isShared && problem.key === 'match')
      setFormResult(check, other, result);
  }
}

/** The native check that a rule of the field answers for instead. */
export const getCoveredRule = (
  rules: WarFormRules | undefined,
): string | undefined =>
  rules?.email || rules?.url ? 'typeMismatch' : undefined;
