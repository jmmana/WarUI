import {
  nativeTypeImport,
  publicTypeImport,
  type ElementModel,
} from './model.ts';
import { getSyncHelper, isOwnStateEvent, renderSyncImport } from './own-state.ts';
import {
  addedBindingTags, keystrokeChangeTags, formatMappedValue, formatWrapperDefault, isMappedValue, listOwnValueSources } from './value-bindings.ts';

/** Elements whose React wrapper reports the text through onValueChange. */
const VALUE_CHANGE_EVENTS: Readonly<Record<string, string>> = {
  'war-text-area': 'war-change',
};

/** Puts a controlled form value back after a change the parent may refuse. */
function controlledSync({ tag }: ElementModel): string {
  const value = `\n        if (value !== undefined) node.value = value;`;
  // The chips of a multiple combo box live in `values`, not in `value`.
  return tag === 'war-combo-box'
    ? `${value}\n        if (values !== undefined) node.values = values;`
    : value;
}

/** Restores the controlled value after an event other than `war-change`. */
function renderSourceSync(tag: string, event: string): string {
  if (addedBindingTags.has(tag)) return '';
  return listOwnValueSources(tag)
    .filter((entry) => entry.event === event)
    .map(({ property, flag }) => {
      const test = flag ? ` && (${flag.name} === true) === ${flag.is}` : '';
      return `\n        if (value !== undefined${test}) node.${property} = value;`;
    })
    .join('');
}

/** Records each write of the restore lines, so that its own event is told apart. */
function markWrites(sync: string): string {
  return sync.replace(/node\.(\w+) = (\w+);/g, "{ ownWrites.current.restore(node, '$1', $2); node.$1 = $2; }");
}

/**
 * A field that reports every keystroke cannot get the old value back inside the
 * event: React has not answered yet. It goes back only if the app stays silent.
 */
function renderTypedRestore(callback: string, argument: string): string {
  return `        if (ownWrites.current.isEcho(event)) return;
        typed.current!.send((event as CustomEvent<{ value: string }>).detail.value);
        ${callback}?.(${argument});
        typed.current!.listen();`;
}

/** The record of a keystroke field, made on the first render. */
const TYPED_STATE = `
    const typed = useRef<TypedWrites>(undefined);
    typed.current ??= createTypedWrites((held) => {
      const node = element.current;
      if (!node) return;
      ownWrites.current.restore(node, 'value', held);
      node.value = held;
    });`;

/** The properties the wrapper writes back after a change. */
function writtenBack(listeners: string): ReadonlySet<string> {
  return new Set([...listeners.matchAll(/ownWrites\.current\.restore\(node, '(\w+)'/g)].map((match) => match[1]!));
}

/** The listeners that call the event callbacks of the wrapper. */
function renderListeners(element: ElementModel): string {
  return element.events
    .map(({ name, callback, type }) => {
      const valueSync =
        element.formAssociated && name === 'war-change' && !listOwnValueSources(element.tag).length
          ? controlledSync(element)
          : renderSourceSync(element.tag, name);
      // The DOM event keeps the secret out of its detail; only the React
      // callback sees it, the same way WarTextBox reports its value.
      const argument =
        element.tag === 'war-password-input' && name === 'war-input'
          ? `withValue(event, node.value) as ${type}`
          : `event as ${type}`;
      const guard = isOwnStateEvent(name)
        ? '\n        if (event.target !== node) return;'
        : '';
      // Writing a value can raise the event again: the app must not hear its
      // own value as a choice of the user.
      const own = valueSync ? '\n        if (ownWrites.current.isEcho(event)) return;' : '';
      if (valueSync && name === 'war-change' && keystrokeChangeTags.has(element.tag))
        return `      const handle${callback} = (event: Event) => {\n${renderTypedRestore(callback, argument)}\n      };\n      node.addEventListener(${JSON.stringify(name)}, handle${callback});`;
      return `      const handle${callback} = (event: Event) => {${guard}${own}\n        ${callback}?.(${argument});${markWrites(valueSync)}\n      };\n      node.addEventListener(${JSON.stringify(name)}, handle${callback});`;
    })
    .join('\n');
}

/**
 * Generates a React wrapper whose public surface comes from the manifest. The
 * element reflects its own attributes once it upgrades, often before React
 * hydrates, so the wrapper suppresses that warning on the host.
 */
export function renderReact(source: ElementModel): string {
  const element: ElementModel = VALUE_CHANGE_EVENTS[source.tag]
    ? {
        ...source,
        events: source.events.filter(
          ({ callback }) => callback !== 'onValueChange',
        ),
      }
    : source;
  const properties = element.properties.map(
    ({ name, type }) => `  ${name}?: ${type};`,
  );
  const events = element.events
    .filter(
      ({ callback }) =>
        !element.properties.some(({ name }) => name === callback),
    )
    .map(({ callback, type }) => `  ${callback}?: (event: ${type}) => void;`);
  const valueEvent = VALUE_CHANGE_EVENTS[element.tag];
  if (valueEvent)
    events.push(
      `  /** Called with the new text on every edit, for controlled forms. */\n  onValueChange?: (value: string) => void;`,
    );
  const slots = element.slots
    .filter((name) => name !== '' && name !== 'default')
    .map((name) => ({
      name,
      prop: `${name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())}Content`,
    }))
    .filter(
      ({ prop }) => !element.properties.some(({ name }) => name === prop),
    );
  const slotProperties = slots.map(({ prop }) => `  ${prop}?: ReactNode;`);
  const keys = [
    ...new Set([
      ...element.properties.map(({ name }) => name),
      ...element.events.map(({ callback }) => callback),
      ...(valueEvent ? ['onValueChange'] : []),
      ...slots.map(({ prop }) => prop),
    ]),
  ];
  const omitted =
    keys.length > 0
      ? `Omit<HTMLAttributes<HTMLElement>, ${keys.map((key) => JSON.stringify(key)).join(' | ')}>`
      : 'HTMLAttributes<HTMLElement>';
  const elementType =
    element.properties.length > 0
      ? `HTMLElement & {\n${properties.join('\n')}\n}`
      : 'HTMLElement';
  const localName = (name: string) => (name === 'for' ? 'forTarget' : name);
  const listeners = renderListeners(element);
  const typedRestore = keystrokeChangeTags.has(element.tag);
  const restored: ReadonlySet<string> = typedRestore ? new Set(['value']) : writtenBack(listeners);
  const assign = element.properties
    .filter(({ name }) => !(isMappedValue(element.tag) && name === 'value'))
    .map(({ name }) => {
      const mapped = formatMappedValue(element.tag, name, localName(name), 'value', localName);
      const written = mapped ?? formatWrapperDefault(name, localName(name));
      const mark = restored.has(name) ? `      ownWrites.current.apply(node, '${name}', ${written});\n` : '';
      const write = `${mark}      ${getSyncHelper(element.tag, name)}(node, '${name}', ${written});`;
      return typedRestore && name === 'value'
        ? `      if (typed.current!.accept(${written})) {\n${write}\n      }`
        : write;
    })
    .join('\n');
  const valueListener = valueEvent
    ? `\n      const handleValueChange = (event: Event) => {\n        const detail = (event as CustomEvent<{ value?: string }>).detail;\n        ${typedRestore ? 'if (ownWrites.current.isEcho(event)) return;\n        ' : ''}onValueChange?.(detail?.value ?? node.value ?? '');\n      };\n      node.addEventListener(${JSON.stringify(valueEvent)}, handleValueChange);`
    : '';
  const cleanup = [
    ...(valueEvent
      ? [
          `        node.removeEventListener(${JSON.stringify(valueEvent)}, handleValueChange);`,
        ]
      : []),
    ...element.events.map(
      ({ name, callback }) =>
        `        node.removeEventListener(${JSON.stringify(name)}, handle${callback});`,
    ),
  ].join('\n');
  const slotChildren = slots
    .map(
      ({ name, prop }) =>
        `      ${prop} !== undefined ? createElement('span', { slot: ${JSON.stringify(name)}, style: { display: 'contents' } }, ${prop}) : null,`,
    )
    .join('\n');
  const sync = [assign, listeners + valueListener].filter(Boolean).join('\n');
  const destructure =
    keys.length > 0
      ? `{ ${[...keys.map((key) => (key === 'for' ? 'for: forTarget' : key)), ...(slots.length > 0 ? ['children'] : [])].join(', ')}, ...attributes }`
      : 'attributes';
  const avatarTypes = publicTypeImport(element);
  const reactNodeType = slots.length > 0 ? ', type ReactNode' : '';
  const registration = element.registration
    ? `import '${element.registration}';\n`
    : '';
  const helper =
    element.tag === 'war-password-input'
      ? `
/** Adds \`detail.value\` for this callback without changing the DOM event. */
function withValue(event: Event, value: string | undefined): Event {
  const detail = { value: value ?? '' };
  return new Proxy(event, {
    get(target, key) {
      if (key === 'detail') return detail;
      const member: unknown = Reflect.get(target, key);
      return typeof member === 'function'\n        ? (member.bind(target) as unknown)\n        : member;
    },
  });
}
`
      : '';
  const syncImport =
    element.properties.length > 0
      ? `${renderSyncImport(element.tag)}\n`
      : '';
  return `// Generated by WarUI. Do not edit.
'use client';
${registration}${syncImport}${restored.size ? "import { createOwnWrites } from '../own-writes.js';\n" : ''}${typedRestore ? "import { createTypedWrites, type TypedWrites } from '../typed-writes.js';\n" : ''}${avatarTypes ? `${avatarTypes}\n` : ''}import { createElement, forwardRef, useImperativeHandle, useLayoutEffect, useRef, type HTMLAttributes${reactNodeType} } from 'react';

${nativeTypeImport(element) || `type NativeElement = ${elementType};`}
${helper}
${[...properties, ...events, ...slotProperties].length === 0 ? `export type ${element.name}Props = ${omitted};` : `export interface ${element.name}Props extends ${omitted} {\n${[...properties, ...events, ...slotProperties].join('\n')}\n}`}

export const ${element.name} = forwardRef<${element.nativeModule ? 'NativeElement' : 'HTMLElement'}, ${element.name}Props>(
  function ${element.name}(${destructure}, ref) {
    const element = useRef<NativeElement>(null);${restored.size ? '\n    const ownWrites = useRef(createOwnWrites());' : ''}${typedRestore ? TYPED_STATE : ''}
    useImperativeHandle(ref, () => element.current as NativeElement, []);

    useLayoutEffect(() => {
      const node = element.current;
      if (!node) return;
${sync}
${cleanup ? `      return () => {\n${cleanup}\n      };\n` : ''}    });

    return createElement(${JSON.stringify(element.tag)}, { suppressHydrationWarning: true, ...attributes, ref: element }${slotChildren ? `,\n      children,\n${slotChildren}` : ''});
  },
);
`;
}
