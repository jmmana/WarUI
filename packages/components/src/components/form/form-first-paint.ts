/** First load: native fields show their starting value before the form code arrives. */
import type { WarForm } from './war-form.js';

/** Writes `initialValues` into the native fields that are already there. */
export function renderStartValues(form: WarForm): void {
  if (typeof form.initialValues !== 'object') return;
  for (const field of form.querySelectorAll<HTMLInputElement>(
    'input[name],select[name],textarea[name]',
  )) {
    const value = form.getValue(field.name);
    if (value === undefined || field.type === 'file') continue;
    if (field.type === 'checkbox')
      field.checked = Array.isArray(value)
        ? value.includes(field.value)
        : value === true;
    else if (field.type === 'radio') field.checked = field.value === value;
    else if (typeof value === 'string' || typeof value === 'number')
      field.value = String(value);
  }
}
