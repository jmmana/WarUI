/** Minimal JSON Schema subset used by the command catalogue. Errors carry a JSON Pointer, the failing keyword and a message. */
export interface JsonSchema {
  readonly type?: 'object' | 'array' | 'string' | 'number' | 'integer' | 'boolean';
  readonly enum?: readonly (string | number | boolean)[];
  readonly properties?: Readonly<Record<string, JsonSchema>>;
  readonly required?: readonly string[];
  readonly additionalProperties?: boolean;
  readonly items?: JsonSchema;
  readonly minItems?: number;
  readonly maxItems?: number;
  readonly minimum?: number;
  readonly maximum?: number;
  readonly minLength?: number;
  readonly maxLength?: number;
  readonly const?: string | number | boolean;
  readonly description?: string;
}

export interface ValidationError { readonly pointer: string; readonly keyword: string; readonly message: string }

const esc = (k: string) => k.replace(/~/g, '~0').replace(/\//g, '~1');

export function validateJson(schema: JsonSchema, value: unknown, options: { readonly allowAdditionalProperties?: boolean } = {}, pointer = '', out: ValidationError[] = []): ValidationError[] {
  const fail = (keyword: string, message: string) => { out.push({ pointer, keyword, message }); };
  const t = schema.type;
  if (t) {
    const ok = t === 'array' ? Array.isArray(value) : t === 'object' ? typeof value === 'object' && value !== null && !Array.isArray(value) : t === 'integer' ? typeof value === 'number' && Number.isInteger(value) : t === 'number' ? typeof value === 'number' && Number.isFinite(value) : typeof value === t;
    if (!ok) { fail('type', `expected ${t}`); return out; }
  }
  if (schema.const !== undefined && value !== schema.const) fail('const', `expected ${JSON.stringify(schema.const)}`);
  if (schema.enum && !schema.enum.includes(value as string)) fail('enum', `must be one of: ${schema.enum.join(', ')}`);
  if (typeof value === 'number') {
    if (schema.minimum !== undefined && value < schema.minimum) fail('minimum', `must be at least ${schema.minimum}`);
    if (schema.maximum !== undefined && value > schema.maximum) fail('maximum', `must be at most ${schema.maximum}`);
  }
  if (typeof value === 'string') {
    if (schema.minLength !== undefined && value.length < schema.minLength) fail('minLength', `must have at least ${schema.minLength} characters`);
    if (schema.maxLength !== undefined && value.length > schema.maxLength) fail('maxLength', `must have at most ${schema.maxLength} characters`);
  }
  if (Array.isArray(value)) {
    if (schema.minItems !== undefined && value.length < schema.minItems) fail('minItems', `needs at least ${schema.minItems} items`);
    if (schema.maxItems !== undefined && value.length > schema.maxItems) fail('maxItems', `allows at most ${schema.maxItems} items`);
    if (schema.items) value.forEach((item, i) => validateJson(schema.items as JsonSchema, item, options, `${pointer}/${i}`, out));
  }
  if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
    const obj = value as Record<string, unknown>;
    for (const key of schema.required ?? []) if (!(key in obj)) out.push({ pointer: `${pointer}/${esc(key)}`, keyword: 'required', message: `"${key}" is required` });
    for (const [key, sub] of Object.entries(schema.properties ?? {})) if (key in obj) validateJson(sub, obj[key], options, `${pointer}/${esc(key)}`, out);
    if (schema.additionalProperties === false && !options.allowAdditionalProperties)
      for (const key of Object.keys(obj)) if (!(key in (schema.properties ?? {}))) out.push({ pointer: `${pointer}/${esc(key)}`, keyword: 'additionalProperties', message: `unknown property "${key}"` });
  }
  return out;
}
