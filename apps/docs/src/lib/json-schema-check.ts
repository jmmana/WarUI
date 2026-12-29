/** The part of JSON Schema that the data files of the docs use. */
export interface JsonSchema {
  type?: 'object' | 'array' | 'string' | 'number' | 'boolean';
  const?: unknown;
  enum?: unknown[];
  pattern?: string;
  minLength?: number;
  minItems?: number;
  required?: string[];
  properties?: Record<string, JsonSchema>;
  additionalProperties?: boolean;
  items?: JsonSchema;
}

const getType = (value: unknown): string =>
  Array.isArray(value) ? 'array' : value === null ? 'null' : typeof value;

function checkScalar(value: unknown, schema: JsonSchema): string {
  if (schema.type && getType(value) !== schema.type)
    return `not ${schema.type}`;
  if ('const' in schema && value !== schema.const) return 'wrong constant';
  if (schema.enum && !schema.enum.includes(value))
    return 'not an allowed value';
  if (typeof value !== 'string') return '';
  if (value.length < (schema.minLength ?? 0)) return 'too short';
  return schema.pattern && !new RegExp(schema.pattern, 'u').test(value)
    ? 'wrong format'
    : '';
}

/** Every place where a value breaks the schema, as `path: reason`. */
export function findSchemaErrors(
  value: unknown,
  schema: JsonSchema,
  path = '$',
): string[] {
  const reason = checkScalar(value, schema);
  if (reason) return [`${path}: ${reason}`];
  if (Array.isArray(value)) {
    const short = value.length < (schema.minItems ?? 0);
    return [
      ...(short ? [`${path}: too few items`] : []),
      ...value.flatMap((item, at) =>
        findSchemaErrors(item, schema.items ?? {}, `${path}[${at}]`),
      ),
    ];
  }
  if (getType(value) !== 'object') return [];
  const entries = value as Record<string, unknown>;
  const known = schema.properties ?? {};
  const missing = (schema.required ?? []).filter((key) => !(key in entries));
  return [
    ...missing.map((key) => `${path}.${key}: missing`),
    ...Object.entries(entries).flatMap(([key, item]) => {
      const rule = known[key];
      if (rule) return findSchemaErrors(item, rule, `${path}.${key}`);
      return schema.additionalProperties === false
        ? [`${path}.${key}: unknown`]
        : [];
    }),
  ];
}
