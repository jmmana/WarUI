/** The keyword checks of the JSON Schema adapter, one group per kind of value. */
import { isPlainObject } from '../../functions/layout/is-plain-object.js';
import { isSameFormData } from './form-data.js';
import { FORMATS, parsePattern } from './json-schema-keywords.js';
import type { JsonSchema, JsonSchemaRun } from './json-schema.js';

export type Report = (
  key: string,
  values?: Record<string, unknown>,
  at?: readonly PropertyKey[],
) => void;

/** An empty input is a missing value, except where the type says otherwise. */
const isMissing = (value: unknown): boolean =>
  value === undefined || value === null || value === '';

/** `minLength`, `maxLength`, `pattern` and `format`. */
export function applyStringKeywords(schema: JsonSchema, value: string, report: Report): void {
  const length = [...value].length;
  if (length < (schema.minLength ?? 0)) report('formTooShort', { minlength: schema.minLength });
  if (length > (schema.maxLength ?? Infinity))
    report('formTooLong', { maxlength: schema.maxLength });
  if (schema.pattern !== undefined && parsePattern(schema.pattern)?.test(value) === false)
    report('formPattern');
  const format = schema.format;
  if (format && Object.hasOwn(FORMATS, format) && !FORMATS[format]!.test(value))
    report(format === 'email' ? 'formEmail' : 'formInvalid');
}

/** `minimum`, `maximum`, their exclusive forms and `multipleOf`. */
export function applyNumberKeywords(schema: JsonSchema, value: number, report: Report): void {
  const { minimum, maximum, exclusiveMinimum, exclusiveMaximum, multipleOf } = schema;
  if (minimum !== undefined && value < minimum) report('formMin', { min: minimum });
  if (maximum !== undefined && value > maximum) report('formMax', { max: maximum });
  if (typeof exclusiveMinimum === 'number' && value <= exclusiveMinimum)
    report('formMoreThan', { min: exclusiveMinimum });
  if (typeof exclusiveMaximum === 'number' && value >= exclusiveMaximum)
    report('formLessThan', { max: exclusiveMaximum });
  if (multipleOf) {
    const ratio = value / multipleOf;
    if (Math.abs(ratio - Math.round(ratio)) > 1e-9) report('formStep');
  }
}

/** `prefixItems` (or a tuple `items`) by position, then the schema of the rest. */
function applyItemSchemas(
  run: JsonSchemaRun,
  schema: JsonSchema,
  value: readonly unknown[],
  path: readonly PropertyKey[],
): void {
  const tuple = Array.isArray(schema.items) ? (schema.items as JsonSchema[]) : undefined;
  const heads = schema.prefixItems ?? tuple ?? [];
  const rest = tuple ? schema.additionalItems : (schema.items as JsonSchema | boolean | undefined);
  value.forEach((item, at) => {
    const child = at < heads.length ? heads[at] : rest;
    if (child !== undefined) run.check(child, item, [...path, at]);
  });
}

/** `minItems`, `maxItems`, `uniqueItems` and the item schemas. */
export function applyArrayKeywords(
  run: JsonSchemaRun,
  schema: JsonSchema,
  value: readonly unknown[],
  path: readonly PropertyKey[],
  report: Report,
): void {
  if (value.length < (schema.minItems ?? 0)) report('formMinItems', { min: schema.minItems });
  if (value.length > (schema.maxItems ?? Infinity))
    report('formMaxItems', { max: schema.maxItems });
  if (
    schema.uniqueItems &&
    value.some((item, at) => value.findIndex((other) => isSameFormData(item, other)) !== at)
  )
    report('formUnique');
  applyItemSchemas(run, schema, value, path);
}

/** `required` and `dependentRequired` (or the list form of `dependencies`). */
function applyRequired(
  schema: JsonSchema,
  present: ReadonlySet<string>,
  path: readonly PropertyKey[],
  report: Report,
): void {
  const needed = new Set(schema.required ?? []);
  const rules = { ...schema.dependencies, ...schema.dependentRequired };
  for (const [trigger, names] of Object.entries(rules))
    if (present.has(trigger) && Array.isArray(names))
      for (const name of names as string[]) needed.add(name);
  for (const key of needed)
    if (!present.has(key)) report('formRequired', undefined, [...path, key]);
}

/** The keywords of an object: its keys, how many there are and their values. */
export function applyObjectKeywords(
  run: JsonSchemaRun,
  schema: JsonSchema,
  value: Record<string, unknown>,
  path: readonly PropertyKey[],
  report: Report,
): void {
  const entries = Object.entries(value).filter(([, item]) => !isMissing(item));
  applyRequired(schema, new Set(entries.map(([key]) => key)), path, report);
  if (entries.length < (schema.minProperties ?? 0))
    report('formMinItems', { min: schema.minProperties });
  if (entries.length > (schema.maxProperties ?? Infinity))
    report('formMaxItems', { max: schema.maxProperties });
  const properties = isPlainObject(schema.properties) ? schema.properties : {};
  for (const [key, item] of entries) {
    if (schema.propertyNames !== undefined && !run.isPassing(schema.propertyNames, key))
      report('formUnknown', undefined, [...path, key]);
    const child = Object.hasOwn(properties, key) ? properties[key]! : schema.additionalProperties;
    if (child === false) report('formUnknown', undefined, [...path, key]);
    else if (child !== undefined) run.check(child, item, [...path, key]);
  }
}
