import type { ElementModel } from './model.ts';

export function pascal(name: string): string {
  return name.replace(/(?:^|-)([a-z])/g, (_match, letter: string) =>
    letter.toUpperCase(),
  );
}

export function cs(type: string): string {
  const alternatives = type.trim().split(/\s*\|\s*/);
  if (
    alternatives.every((part) =>
      /^(?:string|undefined|'[\w-]+'|"[\w-]+")$/.test(part),
    )
  ) {
    return 'string';
  }
  switch (type.trim()) {
    case 'boolean':
      return 'bool';
    case 'number':
      return 'double';
    default:
      return 'JsonElement';
  }
}

export function eventDetail(name: string, tsType: string) {
  const raw = /^CustomEvent<\s*\{([^}]+)}\s*>$/.exec(tsType)?.[1];
  const members = raw
    ?.split(/[;,]/)
    .map((field) => field.trim())
    .filter(Boolean)
    .map((field) => /^([a-z]\w*)\s*:\s*(string|boolean|number)$/.exec(field));
  if (!members?.length || members.some((member) => !member)) {
    return {
      type: cs(/^CustomEvent<([^>]+)>$/.exec(tsType)?.[1] ?? ''),
      declaration: '',
      fields: [],
    };
  }
  const fields = members.map((member) => {
    const [, key = '', type = ''] = member ?? [];
    return { key, type: cs(type) };
  });
  const parameters = fields
    .map(
      ({ key, type }) =>
        `[property: JsonPropertyName("${key}")] ${type} ${pascal(key)}`,
    )
    .join(', ');
  return {
    type: name,
    declaration: `public sealed record ${name}(${parameters});\n`,
    fields,
  };
}

/** Everything the Blazor templates need to know about one element. */
export interface BlazorContext {
  name: string;
  tag: string;
  formAssociated: boolean;
  model: ElementModel['model'];
  valueModel: boolean;
  hasForm: boolean;
  bound: string;
  numericModel: boolean;
  jsonValue: boolean;
  valueType: string;
  properties: ReturnType<typeof buildProperties>;
  events: ReturnType<typeof buildEvents>;
  slots: ReturnType<typeof buildSlots>;
}

/** Works out how the element's value binds (string, number or JSON). */
function classifyValue(element: ElementModel) {
  const { formAssociated, model } = element;
  const valueModel = model?.property === 'value';
  const hasForm = formAssociated || valueModel;
  const bound = model ? pascal(model.property) : '';
  // A numeric two-way value (`number | null`) binds as `double?`.
  const numericModel =
    valueModel &&
    element.properties.some(
      (p) => p.name === 'value' && /\bnumber\b/.test(p.type),
    );
  // A form value that is not a single string (a list, a range) binds as JSON.
  // An object two-way value (a tree) binds as JSON too.
  const jsonValue =
    (!model || valueModel) &&
    element.properties.some(
      (p) => p.name === 'value' && cs(p.type) === 'JsonElement',
    );
  const valueType = numericModel
    ? 'double?'
    : jsonValue
      ? 'JsonElement?'
      : 'string?';
  return { valueModel, hasForm, bound, numericModel, jsonValue, valueType };
}

/** Turns the element properties into C# parameters. */
function buildProperties(element: ElementModel, numericModel: boolean) {
  const { name } = element;
  return element.properties.map((property) => ({
    ...property,
    parameter: pascal(property.name),
    // The grid's optional numbers stay typed; other wrappers keep their shipped types.
    type:
      numericModel && ['value', 'defaultValue'].includes(property.name)
        ? 'double'
        : cs(
            name === 'WarGrid'
              ? property.type.replace(/\s*\|\s*undefined$/, '')
              : property.type,
          ),
  }));
}

/** Turns the element events into C# callbacks with their detail types. */
function buildEvents(element: ElementModel) {
  const { name } = element;
  return element.events.map((event) => ({
    ...event,
    callback: pascal(event.callback),
    ...eventDetail(`${name}${pascal(event.name.slice(4))}Detail`, event.type),
  }));
}

/** Turns the element slots into C# render-fragment parameters. */
function buildSlots(element: ElementModel, properties: ReturnType<typeof buildProperties>) {
  return element.slots.map((slot) => ({
    slot,
    parameter: slot
      ? properties.some((p) => p.parameter === `${pascal(slot)}Content`)
        ? `${pascal(slot)}SlotContent`
        : `${pascal(slot)}Content`
      : 'ChildContent',
  }));
}

/** Builds the shared context of one element. */
export function buildBlazorContext(element: ElementModel): BlazorContext {
  const { name, tag, formAssociated, model } = element;
  const value = classifyValue(element);
  const properties = buildProperties(element, value.numericModel);
  const events = buildEvents(element);
  const slots = buildSlots(element, properties);
  return { name, tag, formAssociated, model, ...value, properties, events, slots };
}
