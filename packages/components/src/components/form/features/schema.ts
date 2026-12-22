/** The adapter of the `schema` property (loaded when it is set). */
import type { WarStandardSchema } from '../form-types.js';
import type { JsonSchema } from '../json-schema.js';

const adapters = new WeakMap<object, WarStandardSchema>();

/** `schema` as a Standard Schema; a plain JSON Schema loads its adapter. */
export async function resolveSchema(
  schema: object,
  locale: () => string,
): Promise<WarStandardSchema> {
  if ('~standard' in schema) return schema as WarStandardSchema;
  let adapter = adapters.get(schema);
  if (!adapter) {
    const { createJsonSchemaValidator } = await import('../json-schema.js');
    let created: WarStandardSchema;
    try {
      created = createJsonSchemaValidator(schema as JsonSchema, { locale });
    } catch (error) {
      // A mistake of the page's author: say it outright; the form stays invalid.
      console.error(error);
      throw error;
    }
    adapters.set(schema, (adapter = created));
  }
  return adapter;
}
