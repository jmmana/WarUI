/**
 * Groups of fields checked together. A group keeps its messages under the path
 * `@name`, so it goes through the same checks as a field.
 */
import type { FormController } from './form-controller.js';
import { getFormPathValue, parseCanonicalPath } from './form-path.js';
import type { WarFormAsyncValidator } from './form-async-types.js';
import type {
  WarFormValidateOn,
  WarFormValidator,
  WarFormValidatorContext,
} from './form-types.js';

export interface WarFormGroupOptions {
  /** Member paths; those inside `<fieldset data-war-group="name">` if absent. */
  fields?: readonly string[];
  /** Child groups: their members belong to this one too. */
  groups?: readonly string[];
  /** Each gets the member values by path, and answers like a field validator. */
  validators?: readonly WarFormValidator[];
  asyncValidators?: readonly WarFormAsyncValidator[];
  /** When the group is checked; `validateOn` of the form when absent. */
  validateOn?: WarFormValidateOn;
  /** Marks the members invalid too while the group has an error. */
  markMembers?: boolean;
}

export interface WarFormGroupState {
  errors: readonly string[];
  /** False while the group, a member or a child group has an error. */
  valid: boolean;
  pending: boolean;
}

export const GROUP = '@';

/** The fieldset of a group, when the page has one. */
export const getFieldset = (
  form: FormController,
  name: string,
): HTMLElement | null =>
  form.host.querySelector(`[data-war-group="${CSS.escape(name)}"]`);

/** Every member of a group and of its child groups. */
export function getMembers(
  form: FormController,
  name: string,
  seen = new Set<string>(),
): string[] {
  const options = form.host.groups?.[name];
  if (!options || seen.has(name)) return [];
  seen.add(name);
  const fieldset = options.fields ? null : getFieldset(form, name);
  const own =
    options.fields?.map((path) => parseCanonicalPath(path) ?? path) ??
    form.groups
      .filter((group) => fieldset?.contains(group.elements[0]!))
      .map((group) => group.path);
  const below = (options.groups ?? []).flatMap((child) =>
    getMembers(form, child, seen),
  );
  return [...new Set([...own, ...below])];
}

/** The groups a path belongs to, as error paths. */
export const getGroupPaths = (form: FormController, path: string): string[] =>
  Object.keys(form.host.groups ?? {})
    .filter((name) => getMembers(form, name).includes(path))
    .map((name) => GROUP + name);

const getValues = (
  form: FormController,
  name: string,
  context: WarFormValidatorContext,
): Record<string, unknown> =>
  Object.fromEntries(
    getMembers(form, name).map((path) => [
      path,
      getFormPathValue(context.values, path),
    ]),
  );

/** The validators of each group by its path; one with no live member says nothing. */
export function createGroupValidators(
  form: FormController,
  skipped: ReadonlySet<string>,
): Record<string, WarFormValidator[]> {
  return Object.fromEntries(
    Object.entries(form.host.groups ?? {}).map(([name, { validators }]) => [
      GROUP + name,
      (validators ?? []).map(
        (validate): WarFormValidator =>
          (_value, context) => {
            const members = getMembers(form, name);
            if (members.every((path) => skipped.has(path))) return null;
            return validate(getValues(form, name, context), context);
          },
      ),
    ]),
  );
}

/** The async validators of a group path, given the member values. */
export function getGroupAsyncValidators(
  form: FormController,
  path: string,
): WarFormAsyncValidator[] {
  const name = path.slice(GROUP.length);
  return (form.host.groups?.[name]?.asyncValidators ?? []).map(
    (validate) => (_value, context, signal) =>
      validate(getValues(form, name, context), context, signal),
  );
}

/** What the checks say of one group now. */
export function getGroupState(
  form: FormController,
  name: string,
): WarFormGroupState {
  const { errors, remote } = form.checks;
  const options = form.host.groups?.[name];
  const own = errors[GROUP + name] ?? [];
  const isValid =
    !own.length &&
    getMembers(form, name).every((path) => !Object.hasOwn(errors, path)) &&
    (options?.groups ?? []).every((child) => getGroupState(form, child).valid);
  return {
    errors: own,
    valid: isValid,
    pending: remote.isPending(GROUP + name),
  };
}
