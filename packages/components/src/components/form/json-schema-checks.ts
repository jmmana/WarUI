/** The keyword checks of the JSON Schema adapter, one group per kind of value. */
import { isSameFormData } from './form-data.js';
import type { JsonSchema, JsonSchemaRun } from './json-schema.js';

const FORMATS: Readonly<Record<string, RegExp>> = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  uri: /^[a-z][a-z\d+.-]*:[^\s]*$/i,
  url: /^https?:\/\/[^\s/$.?#][^\s]*$/i,
  date: /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,
  time: /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/i,
  'date-time': /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/i,
  uuid: /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i,
};

type Report = (key: string, values?: Record<string, unknown>) => void;

/** `minLength`, `maxLength`, `pattern` and `format`. */
export function applyStringKeywords(schema: JsonSchema, value: string, report: Report): void {
  const length = [...value].length;
  if (length < (schema.minLength ?? 0)) report('formTooShort', { minlength: schema.minLength });
  if (length > (schema.maxLength ?? Infinity))
    report('formTooLong', { maxlength: schema.maxLength });
  if (schema.pattern !== undefined && !isMatch(schema.pattern, value)) report('formPattern');
  const format = schema.format;
  if (format && Object.hasOwn(FORMATS, format) && !FORMATS[format]!.test(value))
    report(format === 'email' ? 'formEmail' : 'formInvalid');
}

/** A pattern the browser cannot compile accepts everything. */
function isMatch(pattern: string, value: string): boolean {
  try {
    return new RegExp(pattern, 'u').test(value);
  } catch {
    return true;
  }
}

/** `minimum`, `maximum`, their exclusive forms and `multipleOf`. */
export function applyNumberKeywords(schema: JsonSchema, value: number, report: Report): void {
  const { minimum, maximum, exclusiveMinimum, exclusiveMaximum, multipleOf } = schema;
  if (minimum !== undefined && value < minimum) report('formMin', { min: minimum });
  if (maximum !== undefined && value > maximum) report('formMax', { max: maximum });
  if (exclusiveMinimum !== undefined && value <= exclusiveMinimum)
    report('formMoreThan', { min: exclusiveMinimum });
  if (exclusiveMaximum !== undefined && value >= exclusiveMaximum)
    report('formLessThan', { max: exclusiveMaximum });
  if (multipleOf) {
    const ratio = value / multipleOf;
    if (Math.abs(ratio - Math.round(ratio)) > 1e-9) report('formStep');
  }
}

/** `minItems`, `maxItems`, `uniqueItems` and `items`. */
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
  const items = schema.items;
  if (items !== undefined && !Array.isArray(items))
    value.forEach((item, at) => run.check(items as JsonSchema, item, [...path, at]));
}
