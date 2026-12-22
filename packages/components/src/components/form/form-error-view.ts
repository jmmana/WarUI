/** The message next to a field: the field's own error, or a line beside it. */
import { findInnerControl } from '../../find-inner-control.js';
import type { FormField, FormFieldGroup } from './form-fields.js';

/** The properties WarUI fields show a message with, most specific first. */
const ERROR_PROPERTIES = ['errorMessage', 'errorText', 'error'] as const;

type ErrorField = FormField & {
  errorText?: unknown;
  errorMessage?: unknown;
  error?: unknown;
  /** Field protocol: show this message instead of the field's own; '' restores. */
  setFormError?: (message: string) => void;
};

export interface ShownError {
  message: string;
  element: Element;
  /** Removes the message and puts back what was there. */
  restore(): void;
}

let count = 0;

const getErrorProperty = (element: ErrorField): (typeof ERROR_PROPERTIES)[number] | undefined =>
  element.localName.includes('-')
    ? ERROR_PROPERTIES.find(
        (name) => name in element && ['string', 'undefined'].includes(typeof element[name]),
      )
    : undefined;

function setOwnError(element: ErrorField, property: 'error', message: string): ShownError {
  const previous = element[property];
  // Only the message: forcing `invalid` makes some fields add their own too.
  element[property] = message;
  return {
    message,
    element,
    restore() {
      element[property] = previous;
    },
  };
}

function setProtocolError(element: ErrorField, message: string): ShownError {
  element.setFormError!(message);
  return { message, element, restore: () => element.setFormError!('') };
}

/** Sets attributes and returns the function that puts the old ones back. */
function setMarks(element: Element, id: string): () => void {
  const described = element.getAttribute('aria-describedby');
  const invalid = element.getAttribute('aria-invalid');
  element.setAttribute('aria-invalid', 'true');
  element.setAttribute('aria-describedby', described ? `${described} ${id}` : id);
  return () => {
    if (described === null) element.removeAttribute('aria-describedby');
    else element.setAttribute('aria-describedby', described);
    if (invalid === null) element.removeAttribute('aria-invalid');
    else element.setAttribute('aria-invalid', invalid);
  };
}

/** Puts the line beside the field; inside a label it stays out of the name. */
function applyLinePlacement(group: FormFieldGroup, line: HTMLElement): void {
  const element = group.elements[group.elements.length - 1]!;
  const set = group.elements.length > 1 ? element.closest('fieldset') : null;
  if (set) return void set.append(line);
  const label = element.closest('label');
  if (!label) return void element.after(line);
  if (group.elements.length > 1) return void label.after(line);
  line.setAttribute('aria-hidden', 'true');
  label.append(line);
}

/** A `data-war-error-for` element of the page, or a new line beside the field. */
function getLine(
  host: HTMLElement,
  group: FormFieldGroup,
): { line: HTMLElement; isOwn: boolean } {
  const own = [...host.querySelectorAll<HTMLElement>('[data-war-error-for]')].find(
    (element) => element.dataset['warErrorFor'] === group.path,
  );
  if (own) return { line: own, isOwn: false };
  const line = host.ownerDocument.createElement('span');
  line.setAttribute('data-war-error', '');
  applyLinePlacement(group, line);
  return { line, isOwn: true };
}

/** Shows a message at a field. */
export function createShownError(
  host: HTMLElement,
  group: FormFieldGroup,
  message: string,
): ShownError {
  const first = group.elements[0] as ErrorField;
  if (typeof first.setFormError === 'function') return setProtocolError(first, message);
  const property = getErrorProperty(first);
  if (property) return setOwnError(first, property as 'error', message);
  const { line, isOwn } = getLine(host, group);
  const previousId = line.id;
  line.id ||= `war-form-error-${++count}`;
  line.textContent = message;
  const unmark = group.elements.map((element) => setMarks(element, line.id));
  return {
    message,
    element: first,
    restore() {
      for (const restore of unmark) restore();
      if (isOwn) return line.remove();
      line.textContent = '';
      line.id = previousId;
    },
  };
}

/** What the user calls a field. */
export function getFieldLabel(group: FormFieldGroup): string {
  const first = group.elements[0] as FormField & { label?: unknown; labels?: NodeList | null };
  const legend =
    group.elements.length > 1
      ? first.closest('fieldset')?.querySelector(':scope > legend')
      : null;
  const label = legend ?? (first.labels?.[0] as Element | undefined);
  let text = '';
  if (label) {
    const copy = label.cloneNode(true) as Element;
    for (const extra of copy.querySelectorAll('[data-war-error], select, textarea'))
      extra.remove();
    text = copy.textContent ?? '';
  }
  text ||= typeof first.label === 'string' ? first.label : '';
  text ||= first.getAttribute('label') ?? first.getAttribute('aria-label') ?? group.path;
  return text.replace(/\s+/g, ' ').replace(/[\s*:]+$/, '').trim();
}

/** Moves focus to a field, reaching the control inside a WarUI element. */
export function focusField(group: FormFieldGroup): void {
  const element = group.elements.find((e) => !e.matches(':disabled')) ?? group.elements[0]!;
  const target = element.localName.includes('-')
    ? (findInnerControl(element) ?? element)
    : element;
  target.focus();
  if (target.ownerDocument.activeElement !== element && !element.contains(target))
    element.focus();
  element.scrollIntoView?.({ block: 'nearest' });
}
