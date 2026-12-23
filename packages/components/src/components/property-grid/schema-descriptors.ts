/**
 * Descriptors from a JSON Schema (draft 2020-12, core and validation).
 *
 * | Keyword                   | Descriptor                                  |
 * | ------------------------- | ------------------------------------------- |
 * | type                      | `type`; `integer` is a number of step 1     |
 * | title, description        | `label`, `description`                      |
 * | default                   | `defaultValue`                              |
 * | enum, const               | `options`; `const` is also read-only        |
 * | minimum, maximum          | `constraints.min`, `max`                    |
 * | exclusiveMinimum, Maximum | `validate`                                  |
 * | multipleOf                | `constraints.step`                          |
 * | minLength, maxLength      | the same constraints                        |
 * | pattern                   | `constraints.pattern`                       |
 * | format                    | `date`, `color` types; `email`, `uri` check |
 * | readOnly, writeOnly       | `readOnly`; the `password` editor           |
 * | required                  | `constraints.required` of each property     |
 * | properties, items         | `children`, `itemDescriptor`                |
 * | minItems, maxItems        | the same constraints                        |
 * | uniqueItems               | `constraints.uniqueItems`                   |
 * | x-war-editor, -category   | `editor`, `category`                        |
 * | x-war-order               | `order`                                     |
 */
import { createDiagnostic } from './descriptor-diagnostics.js';
import { isEqual } from './object-path.js';
import type {
  WarPropertyDescriptor,
  WarPropertyDescriptorDiagnostic,
  WarPropertySchemaOptions,
} from './property-grid-types.js';

export interface WarPropertySchemaResult {
  readonly descriptors: Readonly<Record<string, WarPropertyDescriptor>>;
  readonly diagnostics: readonly WarPropertyDescriptorDiagnostic[];
  /** False when nothing can be read from the schema. */
  readonly valid: boolean;
}

type Schema = Readonly<Record<string, unknown>>;
type Draft = Record<string, unknown> & {
  constraints: Record<string, unknown>;
};

interface Walk {
  readonly options: WarPropertySchemaOptions;
  readonly found: WarPropertyDescriptorDiagnostic[];
}

const RULES =
  'minimum:min maximum:max multipleOf:step minLength:minLength maxLength:maxLength pattern:pattern minItems:minItems maxItems:maxItems uniqueItems:uniqueItems';
const PLAIN = 'title:label description:description default:defaultValue';
const EXTENSIONS =
  'x-war-editor:editor x-war-category:category x-war-order:order';
const READ =
  `type enum const exclusiveMinimum exclusiveMaximum format readOnly writeOnly required properties items $schema $id $comment examples ${[
    RULES,
    PLAIN,
    EXTENSIONS,
  ]
    .join(' ')
    .replace(/:\w+/g, '')}`.split(' ');

const FORMATS: Readonly<Record<string, RegExp>> = {
  email: /^[^@\s]+@[^@\s]+$/,
  uri: /^[a-z][a-z\d+.-]*:\S*$/i,
};

const isSchema = (node: unknown): node is Schema =>
  typeof node === 'object' && node !== null && !Array.isArray(node);

function applyNames(
  schema: Schema,
  target: Record<string, unknown>,
  names: string,
): void {
  for (const pair of names.split(' ')) {
    const [from, to] = pair.split(':') as [string, string];
    if (Object.hasOwn(schema, from)) target[to] = schema[from];
  }
}

/** `type`, also as a list with `null`, and the formats that change it. */
function applyType(schema: Schema, draft: Draft): void {
  const types = [schema['type']].flat().filter((one) => one !== 'null');
  const type = types.length === 1 ? types[0] : undefined;
  const format = schema['format'] as string;
  if (type === 'integer') {
    draft['type'] = 'number';
    draft.constraints['step'] ??= 1;
  } else if (type === 'string' && (format === 'date' || format === 'color'))
    draft['type'] = format;
  else if (typeof type === 'string') draft['type'] = type;
}

/** What has no constraint of its own is checked by `validate`. */
function getCheck(schema: Schema): WarPropertyDescriptor['validate'] {
  const low = schema['exclusiveMinimum'] as number | undefined;
  const high = schema['exclusiveMaximum'] as number | undefined;
  const format = schema['format'] as string;
  const shape = Object.hasOwn(FORMATS, format) ? FORMATS[format] : undefined;
  if (low === undefined && high === undefined && !shape) return undefined;
  return (value) => {
    if (typeof value === 'number') {
      if (low !== undefined && value <= low) return `> ${low}`;
      if (high !== undefined && value >= high) return `< ${high}`;
    }
    if (typeof value === 'string' && value && shape && !shape.test(value))
      return format;
    return undefined;
  };
}

function applyValues(schema: Schema, draft: Draft): void {
  if (Array.isArray(schema['enum'])) draft['options'] = schema['enum'];
  if (Object.hasOwn(schema, 'const')) {
    draft['options'] = [schema['const']];
    draft['readOnly'] = true;
  }
  if (schema['readOnly'] === true) draft['readOnly'] = true;
  if (schema['writeOnly'] === true) draft['editor'] = 'password';
  const check = getCheck(schema);
  if (check) draft['validate'] = check;
}

/** Keywords left out are told, never fatal. */
function handleUnknownKeywords(
  walk: Walk,
  schema: Schema,
  pointer: string,
): void {
  const mapped = walk.options.keywordMapping ?? {};
  for (const keyword of Object.keys(schema))
    if (!READ.includes(keyword) && !Object.hasOwn(mapped, keyword))
      walk.found.push(
        createDiagnostic('WPG-D008', {
          path: `${pointer}/${keyword}`,
          source: 'schema',
          detail: keyword,
        }),
      );
}

function createNested(
  walk: Walk,
  schema: Schema,
  draft: Draft,
  pointer: string,
): void {
  if (Object.hasOwn(schema, 'properties'))
    draft['children'] = createMembers(walk, schema, pointer);
  if (isSchema(schema['items']) || typeof schema['items'] === 'boolean')
    draft['itemDescriptor'] = createOne(
      walk,
      schema['items'],
      `${pointer}/items`,
    );
}

/** The descriptor of one subschema; `true` says nothing, `false` hides. */
function createOne(
  walk: Walk,
  schema: unknown,
  pointer: string,
): WarPropertyDescriptor {
  if (schema === false) return { hidden: true };
  if (!isSchema(schema) || pointer.length > 2000) return {};
  const draft: Draft = { constraints: {} };
  applyNames(schema, draft, PLAIN);
  if (walk.options.extensions !== false) applyNames(schema, draft, EXTENSIONS);
  applyNames(schema, draft.constraints, RULES);
  applyType(schema, draft);
  applyValues(schema, draft);
  createNested(walk, schema, draft, pointer);
  for (const [keyword, map] of Object.entries(
    walk.options.keywordMapping ?? {},
  ))
    if (Object.hasOwn(schema, keyword))
      Object.assign(draft, map(schema[keyword], schema));
  handleUnknownKeywords(walk, schema, pointer);
  const { constraints, ...rest } = draft;
  return {
    ...rest,
    ...(Object.keys(constraints).length && { constraints }),
  };
}

/** `properties`, each with its `required`. */
function createMembers(
  walk: Walk,
  schema: Schema,
  pointer: string,
): Record<string, WarPropertyDescriptor> {
  const members = schema['properties'];
  if (!isSchema(members)) return {};
  const required =
    walk.options.requiredAsConstraint !== false &&
    Array.isArray(schema['required'])
      ? (schema['required'] as unknown[])
      : [];
  return Object.fromEntries(
    Object.entries(members).map(([key, child]) => {
      const at = `${pointer}/properties/${key.replace(/~/g, '~0').replace(/\//g, '~1')}`;
      const descriptor = createOne(walk, child, at);
      const { options, defaultValue } = descriptor;
      if (
        options &&
        defaultValue !== undefined &&
        !options.some((one) => isEqual(one, defaultValue))
      )
        walk.found.push(
          createDiagnostic('WPG-D003', {
            path: at,
            source: 'schema',
            detail: JSON.stringify(defaultValue),
          }),
        );
      return [
        key,
        required.includes(key)
          ? {
              ...descriptor,
              constraints: { ...descriptor.constraints, required: true },
            }
          : descriptor,
      ];
    }),
  );
}

const isReadable = (schema: unknown): boolean =>
  schema === true ||
  (isSchema(schema) &&
    (schema['properties'] === undefined || isSchema(schema['properties'])));

/** The descriptors of an object schema, one per property. */
export function getSchemaDescriptors(
  schema: unknown,
  options: WarPropertySchemaOptions = {},
): WarPropertySchemaResult {
  const walk: Walk = { options, found: [] };
  const failed = () => ({
    descriptors: {},
    valid: false,
    diagnostics: [createDiagnostic('WPG-D009', { path: '', source: 'schema' })],
  });
  if (!isReadable(schema)) return failed();
  try {
    const root = isSchema(schema) ? schema : {};
    const descriptors = createMembers(walk, root, '');
    handleUnknownKeywords(walk, root, '');
    return { descriptors, diagnostics: walk.found, valid: true };
  } catch {
    return failed();
  }
}
