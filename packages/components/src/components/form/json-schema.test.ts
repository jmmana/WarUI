import { describe, expect, it } from 'vitest';
import { createJsonSchemaValidator, type JsonSchema } from './json-schema.js';

const check = (schema: JsonSchema, value: unknown) => {
  const result = createJsonSchemaValidator(schema, { locale: 'en' })['~standard'].validate(value);
  return ('issues' in result ? (result.issues ?? []) : []).map(
    (issue) =>
      `${(issue.path ?? []).map((part) => String(part as string)).join('.')}|${issue.message}`,
  );
};

describe('createJsonSchemaValidator', () => {
  it('treats empty inputs as missing and reads typed numbers', () => {
    const schema: JsonSchema = {
      type: 'object',
      required: ['a'],
      properties: {
        a: { type: 'string' },
        b: { type: 'integer', minimum: 2 },
        c: { minLength: 2 },
      },
    };
    expect(check(schema, { a: '', b: '3', c: '' })).toEqual(['a|This field is required.']);
    expect(check(schema, { a: 'x', b: '1.5' })).toEqual(['b|Enter a number.']);
  });

  it('checks choices, patterns, formats and combined schemas', () => {
    expect(check({ enum: ['a'] }, 'b')).toHaveLength(1);
    expect(check({ const: 1 }, 2)).toHaveLength(1);
    expect(check({ pattern: '^a' }, 'b')).toHaveLength(1);
    expect(check({ format: 'date' }, '2026-13-01')).toHaveLength(1);
    expect(check({ allOf: [{ maxLength: 1 }] }, 'ab')).toHaveLength(1);
    expect(check({ anyOf: [{ type: 'number' }, { type: 'boolean' }] }, 'x')).toHaveLength(1);
    expect(check({ oneOf: [{ minimum: 1 }, { maximum: 5 }] }, 3)).toHaveLength(1);
    expect(check({ not: { const: 'x' } }, 'x')).toHaveLength(1);
    expect(check({ if: { const: 'x' }, then: { minLength: 2 } }, 'x')).toHaveLength(1);
    expect(check({ multipleOf: 0.1 }, 0.3)).toEqual([]);
    expect(check({ type: 'string', errorMessage: 'Words only' }, 3)).toEqual(['|Words only']);
  });

  it('refuses unknown keys', () => {
    expect(check({ additionalProperties: false, properties: {} }, { x: 1 })).toEqual([
      'x|This field is not allowed.',
    ]);
  });

  it('follows local references, recursive ones included', () => {
    const tree: JsonSchema = {
      $ref: '#/$defs/node',
      $defs: {
        node: {
          type: 'object',
          required: ['name'],
          properties: {
            name: { type: 'string' },
            children: { type: 'array', items: { $ref: '#/$defs/node' } },
          },
        },
      },
    };
    expect(check(tree, { name: 'a', children: [{ name: 'b', children: [{}] }] })).toEqual([
      'children.0.children.0.name|This field is required.',
    ]);
    expect(
      check({ definitions: { a: { minLength: 2 } }, $ref: '#/definitions/a' }, 'x'),
    ).toHaveLength(1);
  });

  it('does not loop on a reference to itself', () => {
    const own: JsonSchema = {
      $defs: { a: { allOf: [{ $ref: '#/$defs/a' }], minLength: 2 } },
      $ref: '#/$defs/a',
    };
    expect(check(own, 'x')).toHaveLength(1);
    expect(check({ anyOf: [{ $ref: '#' }, { type: 'string' }] }, 'x')).toEqual([]);
    expect(check({ not: { $ref: '#' } }, 'x')).toBeInstanceOf(Array);
    expect(check({ if: { $ref: '#' }, then: { $ref: '#' } }, 'x')).toEqual([]);
  });

  it('checks tuples by position, with prefixItems or a list in items', () => {
    const value = ['a', 'b', 'c'];
    const prefix: JsonSchema = {
      prefixItems: [{ const: 'a' }, { const: 'x' }],
      items: false,
    };
    expect(check(prefix, value)).toEqual([
      '1|This value is not valid.',
      '2|This value is not valid.',
    ]);
    const tuple: JsonSchema = {
      items: [{ const: 'a' }],
      additionalItems: { const: 'b' },
    };
    expect(check(tuple, value)).toEqual(['2|This value is not valid.']);
  });

  it('checks dependent fields, how many properties and their names', () => {
    const schema: JsonSchema = {
      dependentRequired: { card: ['cvv'] },
      minProperties: 2,
      maxProperties: 2,
      propertyNames: { pattern: '^[a-z]+$' },
    };
    expect(check(schema, { card: '1', cvv: '' })).toEqual([
      'cvv|This field is required.',
      '|Add at least 2 items.',
    ]);
    expect(check(schema, { card: '', cvv: '', a: 1, B: 2 })).toEqual([
      'B|This field is not allowed.',
    ]);
    expect(check({ dependencies: { a: ['b'] } }, { a: 1 })).toEqual(['b|This field is required.']);
  });

  it('throws for a keyword it cannot apply, wherever it is used', () => {
    const build = (schema: object) => () => createJsonSchemaValidator(schema as JsonSchema);
    expect(build({ properties: { a: { contains: {} } } })).toThrow(/contains/);
    expect(build({ $ref: 'https://example.com/s.json' })).toThrow(/https/);
    expect(build({ $ref: '#/$defs/missing' })).toThrow(/missing/);
    expect(build({ $ref: '#/$defs/__proto__' })).toThrow(/__proto__/);
    expect(build({ $ref: '#/$defs/a', $defs: { a: { patternProperties: {} } } })).toThrow(
      /patternProperties/,
    );
    expect(build({ format: 'ipv4' })).toThrow(/ipv4/);
    expect(build({ minLenght: 3 })).toThrow(/minLenght/);
    const loose = createJsonSchemaValidator({ contains: {} }, { ignoreUnsupported: true });
    expect(loose.unsupported).toEqual(['contains']);
  });

  it('stays silent about annotations and unused definitions', () => {
    const schema = {
      $schema: 'x',
      title: 't',
      description: 'd',
      examples: [1],
      contentEncoding: 'base64',
      'x-widget': 'a',
      format: 'password',
      $defs: { unused: { contains: {} } },
    };
    expect(createJsonSchemaValidator(schema as JsonSchema).unsupported).toEqual([]);
  });

  it('survives a pattern that is not a regular expression', () => {
    expect(() => createJsonSchemaValidator({ pattern: '[' })).toThrow(/pattern/);
    expect(check({ pattern: '^a\\-b$' }, 'a-b')).toEqual([]);
    const loose = createJsonSchemaValidator({ pattern: '[' }, { ignoreUnsupported: true });
    expect(loose['~standard'].validate('x')).toEqual({ value: 'x' });
  });
});
