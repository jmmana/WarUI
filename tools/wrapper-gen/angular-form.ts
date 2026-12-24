import type { ElementModel } from './model.ts';
import { boundValueTypes, stateBindings, type StateBinding, type ValueSource } from './value-bindings.ts';

/** Tells how the forms API types and clears the value of an element. */
export function getFormTypes(element: ElementModel) {
  const untyped = element.properties.some(
    ({ name, type }) => name === 'value' && type === 'unknown',
  );
  const numeric = element.properties.find(
    ({ name, type }) => name === 'value' && type.includes('number'),
  );
  const list = element.properties.some(
    ({ name, type }) => name === 'value' && type === 'string[]',
  );
  const objectList = element.properties.some(
    ({ name, type }) => name === 'value' && type === 'readonly unknown[]',
  );
  // A value with one named object type (a query, not text) keeps that type in forms.
  const objectType = element.properties.find(
    ({ name, type }) => name === 'value' && /^[A-Z]\w*$/.test(type),
  )?.type;
  const plainFormType = numeric
    ? numeric.type
    : objectList
      ? 'readonly unknown[]'
      : list
        ? 'string[]'
        : 'string';
  const boundType = boundValueTypes[element.tag];
  const formType = boundType ?? objectType ?? plainFormType;
  // When the element's `value` is typed wider than the form type (for example `string | RichTextNode`), the value is narrowed to the form type.
  const valueProperty = element.properties.find(({ name }) => name === 'value');
  const narrowValue =
    !untyped &&
    !!valueProperty &&
    valueProperty.type.replace(/\s*\|\s*undefined/g, '') !== formType;
  // A bound type names its own `null`.
  const writeType = boundType ?? (numeric ? numeric.type : `${formType} | null`);
  const plainFallback = numeric ? '' : list || objectList ? ' ?? []' : " ?? ''";
  // `null` stays `null`: it empties the element, and the first pick is still reported.
  const emptyFallback = boundType ? ' ?? null' : plainFallback;
  const writeFallback = objectType ? ' ?? undefined' : emptyFallback;
  return { untyped, narrowValue, formType, writeType, writeFallback };
}

/** Renders how the change handler of a form wrapper tells the form its `value`. */
export function renderFormChange(element: ElementModel): string {
  const { untyped, narrowValue, formType } = getFormTypes(element);
  const cast = untyped ? ' as string | undefined' : narrowValue ? ` as ${formType} | undefined` : '';
  return `const value = this.control()?.nativeElement.value${cast};
    // Kept too, so a later input change does not write an older value back.
    // The form's own write also raises this event: it is not a change to report.
    if (value !== undefined && !isSameFormValue(value, this.formValue())) {
      this.formValue.set(value);
      this.onChange(value);
    }
    this.formValidity.refresh();`;
}

/**
 * The same for an element whose form value is a state (`checked`), taken from the
 * event: some elements raise it before they commit, and it can be cancelled.
 */
export function renderStateChange(state: StateBinding, formType: string): string {
  return `
    const next = (event as CustomEvent<{ ${state.property}: ${formType} }>).detail.${state.property};
    // Without a form nothing is kept, so the wrapper never takes the state over.
    const isBound = this.formValue() !== undefined && event.target === event.currentTarget;
    if (isBound && !event.defaultPrevented && !isSameFormValue(next, this.formValue())) {
      this.formValue.set(next);
      this.onChange(next);
    }
    this.formValidity.refresh();`;
}

/** The lines that hand a chosen value to the form. */
export function renderValueFeed(sources: readonly ValueSource[], formType: string): string {
  return sources
    .map(({ key, flag }) => {
      const test = flag ? ` && (this.${flag.name}() === true) === ${flag.is}` : '';
      const read = `(event as CustomEvent<{ ${key}: ${formType} }>).detail.${key}`;
      return `
    if (event.target === event.currentTarget && !event.defaultPrevented${test}) {
      const next = ${read};
      if (this.formValue() !== undefined && !isSameFormValue(next, this.formValue())) {
        this.formValue.set(next);
        this.onChange(next);
      }
      this.formValidity.refresh();
    }`;
    })
    .join('');
}

/** Renders the `ControlValueAccessor` members of a form wrapper. */
export function renderFormMembers(element: ElementModel, formType: string, writeType: string): string {
  const state = stateBindings[element.tag];
  return `  private readonly formValue = signal<${formType} | undefined>(undefined);
  private readonly formDisabled = signal(false);
  private onChange: (value: ${formType}) => void = () => undefined;
  protected onTouched: () => void = () => undefined;
  readonly formValidity = createWarFormValidity(
    () => this.control()?.nativeElement,${state?.missing ? `\n    (value) => this.required() === true && ${state.missing},` : ''}
  );

  writeValue(value: ${writeType}): void {
    this.formValue.set(${state ? state.write : `value${getFormTypes(element).writeFallback}`});
    this.formValidity.refresh();
  }

  registerOnChange(callback: (value: ${formType}) => void): void {
    this.onChange = callback;
  }

  registerOnTouched(callback: () => void): void {
    this.onTouched = callback;
  }

  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }`;
}
