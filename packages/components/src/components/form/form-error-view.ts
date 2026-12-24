/** The message next to a field: the field's own error, or a line beside it. */
import type { FormController } from './form-controller.js';
import {
  getErrorContainer,
  renderLineMessages,
  renderLinePlacement,
} from './form-error-place.js';
import { findInnerControl } from '../../find-inner-control.js';
import type { FormField, FormFieldGroup } from './form-fields.js';

import { getFieldLabel } from './form-label.js';
import {
  renderTemplatedLine,
  type WarFormErrorContext,
} from './form-renderers.js';

export { getFieldLabel };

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
  /** Writes other messages in the same line. */
  update?(messages: readonly string[]): void;
  /** Removes the message and puts back what was there. */
  restore(): void;
}

let count = 0;

const getErrorProperty = (
  element: ErrorField,
): (typeof ERROR_PROPERTIES)[number] | undefined =>
  element.localName.includes('-')
    ? ERROR_PROPERTIES.find(
        (name) =>
          name in element &&
          ['string', 'undefined'].includes(typeof element[name]),
      )
    : undefined;

function setOwnError(
  element: ErrorField,
  property: 'error',
  message: string,
): ShownError {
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
  element.setAttribute(
    'aria-describedby',
    described ? `${described} ${id}` : id,
  );
  return () => {
    if (described === null) element.removeAttribute('aria-describedby');
    else element.setAttribute('aria-describedby', described);
    if (invalid === null) element.removeAttribute('aria-invalid');
    else element.setAttribute('aria-invalid', invalid);
  };
}

/** Puts the line beside the field; inside a label it stays out of the name. */
function getLine(
  host: FormController['host'],
  group: FormFieldGroup,
): { line: HTMLElement; isOwn: boolean } {
  const own = [
    ...host.querySelectorAll<HTMLElement>('[data-war-error-for]'),
  ].find((element) => element.dataset['warErrorFor'] === group.path);
  if (own) return { line: own, isOwn: false };
  const line = host.ownerDocument.createElement('span');
  line.setAttribute('data-war-error', '');
  const container = getErrorContainer(host, group.path);
  if (container) container.append(line);
  else renderLinePlacement(host, group, line);
  return { line, isOwn: true };
}

/** What `fieldErrorTemplate` is given. */
const getContext = (
  id: string,
  group: FormFieldGroup,
  messages: readonly string[],
): WarFormErrorContext => ({
  id,
  messages,
  severity: 'error',
  label: getFieldLabel(group),
  focus: () => focusField(group),
});

/** Shows a message at a field. */
export function createShownError(
  host: FormController['host'],
  group: FormFieldGroup,
  messages: readonly string[],
): ShownError {
  const message = messages.join(' ');
  const first = group.elements[0] as ErrorField;
  if (typeof first.setFormError === 'function')
    return setProtocolError(first, message);
  const property = getErrorProperty(first);
  if (property) return setOwnError(first, property as 'error', message);
  const { line, isOwn } = getLine(host, group);
  const previousId = line.id;
  const id = previousId || `war-form-error-${++count}`;
  const render = (next: readonly string[]) => {
    const template = host.fieldErrorTemplate;
    const isTemplated =
      template &&
      renderTemplatedLine(line, template, getContext(id, group, next));
    if (!isTemplated) renderLineMessages(line, next);
  };
  line.id = id;
  render(messages);
  const unmark = group.elements.map((element) => setMarks(element, id));
  return {
    message,
    element: first,
    update(next) {
      this.message = next.join(' ');
      render(next);
    },
    restore() {
      for (const restore of unmark) restore();
      if (isOwn) return line.remove();
      line.textContent = '';
      line.id = previousId;
    },
  };
}

/** Moves focus to a field, reaching the control inside a WarUI element. */
export function focusField(group: FormFieldGroup): void {
  const element =
    group.elements.find((e) => !e.matches(':disabled')) ?? group.elements[0]!;
  const target = element.localName.includes('-')
    ? (findInnerControl(element) ?? element)
    : element;
  target.focus();
  if (
    target.ownerDocument.activeElement !== element &&
    !element.contains(target)
  )
    element.focus();
  element.scrollIntoView?.({ block: 'nearest' });
}
