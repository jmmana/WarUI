/**
 * The optional JSON Schema adapter, as a Standard Schema. war-form loads it
 * when `schema` is a plain JSON Schema object.
 *
 * Supported: type, required, properties, additionalProperties, propertyNames,
 * minProperties, maxProperties, dependentRequired (and `dependencies` lists),
 * items, prefixItems, tuple items with additionalItems, minItems, maxItems,
 * uniqueItems, minLength, maxLength, pattern, format (email, uri, url, date,
 * time, date-time, uuid; password is ignored), minimum, maximum,
 * exclusiveMinimum, exclusiveMaximum, multipleOf, enum, const, allOf, anyOf,
 * oneOf, not, if/then/else, local $ref ($defs, definitions, recursive), and
 * `errorMessage` to replace a message. Annotations and `x-` keys are silent.
 *
 * Anything else (remote $ref, $anchor, $dynamicRef, patternProperties,
 * contains, dependentSchemas, unevaluated*, another format, an invalid
 * pattern…) makes `createJsonSchemaValidator` throw, unless
 * `ignoreUnsupported` is set; `unsupported` then lists it.
 */
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { en } from '@warlockcode/warui-core/i18n/messages/form';
import { lookupMessage, registerMessages } from '../../base/messages.js';
import { isPlainObject } from '../../functions/layout/is-plain-object.js';
import { isSameFormData } from './form-data.js';
import {
  applyArrayKeywords,
  applyNumberKeywords,
  applyObjectKeywords,
  applyStringKeywords,
  type Report,
} from './json-schema-checks.js';
import { getUnsupportedKeywords, resolveReference } from './json-schema-keywords.js';
import type { WarStandardSchema, WarStandardSchemaIssue } from './form-types.js';

registerMessages('form', 'en', en);

export interface JsonSchema {
  type?: string | readonly string[];
  properties?: Readonly<Record<string, JsonSchema | boolean>>;
  required?: readonly string[];
  additionalProperties?: JsonSchema | boolean;
  items?: JsonSchema | boolean | readonly JsonSchema[];
  additionalItems?: JsonSchema | boolean;
  prefixItems?: readonly (JsonSchema | boolean)[];
  propertyNames?: JsonSchema | boolean;
  minProperties?: number;
  maxProperties?: number;
  dependentRequired?: Readonly<Record<string, readonly string[]>>;
  dependencies?: Readonly<Record<string, unknown>>;
  $ref?: string;
  $defs?: Readonly<Record<string, JsonSchema | boolean>>;
  definitions?: Readonly<Record<string, JsonSchema | boolean>>;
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
  /** True when a value satisfies a schema, without reporting. */
  isPassing(schema: JsonSchema | boolean, value: unknown, path?: readonly PropertyKey[]): boolean;
}

export interface JsonSchemaOptions {
  /** Locale of the messages; defaults to the browser's. */
  locale?: string | (() => string);
  /** Accept a schema with keywords the adapter cannot apply, and skip them. */
  ignoreUnsupported?: boolean;
}

function isType(type: string, value: unknown): boolean {
  if (type === 'array') return Array.isArray(value);
  if (type === 'object') return isPlainObject(value);
  if (type === 'null') return value === null;
  if (type === 'integer') return Number.isInteger(value);
  if (type === 'number') return typeof value === 'number' && Number.isFinite(value);
  return typeof value === type;
}

/** Text typed for a number is read as one, as the user meant it. */
function resolveTypedValue(types: readonly string[], value: unknown): unknown {
  const wantsNumber = types.includes('number') || types.includes('integer');
  if (wantsNumber && !types.includes('string') && typeof value === 'string' && value.trim()) {
    const number = Number(value);
    return Number.isNaN(number) ? value : number;
  }
  return value;
}

class SchemaRun implements JsonSchemaRun {
  readonly issues: WarStandardSchemaIssue[] = [];
  /** The references being applied, by place, so a cycle stops. */
  readonly #active: Map<unknown, Set<string>>;

  constructor(
    readonly root: unknown,
    readonly locale: string,
    active = new Map<unknown, Set<string>>(),
  ) {
    this.#active = active;
  }

  check(schema: JsonSchema | boolean, raw: unknown, path: readonly PropertyKey[]): void {
    const report: Report = (key, values, at = path) => {
      const own = typeof schema === 'object' ? schema.errorMessage : undefined;
      this.issues.push({
        path: at,
        message: own ?? lookupMessage(key, this.locale, values as never),
      });
    };
    if (schema === false) return report('formInvalid');
    if (schema === true || !isPlainObject(schema)) return;
    if (typeof schema.$ref === 'string') this.#applyReference(schema.$ref, raw, path);
    const types = schema.type === undefined ? [] : [schema.type].flat();
    const value = resolveTypedValue(types, raw);
    this.#applyChoices(schema, value, report);
    if (types.length && !types.some((type) => isType(type, value)))
      return report(types[0] === 'number' || types[0] === 'integer' ? 'formNumber' : 'formInvalid');
    if (typeof value === 'string') applyStringKeywords(schema, value, report);
    else if (typeof value === 'number') applyNumberKeywords(schema, value, report);
    else if (Array.isArray(value)) applyArrayKeywords(this, schema, value, path, report);
    else if (isPlainObject(value)) applyObjectKeywords(this, schema, value, path, report);
    this.#applyCombined(schema, value, path, report);
  }

  /** A reference met again at the same place adds nothing: skip it. */
  #applyReference(reference: string, value: unknown, path: readonly PropertyKey[]): void {
    const target = resolveReference(this.root, reference) as JsonSchema | boolean | undefined;
    if (target === undefined) return;
    const place = JSON.stringify(path.map(String));
    let places = this.#active.get(target);
    if (!places) this.#active.set(target, (places = new Set<string>()));
    if (places.has(place)) return;
    places.add(place);
    this.check(target, value, path);
    places.delete(place);
  }

  #applyChoices(schema: JsonSchema, value: unknown, report: Report): void {
    if (schema.enum && !schema.enum.some((item) => isSameFormData(item, value)))
      report('formChoice');
    if (schema.const !== undefined && !isSameFormData(schema.const, value)) report('formInvalid');
  }

  isPassing(
    schema: JsonSchema | boolean,
    value: unknown,
    path: readonly PropertyKey[] = [],
  ): boolean {
    // A probe shares the references being applied, so it cannot loop either.
    const probe = new SchemaRun(this.root, this.locale, this.#active);
    probe.check(schema, value, path);
    return probe.issues.length === 0;
  }

  #applyCombined(
    schema: JsonSchema,
    value: unknown,
    path: readonly PropertyKey[],
    report: Report,
  ): void {
    for (const part of schema.allOf ?? []) this.check(part, value, path);
    const passes = (part: JsonSchema) => this.isPassing(part, value, path);
    if (schema.anyOf && !schema.anyOf.some(passes)) report('formInvalid');
    if (schema.oneOf && schema.oneOf.filter(passes).length !== 1) report('formInvalid');
    if (schema.not && passes(schema.not)) report('formInvalid');
    if (schema.if) {
      const branch = passes(schema.if) ? schema.then : schema.else;
      if (branch) this.check(branch, value, path);
    }
  }
}

/**
 * A Standard Schema for a JSON Schema object. Throws when the schema has a
 * keyword it cannot apply, so data is never passed as valid by omission.
 */
export function createJsonSchemaValidator(
  schema: JsonSchema,
  options: JsonSchemaOptions = {},
): WarStandardSchema & { readonly unsupported: readonly string[] } {
  const { locale, ignoreUnsupported } = options;
  const unsupported = getUnsupportedKeywords(schema);
  if (unsupported.length && !ignoreUnsupported)
    throw new Error(
      `war-form JSON Schema: cannot apply ${unsupported.join(', ')}. ` +
        'Remove it, or pass `createJsonSchemaValidator(schema, { ignoreUnsupported: true })` as `schema`.',
    );
  return {
    unsupported,
    '~standard': {
      version: 1,
      vendor: 'warui-json-schema',
      validate(value) {
        const run = new SchemaRun(
          schema,
          resolveLocale(typeof locale === 'function' ? locale() : locale),
        );
        run.check(schema, value, []);
        return run.issues.length ? { issues: run.issues } : { value };
      },
    },
  };
}
