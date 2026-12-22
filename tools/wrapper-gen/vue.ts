import {
  publicTypeImport,
  nativeTypeImport,
  type ElementModel,
  type PropertyModel,
} from './model.ts';
import { isOwnStateEvent, SYNC_PROP_IMPORT } from './own-state.ts';

function propDeclaration(property: PropertyModel): string {
  const value = property.name;
  switch (property.type) {
    case 'string':
      return `    ${value}: String,`;
    case 'number':
      return `    ${value}: Number,`;
    case 'boolean':
      return `    ${value}: { type: Boolean, default: undefined },`;
    default:
      return `    ${value}: { type: null as unknown as PropType<${property.type}> },`;
  }
}

/** Vue-only `v-model:name` bindings for state that is not a form value or `open`. */
const vueModels: Readonly<
  Record<string, { property: string; event: string; type: string }>
> = {
  'war-sparkline': {
    property: 'activeIndex',
    event: 'war-active-change',
    type: 'number',
  },
};

/** The `on:` entries that re-emit the element's events and feed its models. */
function renderListeners(
  element: ElementModel,
  modelsValue: boolean,
): string[] {
  const model = element.model;
  const modelProp =
    model?.property === 'value' ? 'modelValue' : model?.property;
  const extra = vueModels[element.tag];
  const eventName = (name: string) => name.slice(4);
  return element.events.map(({ name, type }) => {
    const own =
      name === extra?.event
        ? `
        emit('update:${extra.property}', (event as CustomEvent<{ index: number }>).detail.index);`
        : '';
    const twoWay =
      name === model?.event
        ? `
        // Ignore events of nested elements and cancelled changes.
        if (event.target !== event.currentTarget || event.defaultPrevented) return;
        emit('update:${modelProp}', ${model.event === 'war-open-change' ? '(event as CustomEvent<{ open: boolean }>).detail.open' : model.detailKey ? `event.detail.${model.detailKey}` : 'event.detail'});`
        : '';
    const update =
      modelsValue && name === 'war-change'
        ? `
        const value = control.value?.value;
        if (value !== undefined) emit('update:modelValue', value);`
        : '';
    const guard = isOwnStateEvent(name)
      ? '\n        if (event.target !== event.currentTarget) return;'
      : '';
    return `      ${JSON.stringify('on:' + name)}: (event: ${type}) => {${guard}
        emit(${JSON.stringify(eventName(name))}, event);${update}${twoWay}${own}
      },`;
  });
}

export function renderVue(element: ElementModel): string {
  const numericValue = element.properties.find(
    ({ name, type }) => name === 'value' && type.includes('number'),
  );
  // An element with its own two-way `value` model binds through that instead.
  const modelsValue =
    element.formAssociated &&
    element.model?.property !== 'value' &&
    element.events.some(({ name }) => name === 'war-change');
  const bindingName = (name: string) =>
    modelsValue && name === 'value' ? 'modelValue' : name;
  const model = element.model;
  const modelProp =
    model?.property === 'value' ? 'modelValue' : model?.property;
  const native = element.properties.map(
    ({ name, type }) => `  ${name}?: ${type};`,
  );
  const props = element.properties.map((property) =>
    propDeclaration({ ...property, name: bindingName(property.name) }),
  );
  // A value that is data, not text or a number, takes any type.
  const objectValue = element.properties.find(
    ({ name, type }) => name === 'value' && !/string|number/.test(type),
  );
  if (model?.property === 'value')
    props.push(
      objectValue
        ? propDeclaration({ ...objectValue, name: 'modelValue' })
        : `    modelValue: ${numericValue ? 'Number' : 'String'},`,
    );
  const eventName = (name: string) => name.slice(4);
  const emitDeclarations = element.events.map(
    ({ name, type }) =>
      `    ${JSON.stringify(eventName(name))}: (event: ${type}) => event instanceof CustomEvent,`,
  );
  const untyped = element.properties.some(
    ({ name, type }) => name === 'value' && type !== 'string',
  );
  if (modelsValue)
    emitDeclarations.push(
      untyped
        ? "    'update:modelValue': (value: unknown) => value !== undefined,"
        : "    'update:modelValue': (value: string) => typeof value === \'string\',",
    );
  if (model)
    emitDeclarations.push(
      `    'update:${modelProp}': (value: ${model.event === 'war-open-change' ? 'boolean' : objectValue ? 'unknown' : (numericValue?.type ?? 'string')}) => value !== undefined,`,
    );
  const extra = vueModels[element.tag];
  if (extra)
    emitDeclarations.push(
      `    'update:${extra.property}': (value: ${extra.type}) => typeof value === '${extra.type}',`,
    );
  const listeners = renderListeners(element, modelsValue);
  const assignments = element.properties.map(({ name }) => {
    const source =
      model?.property === 'value' && name === 'value'
        ? '(props.modelValue ?? props.value)'
        : `props.${bindingName(name)}`;
    return `      syncProp(node, '${name}', ${source});`;
  });
  const namedSlots = element.slots.filter(Boolean).map(
    (name) => `        slots[${JSON.stringify(name)}]
          ? h('span', { slot: ${JSON.stringify(name)}, style: 'display: contents' }, slots[${JSON.stringify(name)}]?.())
          : null,`,
  );
  const imports = ['defineComponent', 'h', 'shallowRef', 'watchEffect'];
  if (
    element.properties.some(
      ({ type }) => !['string', 'number', 'boolean'].includes(type),
    )
  )
    imports.push('type PropType');
  const avatarTypes = publicTypeImport(element);
  return `// Generated by WarUI. Do not edit.
${avatarTypes ? `${avatarTypes}\n` : ''}${element.properties.length > 0 ? `${SYNC_PROP_IMPORT}\n` : ''}import { ${imports.join(', ')} } from 'vue';

${
  nativeTypeImport(element) ||
  `type NativeElement = HTMLElement & {
${native.join('\n')}
};`
}

export const ${element.name} = defineComponent({
  name: ${JSON.stringify(element.name)},
  inheritAttrs: false,
  props: {
${props.join('\n')}
  },
  emits: {
${emitDeclarations.join('\n')}
  },
  setup(props, { attrs, slots${listeners.length ? ', emit' : ''} }) {
    const control = shallowRef<NativeElement | null>(null);
    watchEffect(() => {
      const node = control.value;
      if (!node) return;
${assignments.join('\n')}
    }, { flush: 'post' });

    return () => h(${JSON.stringify(element.tag)}, {
      ...attrs,
      ref: control,
${listeners.join('\n')}
    }, [
      ...(slots.default?.() ?? []),
${namedSlots.join('\n')}
    ]);
  },
});
`;
}
