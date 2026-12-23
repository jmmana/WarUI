/** Runs the rules of a form, synchronously when no rule is asynchronous. */
import { isThenable } from '../../functions/misc/is-thenable.js';
import { getFieldRuleMessage, type WarFormMessages, type FormText } from './form-field-rules.js';
import type { FormFieldGroup } from './form-fields.js';
import { getFormPathValue, parseCanonicalPath } from './form-path.js';
import { parseFormErrors, resolveIssuePath, setFormError } from './form-server-errors.js';
import type {
  WarFormErrors,
  WarFormValidate,
  WarFormValidator,
  WarFormValues,
  WarStandardSchema,
  WarStandardSchemaResult,
} from './form-types.js';

export interface FormCheck {
  groups: readonly FormFieldGroup[];
  /** The paths to check; undefined checks the whole form. */
  paths: ReadonlySet<string> | undefined;
  /** Paths whose rules are off while their field is away. */
  skipped?: ReadonlySet<string>;
  /** Disabled fields are checked too. */
  isDisabledChecked?: boolean;
  values: WarFormValues;
  validators: Readonly<Record<string, WarFormValidator | readonly WarFormValidator[]>>;
  validate: WarFormValidate | null;
  schema: WarStandardSchema | undefined;
  text: FormText;
  messages: WarFormMessages;
  signal: AbortSignal;
}

type Maybe<T> = T | Promise<T>;

const isWanted = (check: FormCheck, path: string): boolean =>
  !check.skipped?.has(path) &&
  (check.paths === undefined || check.paths.has(path));

/** Runs a rule; one that throws or rejects reads as a failed check, never a pass. */
function computeSafely<T>(
  check: FormCheck,
  run: () => Maybe<T>,
  use: (result: T) => void,
  path: string,
): Maybe<void> {
  const fail = () => setFormError(errorsOf.get(check)!, path, check.text('formCheckFailed'));
  try {
    const result = run();
    if (!isThenable(result)) {
      use(result);
      return;
    }
    return Promise.resolve(result).then(use, fail);
  } catch {
    fail();
  }
}

const errorsOf = new WeakMap<FormCheck, WarFormErrors>();

/** The validators of one path, in order, stopping at the first message. */
function applyValidators(
  check: FormCheck,
  path: string,
  rules: readonly WarFormValidator[],
  position: number,
): Maybe<void> {
  const rule = rules[position];
  if (!rule) return;
  const context = { values: check.values, path, signal: check.signal };
  let message: unknown;
  const next = (): Maybe<void> => {
    if (typeof message === 'string' && message)
      return setFormError(errorsOf.get(check)!, path, message);
    return applyValidators(check, path, rules, position + 1);
  };
  const run = computeSafely<unknown>(
    check,
    () => rule(getFormPathValue(check.values, path), context),
    (result) => (message = result),
    path,
  );
  return run ? run.then(next) : next();
}

function applyFieldRules(check: FormCheck): void {
  for (const group of check.groups) {
    if (!isWanted(check, group.path)) continue;
    const message = getFieldRuleMessage(
      group,
      check.text,
      check.messages,
      check.isDisabledChecked,
    );
    if (message) setFormError(errorsOf.get(check)!, group.path, message);
  }
}

function applyAllValidators(check: FormCheck): Maybe<void>[] {
  return Object.entries(check.validators).map(([name, rule]) => {
    const path = parseCanonicalPath(name);
    if (!path || !isWanted(check, path)) return;
    // The field's own message comes first: rules need a well-formed value.
    if (Object.hasOwn(errorsOf.get(check)!, path)) return;
    return applyValidators(check, path, typeof rule === 'function' ? [rule] : rule, 0);
  });
}

function applySchemaResult(check: FormCheck, result: WarStandardSchemaResult): void {
  for (const issue of result.issues ?? []) {
    const path = resolveIssuePath(issue.path ?? []);
    if (isWanted(check, path)) setFormError(errorsOf.get(check)!, path, issue.message);
  }
}

function applySchema(check: FormCheck): Maybe<void> {
  const { schema } = check;
  if (!schema) return;
  return computeSafely(
    check,
    () => schema['~standard'].validate(check.values),
    (result: WarStandardSchemaResult) => applySchemaResult(check, result),
    '',
  );
}

function applyFormRule(check: FormCheck): Maybe<void> {
  const { validate } = check;
  if (!validate) return;
  const context = { values: check.values, path: '', signal: check.signal };
  return computeSafely<unknown>(
    check,
    () => validate(check.values, context),
    (result) => {
      const found = parseFormErrors(typeof result === 'string' ? { '': result } : result);
      for (const [path, list] of Object.entries(found))
        if (isWanted(check, path))
          for (const message of list) setFormError(errorsOf.get(check)!, path, message);
    },
    '',
  );
}

const getPromises = (results: readonly Maybe<void>[]): Promise<void>[] =>
  results.filter((result): result is Promise<void> => result !== undefined);

/** The messages of the checked paths; a promise only when a rule is asynchronous. */
export function computeFormErrors(check: FormCheck): Maybe<WarFormErrors> {
  const errors: WarFormErrors = {};
  errorsOf.set(check, errors);
  applyFieldRules(check);
  const finish = (): Maybe<WarFormErrors> => {
    const rest = getPromises([applySchema(check), applyFormRule(check)]);
    return rest.length ? Promise.all(rest).then(() => errors) : errors;
  };
  const pending = getPromises(applyAllValidators(check));
  return pending.length ? Promise.all(pending).then(finish) : finish();
}
