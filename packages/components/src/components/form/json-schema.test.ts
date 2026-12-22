import { describe, expect, it } from 'vitest';
import { createJsonSchemaValidator, type JsonSchema } from './json-schema.js';

const check = (schema: JsonSchema, value: unknown) => {
  const result = createJsonSchemaValidator(schema, { locale: 'en' })['~standard'].validate(value);
  return ('issues' in result ? (result.issues ?? []) : []).map(
    (issue) => `${(issue.path ?? []).map((part) => String(part as string)).join('.')}|${issue.message}`,
  );
};

describe('createJsonSchemaValidator', () => {
  it('treats empty inputs as missing and reads typed numbers', () => {
    const schema: JsonSchema = {
      type: 'object',
      required: ['a'],
      properties: { a: { type: 'string' }, b: { type: 'integer', minimum: 2 }, c: { minLength: 2 } },
    };
    expect(check(schema, { a: '', b: '3', c: '' })).toEqual(['a|This field is required.']);
    expect(check(schema, { a: 'x', b: '1.5' })).toEqual(['b|Enter a number.']);
  });

  it('checks choices, patterns, formats and combined schemas', () => {
    expect(check({ enum: ['a'] }, 'b')).toHaveLength(1);
    expect(check({ const: 1 }, 2)).toHaveLength(1);
    expect(check({ pattern: '^a' }, 'b')).toHaveLength(1);
    expect(check({ pattern: '[' }, 'b')).toEqual([]);
    expect(check({ format: 'date' }, '2026-13-01')).toHaveLength(1);
    expect(check({ allOf: [{ maxLength: 1 }] }, 'ab')).toHaveLength(1);
    expect(check({ anyOf: [{ type: 'number' }, { type: 'boolean' }] }, 'x')).toHaveLength(1);
    expect(check({ oneOf: [{ minimum: 1 }, { maximum: 5 }] }, 3)).toHaveLength(1);
    expect(check({ not: { const: 'x' } }, 'x')).toHaveLength(1);
    expect(check({ if: { const: 'x' }, then: { minLength: 2 } }, 'x')).toHaveLength(1);
    expect(check({ multipleOf: 0.1 }, 0.3)).toEqual([]);
    expect(check({ type: 'string', errorMessage: 'Words only' }, 3)).toEqual(['|Words only']);
  });

  it('refuses unknown keys and reports keywords it ignores', () => {
    expect(check({ additionalProperties: false, properties: {} }, { x: 1 })).toEqual([
      'x|This field is not allowed.',
    ]);
    expect(
      createJsonSchemaValidator({ $ref: '#/a', properties: { b: { contains: {} } as JsonSchema } })
        .unsupported,
    ).toEqual(['$ref', 'contains']);
  });
});
