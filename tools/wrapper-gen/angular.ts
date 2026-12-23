import {
  nativeTypeImport,
  publicTypeImport,
  type ElementModel,
} from './model.ts';
import { isOwnStateEvent, SYNC_PROP_IMPORT } from './own-state.ts';

/**
 * The masonry's imperative API on the Angular component. Two element methods
 * share a name with an output (layout, reorder), so those two are runLayout and
 * moveItem here.
 */
const masonryMethods = `
  private api(): import('@warlockcode/warui').WarMasonry | undefined {
    return this.control()?.nativeElement as unknown as
      | import('@warlockcode/warui').WarMasonry
      | undefined;
  }

  runLayout(): void {
    this.api()?.layout();
  }

  invalidate(): void {
    this.api()?.invalidate();
  }

  appendItems(items: WarMasonryItemData[]): void {
    this.api()?.appendItems(items);
  }

  prependItems(items: WarMasonryItemData[]): void {
    this.api()?.prependItems(items);
  }

  removeItem(key: string | number): void {
    this.api()?.removeItem(key);
  }

  updateItem(key: string | number, patch: Partial<WarMasonryItemData>): void {
    this.api()?.updateItem(key, patch);
  }

  moveItem(from: number, to: number): boolean {
    return this.api()?.reorder(from, to) ?? false;
  }

  getItemGeometry(key: string | number) {
    return this.api()?.getItemGeometry(key);
  }

  getColumnHeights(): number[] {
    return this.api()?.getColumnHeights() ?? [];
  }
`;

/** Tells how the forms API types and clears the value of an element. */
function getFormTypes(element: ElementModel) {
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
  const formType = objectType ?? plainFormType;
  // When the element's `value` is typed wider than the form type (for example `string | RichTextNode`), the value is narrowed to the form type.
  const valueProperty = element.properties.find(({ name }) => name === 'value');
  const narrowValue =
    !untyped &&
    !!valueProperty &&
    valueProperty.type.replace(/\s*\|\s*undefined/g, '') !== formType;
  const writeType = numeric ? numeric.type : `${formType} | null`;
  const plainFallback = numeric ? '' : list || objectList ? ' ?? []' : " ?? ''";
  const writeFallback = objectType ? ' ?? undefined' : plainFallback;
  return { untyped, narrowValue, formType, writeType, writeFallback };
}

// Where the user changes a toggle, `value` is only what gets submitted: an
// unchanged `value` says nothing there, so every change is reported.
function isValueUserChanged(element: ElementModel): boolean {
  return !element.properties.some(({ name }) =>
    ['checked', 'pressed', 'indeterminate'].includes(name),
  );
}

/** Renders how the change handler of a form wrapper tells the form. */
function renderFormChange(element: ElementModel): string {
  const { untyped, narrowValue, formType } = getFormTypes(element);
  const cast = untyped ? ' as string | undefined' : narrowValue ? ` as ${formType} | undefined` : '';
  const isGuarded = isValueUserChanged(element);
  const note = isGuarded
    ? "\n    // The form's own write also raises this event: it is not a change to report."
    : '';
  const guard = isGuarded ? ' && !isSameFormValue(value, this.formValue())' : '';
  return `const value = this.control()?.nativeElement.value${cast};
    // Kept too, so a later input change does not write an older value back.${note}
    if (value !== undefined${guard}) {
      this.formValue.set(value);
      this.onChange(value);
    }
    this.formValidity.refresh();`;
}

export function renderAngular(element: ElementModel): string {
  const model = element.model;
  const isForm = element.formAssociated || model?.property === 'value';
  const { untyped, narrowValue, formType, writeType, writeFallback } = getFormTypes(element);
  const modelType = model?.event === 'war-open-change' ? 'boolean' : formType;
  // A bare `required` attribute arrives as '', which the element would read as off.
  const hasBareRequired =
    isForm && element.properties.some(({ name, type }) => name === 'required' && type === 'boolean');
  const inputs = element.properties
    .map(({ name, type }) =>
      hasBareRequired && name === 'required'
        ? `  readonly required = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });`
        : `  readonly ${name} = input<${type}>();`,
    )
    .join('\n');
  const fields = element.properties.map(
    ({ name, type }) => `  ${name}?: ${type};`,
  );
  if (isForm && !element.properties.some(({ name }) => name === 'disabled'))
    fields.push('  disabled?: boolean;');
  const outputs = element.events.map(({ name, callback, type }) => {
    const base = callback.charAt(2).toLowerCase() + callback.slice(3);
    // An event never shadows an input of the same name.
    // `<property>Change` is reserved for the two-way binding.
    const output =
      element.properties.some((property) => property.name === base) ||
      base === `${model?.property}Change`
        ? `${base}Event`
        : base;
    return { name, callback, output, type };
  });
  const bindings = element.events
    .map(({ name, callback }) => `(${name})="handle${callback}($event)"`)
    .join(' ');
  const projections = element.slots
    .map((slot) =>
      slot
        ? `<ng-content select="[slot='${slot}']"></ng-content>`
        : '<ng-content></ng-content>',
    )
    .join('\n    ');
  const assignments = element.properties.map(({ name }) => {
    const fallback = isForm && name === 'value' ? ' ?? this.formValue()' : '';
    const disabled =
      isForm && name === 'disabled' ? ' || this.formDisabled()' : '';
    const localName = name === 'for' ? 'forTarget' : name;
    return `    syncProp(control, '${name}', this.${name}()${fallback}${disabled});`;
  });
  if (isForm && !element.properties.some(({ name }) => name === 'disabled')) {
    assignments.push(
      element.formAssociated
        ? '    control.disabled = this.formDisabled();'
        : '    control.inert = this.formDisabled();',
    );
  }
  const handlers = outputs
    .map(
      ({
        name,
        callback,
        output,
        type,
      }) => `  protected handle${callback}(event: Event): void {${isOwnStateEvent(name) ? '\n    if (event.target !== event.currentTarget) return;' : ''}
    const customEvent = event as ${type};
    ${element.formAssociated && callback === 'onChange' ? renderFormChange(element) : ''}
    this.${output}.emit(customEvent);${
      name === model?.event
        ? `
    // Ignore events of nested elements and cancelled changes.
    if (event.target !== event.currentTarget || event.defaultPrevented) return;
    const next = (event as CustomEvent<${model.event === 'war-open-change' ? '{ open: boolean }' : model.detailKey ? `{ ${model.detailKey}: ${formType} }` : formType}>).detail${model.event === 'war-open-change' ? '.open' : model.detailKey ? `.${model.detailKey}` : ''};
${model.property === 'value' ? '    this.formValue.set(next);\n    this.onChange(next);\n    this.formValidity.refresh();\n' : ''}    this.${model.property}Change.emit(next);`
        : ''
    }
  }`,
    )
    .join('\n\n');
  const formMembers = isForm
    ? `  private readonly formValue = signal<${formType} | undefined>(undefined);
  private readonly formDisabled = signal(false);
  private onChange: (value: ${formType}) => void = () => undefined;
  protected onTouched: () => void = () => undefined;
  readonly formValidity = createWarFormValidity(
    () => this.control()?.nativeElement,
  );

  writeValue(value: ${writeType}): void {
    this.formValue.set(value${writeFallback});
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
  }`
    : '';
  if (isForm) assignments.push('    this.formValidity.refresh();');
  const imports = [
    'Component',
    'CUSTOM_ELEMENTS_SCHEMA',
    ...(hasBareRequired ? ['booleanAttribute'] : []),
    'effect',
    'ElementRef',
    'viewChild',
    ...(element.properties.length ? ['input'] : []),
    ...(element.events.length || model ? ['output'] : []),
    ...(isForm ? ['forwardRef', 'inject', 'signal'] : []),
  ]
    .sort()
    .join(', ');
  const avatarTypes = publicTypeImport(element);
  const formImports = `import { NG_VALIDATORS, NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
${element.formAssociated && isValueUserChanged(element) && element.events.some(({ callback }) => callback === 'onChange') ? 'import { createWarFormValidity, isSameFormValue }' : 'import { createWarFormValidity }'} from '../war-form-validators.js';`;
  return `// Generated by WarUI. Do not edit.
import { ${imports} } from '@angular/core';
${element.properties.length ? `${SYNC_PROP_IMPORT}\n` : ''}${avatarTypes ? `${avatarTypes}\n` : ''}${isForm ? formImports : ''}

${
  nativeTypeImport(element) ||
  `type NativeElement = HTMLElement & {
${fields.join('\n')}
};`
}

@Component({
  selector: '${element.tag}-angular',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  ${
    isForm
      ? `providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => ${element.name}), multi: true },
    { provide: NG_VALIDATORS, useFactory: () => inject(${element.name}).formValidity, multi: true },
  ],`
      : ''
  }
  template: \`
    <${element.tag} #control ${bindings} ${isForm ? '(focusout)="onTouched()"' : ''}>
      ${projections}
    </${element.tag}>
  \`,
})
export class ${element.name}${isForm ? ' implements ControlValueAccessor' : ''} {
${inputs}
${outputs.map(({ output, type }) => `  readonly ${output} = output<${type}>();`).join('\n')}
${model ? `  readonly ${model.property}Change = output<${modelType}>();` : ''}

  private readonly control = viewChild<ElementRef<NativeElement>>('control');

  constructor() {
    effect(() => {
      const control = this.control()?.nativeElement;
      if (!control) return;
${assignments.join('\n')}
    });
  }

${formMembers}
${handlers}
${element.tag === 'war-masonry' ? masonryMethods : ''}}
`;
}
