/** Runs the rules of a form, synchronously when no rule is asynchronous. */
import { isThenable } from '../../functions/misc/is-thenable.js';
import { devWarn } from '../../base/dev-warn.js';
import { setFormResult, setValidatorResults } from './form-results.js';
import type {
  WarFormMessageResolver,
  WarFormResult,
  WarFormRules,
  WarFormSeverity,
} from './form-rule-types.js';
import { createContext } from './form-context.js';
import { applyAsyncChecks } from './form-async-check.js';
import type { FormAsync } from './form-async.js';
import { applyDeclaredRules, getCoveredRule } from './form-rules.js';
import { createMessageResult, type MessageContext } from './form-messages.js';
import {
  getFieldRuleMessage,
  type WarFormMessages,
  type FormText,
} from './form-field-rules.js';
import type { FormFieldGroup } from './form-fields.js';
import { getFormPathValue, parseCanonicalPath } from './form-path.js';
import {
  parseFormErrors,
  resolveIssuePath,
  setFormError,
} from './form-server-errors.js';
import type {
  WarFormErrors,
  WarFormValidate,
  WarFormValidator,
  WarFormValidatorContext,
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
  validators: Readonly<
    Record<string, WarFormValidator | readonly WarFormValidator[]>
  >;
  validate: WarFormValidate | null;
  formValidators?: readonly WarFormValidate[] | undefined;
  schema: WarStandardSchema | undefined;
  text: FormText;
  messages: WarFormMessages;
  signal: AbortSignal;
  /** The built-in rules of a path. */
  getRules?: (path: string) => WarFormRules | undefined;
  /** What a message of a row says first; undefined outside lists. */
  getRow?: (path: string) => { item: string; row: number } | undefined;
  /** Paths that have rules by name, with or without an element. */
  rulePaths?: readonly string[];
  /** The language numbers are written in. */
  locale?: string;
  resolve?: WarFormMessageResolver | undefined;
  missing?: MessageContext['missing'];
  getSlots?: MessageContext['getSlots'];
  /** True for a check the user did not ask for: a change or a blur. */
  isAutomatic?: boolean;
  isFieldDirty?: (path: string) => boolean;
  /** True when every broken rule of a path is listed. */
  isAll?: (path: string) => boolean;
  /** Paths whose other rules have nothing to read. */
  halted?: Set<string>;
  /** Where results are kept, and the messages of this run. */
  results?: Map<string, WarFormResult>;
  errors?: WarFormErrors;
  /** The severities that stop a submit; `error` by default. */
  blocking?: readonly WarFormSeverity[] | undefined;
  /** What was said that does not block, by path. */
  notes?: Record<string, WarFormResult[]>;
  /** The async validators of the form, and what they are doing. */
  remote?: FormAsync;
  /** Skips every other check: a retry asks the async ones alone. */
  isAsyncOnly?: boolean;
  /** Paths whose async answer never came: what is shown of them stays. */
  dropped?: Set<string>;
  /** Told when a validator throws. */
  handleValidatorError?: (path: string, error: unknown) => void;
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
  const fail = (error: unknown) => {
    // A check that was replaced may reject because it was told to stop.
    if (check.signal.aborted) return;
    const message = check.text('formCheckFailed');
    setFormResult(check, path, {
      key: 'validatorError',
      message,
      severity: 'error',
    });
    check.handleValidatorError?.(path, error);
  };
  try {
    const result = run();
    if (!isThenable(result)) {
      use(result);
      return;
    }
    return Promise.resolve(result).then(use, fail);
  } catch (error) {
    fail(error);
  }
}

/** Calls one validator, warning about one that is slow or answers later. */
function applyRule(
  rule: WarFormValidator,
  value: unknown,
  context: WarFormValidatorContext,
) {
  const start = performance.now();
  const result = rule(value, context);
  if (isThenable(result))
    devWarn('war-form', `A validator of "${context.path}" returned a promise.`);
  else if (performance.now() - start > 16)
    devWarn(
      'war-form',
      `A validator of "${context.path}" took more than 16 ms.`,
    );
  return result;
}

/** The validators of one path, in order, stopping at the first that says something. */
function applyValidators(
  check: FormCheck,
  path: string,
  rules: readonly WarFormValidator[],
  position: number,
): Maybe<void> {
  const rule = rules[position];
  if (!rule) return;
  const context = createContext(check, path);
  let returned: unknown;
  const next = (): Maybe<void> => {
    const isBlocked = setValidatorResults(check, path, returned);
    if (!check.isAll?.(path))
      if (isBlocked || Object.hasOwn(check.errors!, path)) return;
    return applyValidators(check, path, rules, position + 1);
  };
  const run = computeSafely<unknown>(
    check,
    () => applyRule(rule, getFormPathValue(context.values, path), context),
    (result) => (returned = result),
    path,
  );
  return run ? run.then(next) : next();
}

function applyFieldRules(check: FormCheck): void {
  for (const group of check.groups) {
    if (!isWanted(check, group.path)) continue;
    // A declared rule already answered for this field.
    if (Object.hasOwn(check.errors!, group.path)) continue;
    const covered = getCoveredRule(check.getRules?.(group.path));
    let slots: Record<string, unknown> | undefined;
    const write = ({ text, messages, locale, getSlots }: MessageContext) => {
      // What the field held when it was checked.
      slots ??= getSlots?.(group.path);
      return (
        getFieldRuleMessage(
          group,
          text,
          messages,
          check.isDisabledChecked,
          covered,
          { slots, locale },
        ) ?? ''
      );
    };
    if (write(check))
      setFormResult(
        check,
        group.path,
        createMessageResult(
          check,
          { key: 'invalid', severity: 'error' },
          write,
        ),
      );
  }
}

function applyAllValidators(check: FormCheck): Maybe<void>[] {
  return Object.entries(check.validators).map(([name, rule]) => {
    const path = parseCanonicalPath(name);
    if (!path || !isWanted(check, path)) return;
    // The field's own message comes first: rules need a well-formed value.
    if (check.halted?.has(path)) return;
    if (Object.hasOwn(check.errors!, path) && !check.isAll?.(path)) return;
    return applyValidators(
      check,
      path,
      typeof rule === 'function' ? [rule] : rule,
      0,
    );
  });
}

function applySchemaResult(
  check: FormCheck,
  result: WarStandardSchemaResult,
): void {
  for (const issue of result.issues ?? []) {
    const path = resolveIssuePath(issue.path ?? []);
    if (isWanted(check, path)) setFormError(check.errors!, path, issue.message);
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

/** One check of the whole form; its messages go to their paths, else to ``. */
function applyFormRule(
  check: FormCheck,
  validate: WarFormValidate,
): Maybe<void> {
  const context = createContext(check, '');
  return computeSafely<unknown>(
    check,
    () => validate(context.values, context),
    (result) => {
      const found = parseFormErrors(
        typeof result === 'string' ? { '': result } : result,
      );
      for (const [path, list] of Object.entries(found))
        if (isWanted(check, path))
          for (const message of list)
            setFormError(check.errors!, path, message);
    },
    '',
  );
}

const getPromises = (results: readonly Maybe<void>[]): Promise<void>[] =>
  results.filter((result): result is Promise<void> => result !== undefined);

/** The messages of the checked paths; a promise only when a rule is asynchronous. */
export function computeFormErrors(check: FormCheck): Maybe<WarFormErrors> {
  const errors: WarFormErrors = (check.errors = {});
  const askLater = (): Maybe<WarFormErrors> => {
    const rest = applyAsyncChecks(
      check,
      (path) => isWanted(check, path),
      (path) => createContext(check, path),
    );
    return rest.length ? Promise.all(rest).then(() => errors) : errors;
  };
  if (check.isAsyncOnly) return askLater();
  applyDeclaredRules(check, (path) => isWanted(check, path));
  applyFieldRules(check);
  const finish = (): Maybe<WarFormErrors> => {
    // The form rules read the whole form: only a run that asks for it.
    const rules = [check.validate, ...(check.formValidators ?? [])];
    const rest = getPromises([
      applySchema(check),
      ...rules.map((rule) => {
        const isAsked = rule === check.validate || isWanted(check, '');
        return rule && isAsked ? applyFormRule(check, rule) : undefined;
      }),
    ]);
    return rest.length ? Promise.all(rest).then(askLater) : askLater();
  };
  const pending = getPromises(applyAllValidators(check));
  return pending.length ? Promise.all(pending).then(finish) : finish();
}
