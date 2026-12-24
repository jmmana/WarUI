/** What a run of checks needs for the rules, and what it tells when it ends. */
import { getIsolated } from './form-template.js';
import { applyClearPolicy } from './form-external.js';
import { getFieldLabel } from './form-label.js';
import { hasListOptions } from './form-error-place.js';
import { getDisplayTrigger, handleDisplayTouch } from './form-display.js';
import { getListPaths, getRowName, parseRowPath } from './form-array-rules.js';
import { getFormLocale } from './form-locale.js';
import type { MessageContext } from './form-messages.js';
import { loadFeature } from '../../base/features.js';
import { getDisabledPaths } from './form-access.js';
import type { Run } from './form-runs.js';
import {
  GROUP,
  createGroupValidators,
  getGroupPaths,
} from './form-field-groups.js';
import { getDependents, getSources } from './form-dependencies.js';
import { getActiveRules, getActiveValidators } from './form-conditions.js';
import { getModeTrigger } from './form-modes.js';
import type { FormController } from './form-controller.js';
import { getFormPathValue, parseCanonicalPath } from './form-path.js';
import { getFieldResults, updateMessages } from './form-results.js';
import type { WarFormResult } from './form-rule-types.js';
import type {
  WarFormErrors,
  WarFormValidateOn,
  WarFormValidateReason,
  WarStandardSchema,
} from './form-types.js';
import type { WarForm } from './war-form.js';
import type { FormCheck } from './form-validation.js';

/** `{label}`, `{value}` and `{actualLength}` of a field. */
function getSlots(form: FormController, path: string) {
  const group = form.groups.find((other) => other.path === path);
  const value = getFormPathValue(form.values.current, path);
  const isList = typeof value === 'string' || Array.isArray(value);
  const slots = {
    label: group ? getFieldLabel(group) : path,
    value: typeof value === 'number' || typeof value === 'string' ? value : '',
    ...(isList && { actualLength: value.length }),
  };
  const { host } = form;
  if (host.bidiIsolateInterpolations === false) return slots;
  return getIsolated(slots, !!host.closest('[dir="rtl"]'));
}

/** What the checks need to run the rules of a form. */
export function getRuleInput(
  form: FormController,
  results: Map<string, WarFormResult>,
  isAutomatic: boolean,
): Partial<FormCheck> {
  const { host, values } = form;
  return {
    getRules: (path) => getActiveRules(form, path),
    getRow: (path) => getRowName(form, path),
    rulePaths: Object.keys({ ...host.fields, ...host.registered }),
    // A list, or a priority, needs every failing rule.
    isAll: (path) =>
      hasListOptions(host) ||
      (values.getRule(path)?.validationStrategy ?? host.validationStrategy) ===
        'all',
    locale: getFormLocale(form.host),
    resolve: host.messageResolver,
    missing: host.onMissingMessage,
    getSlots: (path) => getSlots(form, path),
    isAutomatic,
    isFieldDirty: (path) => values.isFieldDirty(path),
    results,
    blocking: host.submitBlockingSeverities,
    notes: {},
    handleValidatorError: (path, error) =>
      void form.emit('form-validator-error', { path, error }),
  };
}

/** Everything one run of checks reads. */
export function createFormCheck(
  form: FormController,
  run: Run,
  schema: WarStandardSchema | undefined,
  results: Map<string, WarFormResult>,
): FormCheck {
  const { host } = form;
  const skipped = host.validateDisabled
    ? form.values.detached
    : new Set([...form.values.detached, ...getDisabledPaths(form)]);
  const check = {
    groups: form.groups,
    paths: run.paths,
    skipped,
    isDisabledChecked: host.validateDisabled === true,
    values: form.getValues(),
    remote: run.skipAsync ? undefined : form.checks.remote,
    isAsyncOnly: run.isAsyncOnly === true,
    validators: {
      ...Object.fromEntries(
        Object.entries(host.validators).map(([name, list]) => [
          name,
          getActiveValidators(form, name, list),
        ]),
      ),
      ...createGroupValidators(form, skipped),
    },
    validate: host.validateValues ?? null,
    formValidators: host.formValidators,
    schema,
    text: form.text,
    messages: host.messages,
    signal: run.abort.signal,
    ...getRuleInput(
      form,
      results,
      run.cause!.reason === 'change' || run.cause!.reason === 'blur',
    ),
  };
  return check;
}

/** What writing a message again reads. */
const createMessageContext = (form: FormController): MessageContext => ({
  locale: getFormLocale(form.host),
  text: form.text,
  messages: form.host.messages,
  resolve: form.host.messageResolver,
  missing: form.host.onMissingMessage,
});

/** True when a path has a validator or built-in rules. */
export const hasRules = (form: FormController, path: string): boolean =>
  Object.hasOwn(form.host.validators, path) ||
  form.checks.remote.getValidators(path).length > 0 ||
  !!form.values.getRule(path)?.rules;

/** When a field is checked; undefined when neither it nor the form says. */
export const getTrigger = (
  form: FormController,
  path: string,
): WarFormValidateOn | undefined =>
  form.values.getRule(path)?.validateOn ??
  getModeTrigger(form, path) ??
  form.host.validateOn ??
  getDisplayTrigger(form);

/** Marks a field touched or not; a touched one is checked when checks run on blur. */
export function setFieldTouched(
  form: FormController,
  name: string,
  isTouched: boolean,
): void {
  const path = parseCanonicalPath(name);
  if (!path) return;
  // Read before the field counts as left: `onTouched` changes with it.
  const trigger = getTrigger(form, path);
  if (isTouched) form.values.touched.add(path);
  else form.values.touched.delete(path);
  form.syncState();
  if (!isTouched) return;
  if (form.host.flushOnBlur !== false) form.checks.debounce.flush(path);
  if (trigger === 'blur') return form.checks.handleBlur(path);
  if (applyClearPolicy(form, 'blur', [path])) form.checks.refresh();
  handleDisplayTouch(form, path);
}

/** What a change of `path` checks again: the field itself only when its trigger says so. */
export function getChangePaths(
  form: FormController,
  path: string,
  checked: ReadonlySet<string>,
  found: Readonly<Record<string, unknown>>,
): Set<string> {
  // A field with declared sources is checked for those alone.
  const isImplicit = (name: string) => !getSources(form, name);
  const paths = new Set(Object.keys(found).filter(isImplicit));
  // Fields that may read this one: the ones already checked.
  for (const name of checked)
    if (isImplicit(name) && hasRules(form, name)) paths.add(name);
  const isAlways = form.host.revalidateDependents === 'always';
  for (const name of getDependents(form, path))
    if (isAlways || checked.has(name) || Object.hasOwn(found, name))
      paths.add(name);
  // The list of a row, and its other rows, read it too.
  for (const name of getListPaths(form, path))
    if (checked.has(name) || form.host.validateOn === 'change') paths.add(name);
  for (const group of getGroupPaths(form, path)) {
    const when =
      form.host.groups![group.slice(GROUP.length)]!.validateOn ??
      form.host.validateOn;
    if (when === 'change' || (when === undefined && checked.has(group)))
      paths.add(group);
    else paths.delete(group);
  }
  const { formValidators, formAsyncValidators, formValidateOn } = form.host;
  if (formValidateOn === 'change' && (formValidators ?? formAsyncValidators))
    paths.add('');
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

/** For a field of a row: which item it is, whatever its index. */
function getRowDetail(form: FormController, path: string) {
  const row = parseRowPath(path);
  if (!row) return {};
  const itemKey = form.values.getRule(row.list)?.itemKey;
  const key = itemKey
    ? getFormPathValue(
        form.values.current,
        `${row.list}[${row.index}].${itemKey}`,
      )
    : form.values.lists.get(row.list)?.now[row.index];
  return { itemKey: key };
}

/** `war-form-field-validated`, for each field a run answered. */
export function emitFieldsValidated(
  form: FormController,
  results: ReadonlyMap<string, WarFormResult>,
  paths: ReadonlySet<string> | undefined,
  errors: WarFormErrors,
  cause: RunCause,
): void {
  const { formValidators, formAsyncValidators } = form.host;
  if ((paths?.has('') ?? true) && (formValidators ?? formAsyncValidators)) {
    const list = errors[''] ?? [];
    form.emit('form-form-validated', { errors: list, valid: !list.length });
  }
  for (const path of paths ?? form.groups.map((group) => group.path)) {
    if (path === '') continue;
    const found = getFieldResults(results, path, errors[path] ?? []);
    const reason = getReason(path, cause);
    const detail = {
      path,
      errors: found,
      valid: !found.length,
      reason,
      ...getRowDetail(form, path),
    };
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

/** Writes the messages again when the language changed. */
export function handleLocaleChange(form: FormController): void {
  const { checks } = form;
  const locale = getFormLocale(form.host);
  const was = checks.locale;
  checks.locale = locale;
  if (was === undefined || was === locale) return;
  const context = createMessageContext(form);
  checks.store.found = updateMessages(
    checks.store.found,
    checks.results,
    context,
  );
  checks.notes.update(context);
  checks.paint();
  form.syncState();
}
