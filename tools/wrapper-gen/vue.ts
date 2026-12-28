import {
  publicTypeImport,
  nativeTypeImport,
  type ElementModel,
  type PropertyModel,
} from './model.ts';
import { getSyncHelper, isOwnStateEvent, renderSyncImport } from './own-state.ts';
import { addedBindingTags, lateEchoTags, formatMappedValue, formatWrapperDefault, isMappedValue, listOwnValueSources, listTypedSources, stateBindings, type ValueSource } from './value-bindings.ts';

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

/** The lines that hand a chosen value to `v-model`. */
function renderValueFeed(sources: readonly ValueSource[]): string {
  return sources
    .map(({ key, flag }) => {
      const test = flag ? ` && (props.${flag.name} === true) === ${flag.is}` : '';
      // `never` fits any declared `v-model` type, so no second assertion is needed.
      const read = `(event as unknown as CustomEvent<{ ${key}: never }>).detail.${key}`;
      return `
        if (event.target === event.currentTarget && !event.defaultPrevented${test}) emit('update:modelValue', ${read});`;
    })
    .join('');
}

/** Where a late-echo wrapper notes what it is about to report. */
function renderEchoSend(element: ElementModel, value: string): string {
  return lateEchoTags.has(element.tag)
    ? `if (props.modelValue !== undefined) typed.send(${value});
        `
    : '';
}

/** The line that writes one property; a late-echo field skips an older answer. */
function renderAssignment(element: ElementModel, name: string, written: string): string {
  if (name !== 'value' || !lateEchoTags.has(element.tag)) return `      ${getSyncHelper(element.tag, name)}(node, '${name}', ${written});`;
  return `      const text = ${written};
      if (typed.accept(text)) syncProp(node, 'value', text);`;
}

/** The lines that read the element's `value` into `v-model` after `war-change`. */
function renderElementRead(element: ElementModel): string {
  const report = lateEchoTags.has(element.tag)
    ? `if (value === undefined) return;
        ${renderEchoSend(element, 'value')}emit('update:modelValue', value);`
    : "if (value !== undefined) emit('update:modelValue', value);";
  return `
        const value = control.value?.value;
        ${report}`;
}

/**
 * A state is reported as `update:<property>`, and also as the `v-model` when that
 * holds a boolean; a `v-model` of text keeps reporting the submit value.
 */
function renderStateUpdate(property: string, fromValue: string): string {
  const read = `(event as unknown as CustomEvent<{ ${property}: never }>).detail.${property}`;
  // The tri-state raises the event before it commits (it can be refused), so the
  // element still holds the old value: the new submit value is in the event.
  const fromEvent = renderValueFeed([{ event: 'war-change', key: 'value', property: 'value' }]);
  const bound =
    property === 'state'
      ? fromEvent
      : `
        if (typeof props.modelValue !== 'boolean') {${fromValue}
        } else if (event.target === event.currentTarget && !event.defaultPrevented && ${read} !== props.modelValue) {
          emit('update:modelValue', ${read});
        }`;
  return `${bound}
        // Writing the bound state raises the event again: that is not a change to report.
        if (event.target === event.currentTarget && !event.defaultPrevented && ${read} !== props.${property}) {
          emit('update:${property}', ${read});
        }`;
}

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
  const ownSources = listOwnValueSources(element.tag);
  const typed = modelsValue ? listTypedSources(element.tag) : [];
  const sources = [...ownSources, ...typed];
  // `war-change` keeps reading the element unless another source replaces it.
  const readsElement = !ownSources.length && !typed.some(({ event }) => event === 'war-change');
  const feed = (name: string) => renderValueFeed(sources.filter(({ event }) => event === name));
  const extras = [...new Set(sources.map(({ event }) => event))]
    .filter((name) => !element.events.some((event) => event.name === name))
    .map((name) => `      ${JSON.stringify('on:' + name)}: (event: Event) => {${feed(name)}
      },`);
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
        ${renderEchoSend(element, `event.detail.${model.detailKey}`)}emit('update:${modelProp}', ${model.event === 'war-open-change' ? '(event as CustomEvent<{ open: boolean }>).detail.open' : model.detailKey ? `event.detail.${model.detailKey}` : 'event.detail'});`
        : '';
    const state = name === 'war-change' ? stateBindings[element.tag] : undefined;
    const fromValue = renderElementRead(element);
    const update = state
      ? renderStateUpdate(state.property, fromValue)
      : modelsValue && name === 'war-change' && readsElement
        ? fromValue
        : '';
    const guard = isOwnStateEvent(name)
      ? '\n        if (event.target !== event.currentTarget) return;'
      : '';
    return `      ${JSON.stringify('on:' + name)}: (event: ${type}) => {${guard}
        emit(${JSON.stringify(eventName(name))}, event);${update}${twoWay}${own}${feed(name)}
      },`;
  }).concat(extras);
}

/** The expression a property of the element is written from. */
function formatPropSource(element: ElementModel, isBooleanModel: boolean, name: string, prop: string): string {
  if (element.model?.property === 'value' && name === 'value') return '(props.modelValue ?? props.value)';
  if (isBooleanModel && name === 'value') return "(typeof props.modelValue === 'boolean' ? undefined : props.modelValue)";
  if (isBooleanModel && name === stateBindings[element.tag]?.property)
    return `(props.${name} ?? (typeof props.modelValue === 'boolean' ? props.modelValue : undefined))`;
  return `props.${prop}`;
}

/** The `update:modelValue` declaration of an element whose form value the wrapper models. */
function renderValueEmit(isBooleanModel: boolean, untyped: boolean): string {
  if (isBooleanModel)
    return "    'update:modelValue': (value: string | boolean) => typeof value === 'string' || typeof value === 'boolean',";
  return untyped
    ? "    'update:modelValue': (value: unknown) => value !== undefined,"
    : "    'update:modelValue': (value: string) => typeof value === \'string\',";
}

export function renderVue(element: ElementModel): string {
  const numericValue = element.properties.find(
    ({ name, type }) => name === 'value' && type.includes('number'),
  );
  // An element with its own two-way `value` model binds through that instead.
  const modelsValue =
    element.formAssociated &&
    element.model?.property !== 'value' &&
    (element.events.some(({ name }) => name === 'war-change') || listOwnValueSources(element.tag).length > 0);
  const keepsValue = modelsValue && addedBindingTags.has(element.tag);
  const bindingName = (name: string) =>
    modelsValue && !keepsValue && name === 'value' ? 'modelValue' : name;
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
  const state = stateBindings[element.tag];
  // A toggle's `v-model` may hold its state (boolean) or, as before, the submit text.
  const isBooleanModel = modelsValue && state?.type === 'boolean';
  if (isBooleanModel)
    props[props.findIndex((line) => line.startsWith('    modelValue:'))] =
      '    modelValue: { type: [String, Boolean], default: undefined },';
  const valueOfKept = keepsValue ? element.properties.find(({ name }) => name === 'value') : undefined;
  if (valueOfKept) props.push(propDeclaration({ ...valueOfKept, name: 'modelValue' }));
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
  if (modelsValue) emitDeclarations.push(renderValueEmit(isBooleanModel, untyped));
  if (model)
    emitDeclarations.push(
      `    'update:${modelProp}': (value: ${model.event === 'war-open-change' ? 'boolean' : objectValue ? 'unknown' : (numericValue?.type ?? 'string')}) => value !== undefined,`,
    );
  if (state)
    emitDeclarations.push(`    'update:${state.property}': (value: ${state.type}) => value !== undefined,`);
  const extra = vueModels[element.tag];
  if (extra)
    emitDeclarations.push(
      `    'update:${extra.property}': (value: ${extra.type}) => typeof value === '${extra.type}',`,
    );
  const listeners = renderListeners(element, modelsValue);
  const assigned = element.properties.filter(({ name }) => !(isMappedValue(element.tag) && name === 'value'));
  const assignments = assigned.map(({ name }) => {
    const source =
      keepsValue && name === 'value'
        ? '(props.modelValue !== undefined ? props.modelValue : props.value)'
        : formatPropSource(element, isBooleanModel, name, bindingName(name));
    const mapped = formatMappedValue(element.tag, name, source, 'props.modelValue', (flag) => `props.${flag}`);
    return renderAssignment(element, name, mapped ?? formatWrapperDefault(name, source));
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
  const echoes = lateEchoTags.has(element.tag);
  return `// Generated by WarUI. Do not edit.
${echoes ? "import { createTypedEchoes } from '../typed-echoes.js';\n" : ''}${avatarTypes ? `${avatarTypes}\n` : ''}${element.properties.length > 0 ? `${renderSyncImport(element.tag)}\n` : ''}import { ${imports.join(', ')} } from 'vue';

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
    const control = shallowRef<NativeElement | null>(null);${echoes ? '\n    const typed = createTypedEchoes();' : ''}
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
