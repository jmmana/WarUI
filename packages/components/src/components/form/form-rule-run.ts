/** What a run of checks needs for the rules, and what it tells when it ends. */
import type { FormController } from './form-controller.js';
import { getFieldResults } from './form-results.js';
import type { WarFormResult } from './form-rule-types.js';
import type { WarFormErrors } from './form-types.js';
import type { FormCheck } from './form-validation.js';

/** What the checks need to run the rules of a form. */
export function getRuleInput(
  form: FormController,
  results: Map<string, WarFormResult>,
  isAutomatic: boolean | undefined,
): Partial<FormCheck> {
  const { host, values } = form;
  return {
    getRules: (path) => values.getRule(path)?.rules,
    rulePaths: Object.keys({ ...host.fields, ...host.registered }),
    locale: host.closest('[lang]')?.getAttribute('lang') ?? '',
    isAutomatic: isAutomatic === true,
    isFieldDirty: (path) => values.isFieldDirty(path),
    results,
    handleValidatorError: (path, error) =>
      void form.emit('form-validator-error', { path, error }),
  };
}

/** True when a path has a validator or built-in rules. */
export const hasRules = (form: FormController, path: string): boolean =>
  Object.hasOwn(form.host.validators, path) ||
  !!form.values.getRule(path)?.rules;

/** `war-form-field-validated`, for each field a run answered. */
export function emitFieldsValidated(
  form: FormController,
  results: ReadonlyMap<string, WarFormResult>,
  paths: ReadonlySet<string> | undefined,
  errors: WarFormErrors,
): void {
  for (const path of paths ?? form.groups.map((group) => group.path)) {
    const found = getFieldResults(results, path, errors[path] ?? []);
    const detail = { path, errors: found, valid: !found.length };
    form.emit('form-field-validated', detail);
  }
}
