import {
  nativeTypeImport,
  publicTypeImport,
  type ElementModel,
} from './model.ts';
import { getSyncHelper, isOwnStateEvent, renderSyncImport } from './own-state.ts';
import { getFormTypes, renderFormChange, renderFormMembers, renderStateChange, renderValueFeed } from './angular-form.ts';
import { formatMappedValue, formatWrapperDefault, isMappedValue, listOwnValueSources, listTypedSources, stateBindings } from './value-bindings.ts';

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

export function renderAngular(element: ElementModel): string {
  const model = element.model;
  const isForm = element.formAssociated || model?.property === 'value';
  const state = stateBindings[element.tag];
  const types = getFormTypes(element);
  const formType = state ? state.type : types.formType;
  const writeType = state ? `${state.type} | null` : types.writeType;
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
  const typed = isForm ? listTypedSources(element.tag) : [];
  const sources = [...listOwnValueSources(element.tag), ...typed];
  const isReadFromEvent = typed.some(({ event }) => event === 'war-change');
  // A value event the manifest does not list (not `war-*`) gets its own handler.
  const extras = [...new Set(sources.map(({ event }) => event))].filter(
    (name) => !element.events.some((event) => event.name === name),
  );
  const feed = (name: string) => renderValueFeed(sources.filter(({ event }) => event === name), formType);
  const bindings = [...element.events, ...extras.map((name) => ({ name, callback: 'onValueSource' }))]
    .map(({ name, callback }) => `(${name})="handle${callback}($event)"`)
    .join(' ');
  const projections = element.slots
    .map((slot) =>
      slot
        ? `<ng-content select="[slot='${slot}']"></ng-content>`
        : '<ng-content></ng-content>',
    )
    .join('\n    ');
  const assigned = element.properties.filter(({ name }) => !(isMappedValue(element.tag) && name === 'value'));
  const assignments = assigned.map(({ name }) => {
    const fallback = isForm && name === (state?.property ?? 'value') ? ' ?? this.formValue()' : '';
    const disabled =
      isForm && name === 'disabled' ? ' || this.formDisabled()' : '';
    const localName = name === 'for' ? 'forTarget' : name;
    const mapped = formatMappedValue(element.tag, name, `this.${name}()`, '(this.value() ?? this.formValue())', (flag) => `this.${flag}()`);
    return `    ${getSyncHelper(element.tag, name)}(control, '${name}', ${mapped ?? formatWrapperDefault(name, `this.${name}()${fallback}${disabled}`)});`;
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
    ${element.formAssociated && callback === 'onChange' && !state && !isReadFromEvent ? renderFormChange(element) : ''}${feed(name)}
    this.${output}.emit(customEvent);${state && callback === 'onChange' ? renderStateChange(state, formType) : ''}${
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
    .concat(extras.map((name) => `  protected handleonValueSource(event: Event): void {${feed(name)}
  }`))
    .join('\n\n');
  const formMembers = isForm ? renderFormMembers(element, formType, writeType) : '';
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
${sources.length || (element.formAssociated && element.events.some(({ callback }) => callback === 'onChange')) ? 'import { createWarFormValidity, isSameFormValue }' : 'import { createWarFormValidity }'} from '../war-form-validators.js';`;
  return `// Generated by WarUI. Do not edit.
import { ${imports} } from '@angular/core';
${element.properties.length ? `${renderSyncImport(element.tag)}\n` : ''}${avatarTypes ? `${avatarTypes}\n` : ''}${isForm ? formImports : ''}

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
