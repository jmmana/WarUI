/** Which keywords of a schema the adapter cannot apply, and local `$ref` targets. */
import { isPlainObject } from '../../functions/layout/is-plain-object.js';

/** Applied by the adapter. */
const ASSERTIONS =
  'type required properties additionalProperties items additionalItems prefixItems ' +
  'minItems maxItems uniqueItems minLength maxLength pattern format minimum maximum ' +
  'exclusiveMinimum exclusiveMaximum multipleOf enum const allOf anyOf oneOf not ' +
  'if then else $ref dependentRequired dependencies minProperties maxProperties propertyNames';
/** They never make data invalid, so they pass in silence. */
const ANNOTATIONS =
  '$schema $id $comment $defs definitions title description examples default ' +
  'deprecated readOnly writeOnly contentEncoding contentMediaType contentSchema errorMessage';
const KNOWN = new Set(`${ASSERTIONS} ${ANNOTATIONS}`.split(' '));

export const FORMATS: Readonly<Record<string, RegExp>> = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  uri: /^[a-z][a-z\d+.-]*:[^\s]*$/i,
  url: /^https?:\/\/[^\s/$.?#][^\s]*$/i,
  date: /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,
  time: /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/i,
  'date-time': /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/i,
  uuid: /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i,
};

/** A pattern as written for JSON Schema; undefined when no browser mode accepts it. */
export function parsePattern(pattern: string): RegExp | undefined {
  for (const flags of ['u', '']) {
    try {
      return new RegExp(pattern, flags);
    } catch {
      // Some patterns (an escaped hyphen) are only valid without the `u` flag.
    }
  }
  return undefined;
}

/** The schema a local reference (`#`, `#/$defs/a`) points to. */
export function resolveReference(root: unknown, reference: string): unknown {
  if (reference === '#') return root;
  if (!reference.startsWith('#/')) return undefined;
  let current = root;
  for (const part of reference.slice(2).split('/')) {
    // A `%` that is not an escape is part of the name.
    const key = part
      .replace(/%([\da-f]{2})/gi, (_, code: string) => String.fromCharCode(parseInt(code, 16)))
      .replace(/~1/g, '/')
      .replace(/~0/g, '~');
    if (current === null || typeof current !== 'object') return undefined;
    // Own keys only, so a reference can never reach a prototype.
    if (!Object.hasOwn(current, key)) return undefined;
    current = (current as Record<string, unknown>)[key];
  }
  return current;
}

/** What is wrong with one keyword of a schema, in words for its author. */
function getKeywordProblem(
  schema: Record<string, unknown>,
  key: string,
  root: unknown,
): string | undefined {
  const value = schema[key];
  if (!KNOWN.has(key)) return key.startsWith('x-') ? undefined : key;
  if (key === '$ref')
    return resolveReference(root, String(value)) === undefined
      ? `$ref "${String(value)}"`
      : undefined;
  if (key === 'format' && value !== 'password' && !Object.hasOwn(FORMATS, String(value)))
    return `format "${String(value)}"`;
  if (key === 'pattern' && !parsePattern(String(value))) return `pattern "${String(value)}"`;
  if (key.startsWith('exclusive') && typeof value !== 'number') return `${key} (not a number)`;
  if (key === 'dependencies' && !Object.values(value as object).every(Array.isArray))
    return 'dependencies (schema form)';
  if (key === '$id' && schema !== root) return '$id (nested)';
  return undefined;
}

/** The schemas directly inside a schema, the target of its `$ref` included. */
function getChildSchemas(schema: Record<string, unknown>, root: unknown): unknown[] {
  const slots = ['items', 'additionalItems', 'additionalProperties', 'not', 'if', 'then'];
  const children: unknown[] = [...slots, 'else', 'propertyNames'].map((key) => schema[key]);
  for (const key of ['items', 'prefixItems', 'allOf', 'anyOf', 'oneOf']) {
    const list: unknown = schema[key];
    if (Array.isArray(list)) for (const child of list) children.push(child);
  }
  const properties = (schema['properties'] ?? {}) as Record<string, unknown>;
  for (const child of Object.values(properties)) children.push(child);
  const reference = schema['$ref'];
  if (typeof reference === 'string') children.push(resolveReference(root, reference));
  return children;
}

/** Every keyword, wherever the schema reaches, that would be ignored. */
export function getUnsupportedKeywords(root: unknown): string[] {
  const found = new Set<string>();
  const seen = new Set<unknown>();
  const pending = [root];
  while (pending.length) {
    const schema = pending.pop();
    if (!isPlainObject(schema) || seen.has(schema)) continue;
    seen.add(schema);
    for (const key of Object.keys(schema)) {
      const problem = getKeywordProblem(schema, key, root);
      if (problem) found.add(problem);
    }
    pending.push(...getChildSchemas(schema, root));
  }
  return [...found].sort();
}
