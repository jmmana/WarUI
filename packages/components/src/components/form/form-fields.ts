/** Finds the fields inside a war-form and reads and writes their values. */
import { devWarn } from '../../base/dev-warn.js';
import { formatLocalDate } from './form-coerce.js';
import type { WarFormFieldOptions } from './form-option-types.js';
import { parseCanonicalPath } from './form-path.js';

/** A native control or a WarUI (or other form-associated) element. */
export type FormField = HTMLElement & {
  name?: unknown;
  type?: unknown;
  value?: unknown;
  checked?: unknown;
  multiple?: boolean;
  files?: FileList | null;
  options?: HTMLOptionsCollection;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  validity?: Partial<ValidityState>;
  validationMessage?: unknown;
  updateComplete?: Promise<unknown>;
};

/** One value of the form and the elements that edit it. */
export interface FormFieldGroup {
  path: string;
  elements: FormField[];
}

const NATIVE = new Set(['INPUT', 'SELECT', 'TEXTAREA']);
const NOT_FIELDS = new Set(['button', 'submit', 'reset', 'image']);
const NOT_FIELD_TAGS =
  /^(war-form|war-button|war-icon-button|war-fieldset|slot)$|-button$/;

const getFieldName = (element: FormField): string =>
  typeof element.name === 'string' && element.name
    ? element.name
    : (element.getAttribute('name') ?? '');

/** True when the element is a custom element that has not been defined yet. */
export function isUndefinedElement(element: Element): boolean {
  return (
    element.localName.includes('-') && !customElements.get(element.localName)
  );
}

/** True when the element holds a form value. */
function isFieldElement(element: FormField): boolean {
  if (NATIVE.has(element.tagName))
    return (
      !NOT_FIELDS.has(String(element.type)) && getFieldName(element) !== ''
    );
  if (
    !element.localName.includes('-') ||
    NOT_FIELD_TAGS.test(element.localName)
  )
    return false;
  if (!getFieldName(element)) return false;
  return (
    isUndefinedElement(element) || 'value' in element || 'checked' in element
  );
}

const warned = new WeakSet<Element>();

/** A named custom element that shows no value cannot be bound: say why. */
function emitUnreadableWarning(element: FormField, name: string): void {
  if (!name || warned.has(element) || !element.localName.includes('-')) return;
  if (NOT_FIELD_TAGS.test(element.localName) || isUndefinedElement(element))
    return;
  warned.add(element);
  devWarn(
    'war-form',
    `"${name}" shows no value. A closed shadow root without form association cannot be read; set valueProperty.`,
  );
}

/**
 * The named fields under `host`, grouped by path, in document order. Fields of
 * a nested war-form, and controls inside another field, are not included.
 */
export function getFormFields(
  host: HTMLElement,
  outer: Iterable<FormField> = [],
  getValueProperty: (path: string) => string | undefined = () => undefined,
): FormFieldGroup[] {
  const groups = new Map<string, FormField[]>();
  const taken = new Set<Element>();
  const { pathEscapeChar } = host as { pathEscapeChar?: string };
  const add = (element: FormField): void => {
    const name = getFieldName(element);
    const path = parseCanonicalPath(
      pathEscapeChar ? name.replaceAll(pathEscapeChar, '\\') : name,
    );
    if (!path) return;
    if (!isFieldElement(element) && !getValueProperty(path))
      return emitUnreadableWarning(element, name);
    taken.add(element);
    const group = groups.get(path);
    if (group) group.push(element);
    else groups.set(path, [element]);
  };
  for (const element of host.querySelectorAll<FormField>('*')) {
    if (element.closest(host.localName) !== host) continue;
    let parent = element.parentElement;
    while (parent && parent !== host && !taken.has(parent))
      parent = parent.parentElement;
    if (parent && parent !== host) continue;
    add(element);
  }
  // Bound by `register().ref` from inside a shadow root.
  for (const element of outer) if (element.isConnected) add(element);
  return [...groups].map(([path, elements]) => ({ path, elements }));
}

/** Every native input has `checked`, so only its type counts there. */
const isToggle = (element: FormField): boolean =>
  NATIVE.has(element.tagName)
    ? element.type === 'checkbox'
    : typeof element.checked === 'boolean';

const isRadio = (element: FormField): boolean => element.type === 'radio';

/** The value a ticked box stands for. */
const toggleValue = (element: FormField): unknown =>
  element.value === undefined || element.value === '' ? 'on' : element.value;

const isList = (group: FormFieldGroup): boolean =>
  group.elements.length > 1 || getFieldName(group.elements[0]!).endsWith('[]');

/** A file written by code to a control that cannot show it. */
const files = new WeakMap<FormField, Blob>();

function getNativeValue(element: FormField): unknown {
  if (element.type === 'file') return element.files;
  if (element.tagName === 'SELECT' && element.multiple)
    return [...element.options!]
      .filter((o) => o.selected && !o.matches(':disabled'))
      .map((o) => o.value);
  if (element.value !== '') files.delete(element);
  return files.get(element) ?? element.value;
}

/** True for boxes and radios, which share a path by design. */
export const isToggleOrRadio = (element: FormField): boolean =>
  isToggle(element) || isRadio(element);

/** Mirrored inputs hold one value: it is read from the one that changed. */
export function getSourceGroup(
  group: FormFieldGroup,
  source: Element | undefined,
): FormFieldGroup {
  const first = group.elements[0] as FormField;
  if (group.elements.length < 2 || isToggleOrRadio(first)) return group;
  const changed = group.elements.find((element) => element === source);
  return changed ? { path: group.path, elements: [changed] } : group;
}

/** Why the elements of a path do not belong together; undefined when they do. */
export function getSharedProblem(
  group: FormFieldGroup,
  isShared: boolean,
): string | undefined {
  if (group.elements.length < 2) return undefined;
  if (!isShared) return `"${group.path}" is bound more than once.`;
  const kinds = new Set(
    group.elements.map((element) =>
      isRadio(element) || isToggle(element) || element.type === 'file'
        ? String(element.type)
        : 'value',
    ),
  );
  return kinds.size > 1
    ? `"${group.path}" mixes control types: ${[...kinds].join(', ')}.`
    : undefined;
}

/**
 * The value of a group: radios give one value, several boxes give a list.
 * `checkboxMode` decides for boxes; `value` is what a box without one means.
 */
export function getFieldValue(
  group: FormFieldGroup,
  rule?: WarFormFieldOptions,
): unknown {
  const first = group.elements[0]!;
  if (rule?.valueProperty)
    return (first as unknown as Record<string, unknown>)[rule.valueProperty];
  if (isRadio(first))
    return group.elements.find((e) => e.checked === true)?.value ?? null;
  if (isToggle(first)) {
    const mode = rule?.checkboxMode;
    if (mode === 'boolean' || (mode !== 'array' && !isList(group)))
      return first.checked === true;
    return group.elements
      .filter((e) => e.checked === true)
      .map((e) => rule?.value ?? toggleValue(e));
  }
  if (NATIVE.has(first.tagName)) return getNativeValue(first);
  return Array.isArray(first.value)
    ? [...(first.value as unknown[])]
    : first.value;
}

const formatText = (value: unknown): string =>
  typeof value === 'string' ||
  typeof value === 'number' ||
  typeof value === 'boolean'
    ? String(value)
    : '';

function setNativeValue(element: FormField, value: unknown): void {
  if (element.type === 'file') {
    // Browsers only allow emptying a file input.
    if (!(value as { length?: number } | null)?.length) element.value = '';
    return;
  }
  if (element.tagName === 'SELECT' && element.multiple) {
    const chosen = new Set(Array.isArray(value) ? value.map(formatText) : []);
    for (const option of element.options!)
      option.selected = chosen.has(option.value);
    return;
  }
  if (value instanceof Blob) files.set(element, value);
  else files.delete(element);
  if (Number.isNaN(value)) return;
  const text =
    value instanceof Date ? formatLocalDate(value) : formatText(value);
  if (element.value !== text) element.value = text;
}

interface TextBoxLike {
  controlled?: boolean;
  setValue: (value: string) => void;
}

/** True for a war-text-box that was never given a `value`. */
const isUncontrolledTextBox = (element: Element): boolean => {
  const box = globalThis.customElements?.get('war-text-box');
  return (
    !!box &&
    element instanceof box &&
    (element as unknown as TextBoxLike).controlled === false
  );
};

/** Shows a value in the elements of a group. */
export function setFieldValue(
  group: FormFieldGroup,
  value: unknown,
  rule?: WarFormFieldOptions,
): void {
  const first = group.elements[0]!;
  if (rule?.valueProperty) {
    for (const element of group.elements)
      (element as unknown as Record<string, unknown>)[rule.valueProperty] =
        value;
  } else if (isRadio(first)) {
    for (const e of group.elements)
      e.checked = formatText(e.value) === formatText(value);
  } else if (isToggle(first)) {
    const chosen = Array.isArray(value) ? value.map(formatText) : undefined;
    for (const e of group.elements)
      e.checked = chosen
        ? chosen.includes(formatText(rule?.value ?? toggleValue(e)))
        : value === true;
  } else if (NATIVE.has(first.tagName)) {
    for (const e of group.elements) setNativeValue(e, value);
  } else {
    try {
      if (isUncontrolledTextBox(first))
        // Its `value` setter is for hosts that own the value, and warns here.
        (first as unknown as TextBoxLike).setValue(formatText(value));
      else
        first.value = Array.isArray(value) ? [...(value as unknown[])] : value;
    } catch {
      // Some fields only report their value (a file list, for example).
    }
  }
}
