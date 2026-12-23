/** Disabled and read-only fields: on the elements, in checks and in what is sent. */
import type { FormController } from './form-controller.js';
import { createFormCopy } from './form-data.js';
import type { FormFieldGroup } from './form-fields.js';
import { applyPathRemoval } from './form-path.js';
import type { WarFormValues } from './form-types.js';

const set = new WeakMap<Element, Set<string>>();

/** Sets or takes back an attribute this set itself, leaving the page's own. */
export function setMark(element: Element, name: string, isOn: boolean): void {
  let own = set.get(element);
  if (!own) set.set(element, (own = new Set()));
  if (isOn && !element.hasAttribute(name)) {
    element.setAttribute(name, name.startsWith('aria') ? 'true' : '');
    own.add(name);
  } else if (!isOn && own.delete(name)) element.removeAttribute(name);
}

/** Puts `disabled` and `readOnly` of the rules on the elements. */
export function renderAccess(
  form: FormController,
  group: FormFieldGroup,
): void {
  const rule = form.values.getRule(group.path);
  for (const element of group.elements) {
    const isCustom = element.localName.includes('-');
    setMark(element, 'disabled', rule?.disabled === true);
    setMark(element, 'readonly', rule?.readOnly === true);
    setMark(element, 'aria-disabled', isCustom && rule?.disabled === true);
  }
}

/** True when the field is disabled by its rule, itself or a fieldset. */
function isDisabled(form: FormController, group: FormFieldGroup): boolean {
  return (
    form.values.getRule(group.path)?.disabled === true ||
    group.elements.every((element) => element.matches(':disabled'))
  );
}

/** The paths of the disabled fields. */
export function getDisabledPaths(form: FormController): string[] {
  return form.groups
    .filter((group) => isDisabled(form, group))
    .map((group) => group.path);
}

/** What a submit sends: without the disabled fields, unless `submitDisabled`. */
export function getSubmitValues(form: FormController): WarFormValues {
  const values = createFormCopy(form.values.current);
  if (!form.host.submitDisabled)
    for (const path of getDisabledPaths(form)) applyPathRemoval(values, path);
  return values;
}
