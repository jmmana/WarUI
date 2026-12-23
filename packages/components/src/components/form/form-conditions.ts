/**
 * `when`: rules and validators that are on only while the form says so. The
 * predicates are run again at every change, so they need no list of sources.
 */
import type { FormController } from './form-controller.js';
import { getFormPathValue, parseCanonicalPath } from './form-path.js';
import { renderRuleMarks } from './form-rule-marks.js';
import type { WarFormCondition, WarFormRules } from './form-rule-types.js';

interface Conditional {
  when?: WarFormCondition;
}

const getCondition = (item: unknown): WarFormCondition | undefined =>
  item && (typeof item === 'object' || typeof item === 'function')
    ? (item as Conditional).when
    : undefined;

const thrown = new WeakSet<WarFormCondition>();

/** One that throws leaves its rule on: a broken predicate never lets a value pass. */
function isActive(form: FormController, path: string, item: unknown): boolean {
  const when = getCondition(item);
  if (!when) return true;
  const values = form.getValues();
  try {
    return !!when({
      values,
      path,
      getValue: (name) =>
        getFormPathValue(values, parseCanonicalPath(name) ?? name),
    });
  } catch (error) {
    if (!thrown.has(when)) {
      thrown.add(when);
      void form.emit('form-validator-error', { path, error });
    }
    return true;
  }
}

/** The rules of a path that are on now. */
export function getActiveRules(
  form: FormController,
  path: string,
): WarFormRules | undefined {
  const rules = form.values.getRule(path)?.rules;
  if (!rules || !Object.values(rules).some(getCondition)) return rules;
  return Object.fromEntries(
    Object.entries(rules).filter(([, rule]) => isActive(form, path, rule)),
  );
}

/** The validators of a path that are on now. */
export function getActiveValidators<T>(
  form: FormController,
  path: string,
  validators: T | readonly T[] | undefined,
): T[] {
  return [validators ?? []]
    .flat()
    .filter((one) => isActive(form, path, one)) as T[];
}

/** Every validator and rule of a path, conditional or not. */
function getItems(form: FormController, path: string): unknown[] {
  const { host, values } = form;
  return [
    ...(Object.values(values.getRule(path)?.rules ?? {}) as unknown[]),
    ...[host.validators[path] ?? []].flat(),
    ...[host.asyncValidators?.[path] ?? []].flat(),
    ...(values.getRule(path)?.asyncValidators ?? []),
  ];
}

const last = new WeakMap<FormController, Map<string, string>>();

/** The paths whose rules went on or off since this was last asked. */
function getSwitchedPaths(form: FormController): string[] {
  const { host } = form;
  let seen = last.get(form);
  if (!seen) last.set(form, (seen = new Map<string, string>()));
  const paths = Object.keys({
    ...host.validators,
    ...host.asyncValidators,
    ...host.fields,
    ...host.registered,
  });
  return paths.filter((path) => {
    const items = getItems(form, path);
    if (!items.some(getCondition)) return false;
    const now = items.map((one) => +isActive(form, path, one)).join('');
    const was = seen.get(path);
    seen.set(path, now);
    // At first nothing is known of what was drawn: draw again.
    return was !== now;
  });
}

/**
 * Draws the marks of what went on or off, cancels its async checks and, where
 * the path was checked, checks it again.
 */
export async function renderSwitched(form: FormController): Promise<void> {
  const paths = getSwitchedPaths(form);
  if (!paths.length) return;
  form.checks.remote.cancel(paths);
  const groups = form.groups.filter((group) => paths.includes(group.path));
  for (const group of groups) renderRuleMarks(form, group);
  const again = new Set(paths.filter((path) => form.checks.checked.has(path)));
  if (!again.size) return;
  // A WarUI field answers for its validity after it has drawn the mark.
  const elements = groups.flatMap((group) => group.elements);
  await Promise.all(elements.map((one) => Promise.resolve(one.updateComplete)));
  await form.checks.run(again, { reason: 'change' });
}
