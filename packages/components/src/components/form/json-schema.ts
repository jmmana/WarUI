/**
 * The optional JSON Schema adapter: the common keywords, as a Standard Schema.
 * war-form loads it when `schema` is a plain JSON Schema object.
 *
 * Supported: type, required, properties, additionalProperties, items,
 * minItems, maxItems, uniqueItems, minLength, maxLength, pattern, format
 * (email, uri, url, date, time, date-time, uuid), minimum, maximum,
 * exclusiveMinimum, exclusiveMaximum, multipleOf, enum, const, allOf, anyOf,
 * oneOf, not, if/then/else, and `errorMessage` to replace a message.
 *
 * Not supported (reported in `unsupported`): $ref, $defs, definitions,
 * $dynamicRef, prefixItems, tuple `items`, contains, minContains, maxContains,
 * patternProperties, propertyNames, minProperties, maxProperties,
 * dependencies, dependentRequired, dependentSchemas, unevaluatedItems,
 * unevaluatedProperties, contentEncoding, contentMediaType, contentSchema.
 */
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { en } from '@warlockcode/warui-core/i18n/messages/form';
import { lookupMessage, registerMessages } from '../../base/messages.js';
import { isPlainObject } from '../../functions/layout/is-plain-object.js';
import { isSameFormData } from './form-data.js';
import {
  applyArrayKeywords,
  applyNumberKeywords,
  applyStringKeywords,
} from './json-schema-checks.js';
import type { WarStandardSchema, WarStandardSchemaIssue } from './form-types.js';

registerMessages('form', 'en', en);

export interface JsonSchema {
  type?: string | readonly string[];
  properties?: Readonly<Record<string, JsonSchema | boolean>>;
  required?: readonly string[];
  additionalProperties?: JsonSchema | boolean;
  items?: JsonSchema | boolean | readonly unknown[];
  minItems?: number;
  maxItems?: number;
  uniqueItems?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  format?: string;
  minimum?: number;
  maximum?: number;
  exclusiveMinimum?: number;
  exclusiveMaximum?: number;
  multipleOf?: number;
  enum?: readonly unknown[];
  const?: unknown;
  allOf?: readonly JsonSchema[];
  anyOf?: readonly JsonSchema[];
  oneOf?: readonly JsonSchema[];
  not?: JsonSchema;
  if?: JsonSchema;
  then?: JsonSchema;
  else?: JsonSchema;
  /** Replaces every message of this schema (a common extension). */
  errorMessage?: string;
  [keyword: string]: unknown;
}

export interface JsonSchemaRun {
  check(schema: JsonSchema | boolean, value: unknown, path: readonly PropertyKey[]): void;
}

export interface JsonSchemaOptions {
  /** Locale of the messages; defaults to the browser's. */
  locale?: string | (() => string);
}

const UNSUPPORTED = new Set(
  (
    '$ref $defs definitions $dynamicRef prefixItems contains minContains maxContains ' +
    'patternProperties propertyNames minProperties maxProperties dependencies ' +
    'dependentRequired dependentSchemas unevaluatedItems unevaluatedProperties ' +
    'contentEncoding contentMediaType contentSchema'
  ).split(' '),
);
const SCHEMA_MAPS = ['properties'];
const SCHEMA_LISTS = ['allOf', 'anyOf', 'oneOf'];
const SCHEMA_SLOTS = ['items', 'additionalProperties', 'not', 'if', 'then', 'else'];

/** The keywords of a schema that this adapter ignores. */
function getUnsupportedKeywords(schema: unknown, found = new Set<string>()): Set<string> {
  if (!isPlainObject(schema)) return found;
  for (const key of Object.keys(schema)) if (UNSUPPORTED.has(key)) found.add(key);
  if (Array.isArray(schema['items'])) found.add('items (tuple)');
  const children = [
    ...SCHEMA_SLOTS.map((key) => schema[key]),
    ...SCHEMA_MAPS.flatMap((key) => Object.values((schema[key] ?? {}) as Record<string, unknown>)),
    ...SCHEMA_LISTS.flatMap((key) => (schema[key] ?? []) as unknown[]),
  ];
  for (const child of children) getUnsupportedKeywords(child, found);
  return found;
}

/** An empty input is a missing value, except where the type says otherwise. */
const isMissing = (value: unknown): boolean =>
  value === undefined || value === null || value === '';

function isType(type: string, value: unknown): boolean {
  if (type === 'array') return Array.isArray(value);
  if (type === 'object') return isPlainObject(value);
  if (type === 'null') return value === null;
  if (type === 'integer') return Number.isInteger(value);
  if (type === 'number') return typeof value === 'number' && Number.isFinite(value);
  return typeof value === type;
}

/** Text typed for a number is read as one, as the user meant it. */
function resolveTypedValue(schema: JsonSchema, value: unknown): unknown {
  const type = schema.type;
  if ((type === 'number' || type === 'integer') && typeof value === 'string' && value.trim()) {
    const number = Number(value);
    return Number.isNaN(number) ? value : number;
  }
  return value;
}

type Issues = WarStandardSchemaIssue[];

class SchemaRun implements JsonSchemaRun {
  readonly issues: Issues = [];
  readonly locale: string;

  constructor(locale: string) {
    this.locale = locale;
  }

  check(schema: JsonSchema | boolean, raw: unknown, path: readonly PropertyKey[]): void {
    const report = (key: string, values?: Record<string, unknown>, at = path): void => {
      const own = typeof schema === 'object' ? schema.errorMessage : undefined;
      this.issues.push({ path: at, message: own ?? lookupMessage(key, this.locale, values as never) });
    };
    if (schema === false) return report('formInvalid');
    if (schema === true || !isPlainObject(schema)) return;
    const value = resolveTypedValue(schema, raw);
    this.#applyChoices(schema, value, report);
    const types = schema.type === undefined ? [] : [schema.type].flat();
    if (types.length && !types.some((type) => isType(type, value)))
      return report(types[0] === 'number' || types[0] === 'integer' ? 'formNumber' : 'formInvalid');
    if (typeof value === 'string') applyStringKeywords(schema, value, report);
    else if (typeof value === 'number') applyNumberKeywords(schema, value, report);
    else if (Array.isArray(value)) applyArrayKeywords(this, schema, value, path, report);
    else if (isPlainObject(value)) this.#applyObject(schema, value, path, report);
    this.#applyCombined(schema, value, path, report);
  }

  #applyChoices(schema: JsonSchema, value: unknown, report: (key: string) => void): void {
    if (schema.enum && !schema.enum.some((item) => isSameFormData(item, value)))
      report('formChoice');
    if (schema.const !== undefined && !isSameFormData(schema.const, value)) report('formInvalid');
  }

  #applyObject(
    schema: JsonSchema,
    value: Record<string, unknown>,
    path: readonly PropertyKey[],
    report: (key: string, values?: Record<string, unknown>, at?: PropertyKey[]) => void,
  ): void {
    const properties = schema.properties ?? {};
    const required = new Set(schema.required ?? []);
    for (const key of required)
      if (!Object.hasOwn(value, key) || isMissing(value[key]))
        report('formRequired', undefined, [...path, key]);
    for (const [key, item] of Object.entries(value)) {
      if (isMissing(item)) continue;
      const child = Object.hasOwn(properties, key)
        ? properties[key]!
        : schema.additionalProperties;
      if (child === false) report('formUnknown', undefined, [...path, key]);
      else if (child !== undefined) this.check(child, item, [...path, key]);
    }
  }

  /** True when a value satisfies a schema, without reporting. */
  #isPassing(schema: JsonSchema, value: unknown): boolean {
    const probe = new SchemaRun(this.locale);
    probe.check(schema, value, []);
    return probe.issues.length === 0;
  }

  #applyCombined(
    schema: JsonSchema,
    value: unknown,
    path: readonly PropertyKey[],
    report: (key: string) => void,
  ): void {
    for (const part of schema.allOf ?? []) this.check(part, value, path);
    if (schema.anyOf && !schema.anyOf.some((part) => this.#isPassing(part, value)))
      report('formInvalid');
    if (schema.oneOf && schema.oneOf.filter((part) => this.#isPassing(part, value)).length !== 1)
      report('formInvalid');
    if (schema.not && this.#isPassing(schema.not, value)) report('formInvalid');
    if (schema.if) {
      const branch = this.#isPassing(schema.if, value) ? schema.then : schema.else;
      if (branch) this.check(branch, value, path);
    }
  }
}

/** A Standard Schema for a JSON Schema object, plus the keywords it ignores. */
export function createJsonSchemaValidator(
  schema: JsonSchema,
  options: JsonSchemaOptions = {},
): WarStandardSchema & { readonly unsupported: readonly string[] } {
  const { locale } = options;
  return {
    unsupported: [...getUnsupportedKeywords(schema)],
    '~standard': {
      version: 1,
      vendor: 'warui-json-schema',
      validate(value) {
        const run = new SchemaRun(
          resolveLocale(typeof locale === 'function' ? locale() : locale),
        );
        run.check(schema, value, []);
        return run.issues.length ? { issues: run.issues } : { value };
      },
    },
  };
}
