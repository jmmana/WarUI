/** What a field is called on the page. */
import type { FormField, FormFieldGroup } from './form-fields.js';

/** What the user calls a field. */
export function getFieldLabel(group: FormFieldGroup): string {
  const first = group.elements[0] as FormField & {
    label?: unknown;
    labels?: NodeList | null;
  };
  const legend =
    group.elements.length > 1
      ? first.closest('fieldset')?.querySelector(':scope > legend')
      : null;
  const label = legend ?? (first.labels?.[0] as Element | undefined);
  let text = '';
  if (label) {
    const copy = label.cloneNode(true) as Element;
    for (const extra of copy.querySelectorAll(
      '[data-war-error], select, textarea',
    ))
      extra.remove();
    text = copy.textContent ?? '';
  }
  text ||= typeof first.label === 'string' ? first.label : '';
  text ||=
    first.getAttribute('label') ??
    first.getAttribute('aria-label') ??
    group.path;
  return text
    .replace(/\s+/g, ' ')
    .replace(/[\s*:]+$/, '')
    .trim();
}
