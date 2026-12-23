/** Writes the formatted text back into a field the user typed in. */
import type { FormController } from './form-controller.js';
import { getFieldValue, type FormFieldGroup } from './form-fields.js';
import { getFormPathValue } from './form-path.js';

/** Formats again while typing; the caret keeps the characters before it. */
export function renderFormatted(
  form: FormController,
  group: FormFieldGroup,
): void {
  const input = group.elements[0] as unknown as HTMLInputElement;
  const { values } = form;
  const rule = values.getRule(group.path);
  const caret = input.selectionEnd;
  const before = computeSignificantCount(
    String(input.value).slice(0, caret ?? 0),
  );
  values.write(group, getFormPathValue(values.current, group.path));
  if (typeof caret !== 'number' || rule?.preserveCaret === false) return;
  const text = String(input.value);
  let at = 0;
  for (let left = before; left > 0 && at < text.length; at++)
    if (computeSignificantCount(text[at]!)) left--;
  input.setSelectionRange(at, at);
}

/** Letters and digits: what formatting adds around them does not move the caret. */
const computeSignificantCount = (text: string): number =>
  text.match(/[\p{L}\p{N}]/gu)?.length ?? 0;

/** On leaving a field with `format`; unreadable text stays as typed. */
export function renderFormattedOnBlur(
  form: FormController,
  group: FormFieldGroup,
): void {
  const { values } = form;
  const rule = values.getRule(group.path);
  if (!rule?.format || rule.formatOn === 'never') return;
  if (values.read(group).isFailed) return;
  values.write(group, getFormPathValue(values.current, group.path));
}

/** The text of this field could not be parsed. */
export const UNREAD = Symbol('unread');

/** The value of a field the user changed; flags the field when unreadable. */
export function getTypedValue(
  form: FormController,
  group: FormFieldGroup,
): unknown {
  const { value, isFailed, isInvalid } = form.values.read(group);
  const rule = form.values.getRule(group.path);
  const isChecked = rule?.parse || rule?.valueAsNumber || rule?.valueAsDate;
  if (!isChecked) return value;
  const message = rule.parseMessage ?? form.text('formParseError');
  const isWrong = isFailed || isInvalid;
  form.checks.setParseError(group.path, isWrong ? message : undefined);
  return isFailed ? UNREAD : value;
}

/** What the field shows; the formatted value for a path with no field. */
export function getDisplayValue(form: FormController, path: string): unknown {
  const group = form.groups.find((other) => other.path === path);
  if (group) return getFieldValue(group, form.values.getRule(path));
  const value = getFormPathValue(form.values.current, path);
  return form.values.getRule(path)?.format?.(value) ?? value;
}
