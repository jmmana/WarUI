/** The schema words that map one to one to a part of a descriptor. */
import { COMPOSITION, type Schema } from './schema-composition.js';

export type Draft = Record<string, unknown> & {
  constraints: Record<string, unknown>;
};

export const RULES =
  'minimum:min maximum:max exclusiveMinimum:exclusiveMin exclusiveMaximum:exclusiveMax multipleOf:step minLength:minLength maxLength:maxLength pattern:pattern minItems:minItems maxItems:maxItems uniqueItems:uniqueItems';
export const PLAIN = 'title:label description:description default:defaultValue';
export const EXTENSIONS =
  'x-war-editor:editor x-war-category:category x-war-order:order';
export const READ =
  `type enum const format readOnly writeOnly required properties items $schema $id $comment examples ${COMPOSITION} ${[
    RULES,
    PLAIN,
    EXTENSIONS,
  ]
    .join(' ')
    .replace(/:\w+/g, '')}`.split(' ');

/** Copies the keywords named as `from:to` pairs. */
export function applyNames(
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
export function applyType(schema: Schema, draft: Draft): void {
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

/** `enum`, `const`, the access words and the text formats. */
export function applyValues(schema: Schema, draft: Draft): void {
  if (Array.isArray(schema['enum'])) draft['options'] = schema['enum'];
  if (Object.hasOwn(schema, 'const')) {
    draft['options'] = [schema['const']];
    draft['readOnly'] = true;
  }
  if (schema['readOnly'] === true) draft['readOnly'] = true;
  if (schema['writeOnly'] === true) draft['editor'] = 'password';
  const format = schema['format'];
  if (format === 'email' || format === 'uri')
    draft.constraints['format'] = format;
}
