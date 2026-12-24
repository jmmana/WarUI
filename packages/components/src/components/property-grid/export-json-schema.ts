/** The merged descriptors of a grid as a JSON Schema (draft 2020-12). */
import {
  formatValue,
  getEntries,
  type Walk,
  type WarPropertyExport,
  type WarPropertyExportOptions,
} from './export-descriptors.js';
import { getStaticRules } from './constraints.js';
import type {
  WarPropertyDescriptor,
  WarPropertyDescriptorEntry,
} from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

const NAMES =
  'label:title description:description defaultValue:default editor:x-war-editor category:x-war-category order:x-war-order';
const LIMITS =
  'min:minimum max:maximum exclusiveMin:exclusiveMinimum exclusiveMax:exclusiveMaximum format:format step:multipleOf minLength:minLength maxLength:maxLength pattern:pattern minItems:minItems maxItems:maxItems uniqueItems:uniqueItems';

const TYPES: Readonly<Record<string, object>> = {
  string: { type: 'string' },
  text: { type: 'string' },
  multiline: { type: 'string' },
  number: { type: 'number' },
  boolean: { type: 'boolean' },
  date: { type: 'string', format: 'date' },
  color: { type: 'string', format: 'color' },
  object: { type: 'object' },
  array: { type: 'array' },
};

/** `type`, `enum`, `writeOnly` and `readOnly` of a descriptor. */
function formatType(descriptor: WarPropertyDescriptor): object {
  const { type, options, editor } = descriptor;
  return {
    ...(type && Object.hasOwn(TYPES, type) ? TYPES[type] : {}),
    ...(options && {
      enum: options.map((option) =>
        typeof option === 'object' ? option.value : option,
      ),
    }),
    ...(editor === 'password' && { type: 'string', writeOnly: true }),
    ...(descriptor.readOnly === true && { readOnly: true }),
  };
}

function formatNames(
  walk: Walk,
  source: Readonly<Record<string, unknown>>,
  names: string,
  path: string,
): [string, unknown][] {
  return names.split(' ').flatMap((pair): [string, unknown][] => {
    const [from, to] = pair.split(':') as [string, string];
    const value = source[from];
    const skipped =
      to.startsWith('x-war') &&
      (walk.options.extensions === false || value === 'password');
    if (value === undefined || skipped) return [];
    const plain =
      value instanceof Date
        ? value.toJSON()
        : formatValue(walk, value, `${path}.${from}`);
    return plain === undefined ? [] : [[to, plain]];
  });
}

/** `children` and `items` of a descriptor as `properties` and `items`. */
function formatNested(
  walk: Walk,
  descriptor: WarPropertyDescriptor,
  path: string,
): object {
  const nested = descriptor.children ?? descriptor.properties;
  const items = descriptor.itemDescriptor ?? descriptor.items;
  const entries = Array.isArray(nested)
    ? (nested as readonly WarPropertyDescriptorEntry[]).map(
        (one): [string, WarPropertyDescriptor] => [one.key, one],
      )
    : Object.entries((nested ?? {}) as Record<string, WarPropertyDescriptor>);
  return {
    ...(nested && formatObject(walk, entries, `${path}.`)),
    ...(items && { items: formatSchema(walk, items, `${path}[]`) }),
  };
}

function formatSchema(
  walk: Walk,
  descriptor: WarPropertyDescriptor,
  path: string,
): object {
  // A descriptor inside itself becomes a reference to the whole.
  if (walk.above.has(descriptor)) {
    walk.warnings.push(`${path}: written as a reference`);
    return { $ref: '#' };
  }
  walk.above.add(descriptor);
  if (typeof descriptor.constraints === 'function')
    walk.warnings.push(`${path}.constraints: a function cannot be exported`);
  const flat = { ...descriptor, ...getStaticRules(descriptor) };
  if (typeof descriptor.validate === 'function')
    walk.warnings.push(`${path}.validate: a function cannot be exported`);
  const schema = {
    ...formatType(descriptor),
    ...Object.fromEntries([
      ...formatNames(walk, flat, NAMES, path),
      ...formatNames(walk, flat, LIMITS, path),
    ]),
    ...formatNested(walk, descriptor, path),
  };
  walk.above.delete(descriptor);
  return schema;
}

function formatObject(
  walk: Walk,
  entries: readonly [string, WarPropertyDescriptor][],
  prefix: string,
): object {
  const required = entries
    .filter(([, one]) => getStaticRules(one)?.required ?? one.required)
    .map(([key]) => key);
  return {
    type: 'object',
    properties: Object.fromEntries(
      entries.map(([key, one]) => [
        key,
        formatSchema(walk, one, `${prefix}${key}`),
      ]),
    ),
    ...(required.length && { required }),
  };
}

/** The descriptors of a grid as a JSON Schema (draft 2020-12). */
export function getJsonSchema(
  host: WarPropertyGrid,
  options: WarPropertyExportOptions = {},
): WarPropertyExport<object> {
  const walk: Walk = { options, warnings: [], above: new Set() };
  const output = {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    ...formatObject(walk, getEntries(host), ''),
  };
  return { output, warnings: walk.warnings };
}

/** The public name of `getJsonSchema`. */
export { getJsonSchema as exportAsJsonSchema };
