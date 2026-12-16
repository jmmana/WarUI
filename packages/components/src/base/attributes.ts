/**
 * Sets, updates or removes an attribute from a value: `true` writes an empty
 * attribute, a non-empty string writes it, anything else removes it. Writes
 * only when the value changes.
 */
export function setAttributeValue(
  element: Element | null | undefined,
  name: string,
  value: string | boolean | undefined,
): void {
  if (!element) return;
  if (value === true) value = '';
  else if (value === '' || value === false) value = undefined;
  if (value === undefined) element.removeAttribute(name);
  else if (element.getAttribute(name) !== value)
    element.setAttribute(name, value);
}
