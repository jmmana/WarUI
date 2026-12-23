/** What a run of checks needs for the rules, and what it tells when it ends. */
import { loadFeature } from '../../base/features.js';
import type { FormController } from './form-controller.js';
import { parseCanonicalPath } from './form-path.js';
import { getFieldResults } from './form-results.js';
import type { WarFormResult } from './form-rule-types.js';
import type {
  WarFormErrors,
  WarFormValidateOn,
  WarFormValidateReason,
  WarStandardSchema,
} from './form-types.js';
import type { WarForm } from './war-form.js';
import type { FormCheck } from './form-validation.js';

/** What the checks need to run the rules of a form. */
export function getRuleInput(
  form: FormController,
  results: Map<string, WarFormResult>,
  isAutomatic: boolean,
): Partial<FormCheck> {
  const { host, values } = form;
  return {
    getRules: (path) => values.getRule(path)?.rules,
    rulePaths: Object.keys({ ...host.fields, ...host.registered }),
    isAll: (path) =>
      (values.getRule(path)?.validationStrategy ?? host.validationStrategy) ===
      'all',
    locale: host.closest('[lang]')?.getAttribute('lang') ?? '',
    isAutomatic,
    isFieldDirty: (path) => values.isFieldDirty(path),
    results,
    blocking: host.submitBlockingSeverities,
    notes: {},
    handleValidatorError: (path, error) =>
      void form.emit('form-validator-error', { path, error }),
  };
}

/** True when a path has a validator or built-in rules. */
export const hasRules = (form: FormController, path: string): boolean =>
  Object.hasOwn(form.host.validators, path) ||
  !!form.values.getRule(path)?.rules;

/** When a field is checked; undefined when neither it nor the form says. */
export const getTrigger = (
  form: FormController,
  path: string,
): WarFormValidateOn | undefined =>
  form.values.getRule(path)?.validateOn ?? form.host.validateOn;

/** Marks a field touched or not; a touched one is checked when checks run on blur. */
export function setFieldTouched(
  form: FormController,
  name: string,
  isTouched: boolean,
): void {
  const path = parseCanonicalPath(name);
  if (!path) return;
  if (isTouched) form.values.touched.add(path);
  else form.values.touched.delete(path);
  form.syncState();
  if (isTouched && getTrigger(form, path) === 'blur')
    form.checks.handleBlur(path);
}

/** What a change of `path` checks again: the field itself only when its trigger says so. */
export function getChangePaths(
  form: FormController,
  path: string,
  checked: ReadonlySet<string>,
  found: Readonly<Record<string, unknown>>,
): Set<string> {
  const paths = new Set(Object.keys(found));
  // Fields that may read this one: the ones already checked.
  for (const name of checked) if (hasRules(form, name)) paths.add(name);
  const trigger = getTrigger(form, path);
  const isWanted =
    trigger === 'change' || (trigger === undefined && checked.has(path));
  if (isWanted) paths.add(path);
  else paths.delete(path);
  return paths;
}

/** Why one field of a run was checked. */
function getReason(
  path: string,
  { reason, source }: RunCause,
): WarFormValidateReason {
  return reason === 'change' && path !== source ? 'dependency' : reason;
}

export interface RunCause {
  reason: WarFormValidateReason;
  /** The field whose change started the run. */
  source?: string | undefined;
}

/** `war-form-field-validated`, for each field a run answered. */
export function emitFieldsValidated(
  form: FormController,
  results: ReadonlyMap<string, WarFormResult>,
  paths: ReadonlySet<string> | undefined,
  errors: WarFormErrors,
  cause: RunCause,
): void {
  for (const path of paths ?? form.groups.map((group) => group.path)) {
    const found = getFieldResults(results, path, errors[path] ?? []);
    const reason = getReason(path, cause);
    const detail = { path, errors: found, valid: !found.length, reason };
    form.emit('form-field-validated', detail);
  }
}

/** The `schema` of a form as a Standard Schema, loading its adapter. */
export async function loadSchema(
  host: WarForm,
): Promise<WarStandardSchema | undefined> {
  if (!host.schema) return undefined;
  const adapter = await loadFeature<typeof import('./features/schema.js')>(
    host,
    'schema',
  );
  if (!adapter) throw new Error('schema adapter');
  const locale = () => host.closest('[lang]')?.getAttribute('lang') ?? '';
  return adapter.resolveSchema(host.schema, locale);
}
