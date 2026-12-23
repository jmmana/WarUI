/** Writes the formatted text back into a field the user typed in. */
import type { FormController } from './form-controller.js';
import { getFieldValue, type FormFieldGroup } from './form-fields.js';
import { getFormPathValue } from './form-path.js';

/** Formats again while typing; the caret keeps its distance from the end. */
export function renderFormatted(
  form: FormController,
  group: FormFieldGroup,
): void {
  const input = group.elements[0] as unknown as HTMLInputElement;
  const { values } = form;
  const end = String(input.value).length - (input.selectionEnd ?? 0);
  values.write(group, getFormPathValue(values.current, group.path));
  const at = String(input.value).length - end;
  if (typeof input.selectionEnd === 'number') input.setSelectionRange(at, at);
}

/** On leaving a field with `format`; unreadable text stays as typed. */
export function renderFormattedOnBlur(
  form: FormController,
  group: FormFieldGroup,
): void {
  const { values } = form;
  if (!values.getRule(group.path)?.format || values.read(group).isFailed)
    return;
  values.write(group, getFormPathValue(values.current, group.path));
}

/** The text of this field could not be parsed. */
export const UNREAD = Symbol('unread');

/** The value of a field the user changed; flags the field when unreadable. */
export function getTypedValue(
  form: FormController,
  group: FormFieldGroup,
): unknown {
  const { value, isFailed } = form.values.read(group);
  const rule = form.values.getRule(group.path);
  if (!rule?.parse) return value;
  const message = rule.parseMessage ?? form.text('formParseError');
  form.checks.setParseError(group.path, isFailed ? message : undefined);
  return isFailed ? UNREAD : value;
}

/** What the field shows; the formatted value for a path with no field. */
export function getDisplayValue(form: FormController, path: string): unknown {
  const group = form.groups.find((other) => other.path === path);
  if (group) return getFieldValue(group);
  const value = getFormPathValue(form.values.current, path);
  return form.values.getRule(path)?.format?.(value) ?? value;
}
