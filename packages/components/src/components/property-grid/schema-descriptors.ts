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
 * | exclusiveMinimum, Maximum | `constraints.exclusiveMin`, `exclusiveMax`  |
 * | multipleOf                | `constraints.step`                          |
 * | minLength, maxLength      | the same constraints                        |
 * | pattern                   | `constraints.pattern`                       |
 * | format                    | `date`, `color` types; `email`, `uri` rules |
 * | readOnly, writeOnly       | `readOnly`; the `password` editor           |
 * | required                  | `constraints.required` of each property     |
 * | properties, items         | `children`, `itemDescriptor`                |
 * | minItems, maxItems        | the same constraints                        |
 * | uniqueItems               | `constraints.uniqueItems`                   |
 * | x-war-editor, -category   | `editor`, `category`                        |
 * | x-war-order               | `order`                                     |
 * | $ref, $defs, allOf        | followed and joined                         |
 * | oneOf, anyOf              | the branch of the value; a selector         |
 * | if, then, else            | decided by the value                        |
 */
import { createDiagnostic } from './descriptor-diagnostics.js';
import {
  getResolved,
  isSchema,
  type Composition,
  type Schema,
  type SchemaVariant,
} from './schema-composition.js';
import { isEqual } from './object-path.js';
import {
  applyNames,
  applyType,
  applyValues,
  EXTENSIONS,
  PLAIN,
  READ,
  RULES,
  type Draft,
} from './schema-keywords.js';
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
  /** Where `oneOf` or `anyOf` leave a choice. */
  readonly variants?: readonly SchemaVariant[];
}

interface Walk {
  readonly options: WarPropertySchemaOptions;
  readonly found: WarPropertyDescriptorDiagnostic[];
  readonly composition: Composition;
}

/** Where in the schema and in the object a subschema is. */
interface Place {
  readonly pointer: string;
  readonly path: readonly string[];
  readonly value: unknown;
  /** The `$ref` followed to get here: what stops a schema that repeats. */
  readonly depth: number;
}

/** True when the node, or a branch of it, goes to another definition. */
function hasRef(node: Schema): boolean {
  const { allOf, oneOf, anyOf, then, else: other } = node;
  return [node, allOf, oneOf, anyOf, then, other]
    .flat()
    .some((one) => isSchema(one) && '$ref' in one);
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
          locale: walk.options.locale,
        }),
      );
}

function createNested(
  walk: Walk,
  schema: Schema,
  draft: Draft,
  place: Place,
): void {
  if (Object.hasOwn(schema, 'properties'))
    draft['children'] = createMembers(walk, schema, place);
  if (isSchema(schema['items']) || typeof schema['items'] === 'boolean')
    draft['itemDescriptor'] = createOne(walk, schema['items'], {
      pointer: `${place.pointer}/items`,
      path: [...place.path, '*'],
      value: undefined,
      depth: place.depth,
    });
}

/** The descriptor of one subschema; `true` says nothing, `false` hides. */
function createOne(
  walk: Walk,
  given: unknown,
  place: Place,
): WarPropertyDescriptor {
  const { pointer, path, value, depth } = place;
  if (given === false) return { hidden: true };
  if (!isSchema(given) || pointer.length > 2000) return {};
  const schema = getResolved(walk.composition, given, value, path, depth);
  const inner = { ...place, depth: depth + (hasRef(given) ? 1 : 0) };
  const draft: Draft = { constraints: {} };
  applyNames(schema, draft, PLAIN);
  if (walk.options.extensions !== false) applyNames(schema, draft, EXTENSIONS);
  applyNames(schema, draft.constraints, RULES);
  applyType(schema, draft);
  applyValues(schema, draft);
  createNested(walk, schema, draft, inner);
  for (const [keyword, map] of Object.entries(
    walk.options.keywordMapping ?? {},
  ))
    if (Object.hasOwn(schema, keyword))
      Object.assign(draft, map(schema[keyword], schema));
  handleUnknownKeywords(walk, schema, pointer);
  const messages = walk.options.messageOverrides;
  if (messages) draft.constraints['messages'] = messages;
  const { constraints, ...rest } = draft;
  return {
    ...rest,
    ...(Object.keys(constraints).length && { constraints }),
  };
}

/** A default that the `enum` does not offer is told. */
function handleDefault(
  walk: Walk,
  { options, defaultValue }: WarPropertyDescriptor,
  path: string,
): void {
  if (!options || defaultValue === undefined) return;
  if (options.some((one) => isEqual(one, defaultValue))) return;
  walk.found.push(
    createDiagnostic('WPG-D003', {
      path,
      source: 'schema',
      detail: JSON.stringify(defaultValue),
      locale: walk.options.locale,
    }),
  );
}

/** `properties`, each with its `required`. */
function createMembers(
  walk: Walk,
  schema: Schema,
  place: Place,
): Record<string, WarPropertyDescriptor> {
  const members = schema['properties'];
  if (!isSchema(members)) return {};
  const required =
    walk.options.requiredAsConstraint !== false &&
    Array.isArray(schema['required'])
      ? (schema['required'] as unknown[])
      : [];
  const found = Object.fromEntries(
    Object.entries(members).map(([key, child]) => {
      const at = `${place.pointer}/properties/${key.replace(/~/g, '~0').replace(/\//g, '~1')}`;
      const descriptor = createOne(walk, child, {
        pointer: at,
        path: [...place.path, key],
        value: isSchema(place.value) ? place.value[key] : undefined,
        depth: place.depth,
      });
      handleDefault(walk, descriptor, at);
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
  return getVariantFields(
    found,
    walk.composition.variants,
    place.path.join('.'),
  );
}

/**
 * In one object, the selector stands for the naming property, and the fields of
 * the other branches are hidden.
 */
function getVariantFields(
  descriptors: Record<string, WarPropertyDescriptor>,
  variants: readonly SchemaVariant[],
  at: string,
): Record<string, WarPropertyDescriptor> {
  for (const { path, key, fields } of variants) {
    if (path.join('.') !== at) continue;
    for (const name of fields.flat()) descriptors[name] ??= { hidden: true };
    // Without its `const`, which would not let the other branch be written.
    if (key) descriptors[key] = { hidden: true };
  }
  return descriptors;
}

const isReadable = (schema: unknown): boolean =>
  schema === true ||
  (isSchema(schema) &&
    (schema['properties'] === undefined || isSchema(schema['properties'])));

/** What the reading of one schema carries along. */
function createWalk(schema: unknown, options: WarPropertySchemaOptions): Walk {
  const found: WarPropertyDescriptorDiagnostic[] = [];
  const composition: Composition = {
    root: schema,
    maxDepth: options.maxRefDepth ?? 8,
    resolver: options.refResolver,
    strategy: options.variantSelector ?? 'const',
    chosen: options.variants ?? {},
    variants: [],
    report: (code, detail) =>
      found.push(
        createDiagnostic(code, {
          path: detail,
          source: 'schema',
          detail,
          locale: options.locale,
        }),
      ),
  };
  return { options, found, composition };
}

/** The descriptors of an object schema, one per property. */
export function getSchemaDescriptors(
  schema: unknown,
  options: WarPropertySchemaOptions = {},
): WarPropertySchemaResult {
  const walk = createWalk(schema, options);
  const { found, composition } = walk;
  const failed = () => ({
    descriptors: {},
    valid: false,
    diagnostics: [
      createDiagnostic('WPG-D009', {
        path: '',
        source: 'schema',
        locale: options.locale,
      }),
    ],
  });
  if (!isReadable(schema)) return failed();
  try {
    const root = getResolved(composition, schema, options.value, []);
    const descriptors = createMembers(walk, root, {
      pointer: '',
      path: [],
      value: options.value,
      depth: 0,
    });
    handleUnknownKeywords(walk, root, '');
    const { variants } = composition;
    return {
      descriptors,
      diagnostics: found,
      valid: true,
      ...(variants.length && { variants }),
    };
  } catch {
    return failed();
  }
}
